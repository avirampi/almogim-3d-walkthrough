import * as THREE from 'three';
import { SITE_ROAD_LABELS, type SiteRoadLabelDef } from '../data/neighborhoodData';
import { DEVELOPER_SHORT, PLOT_MARKS } from '../domain/neotNavon';
import { baseFloor, FLOOR_H, isFiltered, matchesFilters, roomColor } from '../domain/explorer';
import { computeBalconyBearing, facadeDistance } from '../domain/orientation';
import type { ApartmentDef } from '../types/apartment';
import type { BuildingDef, ExplorerFilters, InventoryUnit, SiteMapMeta } from '../types/site';
import {
  buildRealisticBuildingExteriors,
  createLimestoneWindowTextures,
} from './buildingExteriorBuilder';
import { createGeoTileTexture, type SiteMapLayer } from './mapTileLayers';
import {
  buildPlotMarks,
  buildSiteSurroundings,
  createDetailedSiteGroundTexture,
  createNeotNavonPavingTexture,
  createRegionalGroundTexture,
  REGIONAL_GROUND,
  SITE_OVERLAY_BOUNDS,
} from './siteEnvironment';
import { NEOT_NAVON_PAVING_BOUNDS } from '../data/neotNavonPaving';

export type { SiteMapLayer };

export interface SiteSlabUserData {
  b: string;
  f: number;
  isDarkBand: boolean;
}

export interface SiteLabelRecord {
  b: BuildingDef;
  pos: THREE.Vector3;
}

export interface SiteRoadLabelRecord {
  def: SiteRoadLabelDef;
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
  readonly roadLabels: SiteRoadLabelRecord[] = [];
  private built = false;
  private maxAnisotropy = 4;
  private showNeighbors = true;
  private showParking = true;
  private mapLayer: SiteMapLayer = 'landscape';
  private readonly matEdge = new THREE.LineBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.22 });
  private readonly selMarker: THREE.Mesh;
  private horizonPlane: THREE.Mesh | null = null;
  private regPlane: THREE.Mesh | null = null;
  private mapPlane: THREE.Mesh | null = null;
  private pavingPlane: THREE.Mesh | null = null;
  private pavingTextures: Partial<Record<'landscape' | 'plan', THREE.Texture | null>> = {};
  private exteriorGroup: THREE.Group | null = null;
  private landscapeGroup: THREE.Group | null = null;
  private oceanGroup: THREE.Group | null = null;
  private parkingGroup: THREE.Group | null = null;
  private neighborsGroup: THREE.Group | null = null;
  private plotMarksGroup: THREE.Group | null = null;
  private showPlotMarks = false;
  private sharedGeos: THREE.BufferGeometry[] = [];
  private ownedMaterials: THREE.Material[] = [];
  private ownedTextures: THREE.Texture[] = [];
  private layerTextures: Partial<Record<SiteMapLayer, THREE.Texture | null>> = {};
  private tileCancels: (() => void)[] = [];
  private disposeFacades: (() => void) | null = null;
  private updateSurroundings: ((dt: number) => void) | null = null;

  constructor(
    private readonly buildings: BuildingDef[],
    private readonly bldById: Record<string, BuildingDef>,
    private readonly unitsOn: Record<string, InventoryUnit[]>,
    private readonly apartments: Record<string, ApartmentDef>,
    _siteMap: SiteMapMeta,
  ) {
    void _siteMap;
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

  /** Show every Neot Navon plot's outline (coloured by developer) and its number label. */
  setShowPlotMarks(visible: boolean): void {
    this.showPlotMarks = visible;
    if (this.plotMarksGroup) this.plotMarksGroup.visible = visible;
  }

  getShowPlotMarks(): boolean {
    return this.showPlotMarks;
  }

  getShowNeighbors(): boolean {
    return this.showNeighbors;
  }

  setShowParking(visible: boolean): void {
    this.showParking = visible;
    if (this.parkingGroup) this.parkingGroup.visible = visible;
  }

  getShowParking(): boolean {
    return this.showParking;
  }

  getMapLayer(): SiteMapLayer {
    return this.mapLayer;
  }

  /** Switch the 3D ground base map between Landscape, Satellite, Hybrid, Street Map, and Plot Plan. */
  setMapLayer(layer: SiteMapLayer): void {
    this.mapLayer = layer;
    if (!this.built || !this.regPlane) return;

    const tex = this.getOrCreateLayerTexture(layer);
    const regMat = this.regPlane.material as THREE.MeshStandardMaterial;
    regMat.map = tex;
    regMat.needsUpdate = true;

    const isGeoTiles = layer === 'satellite' || layer === 'hybrid' || layer === 'streets';
    // Show our procedural 3D ocean & Mount Carmel mesh on Landscape/Plan; reveal real satellite/map sea & hills on Satellite/Hybrid/Streets
    if (this.oceanGroup) this.oceanGroup.visible = !isGeoTiles;
    // Show our transparent Shmurat Almogim parking & walkway decal on Landscape, Plan, and Hybrid (hide on raw Satellite/Streets)
    if (this.mapPlane) this.mapPlane.visible = layer === 'landscape' || layer === 'plan' || layer === 'hybrid';
    // Streets, driveways, parking courts and paths traced from the neighbourhood map: same layers as the decal
    if (this.pavingPlane) {
      this.pavingPlane.visible = layer === 'landscape' || layer === 'plan' || layer === 'hybrid';
      const pMat = this.pavingPlane.material as THREE.MeshStandardMaterial;
      const pTex = this.getPavingTexture(layer === 'plan' ? 'plan' : 'landscape');
      if (pMat.map !== pTex) {
        pMat.map = pTex;
        pMat.needsUpdate = true;
      }
    }
    // Keep 3D parked cars/ramps visible when toggled on, except hide on pure raw Satellite so bare satellite earth stays clean
    if (this.parkingGroup) this.parkingGroup.visible = this.showParking && layer !== 'satellite';
    // Match distant horizon skirt color seamlessly to the active map layer
    if (this.horizonPlane) {
      const hMat = this.horizonPlane.material as THREE.MeshStandardMaterial;
      if (layer === 'streets') hMat.color.setHex(0xe8e4da);
      else if (layer === 'plan') hMat.color.setHex(0xe6e2d8);
      else if (layer === 'satellite' || layer === 'hybrid') hMat.color.setHex(0x4c5d42);
      else hMat.color.setHex(0x668a4a);
    }
    // Keep procedural 3D trees & traffic on landscape/hybrid/plan; hide on flat street map & pure raw satellite
    if (this.landscapeGroup) {
      this.landscapeGroup.visible = layer === 'landscape' || layer === 'plan' || layer === 'hybrid';
    }
  }

  private getPavingTexture(style: 'landscape' | 'plan'): THREE.Texture | null {
    if (style in this.pavingTextures) return this.pavingTextures[style] ?? null;
    const tex = createNeotNavonPavingTexture(style);
    if (tex) {
      tex.anisotropy = this.maxAnisotropy;
      this.ownedTextures.push(tex);
    }
    this.pavingTextures[style] = tex;
    return tex;
  }

  private getOrCreateLayerTexture(layer: SiteMapLayer): THREE.Texture | null {
    if (layer in this.layerTextures) {
      return this.layerTextures[layer] ?? null;
    }
    let tex: THREE.Texture | null = null;
    if (layer === 'landscape' || layer === 'plan') {
      tex = createRegionalGroundTexture(layer);
      if (tex) {
        tex.anisotropy = this.maxAnisotropy;
        this.ownedTextures.push(tex);
      }
    } else {
      const res = createGeoTileTexture(layer, REGIONAL_GROUND, this.maxAnisotropy);
      tex = res.texture;
      this.tileCancels.push(res.cancel);
      if (tex) this.ownedTextures.push(tex);
    }
    this.layerTextures[layer] = tex;
    return tex;
  }

  update(dt: number): void {
    this.updateSurroundings?.(dt);
  }

  build(maxAnisotropy: number): void {
    if (this.built) return;
    this.built = true;
    this.maxAnisotropy = maxAnisotropy;

    // Wide horizon base skirt far beyond regional ground
    const horizonGeo = new THREE.PlaneGeometry(7600, 7600);
    const horizonMat = new THREE.MeshStandardMaterial({ color: 0x668a4a, roughness: 1 });
    this.sharedGeos.push(horizonGeo);
    this.ownedMaterials.push(horizonMat);
    this.horizonPlane = new THREE.Mesh(horizonGeo, horizonMat);
    this.horizonPlane.rotation.x = -Math.PI / 2;
    this.horizonPlane.position.set(REGIONAL_GROUND.cx, -0.22, -REGIONAL_GROUND.cy);
    this.horizonPlane.receiveShadow = true;
    this.group.add(this.horizonPlane);

    // 2800×2200 m True 1:1 Haifa Regional Ground Plane (supports Landscape, Satellite, Hybrid, Street Map & Plan layers!)
    const regTex = this.getOrCreateLayerTexture(this.mapLayer);
    const regGeo = new THREE.PlaneGeometry(REGIONAL_GROUND.w, REGIONAL_GROUND.h);
    const regMat = new THREE.MeshStandardMaterial({ map: regTex, roughness: 0.96 });
    this.sharedGeos.push(regGeo);
    this.ownedMaterials.push(regMat);
    this.regPlane = new THREE.Mesh(regGeo, regMat);
    this.regPlane.rotation.x = -Math.PI / 2;
    this.regPlane.position.set(REGIONAL_GROUND.cx, -0.11, -REGIONAL_GROUND.cy);
    this.regPlane.receiveShadow = true;
    this.group.add(this.regPlane);

    // Every Neot Navon street, internal driveway, parking court and path, traced from the neighbourhood map
    const pavingTex = this.getPavingTexture(this.mapLayer === 'plan' ? 'plan' : 'landscape');
    if (pavingTex) {
      const [px0, py0, px1, py1] = NEOT_NAVON_PAVING_BOUNDS;
      const pavingGeo = new THREE.PlaneGeometry(px1 - px0, py1 - py0);
      const pavingMat = new THREE.MeshStandardMaterial({
        map: pavingTex,
        transparent: true,
        roughness: 0.95,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -0.5,
        polygonOffsetUnits: -0.5,
      });
      this.sharedGeos.push(pavingGeo);
      this.ownedMaterials.push(pavingMat);
      this.pavingPlane = new THREE.Mesh(pavingGeo, pavingMat);
      this.pavingPlane.rotation.x = -Math.PI / 2;
      this.pavingPlane.position.set((px0 + px1) / 2, -0.06, -(py0 + py1) / 2);
      this.pavingPlane.receiveShadow = true;
      this.pavingPlane.renderOrder = -1;
      this.pavingPlane.visible = this.mapLayer === 'landscape' || this.mapLayer === 'plan' || this.mapLayer === 'hybrid';
      this.group.add(this.pavingPlane);
    }

    // Seamless transparent-background Shmurat Almogim internal site decal (ZERO rectangular green seam!)
    const groundTex = createDetailedSiteGroundTexture(this.buildings);
    if (groundTex) {
      groundTex.anisotropy = maxAnisotropy;
      this.ownedTextures.push(groundTex);
      const planeGeo = new THREE.PlaneGeometry(SITE_OVERLAY_BOUNDS.w, SITE_OVERLAY_BOUNDS.h);
      const planeMat = new THREE.MeshStandardMaterial({
        map: groundTex,
        transparent: true,
        roughness: 0.94,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      this.sharedGeos.push(planeGeo);
      this.ownedMaterials.push(planeMat);
      this.mapPlane = new THREE.Mesh(planeGeo, planeMat);
      this.mapPlane.rotation.x = -Math.PI / 2;
      this.mapPlane.position.set(SITE_OVERLAY_BOUNDS.cx, -0.02, -SITE_OVERLAY_BOUNDS.cy);
      this.mapPlane.receiveShadow = true;
      this.group.add(this.mapPlane);
    }

    for (const def of SITE_ROAD_LABELS) {
      this.roadLabels.push({
        def,
        pos: new THREE.Vector3(def.wx, def.elev, -def.wy),
      });
    }
    for (const m of PLOT_MARKS) {
      const [x0, y0, x1, y1] = m.rect;
      const def: SiteRoadLabelDef = {
        id: `plot-${m.plot}`,
        wx: (x0 + x1) / 2,
        wy: (y0 + y1) / 2,
        elev: m.topM + 10,
        kind: 'plot',
        en: `${m.plot} · ${DEVELOPER_SHORT[m.developerId] ?? m.developerEn}`,
        he: `${m.plot} · ${m.developerHe}`,
        color: m.color,
      };
      this.roadLabels.push({ def, pos: new THREE.Vector3(def.wx, def.elev, -def.wy) });
    }

    // Build 3D surroundings (zero-Z-fighting Sea, smooth Carmel ridge, parking garages, trees, traffic, coastal buildings)
    const { landscapeGroup, oceanGroup, parkingGroup, neighborsGroup, update } = buildSiteSurroundings(
      this.buildings,
      this.sharedGeos,
      this.ownedMaterials,
      this.ownedTextures,
    );
    this.updateSurroundings = update;
    this.landscapeGroup = landscapeGroup;
    this.oceanGroup = oceanGroup;
    this.parkingGroup = parkingGroup;
    this.neighborsGroup = neighborsGroup;
    this.neighborsGroup.visible = this.showNeighbors;
    this.parkingGroup.visible = this.showParking;
    this.plotMarksGroup = buildPlotMarks(this.sharedGeos, this.ownedMaterials);
    this.plotMarksGroup.visible = this.showPlotMarks;
    this.group.add(landscapeGroup, oceanGroup, parkingGroup, neighborsGroup, this.plotMarksGroup);

    // Apply initial mapLayer visibility rules
    this.setMapLayer(this.mapLayer);

    // Pure Jerusalem limestone & charcoal-slate facade textures for our 15 Shmurat Almogim buildings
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

      const xs = b.poly.map((p) => p[0]);
      const ys = b.poly.map((p) => p[1]);
      const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
      const cy = (Math.min(...ys) + Math.max(...ys)) / 2;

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
        const isDarkBand = isTower ? f === 5 || f === 11 : isPenthouse;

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
    allowedUnitIds: Set<string> | null = null,
  ): void {
    if (!this.built) return;
    const filtered = isFiltered(filters) || allowedUnitIds !== null;
    if (this.exteriorGroup) this.exteriorGroup.visible = !filtered;

    for (const mesh of this.slabs) {
      const { b, f, isDarkBand } = mesh.userData as SiteSlabUserData;
      const fu = this.unitsOn[`${b}|${f}`] ?? [];
      const hit = fu.filter(
        (u) => matchesFilters(u, filters) && (allowedUnitIds === null || allowedUnitIds.has(u.id)),
      );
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
        mat.opacity = 0.16;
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
    this.tileCancels.forEach((c) => c());
    this.tileCancels = [];
    this.sharedGeos.forEach((g) => g.dispose());
    this.ownedMaterials.forEach((m) => m.dispose());
    this.matEdge.dispose();
    this.ownedTextures.forEach((t) => t.dispose());
    this.disposeFacades?.();
  }
}
