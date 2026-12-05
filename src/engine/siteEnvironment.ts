import * as THREE from 'three';
import { NEIGHBOR_CONTEXT_BLOCKS } from '../data/neighborhoodData';
import { FLOOR_H } from '../domain/explorer';
import type { BuildingDef, SiteMapMeta } from '../types/site';

/**
 * Generates crisp procedural architectural facade textures matching Schwartz-Besnosoff's
 * Shmurat Almogim renders: light Jerusalem-style limestone cladding, charcoal-slate accent
 * bands, recessed dark-aluminum windows with subtle sky reflections, and balcony glass strips.
 */
export function createArchitecturalFacadeTextures(): {
  lightFacade: THREE.CanvasTexture | null;
  darkFacade: THREE.CanvasTexture | null;
  dispose: () => void;
} {
  if (typeof document === 'undefined') {
    return { lightFacade: null, darkFacade: null, dispose: () => {} };
  }

  const makeFacade = (variant: 'light' | 'dark'): THREE.CanvasTexture | null => {
    const W = 512;
    const H = 256;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // Neutral light base so MeshStandardMaterial.color multiplication preserves filter/selection tints
    const isDark = variant === 'dark';
    ctx.fillStyle = isDark ? '#9aa0a8' : '#f4f1ea';
    ctx.fillRect(0, 0, W, H);

    // Subtle limestone / basalt ashlar stone coursing
    ctx.strokeStyle = isDark ? 'rgba(30, 41, 59, 0.24)' : 'rgba(120, 113, 100, 0.14)';
    ctx.lineWidth = 1;
    for (let y = 0; y < H; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
      const offset = (y / 32) % 2 === 0 ? 0 : 48;
      for (let x = offset; x < W; x += 96) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 32);
        ctx.stroke();
      }
    }

    // Crisp horizontal concrete floor-slab stringcourse at top & bottom of every storey
    ctx.fillStyle = isDark ? '#d8dde3' : '#ffffff';
    ctx.fillRect(0, 0, W, 18);
    ctx.fillRect(0, H - 14, W, 14);

    // Architectural window & balcony glass rhythm across facade (repeats cleanly every ~6.5 m)
    const bays = [
      { x: 24,  w: 112, y: 42, h: 174, balcony: true },  // Wide living-room sliding glass + balcony rail
      { x: 170, w: 58,  y: 52, h: 108, balcony: false }, // Bedroom window
      { x: 256, w: 58,  y: 52, h: 108, balcony: false }, // Bedroom window
      { x: 348, w: 122, y: 42, h: 174, balcony: true },  // Second balcony bay
    ];

    for (const bay of bays) {
      // Recessed window reveal shadow
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.fillRect(bay.x - 4, bay.y - 4, bay.w + 8, bay.h + 8);

      // Tinted architectural glass with subtle warm interior + sky gradient
      const g = ctx.createLinearGradient(bay.x, bay.y, bay.x + bay.w, bay.y + bay.h);
      g.addColorStop(0, '#476582');
      g.addColorStop(0.55, '#2b3f54');
      g.addColorStop(1, '#3b4f63');
      ctx.fillStyle = g;
      ctx.fillRect(bay.x, bay.y, bay.w, bay.h);

      // Subtle diagonal sky reflection glint
      ctx.fillStyle = 'rgba(224, 242, 254, 0.16)';
      ctx.beginPath();
      ctx.moveTo(bay.x, bay.y);
      ctx.lineTo(bay.x + bay.w * 0.55, bay.y);
      ctx.lineTo(bay.x, bay.y + bay.h * 0.65);
      ctx.closePath();
      ctx.fill();

      // Dark aluminum vertical mullion
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(bay.x + bay.w / 2 - 2, bay.y, 4, bay.h);

      // Tempered glass balcony railing across bottom 42% of balcony bays
      if (bay.balcony) {
        const railY = bay.y + bay.h * 0.56;
        ctx.fillStyle = 'rgba(186, 230, 253, 0.42)';
        ctx.fillRect(bay.x - 4, railY, bay.w + 8, bay.h * 0.44 + 4);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(bay.x - 4, railY, bay.w + 8, 5); // Top aluminum handrail
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    // ExtrudeGeometry wall UVs are in world metres: repeat horizontally every 9.5 m, vertically every floor
    tex.repeat.set(1 / 9.5, 1 / FLOOR_H);
    return tex;
  };

  const lightFacade = makeFacade('light');
  const darkFacade = makeFacade('dark');

  return {
    lightFacade,
    darkFacade,
    dispose: () => {
      lightFacade?.dispose();
      darkFacade?.dispose();
    },
  };
}

/** Point-in-polygon check (2D site coordinates) so trees never spawn inside buildings. */
function pointInPoly(x: number, y: number, poly: [number, number][], pad = 0): boolean {
  // Fast bbox reject first
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const [px, py] of poly) {
    if (px < minX) minX = px;
    if (px > maxX) maxX = px;
    if (py < minY) minY = py;
    if (py > maxY) maxY = py;
  }
  if (x < minX - pad || x > maxX + pad || y < minY - pad || y > maxY + pad) return false;
  if (pad > 0) return true; // Conservative padding around building footprints
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

/**
 * Generates an architectural landscape site-plan ground texture inspired directly by
 * Almogim's official Plot Map (`מפת-מגרשים`) & Neot Navon Masterplan (`מפת-שכונה`):
 *   - Plot 211 signature circular central lawn & stone walkways
 *   - Winding N–S green promenade + red bike lane between Plots 211 and 214
 *   - Plot 214 curved courtyard paths
 *   - SW Neighborhood Park (playground + outdoor fitness)
 *   - Visitor parking bays & surrounding Neot Navon avenues
 *   - Haifa geographic direction banners
 */
export function createDetailedSiteGroundTexture(
  buildings: BuildingDef[],
  siteMap: SiteMapMeta,
): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const W = 2048;
  const H = Math.round((W * siteMap.h) / siteMap.w);
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Lush Mediterranean meadow green base
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, '#8db36e');
  grad.addColorStop(0.5, '#96ba78');
  grad.addColorStop(1, '#84aa66');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  const toPx = (wx: number, wy: number): [number, number] => [
    ((wx - (siteMap.cx - siteMap.w / 2)) / siteMap.w) * W,
    ((siteMap.cy + siteMap.h / 2 - wy) / siteMap.h) * H,
  ];
  const mToPx = W / siteMap.w;

  // Subtle mowed lawn striping texture
  ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
  for (let y = 0; y < H; y += 22) {
    ctx.fillRect(0, y, W, 11);
  }

  // Surrounding Neot Navon perimeter avenues (asphalt + sidewalks)
  const drawRoad = (x1: number, y1: number, x2: number, y2: number, widthM: number) => {
    const [px1, py1] = toPx(x1, y1);
    const [px2, py2] = toPx(x2, y2);
    // Sidewalk border
    ctx.strokeStyle = '#d6d3cb';
    ctx.lineWidth = (widthM + 3.5) * mToPx;
    ctx.lineCap = 'butt';
    ctx.beginPath();
    ctx.moveTo(px1, py1);
    ctx.lineTo(px2, py2);
    ctx.stroke();
    // Dark asphalt
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = widthM * mToPx;
    ctx.beginPath();
    ctx.moveTo(px1, py1);
    ctx.lineTo(px2, py2);
    ctx.stroke();
    // Dashed lane divider
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.55)';
    ctx.lineWidth = 2;
    ctx.setLineDash([16, 14]);
    ctx.beginPath();
    ctx.moveTo(px1, py1);
    ctx.lineTo(px2, py2);
    ctx.stroke();
    ctx.setLineDash([]);
  };

  drawRoad(-200, 114, 210, 114, 12);   // North commercial avenue
  drawRoad(-162, 130, -162, -160, 11); // West N-S collector road
  drawRoad(162, 130, 162, -160, 11);   // East road toward Carmel
  drawRoad(-200, -144, 210, -144, 11); // South perimeter road

  // Visitor surface parking bays (matching plot_map_p1.png: North of A1/B6 & North of Plot 215)
  const drawParkingBay = (wx: number, wy: number, wM: number, hM: number) => {
    const [x, y] = toPx(wx - wM / 2, wy + hM / 2);
    const pw = wM * mToPx;
    const ph = hM * mToPx;
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.roundRect(x, y, pw, ph, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(241, 245, 249, 0.5)';
    ctx.lineWidth = 1.5;
    const cols = Math.max(4, Math.floor(wM / 3.2));
    for (let i = 1; i < cols; i++) {
      const lx = x + (pw * i) / cols;
      ctx.beginPath();
      ctx.moveTo(lx, y + 3);
      ctx.lineTo(lx, y + ph * 0.36);
      ctx.moveTo(lx, y + ph - 3);
      ctx.lineTo(lx, y + ph * 0.64);
      ctx.stroke();
    }
  };
  drawParkingBay(-98, 94, 58, 14); // North of A1/B6
  drawParkingBay(84, -46, 56, 14); // Between B9/B8 and Plot 215

  // Warm limestone pedestrian promenades inside Plot 211, Plot 214, Plot 215 & SW Park
  const drawPath = (pts: [number, number][], widthM: number, color = '#ded8c8') => {
    ctx.strokeStyle = color;
    ctx.lineWidth = widthM * mToPx;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    pts.forEach(([wx, wy], i) => {
      const [px, py] = toPx(wx, wy);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
  };

  // Plot 211 courtyard loop & spokes (A1, B6, B5, B4, C3, B2)
  drawPath([[-112, 55], [-80, 50], [-42, 42], [-42, -5], [-82, -18], [-112, -10], [-112, 55]], 7.5);
  // Signature Plot 211 central circular lawn
  const [c211x, c211y] = toPx(-78, 22);
  ctx.fillStyle = '#ddd7c7';
  ctx.beginPath();
  ctx.arc(c211x, c211y, 24 * mToPx, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5c9142';
  ctx.beginPath();
  ctx.arc(c211x, c211y, 17 * mToPx, 0, Math.PI * 2);
  ctx.fill();

  // Plot 214 courtyard walkways (B12, A7, B8, B9, B10, C11)
  drawPath([[34, 62], [68, 52], [95, 25], [88, -14], [48, -22], [38, 22], [34, 62]], 7.0);
  drawPath([[52, 22], [110, 22]], 6.0);

  // Plot 215 courtyard walkway (D13, C14, D15)
  drawPath([[32, -62], [122, -62]], 7.0);
  drawPath([[78, -62], [78, -82]], 6.0);

  // Signature winding N-S green promenade + red bike lane between Plot 211 and Plot 214!
  const spinePts: [number, number][] = [
    [-2, 102], [-6, 62], [2, 20], [-4, -28], [0, -76], [-2, -135],
  ];
  drawPath(spinePts, 9.5, '#e6e1d3');
  drawPath(
    spinePts.map(([x, y]) => [x + 2.6, y]),
    2.6,
    '#d9776c', // signature terracotta-red Haifa bike lane from plot_map_p1.png!
  );

  // SW Neighborhood Park (directly South of B2, C3, B4) — playground plaza + curved paths + bike trail
  const [parkX, parkY] = toPx(-86, -86);
  ctx.fillStyle = '#73a655';
  ctx.beginPath();
  ctx.roundRect(parkX - 64 * mToPx, parkY - 40 * mToPx, 128 * mToPx, 78 * mToPx, 28);
  ctx.fill();
  drawPath([[-145, -108], [-110, -82], [-62, -82], [-2, -92]], 5.5, '#e6e1d3');
  drawPath([[-148, -114], [-108, -94], [-58, -108], [-4, -124]], 2.4, '#d9776c');
  // Soft playground sand/rubber pad
  ctx.fillStyle = '#d9c5a3';
  ctx.beginPath();
  ctx.roundRect(parkX - 30 * mToPx, parkY - 12 * mToPx, 36 * mToPx, 24 * mToPx, 12);
  ctx.fill();

  // Subtle dashed plot boundaries & crisp plot badges
  const plotBadges: [number, string, number, number][] = [
    [211, 'PLOT 211', -128, 86],
    [214, 'PLOT 214', 22, 86],
    [215, 'PLOT 215', 22, -52],
  ];
  for (const [, label, wx, wy] of plotBadges) {
    const [px, py] = toPx(wx, wy);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.58)';
    ctx.beginPath();
    ctx.roundRect(px, py - 18, 128, 30, 15);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 18px Inter, system-ui, sans-serif';
    ctx.fillText(label, px + 18, py + 3);
  }

  // Soft building plinth shadows
  ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
  for (const b of buildings) {
    ctx.beginPath();
    b.poly.forEach(([wx, wy], i) => {
      const [px, py] = toPx(wx, wy);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fill();
  }

  // Haifa geographic context banners around the perimeter
  const drawBanner = (x: number, y: number, angleRad: number, text: string, bg: string, fg: string) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angleRad);
    ctx.font = 'bold 25px Inter, system-ui, sans-serif';
    const tw = ctx.measureText(text).width;
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(-tw / 2 - 22, -22, tw + 44, 44, 22);
    ctx.fill();
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, 1);
    ctx.restore();
  };

  drawBanner(W / 2, 48, 0, '↑ NORTH · NEOT NAVON BLVD · MATAM & TRAIN', 'rgba(15, 23, 42, 0.78)', '#f8fafc');
  drawBanner(W / 2, H - 48, 0, '↓ SOUTH · NEIGHBORHOOD PARK · TIRAT CARMEL', 'rgba(15, 23, 42, 0.78)', '#fde68a');
  drawBanner(48, H / 2, -Math.PI / 2, '← WEST · HIGHWAY 4 · MEDITERRANEAN SEA', 'rgba(14, 116, 144, 0.86)', '#e0f2fe');
  drawBanner(W - 48, H / 2, Math.PI / 2, 'EAST · MOUNT CARMEL RIDGE · MORNING SUN →', 'rgba(22, 101, 52, 0.86)', '#dcfce7');

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds rich 3D exterior surroundings:
 *   - 170+ instanced Mediterranean trees & coastal palms (only 4 GPU draw calls!)
 *   - SW Park colorful shade sails (matching Almogim's official render)
 *   - Distant Mediterranean Sea (West) & Mount Carmel Ridge (East) horizon backdrop
 *   - Toggleable 3D neighboring Neot Navon plots massing (`neighborsGroup`)
 */
export function buildSiteSurroundings(
  buildings: BuildingDef[],
  ownedGeos: THREE.BufferGeometry[],
  ownedMats: THREE.Material[],
): { landscapeGroup: THREE.Group; neighborsGroup: THREE.Group } {
  const landscapeGroup = new THREE.Group();
  const neighborsGroup = new THREE.Group();

  // --- 1. Distant Mediterranean Sea (West) & Mount Carmel Ridge (East) ---
  const seaGeo = new THREE.PlaneGeometry(700, 1800);
  const seaMat = new THREE.MeshStandardMaterial({
    color: 0x3b82a6,
    roughness: 0.32,
    metalness: 0.15,
  });
  ownedGeos.push(seaGeo);
  ownedMats.push(seaMat);
  const sea = new THREE.Mesh(seaGeo, seaMat);
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(-640, -0.04, 0);
  landscapeGroup.add(sea);

  // Sculpted Mount Carmel foothills silhouette rising on the East
  const ridgeMat = new THREE.MeshStandardMaterial({ color: 0x5c7c4f, roughness: 0.96 });
  ownedMats.push(ridgeMat);
  const ridgeHills: [number, number, number, number, number][] = [
    [430, -180, 210, 72, 260],
    [470, 40,   230, 88, 300],
    [440, 260,  220, 76, 260],
    [540, -60,  260, 120, 380],
    [550, 180,  250, 110, 340],
  ];
  for (const [x, z, rx, ry, rz] of ridgeHills) {
    const g = new THREE.SphereGeometry(1, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2);
    g.scale(rx, ry, rz);
    ownedGeos.push(g);
    const hill = new THREE.Mesh(g, ridgeMat);
    hill.position.set(x, -2, z);
    landscapeGroup.add(hill);
  }

  // --- 2. SW Park Circular Multi-Sail Playground Canopy (coral-red & sky-blue, matching Almogim's aerial render) ---
  const poleGeo = new THREE.CylinderGeometry(0.14, 0.14, 4.4, 8);
  const poleMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.4, metalness: 0.5 });
  const sailOrange = new THREE.MeshStandardMaterial({ color: 0xea583c, roughness: 0.65, side: THREE.DoubleSide });
  const sailBlue = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.65, side: THREE.DoubleSide });
  ownedGeos.push(poleGeo);
  ownedMats.push(poleMat, sailOrange, sailBlue);

  // Radial cluster of 6 vibrant shade sails right next to SW park (south of B2/C3/B4)
  const parkCx = -88;
  const parkCz = 84;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const sx = parkCx + Math.cos(a) * 10.5;
    const sz = parkCz + Math.sin(a) * 8.5;
    const canopyGeo = new THREE.ConeGeometry(7.2, 1.3, 3);
    ownedGeos.push(canopyGeo);
    const canopy = new THREE.Mesh(canopyGeo, i % 2 === 0 ? sailOrange : sailBlue);
    canopy.position.set(sx, 4.15, sz);
    canopy.rotation.y = a;
    canopy.castShadow = true;
    landscapeGroup.add(canopy);
    const pole = new THREE.Mesh(poleGeo, poleMat);
    pole.position.set(sx + Math.cos(a) * 4.2, 2.2, sz + Math.sin(a) * 4.2);
    pole.castShadow = true;
    landscapeGroup.add(pole);
  }

  // --- 3. 3D Instanced Mediterranean Trees & Coastal Palms (courtyards, green spine, SW park, neighbor margins) ---
  // Deterministic PRNG so tree layout is identical on every load
  let seed = 2181;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };

  const treeSpots: [number, number, number][] = []; // [wx, wy, scale]
  const tryAddTree = (wx: number, wy: number, s: number) => {
    for (const b of buildings) {
      if (pointInPoly(wx, wy, b.poly, 6.8)) return;
    }
    for (const nb of NEIGHBOR_CONTEXT_BLOCKS) {
      if (Math.abs(wx - nb.cx) < nb.w / 2 + 4 && Math.abs(wy - nb.cy) < nb.d / 2 + 4) return;
    }
    // Keep off main roads & perimeter ground banners
    if (
      Math.abs(wy - 114) < 9 ||
      Math.abs(wx + 162) < 9 ||
      Math.abs(wx - 162) < 9 ||
      (wy < -97 && wy > -122 && Math.abs(wx - 6) < 115) ||
      (wx < -136 && wx > -164 && Math.abs(wy - 32) < 95)
    ) {
      return;
    }
    treeSpots.push([wx, wy, s]);
  };

  // Line the N-S green promenade between Plots 211 & 214
  for (let wy = -112; wy <= 98; wy += 11) {
    tryAddTree(-10 + (rand() - 0.5) * 3, wy, 0.95 + rand() * 0.45);
    tryAddTree(9 + (rand() - 0.5) * 3, wy + 5, 0.9 + rand() * 0.45);
  }
  // SW Neighborhood Park groves
  for (let i = 0; i < 48; i++) {
    const wx = -152 + rand() * 140;
    const wy = -118 + rand() * 68;
    if (Math.hypot(wx + 88, wy + 84) < 18) continue; // Keep shade-sail plaza open
    tryAddTree(wx, wy, 0.85 + rand() * 0.65);
  }
  // Courtyard accents in Plots 211, 214, 215 & avenues
  for (let i = 0; i < 95; i++) {
    const wx = -152 + rand() * 304;
    const wy = -115 + rand() * 218;
    if (Math.hypot(wx + 78, wy - 22) < 15) continue; // Keep Plot 211 central lawn clear
    tryAddTree(wx, wy, 0.8 + rand() * 0.55);
  }
  // Lush green tree canopy weaving around the white neighboring Neot Navon blocks (just like Almogim's aerial render!)
  for (let i = 0; i < 90; i++) {
    const wx = -240 + rand() * 480;
    const wy = -210 + rand() * 390;
    if (Math.abs(wx) < 165 && wy > -145 && wy < 120) continue; // Outside our core site
    tryAddTree(wx, wy, 1.0 + rand() * 0.75);
  }

  const trunkGeo = new THREE.CylinderGeometry(0.28, 0.44, 3.2, 6);
  const crownGeo = new THREE.IcosahedronGeometry(2.8, 1);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4f3a, roughness: 0.94 });
  // Pure white base material so InstancedMesh per-instance greens are NOT dark-multiplied!
  const crownMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.86 });
  ownedGeos.push(trunkGeo, crownGeo);
  ownedMats.push(trunkMat, crownMat);

  const count = treeSpots.length;
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, count);
  const crowns = new THREE.InstancedMesh(crownGeo, crownMat, count);
  trunks.castShadow = true;
  crowns.castShadow = true;
  crowns.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  // Sunlit Mediterranean pine, olive, and cypress green variations (matching Almogim's aerial render)
  const greens = [0x3d7a34, 0x4b8a3c, 0x5c9945, 0x346b2e, 0x6aa34e];

  for (let i = 0; i < count; i++) {
    const [wx, wy, s] = treeSpots[i];
    dummy.position.set(wx, 1.6 * s, -wy);
    dummy.rotation.set(0, rand() * Math.PI * 2, 0);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);

    dummy.position.set(wx, 4.15 * s, -wy);
    dummy.scale.set(s * (0.95 + rand() * 0.3), s * (0.85 + rand() * 0.35), s * (0.95 + rand() * 0.3));
    dummy.updateMatrix();
    crowns.setMatrixAt(i, dummy.matrix);
    crowns.setColorAt(i, color.setHex(greens[i % greens.length]));
  }
  trunks.instanceMatrix.needsUpdate = true;
  crowns.instanceMatrix.needsUpdate = true;
  if (crowns.instanceColor) crowns.instanceColor.needsUpdate = true;
  landscapeGroup.add(trunks, crowns);

  // --- 4. Surrounding Neot Navon Neighboring Plots (Crisp Architectural Matte-White Massing, matching Almogim's render!) ---
  const matNeighborBody = new THREE.MeshStandardMaterial({
    color: 0xf7f6f2,
    roughness: 0.86,
  });
  const matNeighborTower = new THREE.MeshStandardMaterial({
    color: 0xf1f0eb,
    roughness: 0.82,
  });
  const matCommercialBase = new THREE.MeshStandardMaterial({
    color: 0xe6e1d6,
    roughness: 0.8,
  });
  const matPublic = new THREE.MeshStandardMaterial({
    color: 0xe5ecf2,
    roughness: 0.85,
  });
  const matNeighborEdge = new THREE.LineBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.32 });
  ownedMats.push(matNeighborBody, matNeighborTower, matCommercialBase, matPublic, matNeighborEdge);

  for (const nb of NEIGHBOR_CONTEXT_BLOCKS) {
    const h = nb.floors * FLOOR_H;
    const boxGeo = new THREE.BoxGeometry(nb.w, h, nb.d);
    const edgeGeo = new THREE.EdgesGeometry(boxGeo);
    ownedGeos.push(boxGeo, edgeGeo);

    const bodyMat =
      nb.kind === 'tower' ? matNeighborTower : nb.kind === 'public' ? matPublic : matNeighborBody;
    const mesh = new THREE.Mesh(boxGeo, bodyMat);
    mesh.position.set(nb.cx, h / 2, -nb.cy);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.add(new THREE.LineSegments(edgeGeo, matNeighborEdge));
    neighborsGroup.add(mesh);

    // Commercial ground-floor podium accent on North boulevard blocks
    if (nb.kind === 'commercial-res') {
      const podiumGeo = new THREE.BoxGeometry(nb.w + 1.4, FLOOR_H * 1.35, nb.d + 1.4);
      ownedGeos.push(podiumGeo);
      const podium = new THREE.Mesh(podiumGeo, matCommercialBase);
      podium.position.set(nb.cx, (FLOOR_H * 1.35) / 2, -nb.cy);
      neighborsGroup.add(podium);
    }
  }

  return { landscapeGroup, neighborsGroup };
}
