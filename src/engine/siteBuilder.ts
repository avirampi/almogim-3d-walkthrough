import * as THREE from 'three';
import { baseFloor, FLOOR_H, isFiltered, matchesFilters, roomColor } from '../domain/explorer';
import { computeBalconyBearing, facadeDistance } from '../domain/orientation';
import type { ApartmentDef } from '../types/apartment';
import type { BuildingDef, ExplorerFilters, InventoryUnit, SiteMapMeta } from '../types/site';
import {
  buildRealisticBuildingExteriors,
  createLimestoneWindowTextures,
} from './buildingExteriorBuilder';
import {
  buildSiteSurroundings,
  createDetailedSiteGroundTexture,
  createRegionalGroundTexture,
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

const C_LIGHT_STONE = new THREE.Color(0xf7f4ed);
const C_DARK_SLATE = new THREE.Color(0x9ca3af);
const C_LOBBY_STONE = new THREE.Color(0xdad6cc);
const C_SEL = new THREE.Color(0xf59e0b);

export class SiteMassingController {
  readonly group = new THREE.Group();
  readonly slabs: THREE.Mesh[] = [];
  readonly labels: SiteLabelRecord[] = [];
  private built = false;
  private showNeighbors = true;
  private readonly matEdge = new THREE.LineBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.22 });
  private readonly selMarker: THREE.Mesh;
  private mapPlane: THREE.Mesh | null = null;
  private exteriorGroup: THREE.Group | null = null;
  private neighborsGroup: THREE.Group | null = null;
  private sharedGeos: THREE.BufferGeometry[] = [];
  private ownedMaterials: THREE.Material[] = [];
  private ownedTextures: THREE.Texture[] = [];
  private disposeFacades: (() => void) | null = null;
  private updateSurroundings: ((dt: number) => void) | null = null;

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

  update(dt: number): void {
    this.updateSurroundings?.(dt);
  }

  build(maxAnisotropy: number): void {
    if (this.built) return;
    this.built = true;

    // Wide horizon base meadow plane far beyond regional grid
    const horizonGeo = new THREE.PlaneGeometry(3600, 3600);
    const horizonMat = new THREE.MeshStandardMaterial({ color: 0x6b904d, roughness: 1 });
    this.sharedGeos.push(horizonGeo);
    this.ownedMaterials.push(horizonMat);
    const horizon = new THREE.Mesh(horizonGeo, horizonMat);
    horizon.rotation.x = -Math.PI / 2;
    horizon.position.y = -0.22;
    horizon.receiveShadow = true;
    this.group.add(horizon);

    // 1200×1200 m Regional Haifa / Neot Navon ground plane (Highway 4, coastal rail, roundabouts, beach)
    const regTex = createRegionalGroundTexture();
    if (regTex) {
      regTex.anisotropy = maxAnisotropy;
      this.ownedTextures.push(regTex);
      const regGeo = new THREE.PlaneGeometry(1200, 1200);
      const regMat = new THREE.MeshStandardMaterial({ map: regTex, roughness: 0.96 });
      this.sharedGeos.push(regGeo);
      this.ownedMaterials.push(regMat);
      const regPlane = new THREE.Mesh(regGeo, regMat);
      regPlane.rotation.x = -Math.PI / 2;
      regPlane.position.set(0, -0.11, 0);
      regPlane.receiveShadow = true;
      this.group.add(regPlane);
    }

    // Rich procedural landscape site map (Plot 211 circular lawn, N-S green spine + red bike lane, crosswalks, SW park)
    const groundTex = createDetailedSiteGroundTexture(this.buildings, this.siteMap);
    if (groundTex) {
      groundTex.anisotropy = maxAnisotropy;
      this.ownedTextures.push(groundTex);
      const planeGeo = new THREE.PlaneGeometry(this.siteMap.w, this.siteMap.h);
      const planeMat = new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.95 });
      this.sharedGeos.push(planeGeo);
      this.ownedMaterials.push(planeMat);
      this.mapPlane = new THREE.Mesh(planeGeo, planeMat);
      this.mapPlane.rotation.x = -Math.PI / 2;
      this.mapPlane.position.set(this.siteMap.cx, -0.04, -this.siteMap.cy);
      this.mapPlane.receiveShadow = true;
      this.group.add(this.mapPlane);
    }

    // Build 3D surroundings (shimmering Sea, Carmel hills, multi-species trees, cars, lamps, pergolas, white Neighbors)
    const { landscapeGroup, neighborsGroup, update } = buildSiteSurroundings(
      this.buildings,
      this.sharedGeos,
      this.ownedMaterials,
      this.ownedTextures,
    );
    this.updateSurroundings = update;
    this.neighborsGroup = neighborsGroup;
    this.neighborsGroup.visible = this.showNeighbors;
    this.group.add(landscapeGroup, neighborsGroup);

    // Pure Jerusalem limestone & charcoal-slate facade textures with clean narrow vertical windows
    // (real protruding 3D balconies, teak decks, glass railings & rooftop pools are added in exteriorGroup!)
    const facades = createLimestoneWindowTextures();
    this.disposeFacades = facades.dispose;
    if (facades.limestone) facades.limestone.anisotropy = maxAnisotropy;
    if (facades.charcoal) facades.charcoal.anisotropy = maxAnisotropy;

    for (const b of this.buildings) {
      const shape = new THREE.Shape(b.poly.map(([x, y]) => new THREE.Vector2(x, y)));
      const geo = new THREE.ExtrudeGeometry(shape, { depth: FLOOR_H - 0.14, bevelEnabled: false });
      geo.rotateX(-Math.PI / 2);
      const edges = new THREE.EdgesGeometry(geo, 34);
      this.sharedGeos.push(geo, edges);

      // Compute centroid for stepped-back top penthouse floor
      const xs = b.poly.map((p) => p[0]);
      const ys = b.poly.map((p) => p[1]);
      const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
      const cy = (Math.min(...ys) + Math.max(...ys)) / 2;

      // Stepped-back penthouse slab shape (inset 10% toward centroid so top floor reveals real wrap-around terrace!)
      const pentShape = new THREE.Shape(
        b.poly.map(([x, y]) => new THREE.Vector2(cx + (x - cx) * 0.88, cy + (y - cy) * 0.88)),
      );
      const pentGeo = new THREE.ExtrudeGeometry(pentShape, { depth: FLOOR_H - 0.14, bevelEnabled: false });
      pentGeo.rotateX(-Math.PI / 2);
      const pentEdges = new THREE.EdgesGeometry(pentGeo, 34);
      this.sharedGeos.push(pentGeo, pentEdges);

      const base = baseFloor(b);
      const isTower = b.maxFloor >= 14;

      for (let f = base; f <= b.maxFloor; f++) {
        const isPenthouse = f === b.maxFloor;
        const isDarkBand = isTower
          ? f === 5 || f === 11
          : isPenthouse;

        const mat = new THREE.MeshStandardMaterial({
          color: isDarkBand ? C_DARK_SLATE : C_LIGHT_STONE,
          map: isDarkBand ? facades.charcoal : facades.limestone,
          roughness: 0.78,
          metalness: 0.05,
          transparent: true,
        });
        this.ownedMaterials.push(mat);

        const mesh = new THREE.Mesh(isPenthouse ? pentGeo : geo, mat);
        mesh.position.y = (f - base) * FLOOR_H;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData = { b: b.id, f, isDarkBand } satisfies SiteSlabUserData;
        mesh.add(new THREE.LineSegments(isPenthouse ? pentEdges : edges, this.matEdge));
        this.group.add(mesh);
        this.slabs.push(mesh);
      }

      const roofY = (b.maxFloor - base + 1) * FLOOR_H;
      this.labels.push({
        b,
        pos: new THREE.Vector3(b.label[0], roofY + (isTower ? 6.8 : 4.2), -b.label[1]),
      });
    }

    // Mount TRUE 3D protruding balconies, teak decks, glass railings, rooftop pools, pergolas & solar arrays
    this.exteriorGroup = buildRealisticBuildingExteriors(
      this.buildings,
      this.unitsOn,
      this.apartments,
      this.sharedGeos,
      this.ownedMaterials,
    );
    this.group.add(this.exteriorGroup);
  }

  updateColors(
    filters: ExplorerFilters,
    selectedUnit: InventoryUnit | null,
    selectedBuilding: string | null,
    selectedFloor: number | null,
  ): void {
    if (!this.built) return;
    const filtered = isFiltered(filters);
    // Keep realistic 3D protruding balconies & rooftop details visible normally; hide only during X-ray multi-color filtering
    if (this.exteriorGroup) this.exteriorGroup.visible = !filtered;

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
        mat.color.copy(isDarkBand ? C_DARK_SLATE : C_LIGHT_STONE);
        mat.emissive.setHex(0x3a2a0a);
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
    const d = facadeDistance(b, dx, dy) + 4.4;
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
