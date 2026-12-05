import * as THREE from 'three';
import { NEIGHBOR_CONTEXT_BLOCKS } from '../data/neighborhoodData';
import { FLOOR_H } from '../domain/explorer';
import type { BuildingDef, SiteMapMeta } from '../types/site';
import { buildSiteLandscapeProps } from './siteLandscapeProps';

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

/**
 * Generates a seamless 1200×1200 m regional Haifa / Neot Navon ground texture extending far beyond
 * our 3 plots:
 *   - Organic multi-tone Mediterranean meadow, Carmel earth warmth (East), and golden beach sand (West)
 *   - Highway 4 (Kvish 4) dual 4-lane carriageway + jersey barrier + curved interchange ramp into Neot Navon Blvd
 *   - Haifa coastal railway corridor (gravel ballast + twin steel rails) west of Highway 4
 *   - Extended Neot Navon Blvd with green planted median, NW & NE circular roundabouts, and neighborhood grid streets
 */
export function createRegionalGroundTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const W = 2048;
  const H = 2048;
  const SPAN = 1200; // Covers [-600..+600] m in East(x) and North(y)
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const toPx = (wx: number, wy: number): [number, number] => [
    ((wx + SPAN / 2) / SPAN) * W,
    ((SPAN / 2 - wy) / SPAN) * H,
  ];
  const mToPx = W / SPAN;

  // Base coastal-to-Carmel Mediterranean ground gradient (harmonized seamlessly with core site lawn!)
  const baseGrad = ctx.createLinearGradient(0, 0, W, 0);
  baseGrad.addColorStop(0.0, '#d6c198');  // Golden Haifa beach sand along western edge
  baseGrad.addColorStop(0.16, '#c7b084'); // Coastal dunes
  baseGrad.addColorStop(0.24, '#739954'); // Neot Navon green belt
  baseGrad.addColorStop(0.70, '#6e9450'); // Neighborhood parklands
  baseGrad.addColorStop(0.88, '#618547'); // Lower Carmel foothills
  baseGrad.addColorStop(1.0, '#557540');  // Mount Carmel slopes
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, W, H);

  // Deterministic organic grass/meadow patches so terrain feels natural, not flat plastic
  let s = 4049;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
  for (let i = 0; i < 220; i++) {
    const px = 340 + rnd() * (W - 340);
    const py = rnd() * H;
    const rx = 25 + rnd() * 95;
    const ry = 18 + rnd() * 65;
    ctx.fillStyle = rnd() > 0.5 ? 'rgba(114, 154, 78, 0.24)' : 'rgba(164, 186, 118, 0.18)';
    ctx.beginPath();
    ctx.ellipse(px, py, rx, ry, rnd() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft paved neighborhood plot pads beneath neighboring Neot Navon blocks
  for (const nb of NEIGHBOR_CONTEXT_BLOCKS) {
    const [x, y] = toPx(nb.cx - nb.w / 2 - 5, nb.cy + nb.d / 2 + 5);
    const pw = (nb.w + 10) * mToPx;
    const ph = (nb.d + 10) * mToPx;
    ctx.fillStyle = 'rgba(218, 213, 200, 0.58)';
    ctx.beginPath();
    ctx.roundRect(x, y, pw, ph, 5);
    ctx.fill();
  }

  // --- Haifa Coastal Railway Corridor (wx = -362) ---
  const [railX] = toPx(-362, 0);
  ctx.fillStyle = '#8b857b';
  ctx.fillRect(railX - 7 * mToPx, 0, 14 * mToPx, H); // Crushed gravel ballast
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 2.2;
  for (const off of [-3.2, -1.6, 1.6, 3.2]) {
    ctx.beginPath();
    ctx.moveTo(railX + off * mToPx, 0);
    ctx.lineTo(railX + off * mToPx, H);
    ctx.stroke();
  }

  // --- Highway 4 (Kvish 4) Dual 4-Lane Carriageway (wx = -321) ---
  const [hwX] = toPx(-321, 0);
  ctx.fillStyle = '#3b4656'; // Asphalt deck
  ctx.fillRect(hwX - 15 * mToPx, 0, 30 * mToPx, H);
  // Crisp white outer shoulder lines
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.72)';
  ctx.lineWidth = 2;
  for (const off of [-13.5, 13.5]) {
    ctx.beginPath();
    ctx.moveTo(hwX + off * mToPx, 0);
    ctx.lineTo(hwX + off * mToPx, H);
    ctx.stroke();
  }
  // Dashed lane lines on both carriageways
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([14, 14]);
  for (const off of [-7.5, 7.5]) {
    ctx.beginPath();
    ctx.moveTo(hwX + off * mToPx, 0);
    ctx.lineTo(hwX + off * mToPx, H);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  // Central concrete highway barrier
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(hwX - 1.6 * mToPx, 0, 3.2 * mToPx, H);

  // Sweeping Neot Navon Interchange Ramp connecting Highway 4 → Neot Navon Blvd (wy = 114)
  const drawRoadStroke = (pts: [number, number][], widthM: number, median = false) => {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const trace = () => {
      ctx.beginPath();
      pts.forEach(([wx, wy], i) => {
        const [px, py] = toPx(wx, wy);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
    };
    ctx.strokeStyle = '#d6d2c7';
    ctx.lineWidth = (widthM + 3.6) * mToPx;
    trace();
    ctx.stroke();

    ctx.strokeStyle = '#475569';
    ctx.lineWidth = widthM * mToPx;
    trace();
    ctx.stroke();

    if (median) {
      ctx.strokeStyle = '#6c9c4e';
      ctx.lineWidth = 2.6 * mToPx;
      trace();
      ctx.stroke();
    } else {
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([12, 12]);
      trace();
      ctx.stroke();
      ctx.setLineDash([]);
    }
  };

  // Interchange curve from Highway 4 into Neot Navon Blvd
  drawRoadStroke([[-321, 215], [-288, 162], [-245, 125], [-162, 114]], 11);
  drawRoadStroke([[-321, 25], [-285, 75], [-245, 108], [-162, 114]], 10);

  // Extended Neot Navon Blvd (East–West commercial artery with lush central green median)
  drawRoadStroke([[-310, 114], [250, 114]], 14, true);
  // Extended South Park Avenue & Secondary Neighbor Grid Roads
  drawRoadStroke([[-290, -144], [240, -144]], 11);
  drawRoadStroke([[-255, 225], [245, 225]], 10);
  drawRoadStroke([[-255, -245], [245, -245]], 10);
  drawRoadStroke([[-162, 270], [-162, -270]], 11);
  drawRoadStroke([[162, 270], [162, -270]], 11);
  drawRoadStroke([[-248, 225], [-248, -245]], 9.5);
  drawRoadStroke([[242, 225], [242, -245]], 9.5);

  // Two modern landscaped roundabouts along Neot Navon Blvd (NW & NE intersections!)
  const drawRoundabout = (wx: number, wy: number, rM: number) => {
    const [cx, cy] = toPx(wx, wy);
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.arc(cx, cy, (rM + 7.5) * mToPx, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.6)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.arc(cx, cy, (rM + 3.8) * mToPx, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#d6d2c7';
    ctx.beginPath();
    ctx.arc(cx, cy, (rM + 1.2) * mToPx, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5e9445';
    ctx.beginPath();
    ctx.arc(cx, cy, rM * mToPx, 0, Math.PI * 2);
    ctx.fill();
  };
  drawRoundabout(-162, 114, 6.5);
  drawRoundabout(162, 114, 6.5);
  drawRoundabout(-162, -144, 5.5);
  drawRoundabout(162, -144, 5.5);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Procedural tiled ripple bump map so the Mediterranean Sea catches live sky & sun glints. */
function createWaterBumpTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const S = 256;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, S, S);
  for (let y = 0; y < S; y += 6) {
    for (let x = 0; x < S; x += 18) {
      const wave = Math.sin((x / S) * Math.PI * 4 + (y / S) * Math.PI * 6);
      const shade = Math.round(128 + wave * 38);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(x, y, 16, 4);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(22, 48);
  return tex;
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

  // Lush Mediterranean meadow green base (matches regional ground seamlessly!)
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, '#729953');
  grad.addColorStop(0.5, '#7aa15b');
  grad.addColorStop(1, '#6c914e');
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

  drawRoad(-200, 114, 210, 114, 14);   // North commercial boulevard (Neot Navon Blvd)
  // Green planted central median along Neot Navon Blvd
  {
    const [mx1, my1] = toPx(-155, 114);
    const [mx2, my2] = toPx(155, 114);
    ctx.strokeStyle = '#6c9c4e';
    ctx.lineWidth = 2.6 * mToPx;
    ctx.beginPath();
    ctx.moveTo(mx1, my1);
    ctx.lineTo(mx2, my2);
    ctx.stroke();
  }
  drawRoad(-162, 130, -162, -160, 11); // West N-S collector road
  drawRoad(162, 130, 162, -160, 11);   // East road toward Carmel
  drawRoad(-200, -144, 210, -144, 11); // South perimeter road

  // Crisp zebra-striped pedestrian crosswalks at green-spine & courtyard street crossings
  const drawCrosswalk = (wx: number, wy: number, horizontal: boolean) => {
    const [cx, cy] = toPx(wx, wy);
    ctx.fillStyle = 'rgba(248, 250, 252, 0.85)';
    for (let i = -3; i <= 3; i++) {
      if (horizontal) {
        ctx.fillRect(cx - 2.4 * mToPx, cy + i * 1.45 * mToPx - 0.4 * mToPx, 4.8 * mToPx, 0.8 * mToPx);
      } else {
        ctx.fillRect(cx + i * 1.45 * mToPx - 0.4 * mToPx, cy - 2.4 * mToPx, 0.8 * mToPx, 4.8 * mToPx);
      }
    }
  };
  drawCrosswalk(-2, 114, false);  // N-S green spine crossing Neot Navon Blvd
  drawCrosswalk(-98, 114, false); // Plot 211 north crossing
  drawCrosswalk(85, 114, false);  // Plot 214 north crossing
  drawCrosswalk(-2, -144, false); // South Park crossing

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

  // Soft contact AO plinth shadows directly beneath every building footprint
  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.34)';
  ctx.shadowBlur = 14;
  ctx.fillStyle = 'rgba(30, 41, 59, 0.28)';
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
  ctx.restore();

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
 * Builds rich, realistic 3D exterior surroundings:
 *   - Shimmering animated Mediterranean Sea + golden beach shoreline (West)
 *   - Multi-layered forested Mount Carmel foothills (East)
 *   - SW Park 6-sail radial shade canopy + playground
 *   - Multi-species trees (pines, cypresses, coastal palms, hedges), parked & Highway 4 cars, lamps, pergolas
 *   - Sculptural matte-white neighboring Neot Navon plots massing (`neighborsGroup`)
 */
export function buildSiteSurroundings(
  buildings: BuildingDef[],
  ownedGeos: THREE.BufferGeometry[],
  ownedMats: THREE.Material[],
  ownedTextures?: THREE.Texture[],
): { landscapeGroup: THREE.Group; neighborsGroup: THREE.Group; update: (dt: number) => void } {
  const landscapeGroup = new THREE.Group();
  const neighborsGroup = new THREE.Group();

  // --- 1. Shimmering Mediterranean Sea & Coastal Beach Strip (West) ---
  const waterBump = createWaterBumpTexture();
  if (waterBump && ownedTextures) ownedTextures.push(waterBump);

  // Shallow turquoise coastal surf band along the sandy beach
  const surfGeo = new THREE.PlaneGeometry(55, 2200);
  const surfMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    roughness: 0.22,
    metalness: 0.15,
    bumpMap: waterBump,
    bumpScale: 0.25,
    transparent: true,
    opacity: 0.72,
  });
  const seaGeo = new THREE.PlaneGeometry(1100, 2200);
  const seaMat = new THREE.MeshStandardMaterial({
    color: 0x1d6fa3,
    roughness: 0.16,
    metalness: 0.35,
    bumpMap: waterBump,
    bumpScale: 0.45,
  });
  ownedGeos.push(surfGeo, seaGeo);
  ownedMats.push(surfMat, seaMat);

  const surf = new THREE.Mesh(surfGeo, surfMat);
  surf.rotation.x = -Math.PI / 2;
  surf.position.set(-432, -0.05, 0);
  landscapeGroup.add(surf);

  const sea = new THREE.Mesh(seaGeo, seaMat);
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(-995, -0.06, 0);
  landscapeGroup.add(sea);

  // --- 2. Multi-Layered Sculpted Mount Carmel Foothills (East) ---
  const ridgeMatLower = new THREE.MeshStandardMaterial({ color: 0x628551, roughness: 0.96 });
  const ridgeMatUpper = new THREE.MeshStandardMaterial({ color: 0x527248, roughness: 0.96 });
  ownedMats.push(ridgeMatLower, ridgeMatUpper);
  const ridgeHills: [number, number, number, number, number, boolean][] = [
    [410, -240, 210, 62, 260, false],
    [445, 20,   235, 78, 290, false],
    [420, 280,  220, 66, 260, false],
    [570, -140, 290, 128, 390, true],
    [590, 140,  280, 118, 370, true],
    [660, -20,  340, 165, 480, true],
  ];
  for (const [x, z, rx, ry, rz, upper] of ridgeHills) {
    const g = new THREE.SphereGeometry(1, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2);
    g.scale(rx, ry, rz);
    ownedGeos.push(g);
    const hill = new THREE.Mesh(g, upper ? ridgeMatUpper : ridgeMatLower);
    hill.position.set(x, -2.5, z);
    hill.receiveShadow = true;
    landscapeGroup.add(hill);
  }

  // --- 3. SW Park Circular Multi-Sail Playground Canopy (coral-red & sky-blue, matching Almogim's render) ---
  const poleGeo = new THREE.CylinderGeometry(0.14, 0.14, 4.4, 8);
  const poleMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.4, metalness: 0.5 });
  const sailOrange = new THREE.MeshStandardMaterial({ color: 0xea583c, roughness: 0.62, side: THREE.DoubleSide });
  const sailBlue = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.62, side: THREE.DoubleSide });
  ownedGeos.push(poleGeo);
  ownedMats.push(poleMat, sailOrange, sailBlue);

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

  // --- 4. Multi-Species Trees, Parked & Highway 4 Cars, Street Lamps, Pergolas & Playground ---
  const props = buildSiteLandscapeProps(buildings, ownedGeos, ownedMats);
  landscapeGroup.add(props.group);

  // --- 5. Surrounding Neot Navon Neighboring Plots (Sculptural Matte Architectural White Massing) ---
  const matNeighborBody = new THREE.MeshStandardMaterial({ color: 0xf7f6f2, roughness: 0.85 });
  const matNeighborTower = new THREE.MeshStandardMaterial({ color: 0xf1f0eb, roughness: 0.82 });
  const matNeighborRoof = new THREE.MeshStandardMaterial({ color: 0xe2e0d8, roughness: 0.9 });
  const matCommercialBase = new THREE.MeshStandardMaterial({ color: 0xe4dfd3, roughness: 0.8 });
  const matPublic = new THREE.MeshStandardMaterial({ color: 0xe5ecf2, roughness: 0.85 });
  const matNeighborEdge = new THREE.LineBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.28 });
  ownedMats.push(matNeighborBody, matNeighborTower, matNeighborRoof, matCommercialBase, matPublic, matNeighborEdge);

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

    // Subtle inset roof deck & mechanical core so white neighbor blocks read as real architectural massing
    const roofInsetGeo = new THREE.BoxGeometry(Math.max(4, nb.w - 2.2), 0.35, Math.max(4, nb.d - 2.2));
    ownedGeos.push(roofInsetGeo);
    const roofInset = new THREE.Mesh(roofInsetGeo, matNeighborRoof);
    roofInset.position.set(nb.cx, h + 0.05, -nb.cy);
    neighborsGroup.add(roofInset);

    if (nb.kind === 'commercial-res') {
      const podiumGeo = new THREE.BoxGeometry(nb.w + 1.4, FLOOR_H * 1.35, nb.d + 1.4);
      ownedGeos.push(podiumGeo);
      const podium = new THREE.Mesh(podiumGeo, matCommercialBase);
      podium.position.set(nb.cx, (FLOOR_H * 1.35) / 2, -nb.cy);
      podium.castShadow = true;
      podium.receiveShadow = true;
      neighborsGroup.add(podium);
    }
  }

  // Subtle live Mediterranean wave shimmer + Highway 4 gliding cars
  const update = (dt: number) => {
    if (waterBump) {
      waterBump.offset.x += dt * 0.025;
      waterBump.offset.y += dt * 0.014;
    }
    props.update(dt);
  };

  return { landscapeGroup, neighborsGroup, update };
}
