import * as THREE from 'three';
import { APARTMENTS } from '../data/apartments';
import { resolveUnitKey } from '../domain/orientation';
import type { FloorUnitSummary, MappedView, RoomMeta } from '../types/apartment';
import type { InventoryUnit } from '../types/site';
import { CEILING_H, createBuilderApi, pz, type MaterialPalette } from './builders';

interface CanonicalSlot {
  /** Desired North-West bounding-box corner (minX East, minZ North) in the canonical series frame. */
  minX: number;
  minZ: number;
}

interface CoreRect {
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  elevators: [number, number, number, number][]; // [cx, cz, w, d]
  stairs: [number, number, number, number][];    // [cx, cz, w, d]
  lobbyStart: [number, number];
}

interface BuildingSeriesTransform {
  series: 'A' | 'B' | 'C' | 'D';
  /** True when the building is an East↔West mirror image of its canonical series plan. */
  mirrorX: boolean;
  /** Clockwise rotation (degrees) from canonical North-up plan to true building orientation. */
  rotDeg: number;
}

/**
 * Exact rigid transforms mapping each of the 15 buildings from its canonical series plan
 * (A1, B2, C3, D15 — all verified against the official תוכניות-מכר-קומתי floor-plan PDFs).
 */
export const BUILDING_SERIES_XF: Record<string, BuildingSeriesTransform> = {
  // Series A (towers)
  A1:  { series: 'A', mirrorX: false, rotDeg: 0 },
  A7:  { series: 'A', mirrorX: false, rotDeg: 0 },
  // Series B (mid-rise L-buildings; matches T-T3H / T-T5.5F / T-T5G verified transforms)
  B2:  { series: 'B', mirrorX: false, rotDeg: 0 },
  B4:  { series: 'B', mirrorX: false, rotDeg: 270 },
  B5:  { series: 'B', mirrorX: false, rotDeg: 180 },
  B6:  { series: 'B', mirrorX: true,  rotDeg: 270 },
  B8:  { series: 'B', mirrorX: true,  rotDeg: 0 },
  B9:  { series: 'B', mirrorX: false, rotDeg: 270 },
  B10: { series: 'B', mirrorX: false, rotDeg: 0 },
  B12: { series: 'B', mirrorX: true,  rotDeg: 180 },
  // Series C (twin-unit buildings)
  C3:  { series: 'C', mirrorX: false, rotDeg: 0 },
  C14: { series: 'C', mirrorX: false, rotDeg: 0 },
  C11: { series: 'C', mirrorX: false, rotDeg: 90 },
  // Series D (3-unit buildings; D13 is E↔W mirror of D15)
  D15: { series: 'D', mirrorX: false, rotDeg: 0 },
  D13: { series: 'D', mirrorX: true,  rotDeg: 0 },
};

/**
 * Canonical North-up apartment bounding-box NW corners (minX East, minZ North) per series,
 * measured from the 4 official floor-plan PDFs (A1, B2, C3, D15) so balconies, party walls,
 * and entry doors align cleanly around the shared lobby/elevator core with ZERO overlap.
 */
const CANONICAL_SLOTS: Record<'A' | 'B' | 'C' | 'D', Record<string, CanonicalSlot>> = {
  A: {
    'T-T4.5C': { minX: 0.0,   minZ: -12.60 },
    'T-T3C':   { minX: 0.0,   minZ: -12.60 },
    'T-T6D':   { minX: 0.0,   minZ: 0.00 },
    'T-T5A':   { minX: 12.55, minZ: -16.25 },
    'T-T3B':   { minX: 20.75, minZ: -6.50 },
    'T-T5E':   { minX: 12.55, minZ: 7.00 },
    'T-P6A':   { minX: 0.0,   minZ: -15.85 },
    'T-P6C':   { minX: 0.0,   minZ: 0.25 },
  },
  B: {
    'T-T5G':   { minX: 0.0,   minZ: -8.95 },
    'T-T4K':   { minX: -0.77, minZ: -15.40 },
    'T-T5.5F': { minX: 0.0,   minZ: 0.00 },
    'T-T3H':   { minX: 15.65, minZ: 0.00 },
    'T-P6D':   { minX: 0.0,   minZ: -10.80 },
    'T-P5E':   { minX: 0.0,   minZ: 6.65 },
  },
  C: {
    'T-T5I':   { minX: -12.30, minZ: -6.63 },
    'T-T5.5J': { minX: 0.12,   minZ: -6.42 },
    'T-P6.5F': { minX: -11.72, minZ: -8.25 },
  },
  D: {
    'T-T3B-D': { minX: -6.75, minZ: -12.70 },
    'T-T5.5A': { minX: 0.00,  minZ: -15.75 },
    'T-T5C':   { minX: 0.20,  minZ: -29.45 },
    'T-T4C':   { minX: -2.27, minZ: -29.00 },
  },
};

const CANONICAL_CORE: Record<'A' | 'B' | 'C' | 'D', CoreRect> = {
  A: {
    x1: 12.45, z1: -6.45, x2: 20.55, z2: 6.85,
    elevators: [
      [16.5, -2.0, 4.2, 2.2],
      [16.5, 2.2, 4.2, 2.2],
    ],
    stairs: [
      [16.5, -5.1, 4.6, 2.2],
      [16.5, 5.4, 4.6, 2.2],
    ],
    lobbyStart: [16.5, 0.1],
  },
  B: {
    x1: 9.60, z1: 0.15, x2: 15.45, z2: 8.20,
    elevators: [[12.6, 2.2, 3.8, 2.2]],
    stairs: [[12.6, 6.4, 4.4, 2.4]],
    lobbyStart: [12.5, 4.3],
  },
  C: {
    x1: -6.30, z1: -6.30, x2: 3.80, z2: 1.70,
    elevators: [[1.4, -3.8, 2.4, 3.4]],
    stairs: [[-3.8, -3.5, 3.4, 4.4]],
    lobbyStart: [-1.1, -1.0],
  },
  D: {
    x1: 0.0, z1: -15.60, x2: 7.40, z2: -7.10,
    elevators: [[1.9, -11.6, 2.2, 3.8]],
    stairs: [[5.6, -11.6, 2.6, 4.4]],
    lobbyStart: [3.6, -9.0],
  },
};

export interface FloorLabelAnchor {
  unit: InventoryUnit;
  pos: THREE.Vector3;
}

export interface FloorBuildResult {
  view: MappedView;
  labels: FloorLabelAnchor[];
  unitsSummary: FloorUnitSummary[];
  unitPickMeshes: THREE.Mesh[];
}

/**
 * Transforms a canonical North-up (x East, z South) point into the actual building's
 * North-up world coordinates according to that building's rigid transform (mirrorX + rotDeg).
 */
function transformCanonicalPoint(
  x: number,
  z: number,
  bxf: BuildingSeriesTransform,
): [number, number] {
  const mx = bxf.mirrorX ? -x : x;
  const r = THREE.MathUtils.degToRad(bxf.rotDeg);
  // Rotate clockwise from North-up (+Z South, +X East) around +Y by -rotDeg:
  // (x, z) -> (x*cos + z*sin, -x*sin + z*cos) for CCW, so CW by rotDeg uses (-r):
  const rx = mx * Math.cos(r) - z * Math.sin(r);
  const rz = mx * Math.sin(r) + z * Math.cos(r);
  return [rx, rz];
}

/**
 * Pure placement solver used both by the 3D floor builder and Vitest verification tests.
 */
export function computeFloorPlacements(buildingId: string, unitsOnFloor: InventoryUnit[]) {
  const bxf = BUILDING_SERIES_XF[buildingId] ?? { series: 'B' as const, mirrorX: false, rotDeg: 0 };
  const slots = CANONICAL_SLOTS[bxf.series];
  const core = CANONICAL_CORE[bxf.series];

  const placed: {
    unit: InventoryUnit;
    baseId: string;
    key: string;
    canonicalSlot: CanonicalSlot;
    worldOffset: [number, number];
    mirrorX: boolean;
    axisW: number;
    northDeg: number;
  }[] = [];

  for (const unit of unitsOnFloor) {
    if (!unit.m) continue;
    const { baseId, apt, variant, key } = resolveUnitKey(APARTMENTS, unit.m);
    if (!apt) continue;
    const slot = slots[baseId] ?? { minX: placed.length * 18, minZ: 0 };
    const t = { ...apt.transform, ...(variant?.transform ?? {}) };
    const worldOffset = transformCanonicalPoint(slot.minX, slot.minZ, bxf);
    placed.push({
      unit,
      baseId,
      key,
      canonicalSlot: slot,
      worldOffset,
      mirrorX: Boolean(t.mirrorX),
      axisW: t.axisW ?? 0,
      northDeg: t.northDeg ?? 0,
    });
  }

  return { bxf, core, placed };
}

/**
 * Builds the entire 3D floor for a given (buildingId, floor):
 *   - Every apartment on the floor in full 3D (architecture, openings, balconies, furniture, ceilings)
 *     in true North-up world coordinates (North = -Z, East = +X)
 *   - Shared tiled floor lobby, elevator shafts, and staircase core connecting all entry doors
 *   - Subtle clickable highlight plates + floating apartment badges
 */
export function buildEntireFloor(
  buildingId: string,
  unitsOnFloor: InventoryUnit[],
  targets: {
    archGroup: THREE.Group;
    furnitureGroup: THREE.Group;
    ceilingGroup: THREE.Group;
  },
  mats: MaterialPalette,
  focusUnitId: string | null = null,
): FloorBuildResult {
  const { bxf, core, placed } = computeFloorPlacements(buildingId, unitsOnFloor);

  // Build shared Lobby + Elevator/Staircase Core directly in building North-up world coords
  // (avoids negative scale winding issues on mirrored buildings)
  const swapWD = bxf.rotDeg % 180 !== 0;
  const addCoreBox = (
    cx: number,
    cz: number,
    w: number,
    d: number,
    h: number,
    yCenter: number,
    mat: THREE.Material,
    cast = true,
  ) => {
    const [wx, wz] = transformCanonicalPoint(cx, cz, bxf);
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(swapWD ? d : w, h, swapWD ? w : d),
      mat,
    );
    mesh.position.set(wx, yCenter, wz);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    targets.archGroup.add(mesh);
  };

  addCoreBox(
    (core.x1 + core.x2) / 2,
    (core.z1 + core.z2) / 2,
    core.x2 - core.x1,
    core.z2 - core.z1,
    0.04,
    -0.01,
    mats.matBathTile,
    false,
  );

  const coreWallMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.85 });
  const shaftMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.75 });
  const stairMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.8 });

  for (const [cx, cz, w, d] of core.elevators) {
    addCoreBox(cx, cz, w, d, CEILING_H, CEILING_H / 2, shaftMat);
  }
  for (const [cx, cz, w, d] of core.stairs) {
    addCoreBox(cx, cz, w, d, 0.25, 0.125, stairMat, false);
    const steps = 6;
    for (let i = 0; i < steps; i++) {
      const sh = 0.2 + i * 0.22;
      addCoreBox(
        cx - w * 0.24,
        cz - d * 0.35 + (i * d * 0.7) / steps,
        w * 0.42,
        d / (steps + 1),
        sh,
        sh / 2,
        coreWallMat,
      );
    }
  }

  const labels: FloorLabelAnchor[] = [];
  const unitPickMeshes: THREE.Mesh[] = [];
  const rooms: RoomMeta[] = [];

  // Shared bounding box across the whole floor
  const floorBox = new THREE.Box3();
  const focusCenter = new THREE.Vector3();
  let hasFocus = false;

  for (const item of placed) {
    const { apt } = resolveUnitKey(APARTMENTS, item.key);
    if (!apt) continue;

    // Build this apartment in its own local sub-groups
    const uArch = new THREE.Group();
    const uFurn = new THREE.Group();
    const uCeil = new THREE.Group();

    const localXf = {
      mirrorX: item.mirrorX,
      axisW: item.axisW,
      northDeg: item.northDeg,
    };
    const api = createBuilderApi(
      { archGroup: uArch, furnitureGroup: uFurn, ceilingGroup: uCeil },
      mats,
      localXf,
    );
    apt.build(api, mats);

    // Rotate from local apartment frame into true North-up world coordinates: +northDeg around +Y
    const rotY = THREE.MathUtils.degToRad(item.northDeg);

    // Compute where the apartment's canonical origin (0,0) in canonical series space lands after building transform:
    // Wait: local apartment geometry ALREADY has its own mirrorX + northDeg applied!
    // We only need to align its North-up bounding-box anchor with the canonical slot transformed into building space!
    const tmpBox = new THREE.Box3();
    uArch.rotation.y = rotY;
    uArch.updateMatrixWorld(true);
    tmpBox.setFromObject(uArch);

    // Canonical bounding-box size in canonical North-up space -> desired center in canonical space
    const canonBBox = getCanonicalUnitBox(item.baseId, mats);
    const canonSize = new THREE.Vector3();
    canonBBox.getSize(canonSize);
    const canonCenterX = item.canonicalSlot.minX + canonSize.x / 2;
    const canonCenterZ = item.canonicalSlot.minZ + canonSize.z / 2;
    const canonWorldCenter = transformCanonicalPoint(canonCenterX, canonCenterZ, bxf);

    const curCenter = new THREE.Vector3();
    tmpBox.getCenter(curCenter);
    const shiftX = canonWorldCenter[0] - curCenter.x;
    const shiftZ = canonWorldCenter[1] - curCenter.z;

    for (const grp of [uArch, uFurn, uCeil]) {
      grp.rotation.y = rotY;
      grp.position.set(shiftX, 0, shiftZ);
      grp.updateMatrixWorld(true);
    }

    targets.archGroup.add(uArch);
    targets.furnitureGroup.add(uFurn);
    targets.ceilingGroup.add(uCeil);

    const finalBox = new THREE.Box3().setFromObject(uArch);
    floorBox.union(finalBox);

    const center = new THREE.Vector3();
    finalBox.getCenter(center);
    const size = new THREE.Vector3();
    finalBox.getSize(size);

    // Clickable subtle highlight border / pick slab for selecting an apartment from the 3D floor view
    const isFocused = item.unit.id === focusUnitId;
    const pickMat = new THREE.MeshBasicMaterial({
      color: isFocused ? 0xf59e0b : 0x38bdf8,
      transparent: true,
      opacity: isFocused ? 0.14 : 0.0,
      depthWrite: false,
    });
    const pickMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(Math.max(1, size.x - 0.3), Math.max(1, size.z - 0.3)),
      pickMat,
    );
    pickMesh.rotation.x = -Math.PI / 2;
    pickMesh.position.set(center.x, 0.035, center.z);
    pickMesh.userData = { floorUnitId: item.unit.id };
    targets.archGroup.add(pickMesh);
    unitPickMeshes.push(pickMesh);

    labels.push({
      unit: item.unit,
      pos: new THREE.Vector3(center.x, 2.9, center.z),
    });

    // Quick-teleport entry per apartment on this floor!
    const roomCamX = center.x;
    const roomCamZ = center.z;
    rooms.push({
      id: item.unit.id,
      name: `Apt ${item.unit.apt} (${item.unit.rooms}r)`,
      dim: `${item.unit.area} m²`,
      x: center.x,
      yp: -center.z,
      cam: [roomCamX, 1.6, roomCamZ],
      look: [center.x, 1.2, center.z - 3],
      quick: true,
    });

    if (isFocused) {
      focusCenter.copy(center);
      hasFocus = true;
    }
  }

  // Fallback if floor had no modelled units
  if (floorBox.isEmpty()) {
    floorBox.set(new THREE.Vector3(-12, 0, -12), new THREE.Vector3(12, 3, 12));
  }

  const floorCenter = new THREE.Vector3();
  floorBox.getCenter(floorCenter);
  const floorSize = new THREE.Vector3();
  floorBox.getSize(floorSize);
  const span = Math.max(floorSize.x, floorSize.z, 18);

  const [lobbyX, lobbyZ] = transformCanonicalPoint(core.lobbyStart[0], core.lobbyStart[1], bxf);
  const fpsX = hasFocus ? focusCenter.x : lobbyX;
  const fpsZ = hasFocus ? focusCenter.z : lobbyZ;

  const view: MappedView = {
    center: { x: floorCenter.x, yp: -floorCenter.z },
    dollhouseCam: [floorCenter.x + span * 0.72, span * 0.92, floorCenter.z + span * 0.72],
    topdownY: span * 1.32,
    fpsStart: [fpsX, 1.6, fpsZ],
    rooms,
  };

  const unitsSummary: FloorUnitSummary[] = unitsOnFloor
    .slice()
    .sort((a, b) => a.apt - b.apt)
    .map((u) => ({
      id: u.id,
      apt: u.apt,
      rooms: u.rooms,
      type: u.type,
      hasModel: Boolean(u.m),
    }));

  return { view, labels, unitsSummary, unitPickMeshes };
}

const canonicalBoxCache = new Map<string, THREE.Box3>();

function getCanonicalUnitBox(baseId: string, mats: MaterialPalette): THREE.Box3 {
  const cached = canonicalBoxCache.get(baseId);
  if (cached) return cached.clone();
  const apt = APARTMENTS[baseId];
  const g = new THREE.Group();
  const dummy = new THREE.Group();
  const api = createBuilderApi(
    { archGroup: g, furnitureGroup: dummy, ceilingGroup: dummy },
    mats,
    apt.transform,
  );
  apt.build(api, mats);
  g.rotation.y = THREE.MathUtils.degToRad(apt.transform.northDeg ?? 0);
  g.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(g);
  // Dispose temporary meshes
  g.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).geometry.dispose();
  });
  dummy.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).geometry.dispose();
  });
  canonicalBoxCache.set(baseId, box);
  return box.clone();
}

export { pz };
