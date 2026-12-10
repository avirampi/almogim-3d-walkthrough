import * as THREE from 'three';
import {
  distanceToLocalRoad,
  NEOT_NAVON_ROADS,
  SAMMY_OFER_STADIUM,
  SITE_GARAGE_RAMPS,
  SITE_PARKING_LOTS,
} from '../data/neighborhoodData';
import { NEOT_NAVON_ASPHALT } from '../data/neotNavonPaving';
import { CONTEXT_BLOCKS, NEOT_NAVON_MASSING } from '../domain/neotNavon';
import type { BuildingDef } from '../types/site';

interface HighwayCar {
  wx: number;
  wy: number;
  dir: 1 | -1; // +1 Northbound, -1 Southbound
  speed: number;
  colorHex: number;
}

/** Fast conservative point-in-building check (site x East, y North coords). */
function nearBuilding(wx: number, wy: number, buildings: BuildingDef[], pad: number): boolean {
  for (const b of buildings) {
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const [px, py] of b.poly) {
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    if (wx >= minX - pad && wx <= maxX + pad && wy >= minY - pad && wy <= maxY + pad) {
      return true;
    }
  }
  return false;
}

function nearNeighbor(wx: number, wy: number, pad: number): boolean {
  for (const nb of CONTEXT_BLOCKS) {
    if (Math.abs(wx - nb.cx) < nb.w / 2 + pad && Math.abs(wy - nb.cy) < nb.d / 2 + pad) {
      return true;
    }
  }
  for (const m of NEOT_NAVON_MASSING) {
    const xs = m.poly.map((p) => p[0]);
    const ys = m.poly.map((p) => p[1]);
    if (
      wx > Math.min(...xs) - pad &&
      wx < Math.max(...xs) + pad &&
      wy > Math.min(...ys) - pad &&
      wy < Math.max(...ys) + pad
    ) {
      return true;
    }
  }
  return false;
}

/** Asphalt traced from the neighbourhood map, with bounding boxes so most points skip the polygon test. */
const ASPHALT_INDEX = NEOT_NAVON_ASPHALT.map((poly) => {
  const xs = poly[0].map((p) => p[0]);
  const ys = poly[0].map((p) => p[1]);
  return { poly, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
});

function insideRing(x: number, y: number, ring: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** On a street, driveway or parking court of the neighbourhood map (outer ring minus its holes). */
export function onNeotNavonAsphalt(wx: number, wy: number): boolean {
  for (const a of ASPHALT_INDEX) {
    if (wx < a.x0 || wx > a.x1 || wy < a.y0 || wy > a.y1) continue;
    if (!insideRing(wx, wy, a.poly[0])) continue;
    if (!a.poly.slice(1).some((h) => insideRing(wx, wy, h))) return true;
  }
  return false;
}

function onCoreRoadOrParking(wx: number, wy: number): boolean {
  if (onNeotNavonAsphalt(wx, wy)) return true;
  // Neot Navon streets (zoning plan 304-0086512) and the roads leading out of it
  for (const r of NEOT_NAVON_ROADS) if (distanceToLocalRoad(wx, wy, r) < r.w / 2 + 4) return true;
  if (Math.abs(wx - 344) < 18) return true;  // Route 11 (Carmel Foothills)
  // Sammy Ofer Stadium & surrounding plaza/parking
  if (
    Math.abs(wx - SAMMY_OFER_STADIUM.cx) < SAMMY_OFER_STADIUM.w / 2 + 65 &&
    Math.abs(wy - SAMMY_OFER_STADIUM.cy) < SAMMY_OFER_STADIUM.d / 2 + 85
  ) {
    return true;
  }
  // Coastal transport corridors & beach sand (true 1:1 Haifa scale)
  if (Math.abs(wx + 560) < 22) return true;  // Highway 4
  if (Math.abs(wx + 790) < 11) return true;  // MATAM / Kfar Samir / Kfar Galim spine
  if (Math.abs(wy - 198) < 10 && wx < -560 && wx > -1165) return true; // Coastal E-W connector S
  if (Math.abs(wy - 510) < 11 && wx < -560 && wx > -1165) return true; // Coastal E-W connector N
  if (Math.abs(wy - 880) < 10 && wx < -560 && wx > -1165) return true; // Coastal E-W connector MATAM N
  if (Math.abs(wx + 1080) < 20) return true; // Highway 2 (Coastal Road)
  if (Math.abs(wx + 1127) < 12) return true; // Haifa Coastal Railway
  if (Math.abs(wx + 1165) < 11) return true; // David Elazar Blvd
  if (wx < -1225) return true;               // Beach boardwalk, sand & Mediterranean Sea
  // Kfar Galim soccer fields & Central Park lake
  if (wx > -990 && wx < -615 && wy > -530 && wy < -390) return true;
  if (Math.hypot(wx + 235, wy - 316) < 28) return true;
  // Parking entrance driveways
  if (wx >= -129 && wx <= -104 && Math.abs(wy - 95) < 7) return true;
  if (wx >= 102 && wx <= 129 && Math.abs(wy + 34) < 7) return true;
  // Keep clear of all 5 project surface parking lots
  for (const lot of SITE_PARKING_LOTS) {
    if (Math.abs(wx - lot.cx) < lot.w / 2 + 3.0 && Math.abs(wy - lot.cy) < lot.d / 2 + 3.0) {
      return true;
    }
  }
  // Keep clear of all 3 underground garage ramps
  for (const r of SITE_GARAGE_RAMPS) {
    const isNS = r.descendDir === 'N' || r.descendDir === 'S';
    const hw = (isNS ? r.w : r.len) / 2 + 3.2;
    const hd = (isNS ? r.len : r.w) / 2 + 3.2;
    if (Math.abs(wx - r.cx) < hw && Math.abs(wy - r.cy) < hd) return true;
  }
  // Keep SW shade-sail playground clear
  if (Math.hypot(wx + 68, wy + 84) < 20) return true;
  return false;
}

/**
 * Builds rich, GPU-batched (`InstancedMesh`) Mediterranean street life & coastal planting:
 *   - Multi-lobe Mediterranean Stone Pines / Olives (including parking-lot planter islands!)
 *   - Tall Slender Israeli Cypresses
 *   - Coastal Date Palms (along Dado Beach Promenade, Yitzhak Navon Blvd & courtyards)
 *   - Courtyard flowering hedges & shrubs
 *   - Parked sedans/SUVs across ALL 5 surface parking lots (`parkedCarsGroup`)
 *   - Live gliding Highway 4 & Highway 2 traffic + Israel Railways coastal train
 *   - Street lamps, wooden courtyard pergolas, park benches & SW playground set
 */
export function buildSiteLandscapeProps(
  buildings: BuildingDef[],
  ownedGeos: THREE.BufferGeometry[],
  ownedMats: THREE.Material[],
): { group: THREE.Group; parkedCarsGroup: THREE.Group; update: (dt: number) => void } {
  const group = new THREE.Group();
  const parkedCarsGroup = new THREE.Group();

  // Deterministic PRNG for identical layout across reloads
  let seed = 218107;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };

  // --- 1. Collect Multi-Species Tree Positions ---
  const pineSpots: [number, number, number][] = [];
  const cypressSpots: [number, number, number][] = [];
  const palmSpots: [number, number, number][] = [];
  const shrubSpots: [number, number, number][] = [];

  const canPlant = (wx: number, wy: number, pad = 6.5) =>
    !nearBuilding(wx, wy, buildings, pad) && !nearNeighbor(wx, wy, 4.5) && !onCoreRoadOrParking(wx, wy);

  // Plant real 3D shade trees inside the landscaped planter islands of the two double-row parking lots!
  for (const lot of SITE_PARKING_LOTS) {
    if (lot.layout !== 'double-ew') continue;
    const cols = Math.max(10, Math.round(lot.stalls / 2));
    const stallW = lot.w / cols;
    const startX = lot.cx - lot.w / 2;
    for (const ic of [Math.floor(cols * 0.35), Math.floor(cols * 0.70)]) {
      const ix = startX + (ic + 0.5) * stallW;
      const iy = lot.cy + lot.d * 0.33;
      pineSpots.push([ix, iy, 0.72]);
    }
  }

  // Line N–S green bike promenade between Plot 211 & Plot 214
  for (let wy = -80; wy <= 92; wy += 12) {
    const lx = -10 + (rand() - 0.5) * 3;
    const rx = 10 + (rand() - 0.5) * 3;
    if (canPlant(lx, wy, 6.2)) pineSpots.push([lx, wy, 0.95 + rand() * 0.45]);
    if (canPlant(rx, wy + 5, 6.2)) {
      if (rand() < 0.35) cypressSpots.push([rx, wy + 5, 0.9 + rand() * 0.35]);
      else pineSpots.push([rx, wy + 5, 0.9 + rand() * 0.45]);
    }
  }

  // Coastal Date Palms lining Yitzhak Navon Blvd (south kerb), Dado Beach Promenade (wx = -1232) & courtyard plazas!
  for (let wx = -390; wx <= 320; wx += 22) {
    const wy = 206;
    if (canPlant(wx, wy, 5.0)) palmSpots.push([wx, wy, 0.95 + rand() * 0.28]);
  }
  for (let wy = -380; wy <= 720; wy += 28) {
    if (!nearNeighbor(-1232, wy, 4.0)) {
      palmSpots.push([-1232, wy, 1.08 + rand() * 0.28]);
    }
  }
  const accentPalms: [number, number][] = [
    [-82, 18], [-48, 18], [-66, 36], [-66, 2],
    [40, 35], [58, 18], [86, -15], [48, -50], [84, -50],
  ];
  for (const [px, py] of accentPalms) {
    if (canPlant(px, py, 5.0)) palmSpots.push([px, py, 0.95 + rand() * 0.25]);
  }

  // SW Neighborhood Park groves
  for (let i = 0; i < 40; i++) {
    const wx = -116 + rand() * 100;
    const wy = -82 + rand() * 56; // park strip between Plot 211 (-20) and Plot 228 (-86)
    if (canPlant(wx, wy, 6.2)) {
      if (rand() < 0.22) cypressSpots.push([wx, wy, 0.85 + rand() * 0.45]);
      else pineSpots.push([wx, wy, 0.9 + rand() * 0.65]);
    }
  }

  // Courtyards inside Plots 211, 214, 215
  for (let i = 0; i < 64; i++) {
    const wx = -108 + rand() * 216;
    const wy = -82 + rand() * 167;
    if (Math.hypot(wx + 66, wy - 18) < 14) continue;
    if (canPlant(wx, wy, 6.2)) {
      if (rand() < 0.25) cypressSpots.push([wx, wy, 0.8 + rand() * 0.4]);
      else pineSpots.push([wx, wy, 0.82 + rand() * 0.55]);
    }
  }

  // Lush tree canopy weaving around Neot Navon & Neot Peres (Central Park + Stadium promenade + blocks!)
  for (let i = 0; i < 240; i++) {
    const wx = -465 + rand() * 760;
    const wy = -230 + rand() * 1450;
    if (Math.abs(wx) < 120 && wy > -84 && wy < 115) continue;
    if (canPlant(wx, wy, 6.8)) {
      if (rand() < 0.28) cypressSpots.push([wx, wy, 0.95 + rand() * 0.5]);
      else pineSpots.push([wx, wy, 1.05 + rand() * 0.7]);
    }
  }

  // Neot Peres Central Park dedicated shady grove facing Sammy Ofer Stadium
  for (let i = 0; i < 36; i++) {
    const wx = -102 + rand() * 84;
    const wy = 732 + rand() * 280;
    if (Math.hypot(wx + 58, wy - 880) < 20) continue;
    if (canPlant(wx, wy, 5.5)) {
      if (rand() < 0.25) palmSpots.push([wx, wy, 0.98 + rand() * 0.25]);
      else pineSpots.push([wx, wy, 0.95 + rand() * 0.55]);
    }
  }

  // Coastal green belt trees in Kfar Galim, Kfar Samir & around MATAM (between Hwy 4 -560 & Hwy 2 -1080)
  for (let i = 0; i < 185; i++) {
    const wx = -1030 + rand() * 510;
    const wy = -520 + rand() * 1580;
    if (canPlant(wx, wy, 7.5)) {
      if (rand() < 0.36) cypressSpots.push([wx, wy, 1.0 + rand() * 0.5]);
      else pineSpots.push([wx, wy, 1.08 + rand() * 0.68]);
    }
  }

  // Wooded Mount Carmel foothills pine clusters rising cleanly east of Route 11 (wx >= 370)
  for (let i = 0; i < 125; i++) {
    const wx = 370 + rand() * 260;
    const wy = -380 + rand() * 1480;
    pineSpots.push([wx, wy, 1.35 + rand() * 0.9]);
  }

  // Low courtyard hedges & flowering garden shrubs
  for (let i = 0; i < 85; i++) {
    const wx = -108 + rand() * 216;
    const wy = -82 + rand() * 167;
    if (canPlant(wx, wy, 4.4)) {
      shrubSpots.push([wx, wy, 0.75 + rand() * 0.55]);
    }
  }

  // --- Build Multi-Lobe Mediterranean Stone Pines / Olives ---
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6e513b, roughness: 0.94 });
  const whiteFoliageMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.86 });
  ownedMats.push(trunkMat, whiteFoliageMat);

  const pineTrunkGeo = new THREE.CylinderGeometry(0.24, 0.42, 3.2, 6);
  const pineLobeGeo = new THREE.DodecahedronGeometry(2.15, 1);
  ownedGeos.push(pineTrunkGeo, pineLobeGeo);

  const pineGreens = [0x3d7a34, 0x4b8a3c, 0x5c9945, 0x346b2e, 0x6aa34e];
  const pineTrunks = new THREE.InstancedMesh(pineTrunkGeo, trunkMat, pineSpots.length);
  const pineLobes = new THREE.InstancedMesh(pineLobeGeo, whiteFoliageMat, pineSpots.length * 3);
  pineTrunks.castShadow = true;
  pineLobes.castShadow = true;
  pineLobes.receiveShadow = true;

  const lobeOffsets: [number, number, number, number][] = [
    [0, 4.35, 0, 1.08],
    [1.15, 3.65, 0.85, 0.78],
    [-1.05, 3.75, -0.75, 0.74],
  ];
  let lobeIdx = 0;
  for (let i = 0; i < pineSpots.length; i++) {
    const [wx, wy, s] = pineSpots[i];
    const rotY = rand() * Math.PI * 2;
    const tCarmel = wx > 355 ? Math.max(0, (wx - 355) / 760) : 0;
    const baseElev = tCarmel > 0 ? Math.pow(tCarmel, 1.55) * 185 : 0;
    dummy.position.set(wx, baseElev + 1.55 * s, -wy);
    dummy.rotation.set(0, rotY, 0);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    pineTrunks.setMatrixAt(i, dummy.matrix);

    const cos = Math.cos(rotY);
    const sin = Math.sin(rotY);
    for (let k = 0; k < 3; k++) {
      const [ox, oy, oz, ls] = lobeOffsets[k];
      const rx = ox * cos - oz * sin;
      const rz = ox * sin + oz * cos;
      dummy.position.set(wx + rx * s, baseElev + oy * s, -wy + rz * s);
      dummy.rotation.set(rand() * 0.4, rotY + k * 2.1, rand() * 0.4);
      dummy.scale.set(s * ls * 1.12, s * ls * 0.78, s * ls * 1.08);
      dummy.updateMatrix();
      pineLobes.setMatrixAt(lobeIdx, dummy.matrix);
      pineLobes.setColorAt(lobeIdx, col.setHex(pineGreens[(i + k) % pineGreens.length]));
      lobeIdx++;
    }
  }
  pineTrunks.instanceMatrix.needsUpdate = true;
  pineLobes.instanceMatrix.needsUpdate = true;
  if (pineLobes.instanceColor) pineLobes.instanceColor.needsUpdate = true;
  group.add(pineTrunks, pineLobes);

  // --- Build Tall Slender Israeli Cypresses ---
  if (cypressSpots.length > 0) {
    const cypTrunkGeo = new THREE.CylinderGeometry(0.18, 0.28, 2.0, 5);
    const cypConeGeo = new THREE.ConeGeometry(1.35, 8.2, 7);
    const cypMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
    ownedGeos.push(cypTrunkGeo, cypConeGeo);
    ownedMats.push(cypMat);

    const cypTrunks = new THREE.InstancedMesh(cypTrunkGeo, trunkMat, cypressSpots.length);
    const cypCrowns = new THREE.InstancedMesh(cypConeGeo, cypMat, cypressSpots.length);
    cypCrowns.castShadow = true;
    cypCrowns.receiveShadow = true;
    const cypGreens = [0x265429, 0x2f6331, 0x214a25];
    for (let i = 0; i < cypressSpots.length; i++) {
      const [wx, wy, s] = cypressSpots[i];
      dummy.position.set(wx, 1.0 * s, -wy);
      dummy.rotation.set(0, rand() * Math.PI, 0);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      cypTrunks.setMatrixAt(i, dummy.matrix);

      dummy.position.set(wx, 5.2 * s, -wy);
      dummy.scale.set(s, s * (0.95 + rand() * 0.25), s);
      dummy.updateMatrix();
      cypCrowns.setMatrixAt(i, dummy.matrix);
      cypCrowns.setColorAt(i, col.setHex(cypGreens[i % cypGreens.length]));
    }
    cypTrunks.instanceMatrix.needsUpdate = true;
    cypCrowns.instanceMatrix.needsUpdate = true;
    if (cypCrowns.instanceColor) cypCrowns.instanceColor.needsUpdate = true;
    group.add(cypTrunks, cypCrowns);
  }

  // --- Build Coastal Date Palms ---
  if (palmSpots.length > 0) {
    const palmTrunkGeo = new THREE.CylinderGeometry(0.22, 0.36, 7.6, 7);
    const frondGeo = new THREE.BoxGeometry(0.55, 0.1, 3.2);
    frondGeo.translate(0, 0, 1.55);
    const palmBarkMat = new THREE.MeshStandardMaterial({ color: 0x8a6d53, roughness: 0.95 });
    const palmLeafMat = new THREE.MeshStandardMaterial({ color: 0x4d8a3b, roughness: 0.8 });
    ownedGeos.push(palmTrunkGeo, frondGeo);
    ownedMats.push(palmBarkMat, palmLeafMat);

    const palmTrunks = new THREE.InstancedMesh(palmTrunkGeo, palmBarkMat, palmSpots.length);
    const palmFronds = new THREE.InstancedMesh(frondGeo, palmLeafMat, palmSpots.length * 6);
    palmTrunks.castShadow = true;
    palmFronds.castShadow = true;

    let fIdx = 0;
    for (let i = 0; i < palmSpots.length; i++) {
      const [wx, wy, s] = palmSpots[i];
      const yaw = rand() * Math.PI * 2;
      dummy.position.set(wx, 3.8 * s, -wy);
      dummy.rotation.set(0.03, yaw, 0.02);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      palmTrunks.setMatrixAt(i, dummy.matrix);

      for (let k = 0; k < 6; k++) {
        const a = yaw + (k / 6) * Math.PI * 2;
        dummy.position.set(wx, 7.45 * s, -wy);
        dummy.rotation.set(0.32 + (k % 2) * 0.12, a, 0, 'YXZ');
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        palmFronds.setMatrixAt(fIdx++, dummy.matrix);
      }
    }
    palmTrunks.instanceMatrix.needsUpdate = true;
    palmFronds.instanceMatrix.needsUpdate = true;
    group.add(palmTrunks, palmFronds);
  }

  // --- Build Courtyard Shrubs & Flowering Hedges ---
  if (shrubSpots.length > 0) {
    const shrubGeo = new THREE.DodecahedronGeometry(0.95, 1);
    const shrubMesh = new THREE.InstancedMesh(shrubGeo, whiteFoliageMat, shrubSpots.length);
    ownedGeos.push(shrubGeo);
    shrubMesh.receiveShadow = true;
    const shrubColors = [0x4c8d3c, 0x5ea348, 0x3f7b34, 0x72a84b, 0x8ab556];
    for (let i = 0; i < shrubSpots.length; i++) {
      const [wx, wy, s] = shrubSpots[i];
      dummy.position.set(wx, 0.42 * s, -wy);
      dummy.rotation.set(0, rand() * Math.PI * 2, 0);
      dummy.scale.set(s * 1.25, s * 0.58, s * 1.15);
      dummy.updateMatrix();
      shrubMesh.setMatrixAt(i, dummy.matrix);
      shrubMesh.setColorAt(i, col.setHex(shrubColors[i % shrubColors.length]));
    }
    shrubMesh.instanceMatrix.needsUpdate = true;
    if (shrubMesh.instanceColor) shrubMesh.instanceColor.needsUpdate = true;
    group.add(shrubMesh);
  }

  // --- 2. Parked Cars Across ALL 6 Properly Scaled Parking Lots (in `parkedCarsGroup`) ---
  const carPalette = [
    0xf8fafc, // Pearl White
    0xe2e8f0, // Silver
    0x64748b, // Metallic Grey
    0x1e293b, // Charcoal Black
    0x2563eb, // Deep Blue
    0xb91c1c, // Burgundy Red
    0xd6cbb8, // Champagne
  ];
  const parkedCars: { wx: number; wy: number; rotY: number; colorHex: number }[] = [];
  const pickCarColor = () => carPalette[Math.floor(rand() * carPalette.length)];

  for (const lot of SITE_PARKING_LOTS) {
    if (lot.layout === 'double-ew') {
      const cols = Math.max(10, Math.round(lot.stalls / 2));
      const stallW = lot.w / cols;
      const startX = lot.cx - lot.w / 2;
      const island1 = Math.floor(cols * 0.35);
      const island2 = Math.floor(cols * 0.70);
      for (let i = 0; i < cols; i++) {
        const sx = startX + (i + 0.5) * stallW;
        if (i !== island1 && i !== island2 && rand() < 0.70) {
          parkedCars.push({ wx: sx, wy: lot.cy + lot.d * 0.33, rotY: Math.PI / 2, colorHex: pickCarColor() });
        }
        if (rand() < 0.64) {
          parkedCars.push({ wx: sx, wy: lot.cy - lot.d * 0.33, rotY: -Math.PI / 2, colorHex: pickCarColor() });
        }
      }
    } else if (lot.layout === 'single-ns') {
      const stallH = lot.d / lot.stalls;
      const startY = lot.cy - lot.d / 2;
      for (let i = 0; i < lot.stalls; i++) {
        if (rand() < 0.62) {
          parkedCars.push({
            wx: lot.cx,
            wy: startY + (i + 0.5) * stallH,
            rotY: lot.cx > 0 ? 0 : Math.PI,
            colorHex: pickCarColor(),
          });
        }
      }
    } else {
      const stallW = lot.w / lot.stalls;
      const startX = lot.cx - lot.w / 2;
      for (let i = 0; i < lot.stalls; i++) {
        if (rand() < 0.64) {
          parkedCars.push({
            wx: startX + (i + 0.5) * stallW,
            wy: lot.cy,
            rotY: Math.PI / 2,
            colorHex: pickCarColor(),
          });
        }
      }
    }
  }

  const carBodyGeo = new THREE.BoxGeometry(4.2, 0.78, 1.82);
  const carCabinGeo = new THREE.BoxGeometry(2.2, 0.60, 1.54);
  const carBodyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.34, metalness: 0.35 });
  const carCabinMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.16, metalness: 0.6 });
  ownedGeos.push(carBodyGeo, carCabinGeo);
  ownedMats.push(carBodyMat, carCabinMat);

  if (parkedCars.length > 0) {
    const pBodies = new THREE.InstancedMesh(carBodyGeo, carBodyMat, parkedCars.length);
    const pCabins = new THREE.InstancedMesh(carCabinGeo, carCabinMat, parkedCars.length);
    pBodies.castShadow = true;
    pBodies.receiveShadow = true;
    pCabins.castShadow = true;
    for (let i = 0; i < parkedCars.length; i++) {
      const c = parkedCars[i];
      dummy.position.set(c.wx, 0.46, -c.wy);
      dummy.rotation.set(0, c.rotY, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      pBodies.setMatrixAt(i, dummy.matrix);
      pBodies.setColorAt(i, col.setHex(c.colorHex));
      dummy.position.set(c.wx - Math.cos(c.rotY) * 0.15, 1.08, -c.wy + Math.sin(c.rotY) * 0.15);
      dummy.updateMatrix();
      pCabins.setMatrixAt(i, dummy.matrix);
    }
    pBodies.instanceMatrix.needsUpdate = true;
    pCabins.instanceMatrix.needsUpdate = true;
    if (pBodies.instanceColor) pBodies.instanceColor.needsUpdate = true;
    parkedCarsGroup.add(pBodies, pCabins);
  }

  // --- 2b. Live Gliding Traffic on Highway 4 (-560), Highway 2 (-1080) & Boulevard ---
  const blvdCars: { wx: number; wy: number; rotY: number; colorHex: number }[] = [
    { wx: -210, wy: 213.6, rotY: 0, colorHex: pickCarColor() },
    { wx: -90,  wy: 213.6, rotY: 0, colorHex: pickCarColor() },
    { wx: -25,  wy: 213.6, rotY: 0, colorHex: pickCarColor() },
    { wx: 55,   wy: 213.6, rotY: 0, colorHex: pickCarColor() },
    { wx: 100,  wy: 218.4, rotY: Math.PI, colorHex: pickCarColor() },
    { wx: 15,   wy: 218.4, rotY: Math.PI, colorHex: pickCarColor() },
    { wx: -65,  wy: 218.4, rotY: Math.PI, colorHex: pickCarColor() },
    { wx: -230, wy: 218.4, rotY: Math.PI, colorHex: pickCarColor() },
  ];

  const highwayCars: HighwayCar[] = [];
  for (const hwyX of [-560, -1080]) {
    for (let i = 0; i < 20; i++) {
      const dir: 1 | -1 = i % 2 === 0 ? 1 : -1;
      const laneOffset = i % 4 < 2 ? -2.3 : 2.3;
      highwayCars.push({
        wx: hwyX + (dir === 1 ? 7.2 : -7.2) + laneOffset,
        wy: -820 + (i / 20) * 2040,
        dir,
        speed: hwyX === -1080 ? 26 + rand() * 10 : 19 + rand() * 9,
        colorHex: carPalette[i % carPalette.length],
      });
    }
  }

  const trafficBodies = new THREE.InstancedMesh(carBodyGeo, carBodyMat, blvdCars.length + highwayCars.length);
  const trafficCabins = new THREE.InstancedMesh(carCabinGeo, carCabinMat, blvdCars.length + highwayCars.length);
  trafficBodies.castShadow = true;
  trafficCabins.castShadow = true;

  for (let i = 0; i < blvdCars.length; i++) {
    const c = blvdCars[i];
    dummy.position.set(c.wx, 0.46, -c.wy);
    dummy.rotation.set(0, c.rotY, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    trafficBodies.setMatrixAt(i, dummy.matrix);
    trafficBodies.setColorAt(i, col.setHex(c.colorHex));
    dummy.position.set(c.wx - Math.cos(c.rotY) * 0.15, 1.08, -c.wy + Math.sin(c.rotY) * 0.15);
    dummy.updateMatrix();
    trafficCabins.setMatrixAt(i, dummy.matrix);
  }

  const syncHighwayCars = () => {
    for (let j = 0; j < highwayCars.length; j++) {
      const hc = highwayCars[j];
      const idx = blvdCars.length + j;
      const rotY = hc.dir === 1 ? Math.PI / 2 : -Math.PI / 2;
      dummy.position.set(hc.wx, 0.46, -hc.wy);
      dummy.rotation.set(0, rotY, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      trafficBodies.setMatrixAt(idx, dummy.matrix);
      trafficBodies.setColorAt(idx, col.setHex(hc.colorHex));
      dummy.position.set(hc.wx, 1.08, -hc.wy + hc.dir * 0.15);
      dummy.updateMatrix();
      trafficCabins.setMatrixAt(idx, dummy.matrix);
    }
    trafficBodies.instanceMatrix.needsUpdate = true;
    trafficCabins.instanceMatrix.needsUpdate = true;
    if (trafficBodies.instanceColor) trafficBodies.instanceColor.needsUpdate = true;
  };
  syncHighwayCars();
  group.add(trafficBodies, trafficCabins);

  // --- 2c. Live Gliding Israel Railways Double-Deck Coastal Train (wx = -1007.8) ---
  const trainGroup = new THREE.Group();
  const trainCarGeo = new THREE.BoxGeometry(3.1, 3.8, 17.5);
  const trainStripeGeo = new THREE.BoxGeometry(3.2, 0.85, 17.6);
  const trainBodyMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.35, metalness: 0.25 });
  const trainBlueMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.3, metalness: 0.35 });
  ownedGeos.push(trainCarGeo, trainStripeGeo);
  ownedMats.push(trainBodyMat, trainBlueMat);

  for (let c = 0; c < 4; c++) {
    const zOff = (c - 1.5) * 18.6;
    const car = new THREE.Mesh(trainCarGeo, trainBodyMat);
    car.position.set(0, 2.2, zOff);
    car.castShadow = true;
    const stripe = new THREE.Mesh(trainStripeGeo, trainBlueMat);
    stripe.position.set(0, 1.4, zOff);
    trainGroup.add(car, stripe);
  }
  let trainWy = -460;
  trainGroup.position.set(-1124.8, 0, -trainWy);
  group.add(trainGroup);

  // --- 3. Modern Street Lamps along Yitzhak Navon Blvd, Green Spine & SW Park ---
  const lampPts: [number, number, number][] = [];
  for (let wx = -390; wx <= 320; wx += 26) {
    lampPts.push([wx, 225, 0]);
  }
  for (let wy = -80; wy <= 98; wy += 24) {
    lampPts.push([4.2, wy, Math.PI / 2]);
  }
  for (const [wx, wy] of [[-96, -46], [-68, -36], [-40, -46], [-68, -74]] as [number, number][]) {
    lampPts.push([wx, wy, 0]);
  }

  const lampPoleGeo = new THREE.CylinderGeometry(0.08, 0.13, 5.8, 6);
  const lampHeadGeo = new THREE.BoxGeometry(1.15, 0.16, 0.32);
  const lampPoleMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.65 });
  const lampGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0xfde047,
    emissiveIntensity: 0.35,
    roughness: 0.2,
  });
  ownedGeos.push(lampPoleGeo, lampHeadGeo);
  ownedMats.push(lampPoleMat, lampGlowMat);

  const lampPoles = new THREE.InstancedMesh(lampPoleGeo, lampPoleMat, lampPts.length);
  const lampHeads = new THREE.InstancedMesh(lampHeadGeo, lampGlowMat, lampPts.length);
  lampPoles.castShadow = true;
  for (let i = 0; i < lampPts.length; i++) {
    const [wx, wy, yaw] = lampPts[i];
    dummy.position.set(wx, 2.9, -wy);
    dummy.rotation.set(0, yaw, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    lampPoles.setMatrixAt(i, dummy.matrix);
    dummy.position.set(wx, 5.82, -wy);
    dummy.updateMatrix();
    lampHeads.setMatrixAt(i, dummy.matrix);
  }
  lampPoles.instanceMatrix.needsUpdate = true;
  lampHeads.instanceMatrix.needsUpdate = true;
  group.add(lampPoles, lampHeads);

  // --- 4. Courtyard Wooden Pergolas, Park Benches & SW Park Climbing Set ---
  const matCedar = new THREE.MeshStandardMaterial({ color: 0x9c6b43, roughness: 0.84 });
  const matPlayRed = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.5 });
  const matPlayBlue = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.5 });
  const matPlayYellow = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.5 });
  ownedMats.push(matCedar, matPlayRed, matPlayBlue, matPlayYellow);

  const pergolaPostsGeo = new THREE.BoxGeometry(0.24, 3.1, 0.24);
  const pergolaBeamGeo = new THREE.BoxGeometry(7.2, 0.22, 0.35);
  ownedGeos.push(pergolaPostsGeo, pergolaBeamGeo);

  const pergolas: [number, number, number][] = [
    [-66, 18, 0.25],
    [56, 18, -0.2],
  ];
  for (const [px, py, rot] of pergolas) {
    const pg = new THREE.Group();
    pg.position.set(px, 0, -py);
    pg.rotation.y = rot;
    for (const [ox, oz] of [[-3.1, -1.8], [3.1, -1.8], [-3.1, 1.8], [3.1, 1.8]] as [number, number][]) {
      const post = new THREE.Mesh(pergolaPostsGeo, matCedar);
      post.position.set(ox, 1.55, oz);
      post.castShadow = true;
      pg.add(post);
    }
    for (let z = -1.8; z <= 1.85; z += 0.6) {
      const beam = new THREE.Mesh(pergolaBeamGeo, matCedar);
      beam.position.set(0, 3.15, z);
      beam.castShadow = true;
      pg.add(beam);
    }
    group.add(pg);
  }

  const benchGeo = new THREE.BoxGeometry(2.1, 0.55, 0.65);
  ownedGeos.push(benchGeo);
  const benchPts: [number, number, number][] = [
    [-79, 18, Math.PI / 2], [-53, 18, Math.PI / 2], [-66, 31, 0], [-66, 5, 0],
    [-5, 45, Math.PI / 2], [-5, -5, Math.PI / 2], [-5, -55, Math.PI / 2],
    [-86, -48, 0.4], [-52, -48, -0.4], [-68, -70, 0],
  ];
  const benches = new THREE.InstancedMesh(benchGeo, matCedar, benchPts.length);
  benches.castShadow = true;
  for (let i = 0; i < benchPts.length; i++) {
    const [wx, wy, yaw] = benchPts[i];
    dummy.position.set(wx, 0.35, -wy);
    dummy.rotation.set(0, yaw, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    benches.setMatrixAt(i, dummy.matrix);
  }
  benches.instanceMatrix.needsUpdate = true;
  group.add(benches);

  const playGroup = new THREE.Group();
  playGroup.position.set(-68, 0, 54);
  const towerGeo = new THREE.BoxGeometry(2.4, 2.6, 2.4);
  const roofGeo = new THREE.ConeGeometry(2.0, 1.3, 4);
  const slideGeo = new THREE.BoxGeometry(0.85, 0.16, 3.4);
  ownedGeos.push(towerGeo, roofGeo, slideGeo);
  const pTower = new THREE.Mesh(towerGeo, matPlayYellow);
  pTower.position.set(-2.5, 1.3, 0);
  pTower.castShadow = true;
  const pRoof = new THREE.Mesh(roofGeo, matPlayRed);
  pRoof.position.set(-2.5, 3.25, 0);
  pRoof.rotation.y = Math.PI / 4;
  pRoof.castShadow = true;
  const pSlide = new THREE.Mesh(slideGeo, matPlayBlue);
  pSlide.position.set(-2.5, 1.2, 2.5);
  pSlide.rotation.x = 0.52;
  pSlide.castShadow = true;
  const pTower2 = new THREE.Mesh(towerGeo, matPlayBlue);
  pTower2.position.set(2.8, 1.1, -1.2);
  pTower2.scale.set(0.85, 0.85, 0.85);
  pTower2.castShadow = true;
  playGroup.add(pTower, pRoof, pSlide, pTower2);
  group.add(playGroup);

  const update = (dt: number) => {
    for (const hc of highwayCars) {
      hc.wy += hc.dir * hc.speed * dt;
      if (hc.wy > 1220) hc.wy = -820;
      if (hc.wy < -820) hc.wy = 1220;
    }
    syncHighwayCars();

    trainWy += 34 * dt;
    if (trainWy > 1180) trainWy = -840;
    trainGroup.position.z = -trainWy;
  };

  return { group, parkedCarsGroup, update };
}
