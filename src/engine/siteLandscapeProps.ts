import * as THREE from 'three';
import { NEIGHBOR_CONTEXT_BLOCKS } from '../data/neighborhoodData';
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
  for (const nb of NEIGHBOR_CONTEXT_BLOCKS) {
    if (Math.abs(wx - nb.cx) < nb.w / 2 + pad && Math.abs(wy - nb.cy) < nb.d / 2 + pad) {
      return true;
    }
  }
  return false;
}

function onCoreRoadOrBanner(wx: number, wy: number): boolean {
  // Perimeter avenues & Highway 4 corridor
  if (Math.abs(wy - 114) < 11) return true; // Neot Navon Blvd
  if (Math.abs(wy + 144) < 10) return true; // South perimeter road
  if (Math.abs(wx + 162) < 10) return true; // West collector
  if (Math.abs(wx - 162) < 10) return true; // East collector
  if (wx < -280 && wx > -385) return true;  // Highway 4 + rail corridor
  // Keep clear of surface parking bays
  if (Math.abs(wx + 98) < 33 && Math.abs(wy - 94) < 10) return true;
  if (Math.abs(wx - 84) < 32 && Math.abs(wy + 46) < 10) return true;
  // Keep clear of perimeter ground labels
  if (wy < -96 && wy > -124 && Math.abs(wx - 6) < 118) return true;
  if (wx < -134 && wx > -166 && Math.abs(wy - 32) < 96) return true;
  if (wy > 160 && wy < 186 && Math.abs(wx - 6) < 118) return true;
  if (wx > 142 && wx < 170 && Math.abs(wy - 32) < 96) return true;
  // Keep SW shade-sail playground clear
  if (Math.hypot(wx + 88, wy + 84) < 20) return true;
  return false;
}

/**
 * Builds rich, GPU-batched (`InstancedMesh`) Mediterranean street life & planting:
 *   - Multi-lobe Mediterranean Stone Pines / Olives
 *   - Tall Slender Israeli Cypresses
 *   - Coastal Date Palms (arched 6-frond crowns along Neot Navon Blvd & plazas)
 *   - Courtyard flowering hedges & shrubs
 *   - Parked sedans/SUVs in visitor bays + gently moving cars on Highway 4
 *   - Modern street lamps, wooden courtyard pergolas, park benches & SW playground set
 */
export function buildSiteLandscapeProps(
  buildings: BuildingDef[],
  ownedGeos: THREE.BufferGeometry[],
  ownedMats: THREE.Material[],
): { group: THREE.Group; update: (dt: number) => void } {
  const group = new THREE.Group();

  // Deterministic PRNG for identical layout across reloads
  let seed = 218107;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };

  // --- 1. Collect Multi-Species Tree Positions ---
  const pineSpots: [number, number, number][] = [];    // [wx, wy, scale]
  const cypressSpots: [number, number, number][] = []; // [wx, wy, scale]
  const palmSpots: [number, number, number][] = [];    // [wx, wy, scale]
  const shrubSpots: [number, number, number][] = [];   // [wx, wy, scale]

  const canPlant = (wx: number, wy: number, pad = 6.5) =>
    !nearBuilding(wx, wy, buildings, pad) && !nearNeighbor(wx, wy, 4.2) && !onCoreRoadOrBanner(wx, wy);

  // Line N–S green bike promenade between Plot 211 & Plot 214 with Stone Pines & Cypresses
  for (let wy = -102; wy <= 96; wy += 12) {
    const lx = -10 + (rand() - 0.5) * 3;
    const rx = 10 + (rand() - 0.5) * 3;
    if (canPlant(lx, wy, 6.2)) pineSpots.push([lx, wy, 0.95 + rand() * 0.45]);
    if (canPlant(rx, wy + 5, 6.2)) {
      if (rand() < 0.35) cypressSpots.push([rx, wy + 5, 0.9 + rand() * 0.35]);
      else pineSpots.push([rx, wy + 5, 0.9 + rand() * 0.45]);
    }
  }

  // Coastal Date Palms lining Neot Navon Blvd (north commercial boulevard) & courtyard plazas!
  for (let wx = -148; wx <= 148; wx += 22) {
    const wy = 103.5; // South sidewalk of Neot Navon Blvd
    if (!nearBuilding(wx, wy, buildings, 5.5) && Math.abs(wx + 98) > 31) {
      palmSpots.push([wx, wy, 0.95 + rand() * 0.28]);
    }
  }
  // Signature palms near Plot 211 circular lawn & Plot 214/215 entrances (well clear of parking bays!)
  const accentPalms: [number, number][] = [
    [-98, 22], [-58, 22], [-78, 42], [-78, 4],
    [48, 42], [68, 22], [104, -22], [58, -60], [102, -60],
  ];
  for (const [px, py] of accentPalms) {
    if (canPlant(px, py, 5.2)) palmSpots.push([px, py, 0.95 + rand() * 0.25]);
  }

  // SW Neighborhood Park groves (lush layered pines & occasional cypresses)
  for (let i = 0; i < 42; i++) {
    const wx = -150 + rand() * 138;
    const wy = -94 + rand() * 52;
    if (canPlant(wx, wy, 6.6)) {
      if (rand() < 0.22) cypressSpots.push([wx, wy, 0.85 + rand() * 0.45]);
      else pineSpots.push([wx, wy, 0.9 + rand() * 0.65]);
    }
  }

  // Courtyards inside Plots 211, 214, 215
  for (let i = 0; i < 75; i++) {
    const wx = -148 + rand() * 296;
    const wy = -94 + rand() * 195;
    if (Math.hypot(wx + 78, wy - 22) < 17) continue; // Keep Plot 211 circular lawn open
    if (canPlant(wx, wy, 6.8)) {
      if (rand() < 0.25) cypressSpots.push([wx, wy, 0.8 + rand() * 0.4]);
      else pineSpots.push([wx, wy, 0.82 + rand() * 0.55]);
    }
  }

  // Lush tree canopy weaving around the surrounding white Neot Navon blocks (like Almogim's aerial render)
  for (let i = 0; i < 120; i++) {
    const wx = -265 + rand() * 530;
    const wy = -235 + rand() * 445;
    if (Math.abs(wx) < 166 && wy > -145 && wy < 122) continue;
    if (canPlant(wx, wy, 7.0)) {
      if (rand() < 0.28) cypressSpots.push([wx, wy, 0.95 + rand() * 0.5]);
      else pineSpots.push([wx, wy, 1.05 + rand() * 0.7]);
    }
  }

  // Wooded Mount Carmel foothills pine clusters rising to the East
  for (let i = 0; i < 75; i++) {
    const wx = 265 + rand() * 180;
    const wy = -260 + rand() * 520;
    pineSpots.push([wx, wy, 1.3 + rand() * 0.9]);
  }

  // Low courtyard hedges & flowering garden shrubs hugging walkways & plazas
  for (let i = 0; i < 95; i++) {
    const wx = -142 + rand() * 284;
    const wy = -94 + rand() * 190;
    if (canPlant(wx, wy, 4.6)) {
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
    const baseElev = wx > 260 ? Math.max(0, (wx - 260) * 0.08) : 0; // Climb Carmel lower foothills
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

  // --- Build Coastal Date Palms (Slender Trunks + 6 Arched Fronds per Palm!) ---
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

  // --- 2. Human-Scale Parked Cars (Plot 211 North, Plot 215 North, Boulevard) + Highway 4 Traffic ---
  const carPalette = [
    0xf8fafc, // Pearl White (most common in Israel!)
    0xe2e8f0, // Silver
    0x64748b, // Metallic Grey
    0x1e293b, // Charcoal Black
    0x2563eb, // Deep Blue
    0xb91c1c, // Burgundy Red
    0xd6cbb8, // Champagne
  ];
  const parkedCars: { wx: number; wy: number; rotY: number; colorHex: number }[] = [];

  // Plot 211 North Visitor Parking Bay (cx=-98, cy=94, w=58, h=14)
  for (let wx = -123; wx <= -73; wx += 4.0) {
    if (rand() < 0.72) {
      parkedCars.push({ wx, wy: 97.6, rotY: Math.PI / 2, colorHex: carPalette[Math.floor(rand() * carPalette.length)] });
    }
    if (rand() < 0.65) {
      parkedCars.push({ wx, wy: 90.4, rotY: -Math.PI / 2, colorHex: carPalette[Math.floor(rand() * carPalette.length)] });
    }
  }
  // Plot 215 North Visitor Parking Bay (cx=84, cy=-46, w=56, h=14)
  for (let wx = 60; wx <= 108; wx += 4.0) {
    if (rand() < 0.72) {
      parkedCars.push({ wx, wy: -42.4, rotY: Math.PI / 2, colorHex: carPalette[Math.floor(rand() * carPalette.length)] });
    }
    if (rand() < 0.65) {
      parkedCars.push({ wx, wy: -49.6, rotY: -Math.PI / 2, colorHex: carPalette[Math.floor(rand() * carPalette.length)] });
    }
  }
  // A few cars driving along Neot Navon Blvd (wy = 111 & 117)
  for (const [wx, wy, rotY] of [
    [-90, 111.2, 0],
    [-25, 111.2, 0],
    [55, 111.2, 0],
    [110, 116.8, Math.PI],
    [15, 116.8, Math.PI],
    [-65, 116.8, Math.PI],
  ] as [number, number, number][]) {
    parkedCars.push({ wx, wy, rotY, colorHex: carPalette[Math.floor(rand() * carPalette.length)] });
  }

  // Live gliding cars on Highway 4 (Kvish 4, west corridor wx = -326 & -314)
  const highwayCars: HighwayCar[] = [];
  for (let i = 0; i < 14; i++) {
    const dir: 1 | -1 = i % 2 === 0 ? 1 : -1;
    const laneOffset = (i % 4 < 2 ? -2.2 : 2.2);
    highwayCars.push({
      wx: (dir === 1 ? -314 : -328) + laneOffset,
      wy: -440 + (i / 14) * 880,
      dir,
      speed: 18 + rand() * 9, // ~65-95 km/h smooth highway motion
      colorHex: carPalette[i % carPalette.length],
    });
  }

  const carBodyGeo = new THREE.BoxGeometry(4.3, 0.78, 1.85);
  const carCabinGeo = new THREE.BoxGeometry(2.25, 0.62, 1.56);
  const carBodyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.34, metalness: 0.35 });
  const carCabinMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.16, metalness: 0.6 });
  ownedGeos.push(carBodyGeo, carCabinGeo);
  ownedMats.push(carBodyMat, carCabinMat);

  const totalCars = parkedCars.length + highwayCars.length;
  const carBodies = new THREE.InstancedMesh(carBodyGeo, carBodyMat, totalCars);
  const carCabins = new THREE.InstancedMesh(carCabinGeo, carCabinMat, totalCars);
  carBodies.castShadow = true;
  carBodies.receiveShadow = true;
  carCabins.castShadow = true;

  for (let i = 0; i < parkedCars.length; i++) {
    const c = parkedCars[i];
    dummy.position.set(c.wx, 0.48, -c.wy);
    dummy.rotation.set(0, c.rotY, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    carBodies.setMatrixAt(i, dummy.matrix);
    carBodies.setColorAt(i, col.setHex(c.colorHex));

    dummy.position.set(c.wx - Math.cos(c.rotY) * 0.15, 1.12, -c.wy + Math.sin(c.rotY) * 0.15);
    dummy.updateMatrix();
    carCabins.setMatrixAt(i, dummy.matrix);
  }

  const syncHighwayCars = () => {
    for (let j = 0; j < highwayCars.length; j++) {
      const hc = highwayCars[j];
      const idx = parkedCars.length + j;
      const rotY = hc.dir === 1 ? Math.PI / 2 : -Math.PI / 2;
      dummy.position.set(hc.wx, 0.48, -hc.wy);
      dummy.rotation.set(0, rotY, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      carBodies.setMatrixAt(idx, dummy.matrix);
      carBodies.setColorAt(idx, col.setHex(hc.colorHex));

      dummy.position.set(hc.wx, 1.12, -hc.wy + hc.dir * 0.15);
      dummy.updateMatrix();
      carCabins.setMatrixAt(idx, dummy.matrix);
    }
    carBodies.instanceMatrix.needsUpdate = true;
    carCabins.instanceMatrix.needsUpdate = true;
    if (carBodies.instanceColor) carBodies.instanceColor.needsUpdate = true;
  };
  syncHighwayCars();
  group.add(carBodies, carCabins);

  // --- 3. Modern Street Lamps along Neot Navon Blvd, Green Spine & SW Park ---
  const lampPts: [number, number, number][] = []; // [wx, wy, yaw]
  for (let wx = -150; wx <= 150; wx += 26) {
    lampPts.push([wx, 114, 0]); // Central planted median of Neot Navon Blvd
  }
  for (let wy = -105; wy <= 95; wy += 24) {
    lampPts.push([4.5, wy, Math.PI / 2]); // Central N-S green promenade
  }
  for (const [wx, wy] of [[-120, -78], [-88, -64], [-56, -78], [-88, -104]] as [number, number][]) {
    lampPts.push([wx, wy, 0]); // SW Park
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

  // Two signature timber courtyard pergolas: Plot 211 central park & Plot 214 garden plaza
  const pergolas: [number, number, number][] = [
    [-78, 22, 0.25],
    [66, 20, -0.2],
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

  // Park benches around Plot 211 lawn, Green Spine & SW Park
  const benchGeo = new THREE.BoxGeometry(2.1, 0.55, 0.65);
  ownedGeos.push(benchGeo);
  const benchPts: [number, number, number][] = [
    [-93, 22, Math.PI / 2], [-63, 22, Math.PI / 2], [-78, 37, 0], [-78, 7, 0],
    [-6, 45, Math.PI / 2], [-6, -5, Math.PI / 2], [-6, -55, Math.PI / 2],
    [-106, -72, 0.4], [-72, -72, -0.4], [-88, -96, 0],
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

  // Colorful playground climbing tower & slide right under the SW radial shade-sail canopy (-88, -84)
  const playGroup = new THREE.Group();
  playGroup.position.set(-88, 0, 84);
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

  // Subtle live Highway 4 car gliding animation
  const update = (dt: number) => {
    for (const hc of highwayCars) {
      hc.wy += hc.dir * hc.speed * dt;
      if (hc.wy > 440) hc.wy = -440;
      if (hc.wy < -440) hc.wy = 440;
    }
    syncHighwayCars();
  };

  return { group, update };
}
