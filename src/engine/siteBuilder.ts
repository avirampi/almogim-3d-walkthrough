import * as THREE from 'three';
import { baseFloor, FLOOR_H, isFiltered, matchesFilters, roomColor } from '../domain/explorer';
import { computeBalconyBearing, facadeDistance } from '../domain/orientation';
import type { ApartmentDef } from '../types/apartment';
import type { BuildingDef, ExplorerFilters, InventoryUnit, SiteMapMeta } from '../types/site';
import {
  buildSiteSurroundings,
  createArchitecturalFacadeTextures,
  createDetailedSiteGroundTexture,
} from './siteEnvironment';

export interface SiteSlabUserData {
  b: string;
  f: number;
  isDarkBand: boolean;
}

export interface SiteLabelRecord {
  b: BuildingDef;
  pos: THREE.Vector3;
}

const C_LIGHT_STONE = new THREE.Color(0xf6f3ec);
const C_DARK_SLATE = new THREE.Color(0x9ca3af);
const C_LOBBY_STONE = new THREE.Color(0xd6d3cb);
const C_SEL = new THREE.Color(0xf59e0b);
const C_BLD = new THREE.Color(0xfef08a);

export class SiteMassingController {
  readonly group = new THREE.Group();
  readonly slabs: THREE.Mesh[] = [];
  readonly labels: SiteLabelRecord[] = [];
  private built = false;
  private showNeighbors = true;
  private readonly matEdge = new THREE.LineBasicMaterial({ color: 0x475569, transparent: true, opacity: 0.28 });
  private readonly selMarker: THREE.Mesh;
  private mapPlane: THREE.Mesh | null = null;
  private neighborsGroup: THREE.Group | null = null;
  private sharedGeos: THREE.BufferGeometry[] = [];
  private ownedMaterials: THREE.Material[] = [];
  private ownedTextures: THREE.Texture[] = [];
  private disposeFacades: (() => void) | null = null;

  constructor(
    private readonly buildings: BuildingDef[],
    private readonly bldById: Record<string, BuildingDef>,
    private readonly unitsOn: Record<string, InventoryUnit[]>,
    private readonly apartments: Record<string, ApartmentDef>,
    private readonly siteMap: SiteMapMeta,
  ) {
    this.group.visible = false;
    const markerGeo = new THREE.ConeGeometry(1.6, 4.2, 18);
    const markerMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xb45309,
      emissiveIntensity: 0.7,
    });
    this.sharedGeos.push(markerGeo);
    this.ownedMaterials.push(markerMat);
    this.selMarker = new THREE.Mesh(markerGeo, markerMat);
    this.selMarker.visible = false;
    this.group.add(this.selMarker);
  }

  setShowNeighbors(visible: boolean): void {
    this.showNeighbors = visible;
    if (this.neighborsGroup) this.neighborsGroup.visible = visible;
  }

  getShowNeighbors(): boolean {
    return this.showNeighbors;
  }

  build(maxAnisotropy: number): void {
    if (this.built) return;
    this.built = true;

    // Wide meadow ground plane extending toward Haifa coast & Carmel hills
    const groundGeo = new THREE.PlaneGeometry(1800, 1800);
    const groundMat = new THREE.MeshStandardMaterial({ color: 0xa2bc8a, roughness: 1 });
    this.sharedGeos.push(groundGeo);
    this.ownedMaterials.push(groundMat);
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.14;
    ground.receiveShadow = true;
    this.group.add(ground);

    // Rich procedural landscape site map (Plot 211 circular lawn, N-S green spine + red bike lane, SW park, roads)
    const groundTex = createDetailedSiteGroundTexture(this.buildings, this.siteMap);
    if (groundTex) {
      groundTex.anisotropy = maxAnisotropy;
      this.ownedTextures.push(groundTex);
      const planeGeo = new THREE.PlaneGeometry(this.siteMap.w, this.siteMap.h);
      const planeMat = new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.96 });
      this.sharedGeos.push(planeGeo);
      this.ownedMaterials.push(planeMat);
      this.mapPlane = new THREE.Mesh(planeGeo, planeMat);
      this.mapPlane.rotation.x = -Math.PI / 2;
      this.mapPlane.position.set(this.siteMap.cx, -0.05, -this.siteMap.cy);
      this.mapPlane.receiveShadow = true;
      this.group.add(this.mapPlane);
    }

    // Build 3D surroundings (150+ instanced trees, SW park shade sails, Mediterranean Sea, Carmel ridge, Neighbor blocks)
    const { landscapeGroup, neighborsGroup } = buildSiteSurroundings(
      this.buildings,
      this.sharedGeos,
      this.ownedMaterials,
    );
    this.neighborsGroup = neighborsGroup;
    this.neighborsGroup.visible = this.showNeighbors;
    this.group.add(landscapeGroup, neighborsGroup);

    // Procedural architectural facade textures (light Jerusalem limestone + dark charcoal slate bands)
    const facades = createArchitecturalFacadeTextures();
    this.disposeFacades = facades.dispose;
    if (facades.lightFacade) facades.lightFacade.anisotropy = maxAnisotropy;
    if (facades.darkFacade) facades.darkFacade.anisotropy = maxAnisotropy;

    // Shared architectural exterior materials for rooftop crowns, parapets, ledges & mechanical cores
    const matRoofCrown = new THREE.MeshStandardMaterial({ color: 0xf1eee8, roughness: 0.72 });
    const matRoofDeck = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.88 });
    const matMechCore = new THREE.MeshStandardMaterial({ color: 0xd9d5cc, roughness: 0.8 });
    const matDarkTrim = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.7 });
    this.ownedMaterials.push(matRoofCrown, matRoofDeck, matMechCore, matDarkTrim);

    for (const b of this.buildings) {
      const shape = new THREE.Shape(b.poly.map(([x, y]) => new THREE.Vector2(x, y)));
      const geo = new THREE.ExtrudeGeometry(shape, { depth: FLOOR_H - 0.16, bevelEnabled: false });
      geo.rotateX(-Math.PI / 2);
      const edges = new THREE.EdgesGeometry(geo, 32);
      this.sharedGeos.push(geo, edges);

      // Compute building bounding box in site (x East, y North) for rooftop crown & mechanical core
      const xs = b.poly.map((p) => p[0]);
      const ys = b.poly.map((p) => p[1]);
      const minX = Math.min(...xs);
      const maxX = Math.max(...xs);
      const minY = Math.min(...ys);
      const maxY = Math.max(...ys);
      const cx = (minX + maxX) / 2;
      const cy = (minY + maxY) / 2;
      const bw = maxX - minX;
      const bd = maxY - minY;

      const base = baseFloor(b);
      const isTower = b.maxFloor >= 14;

      for (let f = base; f <= b.maxFloor; f++) {
        // Signature Schwartz-Besnosoff charcoal-slate accent bands:
        //   - Towers A1/A7: horizontal charcoal bands at floors 5 & 11 + top penthouse accent
        //   - Boutique B/C/D: charcoal recessed top penthouse floor + mid accent band at floor 2
        const isDarkBand = isTower
          ? f === 5 || f === 11
          : f === b.maxFloor;

        const mat = new THREE.MeshStandardMaterial({
          color: isDarkBand ? C_DARK_SLATE : C_LIGHT_STONE,
          map: isDarkBand ? facades.darkFacade : facades.lightFacade,
          roughness: 0.76,
          metalness: 0.06,
          transparent: true,
        });
        this.ownedMaterials.push(mat);

        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.y = (f - base) * FLOOR_H;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData = { b: b.id, f, isDarkBand } satisfies SiteSlabUserData;
        mesh.add(new THREE.LineSegments(edges, this.matEdge));
        this.group.add(mesh);
        this.slabs.push(mesh);
      }

      // --- 3D Architectural Rooftop Crown, Parapet & Mechanical Core (matching book_p12 & book_p16) ---
      const roofY = (b.maxFloor - base + 1) * FLOOR_H;

      // Crisp rooftop parapet slab cap
      const capGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.45, bevelEnabled: false });
      capGeo.rotateX(-Math.PI / 2);
      this.sharedGeos.push(capGeo);
      const cap = new THREE.Mesh(capGeo, matRoofDeck);
      cap.position.y = roofY - 0.16;
      cap.receiveShadow = true;
      this.group.add(cap);

      // Rooftop elevator overrun / mechanical penthouse core
      const coreW = Math.min(bw * 0.36, isTower ? 11.5 : 8.5);
      const coreD = Math.min(bd * 0.36, isTower ? 10.5 : 7.5);
      const coreH = isTower ? 3.2 : 2.3;
      const coreGeo = new THREE.BoxGeometry(coreW, coreH, coreD);
      this.sharedGeos.push(coreGeo);
      const core = new THREE.Mesh(coreGeo, matMechCore);
      core.position.set(cx, roofY + coreH / 2 + 0.2, -cy);
      core.castShadow = true;
      core.receiveShadow = true;
      this.group.add(core);

      if (isTower) {
        // Iconic white architectural rooftop portal/pergola crown around the penthouse terrace (A1 & A7)
        const crownH = 3.6;
        const inset = 1.2;
        const pw = Math.max(8, bw - inset * 2);
        const pd = Math.max(8, bd - inset * 2);
        const beamH = 0.85;
        const beamT = 0.75;

        const northBeam = new THREE.BoxGeometry(pw, beamH, beamT);
        const eastBeam = new THREE.BoxGeometry(beamT, beamH, pd);
        const pierGeo = new THREE.BoxGeometry(1.1, crownH, 1.1);
        this.sharedGeos.push(northBeam, eastBeam, pierGeo);

        const nb = new THREE.Mesh(northBeam, matRoofCrown);
        nb.position.set(cx, roofY + crownH, -(cy + pd / 2));
        const sb = new THREE.Mesh(northBeam, matRoofCrown);
        sb.position.set(cx, roofY + crownH, -(cy - pd / 2));
        const eb = new THREE.Mesh(eastBeam, matRoofCrown);
        eb.position.set(cx + pw / 2, roofY + crownH, -cy);
        const wb = new THREE.Mesh(eastBeam, matRoofCrown);
        wb.position.set(cx - pw / 2, roofY + crownH, -cy);
        for (const m of [nb, sb, eb, wb]) {
          m.castShadow = true;
          this.group.add(m);
        }

        // 4 corner vertical portal piers
        for (const sx of [-1, 1]) {
          for (const sy of [-1, 1]) {
            const pier = new THREE.Mesh(pierGeo, matRoofCrown);
            pier.position.set(cx + (sx * pw) / 2, roofY + crownH / 2, -(cy + (sy * pd) / 2));
            pier.castShadow = true;
            this.group.add(pier);
          }
        }
      } else {
        // Boutique buildings (B/C/D): architectural rooftop pergola frame + dark trim cap
        const trimGeo = new THREE.BoxGeometry(coreW + 1.6, 0.35, coreD + 1.6);
        this.sharedGeos.push(trimGeo);
        const trim = new THREE.Mesh(trimGeo, matDarkTrim);
        trim.position.set(cx, roofY + coreH + 0.3, -cy);
        trim.castShadow = true;
        this.group.add(trim);
      }

      this.labels.push({
        b,
        pos: new THREE.Vector3(b.label[0], roofY + (isTower ? 6.5 : 4.2), -b.label[1]),
      });
    }
  }

  updateColors(
    filters: ExplorerFilters,
    selectedUnit: InventoryUnit | null,
    selectedBuilding: string | null,
    selectedFloor: number | null,
  ): void {
    if (!this.built) return;
    const filtered = isFiltered(filters);
    for (const mesh of this.slabs) {
      const { b, f, isDarkBand } = mesh.userData as SiteSlabUserData;
      const fu = this.unitsOn[`${b}|${f}`] ?? [];
      const hit = fu.filter((u) => matchesFilters(u, filters));
      const mat = mesh.material as THREE.MeshStandardMaterial;
      mat.emissive.setHex(0x000000);
      mat.opacity = 1;

      if (selectedUnit && selectedUnit.b === b && selectedUnit.floor === f) {
        mat.color.copy(C_SEL);
        mat.emissive.setHex(0x7c2d12);
      } else if (!fu.length) {
        mat.color.copy(C_LOBBY_STONE);
        if (filtered) mat.opacity = 0.2;
      } else if (filtered && hit.length) {
        mat.color.set(roomColor(Math.max(...hit.map((u) => u.rooms))));
      } else if (filtered) {
        mat.color.copy(C_LIGHT_STONE);
        mat.opacity = 0.18;
      } else if (selectedBuilding === b) {
        mat.color.copy(C_BLD);
      } else {
        mat.color.copy(isDarkBand ? C_DARK_SLATE : C_LIGHT_STONE);
      }

      if (selectedBuilding === b && selectedFloor === f && !(selectedUnit && selectedUnit.floor === f)) {
        mat.emissive.setHex(0x92400e);
      }
      mat.depthWrite = mat.opacity === 1;
      if (mesh.children[0]) mesh.children[0].visible = mat.opacity === 1;
    }
  }

  placeMarker(selectedUnit: InventoryUnit | null): void {
    this.selMarker.visible = false;
    if (!selectedUnit || !selectedUnit.m || selectedUnit.fit === 'type' || !this.built) return;
    const b = this.bldById[selectedUnit.b];
    if (!b) return;
    const bear = computeBalconyBearing(this.apartments, selectedUnit.m);
    if (bear == null) return;
    const rad = THREE.MathUtils.degToRad(bear);
    const dx = Math.sin(rad);
    const dy = Math.cos(rad);
    const [cx, cy] = b.label;
    const d = facadeDistance(b, dx, dy) + 3.2;
    this.selMarker.position.set(
      cx + dx * d,
      (selectedUnit.floor - baseFloor(b) + 0.45) * FLOOR_H,
      -(cy + dy * d),
    );
    this.selMarker.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-dx, 0, dy));
    this.selMarker.visible = true;
  }

  dispose(): void {
    this.sharedGeos.forEach((g) => g.dispose());
    this.ownedMaterials.forEach((m) => m.dispose());
    this.matEdge.dispose();
    this.ownedTextures.forEach((t) => t.dispose());
    this.disposeFacades?.();
  }
}
