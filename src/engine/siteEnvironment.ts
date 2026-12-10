import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  NEOT_NAVON_ROADS,
  SAMMY_OFER_STADIUM,
  SITE_GARAGE_RAMPS,
  SITE_PARKING_LOTS,
  type GarageRampDef,
  type SiteParkingLotDef,
} from '../data/neighborhoodData';
import { NEOT_NAVON_ASPHALT, NEOT_NAVON_PAVING, NEOT_NAVON_PAVING_BOUNDS } from '../data/neotNavonPaving';
import { PLAN_PLOTS } from '../data/neotNavonPlan';
import { FLOOR_H } from '../domain/explorer';
import { CONTEXT_BLOCKS, NEOT_NAVON_MASSING, PLOT_MARKS } from '../domain/neotNavon';
import type { BuildingDef } from '../types/site';
import { buildSiteLandscapeProps } from './siteLandscapeProps';

/**
 * True 1:1 metre regional ground plane anchored to Shmurat Almogim (32.77565°N, 34.96844°E):
 *   - East(wx): -1890 (deep Mediterranean Sea) .. -1258 (shoreline) .. -1080 (Hwy 2) .. -560 (Hwy 4) .. 0 (Almogim) .. +344 (Route 11) .. +1110 (Carmel)
 *   - North(wy): -1090 (Kfar Galim / Tirat Carmel) .. +827 (Sammy Ofer Stadium & Neot Peres) .. +1610 (Carmel Tunnels / MATAM North)
 */
export const REGIONAL_GROUND = {
  w: 3000,
  h: 2700,
  cx: -390,
  cy: 260,
} as const;

/** Transparent internal site overlay covering Plots 211/214/215, SW Park, and all 5 parking lots cleanly without clipping outer roads/roundabouts. */
export const SITE_OVERLAY_BOUNDS = {
  w: 256,
  h: 286,
  cx: 0,
  cy: -16, // wy = -159 .. +127
} as const;

/**
 * Generates crisp procedural architectural facade textures matching Schwartz-Besnosoff's
 * Shmurat Almogim renders.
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

    const isDark = variant === 'dark';
    ctx.fillStyle = isDark ? '#9aa0a8' : '#f4f1ea';
    ctx.fillRect(0, 0, W, H);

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

    ctx.fillStyle = isDark ? '#d8dde3' : '#ffffff';
    ctx.fillRect(0, 0, W, 18);
    ctx.fillRect(0, H - 14, W, 14);

    const bays = [
      { x: 24,  w: 112, y: 42, h: 174, balcony: true },
      { x: 170, w: 58,  y: 52, h: 108, balcony: false },
      { x: 256, w: 58,  y: 52, h: 108, balcony: false },
      { x: 348, w: 122, y: 42, h: 174, balcony: true },
    ];

    for (const bay of bays) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.fillRect(bay.x - 4, bay.y - 4, bay.w + 8, bay.h + 8);
      const g = ctx.createLinearGradient(bay.x, bay.y, bay.x + bay.w, bay.y + bay.h);
      g.addColorStop(0, '#476582');
      g.addColorStop(0.55, '#2b3f54');
      g.addColorStop(1, '#3b4f63');
      ctx.fillStyle = g;
      ctx.fillRect(bay.x, bay.y, bay.w, bay.h);

      ctx.fillStyle = 'rgba(224, 242, 254, 0.16)';
      ctx.beginPath();
      ctx.moveTo(bay.x, bay.y);
      ctx.lineTo(bay.x + bay.w * 0.55, bay.y);
      ctx.lineTo(bay.x, bay.y + bay.h * 0.65);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#1e293b';
      ctx.fillRect(bay.x + bay.w / 2 - 2, bay.y, 4, bay.h);

      if (bay.balcony) {
        const railY = bay.y + bay.h * 0.56;
        ctx.fillStyle = 'rgba(186, 230, 253, 0.42)';
        ctx.fillRect(bay.x - 4, railY, bay.w + 8, bay.h * 0.44 + 4);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(bay.x - 4, railY, bay.w + 8, 5);
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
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
 * Generates the seamless 2800×2200 m Haifa Southern Gateway regional ground texture
 * at true 1:1 metre scale (Mount Carmel → Route 11 → Neot Navon → Highway 4 → MATAM /
 * Kfar Samir / Kfar Galim → Highway 2 → Coastal Railway → Dado Beach Promenade & Sand).
 * Supports both `'landscape'` (lush Mediterranean aerial) and `'plan'` (architectural CAD masterplan).
 */
export function createRegionalGroundTexture(style: 'landscape' | 'plan' = 'landscape'): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const W = 2560;
  const H = 2048;
  const { w: SPAN_W, h: SPAN_H, cx: CX, cy: CY } = REGIONAL_GROUND;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const isPlan = style === 'plan';
  const toPx = (wx: number, wy: number): [number, number] => [
    ((wx - (CX - SPAN_W / 2)) / SPAN_W) * W,
    ((CY + SPAN_H / 2 - wy) / SPAN_H) * H,
  ];
  const mToPxX = W / SPAN_W;
  const mToPxY = H / SPAN_H;
  const mToPx = (mToPxX + mToPxY) / 2;

  // Base terrain gradient across wx = -1890 (u=0) .. -1258 (u=0.211 shoreline) .. +1110 (u=1.0 Carmel)
  const baseGrad = ctx.createLinearGradient(0, 0, W, 0);
  if (isPlan) {
    baseGrad.addColorStop(0.0, '#cfe8f7');
    baseGrad.addColorStop(0.21, '#f2ead8');
    baseGrad.addColorStop(0.245, '#ece7dc');
    baseGrad.addColorStop(0.76, '#e6e2d8');
    baseGrad.addColorStop(1.0, '#d7decb');
  } else {
    baseGrad.addColorStop(0.0, '#16669c');  // Submerged ocean floor
    baseGrad.addColorStop(0.210, '#dec99f'); // Golden Dado & Student Beach sand (wx ≈ -1258)
    baseGrad.addColorStop(0.238, '#cbb68a'); // Upper coastal dunes
    baseGrad.addColorStop(0.264, '#7a9c5a'); // Coastal plain (MATAM / Kfar Samir / Kfar Galim)
    baseGrad.addColorStop(0.47, '#729853');  // Neot Navon & Neot Peres urban fabric
    baseGrad.addColorStop(0.72, '#6c914f');  // Eastern Neot Navon
    baseGrad.addColorStop(0.79, '#5e8245');  // Lower Carmel foothills
    baseGrad.addColorStop(1.0, '#4f6e3b');   // Mount Carmel slopes
  }
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, W, H);

  if (isPlan) {
    // Crisp 50 m architectural CAD grid
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.14)';
    ctx.lineWidth = 1;
    for (let wx = -1850; wx <= 1100; wx += 50) {
      const [px] = toPx(wx, 0);
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, H);
      ctx.stroke();
    }
    for (let wy = -1050; wy <= 1600; wy += 50) {
      const [, py] = toPx(0, wy);
      ctx.beginPath();
      ctx.moveTo(0, py);
      ctx.lineTo(W, py);
      ctx.stroke();
    }
  } else {
    // Organic grass/meadow variation east of coastal sand dunes
    let s = 4049;
    const rnd = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 0xffffffff;
    };
    for (let i = 0; i < 380; i++) {
      const px = W * 0.25 + rnd() * (W * 0.75);
      const py = rnd() * H;
      const rx = 24 + rnd() * 92;
      const ry = 18 + rnd() * 68;
      ctx.fillStyle = rnd() > 0.5 ? 'rgba(114, 154, 78, 0.22)' : 'rgba(164, 186, 118, 0.16)';
      ctx.beginPath();
      ctx.ellipse(px, py, rx, ry, rnd() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // --- Coastal Plain Zones (between Highway 4 wx=-560 & Highway 2 wx=-1080) ---
  // 1. MATAM Hi-Tech Park campus apron (NW)
  {
    const [mx, my] = toPx(-1015, 1080);
    ctx.fillStyle = isPlan ? 'rgba(148, 163, 184, 0.25)' : 'rgba(203, 210, 217, 0.72)';
    ctx.beginPath();
    ctx.roundRect(mx, my, 460 * mToPxX, 820 * mToPxY, 18);
    ctx.fill();
  }
  // 2. Kfar Samir logistics / commercial aprons (West)
  {
    const [kx, ky] = toPx(-1015, 178);
    ctx.fillStyle = isPlan ? 'rgba(148, 163, 184, 0.22)' : 'rgba(205, 200, 188, 0.65)';
    ctx.beginPath();
    ctx.roundRect(kx, ky, 460 * mToPxX, 280 * mToPxY, 14);
    ctx.fill();
  }
  // 3. Kfar Galim football training pitches (SW, south of campus)
  {
    const [fx, fy] = toPx(-985, -395);
    ctx.fillStyle = isPlan ? '#b8d9a8' : '#4e8f3c';
    ctx.fillRect(fx, fy, 360 * mToPxX, 130 * mToPxY);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.lineWidth = 1.5;
    for (let f = 0; f < 3; f++) {
      const [px, py] = toPx(-960 + f * 105, -412);
      const pw = 68 * mToPxX;
      const ph = 94 * mToPxY;
      ctx.fillStyle = isPlan ? '#a4cf91' : '#3f8a34';
      ctx.fillRect(px, py, pw, ph);
      ctx.strokeRect(px, py, pw, ph);
      ctx.beginPath();
      ctx.moveTo(px, py + ph / 2);
      ctx.lineTo(px + pw, py + ph / 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(px + pw / 2, py + ph / 2, 8 * mToPx, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // --- Sammy Ofer Stadium Paved Promenade Plaza & Perimeter Parking Lots (wx = -465..-142, wy = +625..+1030) ---
  {
    const [sx, sy] = toPx(-468, 1028);
    ctx.fillStyle = isPlan ? 'rgba(203, 213, 225, 0.65)' : '#d4cec1';
    ctx.beginPath();
    ctx.roundRect(sx, sy, 326 * mToPxX, 404 * mToPxY, 22);
    ctx.fill();

    // East, North & South Stadium surface parking bays (matching real satellite parking aprons!)
    ctx.fillStyle = isPlan ? '#94a3b8' : '#475569';
    const [epx, epy] = toPx(-196, 1005);
    ctx.beginPath();
    ctx.roundRect(epx, epy, 46 * mToPxX, 345 * mToPxY, 8);
    ctx.fill();
    const [npx, npy] = toPx(-388, 1018);
    ctx.beginPath();
    ctx.roundRect(npx, npy, 175 * mToPxX, 62 * mToPxY, 8);
    ctx.fill();
    const [spx, spy] = toPx(-388, 700);
    ctx.beginPath();
    ctx.roundRect(spx, spy, 175 * mToPxX, 56 * mToPxY, 8);
    ctx.fill();
  }

  // --- Neot Peres Central Park & Promenade (Directly East of Sammy Ofer Blvd, wx = -104..-12, wy = +720..+1025) ---
  {
    const [npx, npy] = toPx(-104, 1022);
    ctx.fillStyle = isPlan ? '#cde0bd' : '#5e9947';
    ctx.beginPath();
    ctx.roundRect(npx, npy, 90 * mToPxX, 292 * mToPxY, 22);
    ctx.fill();
    // Winding park footpath & central play plaza circle
    ctx.strokeStyle = '#e6e1d3';
    ctx.lineWidth = 4.5 * mToPx;
    ctx.beginPath();
    const parkSpine: [number, number][] = [[-58, 1010], [-72, 940], [-48, 875], [-66, 800], [-56, 735]];
    parkSpine.forEach(([wx, wy], i) => {
      const [px, py] = toPx(wx, wy);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
    const [pcx, pcy] = toPx(-58, 880);
    ctx.fillStyle = '#e5dcc8';
    ctx.beginPath();
    ctx.arc(pcx, pcy, 18 * mToPx, 0, Math.PI * 2);
    ctx.fill();
  }

  // --- Neot Navon Civic & Park Zones from Official Masterplan (מפת שכונה) ---
  // Central Neighborhood Park & Lake (north of Yitzhak Navon Blvd)
  {
    const [px, py] = toPx(-325, 362);
    ctx.fillStyle = isPlan ? '#cde0bd' : '#6da14f';
    ctx.beginPath();
    ctx.roundRect(px, py, 182 * mToPxX, 92 * mToPxY, 24);
    ctx.fill();
    const [lx, ly] = toPx(-235, 316);
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.ellipse(lx, ly, 24 * mToPxX, 14 * mToPxY, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d9cfba';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
  // Health Clinic & Commercial Plaza (rose-pink civic paving from מפת שכונה)
  {
    const [cx, cy] = toPx(-102, 326);
    ctx.fillStyle = 'rgba(219, 134, 152, 0.45)';
    ctx.beginPath();
    ctx.roundRect(cx, cy, 54 * mToPxX, 56 * mToPxY, 10);
    ctx.fill();
  }
  // School Sports Courts
  {
    const [sx, sy] = toPx(-272, 452);
    ctx.fillStyle = '#b45348';
    ctx.fillRect(sx, sy, 52 * mToPxX, 24 * mToPxY);
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(sx + 2, sy + 2, 52 * mToPxX - 4, 24 * mToPxY - 4);
  }
  // SW Community Tennis / Basketball Courts
  {
    const [tx, ty] = toPx(-445, -112);
    ctx.fillStyle = '#b45348';
    ctx.fillRect(tx, ty, 38 * mToPxX, 22 * mToPxY);
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(tx + 2, ty + 2, 17 * mToPxX, 18 * mToPxY);
    ctx.strokeRect(tx + 20 * mToPxX, ty + 2, 16 * mToPxX, 18 * mToPxY);
  }

  // Soft architectural plot pads beneath all neighbor & coastal buildings
  for (const nb of CONTEXT_BLOCKS) {
    const [x, y] = toPx(nb.cx - nb.w / 2 - 4, nb.cy + nb.d / 2 + 4);
    const pw = (nb.w + 8) * mToPxX;
    const ph = (nb.d + 8) * mToPxY;
    ctx.fillStyle =
      nb.kind === 'commercial-res'
        ? 'rgba(222, 170, 178, 0.55)'
        : nb.kind === 'beach-tower'
          ? 'rgba(232, 226, 212, 0.88)'
          : isPlan
            ? 'rgba(203, 213, 225, 0.55)'
            : 'rgba(218, 213, 200, 0.58)';
    ctx.beginPath();
    ctx.roundRect(x, y, pw, ph, 4);
    ctx.fill();
  }

  // Pads under the Neot Navon buildings placed from the zoning plan (Shbiro, Eshel HaYarden)
  ctx.fillStyle = isPlan ? 'rgba(203, 213, 225, 0.6)' : 'rgba(218, 213, 200, 0.62)';
  for (const m of NEOT_NAVON_MASSING) {
    ctx.beginPath();
    m.poly.forEach(([wx, wy], i) => {
      const [px, py] = toPx(wx, wy);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fill();
  }

  // --- Helper for Multi-Lane Highways & Neighborhood Roads (Clean Asphalt, NO Oversized Baked Text!) ---
  const drawHighway = (wx: number, widthM: number) => {
    const [hx] = toPx(wx, 0);
    ctx.fillStyle = isPlan ? '#64748b' : '#364152';
    ctx.fillRect(hx - (widthM / 2) * mToPxX, 0, widthM * mToPxX, H);
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.72)';
    ctx.lineWidth = 1.8;
    for (const off of [-widthM / 2 + 1.4, widthM / 2 - 1.4]) {
      ctx.beginPath();
      ctx.moveTo(hx + off * mToPxX, 0);
      ctx.lineTo(hx + off * mToPxX, H);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.52)';
    ctx.lineWidth = 1.3;
    ctx.setLineDash([10, 10]);
    for (const off of [-widthM * 0.25, widthM * 0.25]) {
      ctx.beginPath();
      ctx.moveTo(hx + off * mToPxX, 0);
      ctx.lineTo(hx + off * mToPxX, H);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(hx - 1.4 * mToPxX, 0, 2.8 * mToPxX, H);
  };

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
    ctx.strokeStyle = isPlan ? '#cbd5e1' : '#d6d2c7';
    ctx.lineWidth = (widthM + 3.4) * mToPx;
    trace();
    ctx.stroke();

    ctx.strokeStyle = isPlan ? '#64748b' : '#475569';
    ctx.lineWidth = widthM * mToPx;
    trace();
    ctx.stroke();

    if (median) {
      ctx.strokeStyle = isPlan ? '#94b882' : '#6c9c4e';
      ctx.lineWidth = 2.6 * mToPx;
      trace();
      ctx.stroke();
    } else {
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.52)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([9, 9]);
      trace();
      ctx.stroke();
      ctx.setLineDash([]);
    }
  };

  // --- 1. Dado Beach Promenade & David Elazar Blvd (wx = -1232 & -1165) ---
  {
    const [bx] = toPx(-1232, 0);
    ctx.fillStyle = '#d8c5a3';
    ctx.fillRect(bx - 10 * mToPxX, 0, 20 * mToPxX, H);
    drawRoadStroke([[-1165, 1350], [-1165, -850]], 11, true);
  }

  // --- 2. Haifa Coastal Railway (wx = -1127) ---
  {
    const [rx] = toPx(-1127, 0);
    ctx.fillStyle = '#8b857b';
    ctx.fillRect(rx - 7 * mToPxX, 0, 14 * mToPxX, H);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.6;
    for (const off of [-3.0, -1.5, 1.5, 3.0]) {
      ctx.beginPath();
      ctx.moveTo(rx + off * mToPxX, 0);
      ctx.lineTo(rx + off * mToPxX, H);
      ctx.stroke();
    }
  }

  // --- 3. Highway 2 (wx = -1080), Highway 4 (wx = -560, west of plots 201–203), Route 11 (wx = +344, east of plots 218/220) ---
  drawHighway(-1080, 28);
  drawHighway(-560, 30);
  drawHighway(344, 22);

  // --- 4. Coastal Plain Connector Roads (MATAM / Kfar Samir / Dado Beach — strictly clear of buildings!) ---
  drawRoadStroke([[-1165, 198], [-575, 198]], 11);
  drawRoadStroke([[-1165, 510], [-575, 510]], 12, true);
  drawRoadStroke([[-1165, 880], [-575, 880]], 11);
  drawRoadStroke([[-790, 1080], [-790, -395]], 10); // Clean central spine dividing MATAM / Kfar Samir / Kfar Galim!

  // --- 5. Neot Navon streets, traced from zoning plan 304-0086512 (see NEOT_NAVON_ROADS) ---
  for (const r of NEOT_NAVON_ROADS) drawRoadStroke(r.pts, r.w, r.median ?? false);

  // Shmurat Almogim Parking Entrance Driveways painted continuously on regional layer too (ZERO seam!)
  drawRoadStroke([[-129, 95], [-110, 95]], 8.0);
  drawRoadStroke([[106, -34], [129, -34]], 8.0);

  // Landscaped Neot Navon & Sammy Ofer Circular Roundabouts (100% intact & aligned to Satellite!)
  const drawRoundabout = (wx: number, wy: number, rM: number) => {
    const [cx, cy] = toPx(wx, wy);
    ctx.fillStyle = isPlan ? '#64748b' : '#475569';
    ctx.beginPath();
    ctx.arc(cx, cy, (rM + 7.2) * mToPx, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.6)';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.arc(cx, cy, (rM + 3.6) * mToPx, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#d6d2c7';
    ctx.beginPath();
    ctx.arc(cx, cy, (rM + 1.2) * mToPx, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = isPlan ? '#94b882' : '#5e9445';
    ctx.beginPath();
    ctx.arc(cx, cy, rM * mToPx, 0, Math.PI * 2);
    ctx.fill();
  };
  drawRoundabout(-402, 216, 6.0);
  drawRoundabout(-129, 216, 6.5);
  drawRoundabout(129, 216, 6.5);
  drawRoundabout(-129, 1045, 7.2);  // Real Sammy Ofer North Roundabout
  drawRoundabout(205, 1045, 6.0);   // Real Neot Peres East Roundabout
  drawRoundabout(-138, -190, 5.5);
  drawRoundabout(-385, 755, 6.0);
  drawRoundabout(-168, 755, 6.0);
  drawRoundabout(-375, 501, 5.5);

  // Crisp zebra crosswalks at Shmurat Almogim's boulevard crossings
  const drawCrosswalk = (wx: number, wy: number, horizontal: boolean) => {
    const [cx, cy] = toPx(wx, wy);
    ctx.fillStyle = 'rgba(248, 250, 252, 0.85)';
    for (let i = -3; i <= 3; i++) {
      if (horizontal) {
        ctx.fillRect(cx - 2.2 * mToPxX, cy + i * 1.4 * mToPxY - 0.35 * mToPxY, 4.4 * mToPxX, 0.7 * mToPxY);
      } else {
        ctx.fillRect(cx + i * 1.4 * mToPxX - 0.35 * mToPxX, cy - 2.2 * mToPxY, 0.7 * mToPxX, 4.4 * mToPxY);
      }
    }
  };
  drawCrosswalk(-2, 216, false);
  drawCrosswalk(-78, 216, false);
  drawCrosswalk(74, 216, false);
  drawCrosswalk(-60, -205, false);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a SEAMLESS TRANSPARENT-BACKGROUND high-resolution architectural site decal texture
 * for Shmurat Almogim (Plots 211, 214, 215 & SW Park):
 *   - ZERO opaque green rectangle → ZERO rectangular seams or cut roundabouts!
 *   - Composites cleanly over Architectural Landscape, Satellite Hybrid, and Plot Plan layers!
 *   - Draws all 5 properly scaled parking lots (open curb throats, realistic 5.2 m stalls, blue accessible bays)
 *   - Draws all 3 underground garage entry approaches cleanly clear of bike trails & plot badges
 *   - Draws Plot 211 circular lawn, limestone walkways, N–S green spine + red bike lane reaching South Park Rd, and SW park!
 */
export function createDetailedSiteGroundTexture(buildings: BuildingDef[]): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const W = 2048;
  const H = Math.round((W * SITE_OVERLAY_BOUNDS.h) / SITE_OVERLAY_BOUNDS.w);
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Transparent background so underlying regional ground / satellite / street map shows through seamlessly!
  ctx.clearRect(0, 0, W, H);

  const toPx = (wx: number, wy: number): [number, number] => [
    ((wx - (SITE_OVERLAY_BOUNDS.cx - SITE_OVERLAY_BOUNDS.w / 2)) / SITE_OVERLAY_BOUNDS.w) * W,
    ((SITE_OVERLAY_BOUNDS.cy + SITE_OVERLAY_BOUNDS.h / 2 - wy) / SITE_OVERLAY_BOUNDS.h) * H,
  ];
  const mToPx = W / SITE_OVERLAY_BOUNDS.w;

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

  // --- 1. SW Neighborhood Park: the strip between Plot 211 (south edge -20) and Shoval's Plot 228 (north edge -86) ---
  {
    const [parkX, parkY] = toPx(-66, -54);
    ctx.fillStyle = 'rgba(115, 166, 85, 0.55)';
    ctx.beginPath();
    ctx.roundRect(parkX - 52 * mToPx, parkY - 28 * mToPx, 104 * mToPx, 56 * mToPx, 22);
    ctx.fill();
    drawPath([[-114, -62], [-86, -48], [-48, -48], [-4, -58]], 4.8, '#e6e1d3');
    drawPath([[-114, -78], [-84, -70], [-44, -78], [-4, -80]], 2.2, '#d9776c');
    ctx.fillStyle = '#d9c5a3';
    ctx.beginPath();
    ctx.roundRect(parkX - 24 * mToPx, parkY - 12 * mToPx, 32 * mToPx, 22 * mToPx, 10);
    ctx.fill();
  }

  // --- 2. Plot 211, 214, 215 Pedestrian Courtyards & Signature Circular Lawn ---
  drawPath([[-94, 46], [-66, 42], [-35, 34], [-35, -4], [-68, -14], [-94, -8], [-94, 46]], 6.2);
  {
    const [c211x, c211y] = toPx(-66, 18);
    ctx.fillStyle = '#ddd7c7';
    ctx.beginPath();
    ctx.arc(c211x, c211y, 19 * mToPx, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5c9142';
    ctx.beginPath();
    ctx.arc(c211x, c211y, 13.5 * mToPx, 0, Math.PI * 2);
    ctx.fill();
  }

  // Plot 214 courtyard walkways (strictly north of wy = -8 so clear of ramp-214!)
  drawPath([[28, 52], [58, 44], [80, 22], [74, 5], [35, 5], [32, 20], [28, 52]], 5.8);
  drawPath([[44, 18], [92, 18]], 5.0);

  // Plot 215 courtyard walkway (D13, C14, D15)
  drawPath([[32, -52], [100, -52]], 5.8);
  drawPath([[66, -52], [66, -70]], 5.0);

  // Winding N-S Green Promenade + Red Bike Lane from Yitzhak Navon Blvd (110), between Plots 211 and 214/215, then
  // south through the gap between Shoval's Plots 228 (east edge x = 10) and 229 (west edge x = 26)
  const spinePts: [number, number][] = [
    [-2, 110], [-5, 62], [2, 20], [-3, -28], [0, -80], [17, -96], [17, -150],
  ];
  drawPath(spinePts, 8.2, '#e6e1d3');
  drawPath(
    spinePts.map(([x, y]) => [x + 2.2, y]),
    2.2,
    '#d9776c',
  );
  // Northern red bike lane along Yitzhak Navon Blvd south sidewalk (wy = 110)
  drawPath([[-121, 110], [-50, 110], [-2, 110], [50, 110], [121, 110]], 2.0, '#d9776c');

  // --- 3. Connecting Asphalt Driveways (Drawn BEFORE parking lots, with seamless throats) ---
  const drawDriveway = (x1: number, y1: number, x2: number, y2: number, widthM: number) => {
    const [px1, py1] = toPx(x1, y1);
    const [px2, py2] = toPx(x2, y2);
    ctx.strokeStyle = '#d6d3cb';
    ctx.lineWidth = (widthM + 2.2) * mToPx;
    ctx.lineCap = 'butt';
    ctx.beginPath();
    ctx.moveTo(px1, py1);
    ctx.lineTo(px2, py2);
    ctx.stroke();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = widthM * mToPx;
    ctx.beginPath();
    ctx.moveTo(px1, py1);
    ctx.lineTo(px2, py2);
    ctx.stroke();
  };

  drawDriveway(-127, 95, -110, 95, 7.8);     // Shweger St → Plot 211 North Lot
  drawDriveway(-74, 84, -74, 92, 6.8);       // Plot 211 North Lot → Plot 211 Underground Garage Ramp
  drawDriveway(104, -34, 127, -34, 7.8);     // Benedikt St → Plot 214/215 Central Lot
  drawDriveway(48, -34, 48, -22, 6.8);       // Plot 214/215 West Throat → Plot 214 Underground Garage Ramp
  drawDriveway(17, -46, 46, -34, 6.4);       // Plot 214/215 West Throat → Plot 215 Underground Garage Ramp

  // --- 4. ALL 5 PROPERLY SCALED SURFACE PARKING LOTS (with open entry throats!) ---
  const drawParkingLot = (lot: SiteParkingLotDef) => {
    const [x, y] = toPx(lot.cx - lot.w / 2, lot.cy + lot.d / 2);
    const pw = lot.w * mToPx;
    const ph = lot.d * mToPx;

    // Concrete curb ONLY on closed sides so cars never appear trapped behind curbs!
    const curb = 2.6;
    ctx.fillStyle = '#d6d3cb';
    ctx.fillRect(
      x - (lot.openSide === 'W' || lot.openSide === 'EW' ? 0 : curb),
      y - (lot.openSide === 'N' ? 0 : curb),
      pw + (lot.openSide === 'W' || lot.openSide === 'E' ? curb : lot.openSide === 'EW' ? 0 : curb * 2),
      ph + (lot.openSide === 'N' || lot.openSide === 'S' ? curb : curb * 2),
    );

    // Dark charcoal asphalt pad
    ctx.fillStyle = '#334155';
    ctx.fillRect(x, y, pw, ph);

    ctx.strokeStyle = 'rgba(241, 245, 249, 0.72)';
    ctx.lineWidth = 1.4;

    if (lot.layout === 'double-ew') {
      const cols = Math.max(10, Math.round(lot.stalls / 2));
      const stallW = pw / cols;
      // Central aisle dashed yellow centerline
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.moveTo(x + 6, y + ph / 2);
      ctx.lineTo(x + pw - 6, y + ph / 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // White perpendicular stall dividers (~5.1m stalls north & south, ~5.3m driving aisle center)
      ctx.strokeStyle = 'rgba(241, 245, 249, 0.72)';
      for (let i = 1; i < cols; i++) {
        const lx = x + i * stallW;
        ctx.beginPath();
        ctx.moveTo(lx, y + 2);
        ctx.lineTo(lx, y + ph * 0.33);
        ctx.moveTo(lx, y + ph - 2);
        ctx.lineTo(lx, y + ph * 0.67);
        ctx.stroke();
      }
      // Blue accessible stalls near the entrance throat
      for (let a = 0; a < lot.accessibleStalls; a++) {
        const colIdx = lot.openSide === 'W' ? a + 1 : cols - 2 - a;
        const ax = x + (colIdx + 0.12) * stallW;
        ctx.fillStyle = 'rgba(37, 99, 235, 0.85)';
        ctx.fillRect(ax, y + 3, stallW * 0.76, ph * 0.30 - 3);
      }
      // Landscaped concrete planter islands (which also receive 3D courtyard trees!)
      const islandCols = [Math.floor(cols * 0.35), Math.floor(cols * 0.70)];
      for (const ic of islandCols) {
        const ix = x + ic * stallW + 2;
        ctx.fillStyle = '#5c9142';
        ctx.beginPath();
        ctx.roundRect(ix, y + 3, stallW - 4, ph * 0.30 - 3, 4);
        ctx.fill();
      }
    } else if (lot.layout === 'single-ns') {
      // Realistic 5.6 m deep perpendicular curbside stalls directly opening onto Shweger St / Benedikt St
      const rows = lot.stalls;
      const stallH = ph / rows;
      for (let i = 1; i < rows; i++) {
        const ly = y + i * stallH;
        ctx.beginPath();
        ctx.moveTo(x + 2, ly);
        ctx.lineTo(x + pw - 2, ly);
        ctx.stroke();
      }
      for (let a = 0; a < lot.accessibleStalls; a++) {
        const ay = y + (Math.floor(rows / 2) - 1 + a + 0.12) * stallH;
        ctx.fillStyle = 'rgba(37, 99, 235, 0.85)';
        ctx.fillRect(x + 3, ay, pw - 6, stallH * 0.76);
      }
    } else {
      // Realistic 5.6 m deep horizontal curbside stalls directly opening onto South Park Rd
      const cols = lot.stalls;
      const stallW = pw / cols;
      for (let i = 1; i < cols; i++) {
        const lx = x + i * stallW;
        ctx.beginPath();
        ctx.moveTo(lx, y + 2);
        ctx.lineTo(lx, y + ph - 2);
        ctx.stroke();
      }
      for (let a = 0; a < lot.accessibleStalls; a++) {
        const ax = x + (a + 2.12) * stallW;
        ctx.fillStyle = 'rgba(37, 99, 235, 0.85)';
        ctx.fillRect(ax, y + 3, stallW * 0.76, ph - 6);
      }
    }
  };

  for (const lot of SITE_PARKING_LOTS) {
    drawParkingLot(lot);
  }

  // --- 5. Underground Garage Ramp Approach Markings ---
  for (const r of SITE_GARAGE_RAMPS) {
    const isNS = r.descendDir === 'N' || r.descendDir === 'S';
    const wM = isNS ? r.w : r.len;
    const hM = isNS ? r.len : r.w;
    const [rx, ry] = toPx(r.cx - wM / 2, r.cy + hM / 2);
    const rw = wM * mToPx;
    const rh = hM * mToPx;
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(rx - 3, ry - 3, rw + 6, rh + 6);
    const rg = ctx.createLinearGradient(rx, ry, rx, ry + rh);
    if (r.descendDir === 'S') {
      rg.addColorStop(0, '#3f4d61');
      rg.addColorStop(1, '#0f172a');
    } else {
      rg.addColorStop(0, '#0f172a');
      rg.addColorStop(1, '#3f4d61');
    }
    ctx.fillStyle = rg;
    ctx.fillRect(rx, ry, rw, rh);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(rx + rw / 2, ry + 4);
    ctx.lineTo(rx + rw / 2, ry + rh - 4);
    ctx.stroke();
  }

  // --- 6. Subtle Plot Badges (Positioned strictly clear of all ramps & buildings!) ---
  const plotBadges: [string, number, number][] = [
    ['PLOT 211', -106, 78],
    ['PLOT 214', 18, 78],
    ['PLOT 215', 26, -80],
  ];
  for (const [label, wx, wy] of plotBadges) {
    const [px, py] = toPx(wx, wy);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.58)';
    ctx.beginPath();
    ctx.roundRect(px, py - 15, 108, 26, 13);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 15px Inter, system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(label, px + 15, py + 3);
  }

  // --- 7. Soft Contact AO Shadows Beneath Shmurat Almogim Buildings ---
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

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Smooth organic Mediterranean coastal ocean color texture (soft foam surf → shallow turquoise → deep blue). */
function createCoastalOceanColorTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const W = 512;
  const H = 64;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // u = 0 is far west (deep sea), u = 1 is east shoreline (wx = -1140)
  const g = ctx.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0.0, '#0f4c81');
  g.addColorStop(0.65, '#156299');
  g.addColorStop(0.90, '#2289be');
  g.addColorStop(0.965, '#38bdf8');
  g.addColorStop(0.992, '#bae6fd');
  g.addColorStop(1.0, '#e0f2fe');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Smooth multi-octave organic wave bump map (zero harsh boxy horizontal scanlines!). */
function createOrganicWaterBumpTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const S = 256;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const img = ctx.createImageData(S, S);
  const data = img.data;
  const tau = Math.PI * 2;
  for (let y = 0; y < S; y++) {
    const v = y / S;
    for (let x = 0; x < S; x++) {
      const u = x / S;
      const w =
        Math.sin((u * 3 + v * 2) * tau) * 0.35 +
        Math.sin((u * 7 - v * 5) * tau) * 0.25 +
        Math.cos((u * 5 + v * 9) * tau) * 0.22 +
        Math.sin((u * 11 + v * 4) * tau) * 0.18;
      const shade = Math.max(0, Math.min(255, Math.round(128 + w * 48)));
      const idx = (y * S + x) * 4;
      data[idx] = shade;
      data[idx + 1] = shade;
      data[idx + 2] = shade;
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(18, 36);
  return tex;
}

/** Build clean, flush-grounded 3D underground garage entry portals & ramps (zero floor clipping!). */
function buildGarageRamps(
  ramps: GarageRampDef[],
  ownedGeos: THREE.BufferGeometry[],
  ownedMats: THREE.Material[],
): THREE.Group {
  const group = new THREE.Group();

  const matConcrete = new THREE.MeshStandardMaterial({ color: 0xd6d3cb, roughness: 0.85 });
  const matPortalDark = new THREE.MeshStandardMaterial({ color: 0x0b1120, roughness: 0.95 });
  const matSignBlue = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    emissive: 0x1e40af,
    emissiveIntensity: 0.35,
    roughness: 0.3,
  });
  const matGateYellow = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.45 });
  ownedMats.push(matConcrete, matPortalDark, matSignBlue, matGateYellow);

  for (const r of ramps) {
    const rg = new THREE.Group();
    rg.position.set(r.cx, 0, -r.cy);
    // Local +Z points in the descending direction of the ramp
    const yaw =
      r.descendDir === 'S'
        ? 0
        : r.descendDir === 'N'
          ? Math.PI
          : r.descendDir === 'E'
            ? Math.PI / 2
            : -Math.PI / 2;
    rg.rotation.y = yaw;

    // Tapered low concrete parapet walls flanking both sides of the ramp
    const wallGeo = new THREE.BoxGeometry(0.42, 0.9, r.len);
    ownedGeos.push(wallGeo);
    for (const side of [-1, 1]) {
      const wall = new THREE.Mesh(wallGeo, matConcrete);
      wall.position.set(side * (r.w / 2 + 0.21), 0.45, 0);
      wall.castShadow = true;
      wall.receiveShadow = true;
      rg.add(wall);
    }

    // Architectural concrete portal hood & recessed dark tunnel opening at the deep end (sits cleanly on y=0)
    const headGeo = new THREE.BoxGeometry(r.w + 1.0, 2.75, 1.5);
    const voidGeo = new THREE.BoxGeometry(r.w - 0.6, 2.15, 0.25);
    const signGeo = new THREE.BoxGeometry(2.0, 0.62, 0.16);
    const gatePostGeo = new THREE.BoxGeometry(0.22, 1.05, 0.22);
    const gateArmGeo = new THREE.BoxGeometry(r.w * 0.44, 0.1, 0.1);
    ownedGeos.push(headGeo, voidGeo, signGeo, gatePostGeo, gateArmGeo);

    const head = new THREE.Mesh(headGeo, matConcrete);
    head.position.set(0, 1.375, r.len / 2 - 0.75);
    head.castShadow = true;
    head.receiveShadow = true;
    rg.add(head);

    const tunnelVoid = new THREE.Mesh(voidGeo, matPortalDark);
    tunnelVoid.position.set(0, 1.08, r.len / 2 - 1.54);
    rg.add(tunnelVoid);

    const sign = new THREE.Mesh(signGeo, matSignBlue);
    sign.position.set(0, 2.38, r.len / 2 - 1.56);
    rg.add(sign);

    const gatePost = new THREE.Mesh(gatePostGeo, matGateYellow);
    gatePost.position.set(-r.w / 2 + 0.25, 0.52, -r.len / 2 + 1.2);
    rg.add(gatePost);

    const gateArm = new THREE.Mesh(gateArmGeo, matGateYellow);
    gateArm.position.set(-r.w * 0.22, 0.92, -r.len / 2 + 1.2);
    rg.add(gateArm);

    group.add(rg);
  }

  return group;
}

/** Build a smooth, crease-free sculpted Mount Carmel ridge strictly east of Route 11 (wx >= 355). */
function buildMountCarmelRidge(
  ownedGeos: THREE.BufferGeometry[],
  ownedMats: THREE.Material[],
): THREE.Mesh {
  const widthX = 760; // Spans wx = 355 .. 1115 (east of Route 11 at wx = 344)
  const depthZ = 2900;
  const segX = 36;
  const segZ = 64;
  const geo = new THREE.PlaneGeometry(widthX, depthZ, segX, segZ);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const lx = pos.getX(i); // -widthX/2 .. +widthX/2
    const lz = pos.getZ(i); // -depthZ/2 .. +depthZ/2
    const t = Math.max(0, (lx + widthX / 2) / widthX); // 0 at west toe (wx=355), 1 at east crest (wx=1115)
    const edgeFadeZ = Math.max(0, 1 - Math.pow(Math.abs(lz) / (depthZ * 0.5), 4));
    const ridgeWave =
      1 +
      0.16 * Math.sin(lz * 0.0045 + 0.6) +
      0.10 * Math.cos(lz * 0.011 - 0.8) +
      0.06 * Math.sin(lx * 0.012 + lz * 0.007);
    const elev = Math.pow(t, 1.55) * 185 * ridgeWave * edgeFadeZ;
    pos.setY(i, elev - 0.4);
  }
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    color: 0x577848,
    roughness: 0.96,
    metalness: 0.0,
  });
  ownedGeos.push(geo);
  ownedMats.push(mat);

  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(355 + widthX / 2, 0, -260);
  mesh.receiveShadow = true;
  return mesh;
}

/** Create a rounded-stadium 2D closed shape (for Sammy Ofer's signature organic rounded bowl). */
function createRoundedRectPath(w: number, d: number, r: number, ccw = false): THREE.Path {
  const hw = w / 2;
  const hd = d / 2;
  const cr = Math.min(r, hw * 0.95, hd * 0.95);
  const path = new THREE.Path();
  if (!ccw) {
    path.moveTo(-hw + cr, -hd);
    path.lineTo(hw - cr, -hd);
    path.absarc(hw - cr, -hd + cr, cr, -Math.PI / 2, 0, false);
    path.lineTo(hw, hd - cr);
    path.absarc(hw - cr, hd - cr, cr, 0, Math.PI / 2, false);
    path.lineTo(-hw + cr, hd);
    path.absarc(-hw + cr, hd - cr, cr, Math.PI / 2, Math.PI, false);
    path.lineTo(-hw, -hd + cr);
    path.absarc(-hw + cr, -hd + cr, cr, Math.PI, Math.PI * 1.5, false);
  } else {
    path.moveTo(-hw + cr, -hd);
    path.absarc(-hw + cr, -hd + cr, cr, Math.PI * 1.5, Math.PI, true);
    path.lineTo(-hw, hd - cr);
    path.absarc(-hw + cr, hd - cr, cr, Math.PI, Math.PI / 2, true);
    path.lineTo(hw - cr, hd);
    path.absarc(hw - cr, hd - cr, cr, Math.PI / 2, 0, true);
    path.lineTo(hw, -hd + cr);
    path.absarc(hw - cr, -hd + cr, cr, 0, -Math.PI / 2, true);
    path.lineTo(-hw + cr, -hd);
  }
  return path;
}

function createStadiumRingGeometry(
  outerW: number,
  outerD: number,
  outerR: number,
  innerW: number,
  innerD: number,
  innerR: number,
  height: number,
  bevel = 0,
): THREE.BufferGeometry {
  const outer = createRoundedRectPath(outerW, outerD, outerR, false);
  const shape = new THREE.Shape(outer.getPoints(32));
  const hole = createRoundedRectPath(innerW, innerD, innerR, true);
  shape.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 24,
  });
  // Extrude runs along +Z; rotate so shape lies in XZ plane and extrudes upward (+Y)
  geo.rotateX(-Math.PI / 2);
  return geo;
}

/** Crisp mowed-stripe FIFA football pitch texture for Sammy Ofer Stadium. */
function createPitchTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const W = 512;
  const H = 768;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Alternating mowed grass stripes
  const stripes = 14;
  const sh = H / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#2f8a36' : '#3a9c40';
    ctx.fillRect(0, i * sh, W, sh + 1);
  }

  // Crisp white FIFA pitch markings
  const padX = W * 0.08;
  const padY = H * 0.06;
  const pw = W - padX * 2;
  const ph = H - padY * 2;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.lineWidth = 4;
  ctx.strokeRect(padX, padY, pw, ph);
  // Halfway line & center circle
  ctx.beginPath();
  ctx.moveTo(padX, H / 2);
  ctx.lineTo(padX + pw, H / 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(W / 2, H / 2, pw * 0.135, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(W / 2, H / 2, 5, 0, Math.PI * 2);
  ctx.fill();
  // Penalty areas (north & south)
  const boxW = pw * 0.56;
  const boxH = ph * 0.155;
  ctx.strokeRect((W - boxW) / 2, padY, boxW, boxH);
  ctx.strokeRect((W - boxW) / 2, padY + ph - boxH, boxW, boxH);
  const sixW = pw * 0.27;
  const sixH = ph * 0.055;
  ctx.strokeRect((W - sixW) / 2, padY, sixW, sixH);
  ctx.strokeRect((W - sixW) / 2, padY + ph - sixH, sixW, sixH);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds an iconic, unmistakable 1:1 3D architectural model of Haifa's Sammy Ofer Stadium
 * (30,780 seats, designed by KSS & Mansfeld-Kehat) anchored at its exact real GPS coordinates
 * (wx = -306, wy = +827, 208×236 m, 33 m tall):
 *   - Golden curved outer shell with vertical champagne-gold architectural ribs
 *   - Recessed dark glazed concourse & structural colonnade
 *   - Sweeping cantilevered golden roof ring framing the open rectangular oculus
 *   - Multi-tier interior seating bowl (lower + upper grandstands)
 *   - Striped FIFA green football pitch (68×105 m) with crisp white field markings & floodlight strips
 */
function buildSammyOferStadium(
  ownedGeos: THREE.BufferGeometry[],
  ownedMats: THREE.Material[],
  ownedTextures?: THREE.Texture[],
): THREE.Group {
  const group = new THREE.Group();
  const { cx, cy, w, d, h, pitchW, pitchD } = SAMMY_OFER_STADIUM;
  group.position.set(cx, 0, -cy);

  const matConcourse = new THREE.MeshStandardMaterial({ color: 0x263140, roughness: 0.45, metalness: 0.4 });
  const matGoldShell = new THREE.MeshStandardMaterial({ color: 0xdcb869, roughness: 0.36, metalness: 0.44 });
  const matGoldRoof = new THREE.MeshStandardMaterial({ color: 0xe8cc84, roughness: 0.32, metalness: 0.38 });
  const matGoldRib = new THREE.MeshStandardMaterial({ color: 0xbfa054, roughness: 0.42, metalness: 0.52 });
  const matSeatsLower = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.85 }); // Haifa green lower tier
  const matSeatsUpper = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.85 }); // Deep slate-blue upper tier
  const matTruss = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.35, metalness: 0.45 });
  const matFlood = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfef9c3,
    emissiveIntensity: 0.85,
    roughness: 0.15,
  });
  const pitchTex = createPitchTexture();
  if (pitchTex && ownedTextures) ownedTextures.push(pitchTex);
  const matPitch = new THREE.MeshStandardMaterial({
    map: pitchTex,
    color: pitchTex ? 0xffffff : 0x35963c,
    roughness: 0.88,
  });
  const matTrack = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 });

  ownedMats.push(
    matConcourse,
    matGoldShell,
    matGoldRoof,
    matGoldRib,
    matSeatsLower,
    matSeatsUpper,
    matTruss,
    matFlood,
    matPitch,
    matTrack,
  );

  // 1. Dark stadium pitch apron & FIFA mowed grass field (68 x 105 m)
  const apronGeo = new THREE.PlaneGeometry(pitchW + 28, pitchD + 28);
  apronGeo.rotateX(-Math.PI / 2);
  const pitchGeo = new THREE.PlaneGeometry(pitchW + 8, pitchD + 10);
  pitchGeo.rotateX(-Math.PI / 2);
  ownedGeos.push(apronGeo, pitchGeo);

  const apron = new THREE.Mesh(apronGeo, matTrack);
  apron.position.y = 0.25;
  apron.receiveShadow = true;
  const pitch = new THREE.Mesh(pitchGeo, matPitch);
  pitch.position.y = 0.32;
  pitch.receiveShadow = true;
  group.add(apron, pitch);

  // 2. Ground-level recessed dark-glass concourse & podium base (y = 0..7.5 m)
  const concourseGeo = createStadiumRingGeometry(w - 10, d - 10, 82, pitchW + 14, pitchD + 14, 16, 7.5);
  ownedGeos.push(concourseGeo);
  const concourse = new THREE.Mesh(concourseGeo, matConcourse);
  concourse.castShadow = true;
  concourse.receiveShadow = true;
  group.add(concourse);

  // 3. Multi-tier interior seating bowl (visible through the open roof oculus!)
  const lowerBowlGeo = createStadiumRingGeometry(w - 28, d - 28, 70, pitchW + 18, pitchD + 18, 14, 10.5);
  const upperBowlGeo = createStadiumRingGeometry(w - 18, d - 18, 76, pitchW + 46, pitchD + 46, 22, 12.5);
  ownedGeos.push(lowerBowlGeo, upperBowlGeo);
  const lowerBowl = new THREE.Mesh(lowerBowlGeo, matSeatsLower);
  lowerBowl.position.y = 1.0;
  lowerBowl.receiveShadow = true;
  const upperBowl = new THREE.Mesh(upperBowlGeo, matSeatsUpper);
  upperBowl.position.y = 11.5;
  upperBowl.receiveShadow = true;
  group.add(lowerBowl, upperBowl);

  // 4. Sculpted golden metallic outer facade shell (flaring subtly from concourse to roof, y = 7..29 m)
  const shellMidGeo = createStadiumRingGeometry(w - 2, d - 2, 86, w - 18, d - 18, 76, 11.0);
  const shellTopGeo = createStadiumRingGeometry(w, d, 88, w - 22, d - 22, 74, 11.5, 0.8);
  ownedGeos.push(shellMidGeo, shellTopGeo);
  const shellMid = new THREE.Mesh(shellMidGeo, matGoldShell);
  shellMid.position.y = 7.0;
  shellMid.castShadow = true;
  shellMid.receiveShadow = true;
  const shellTop = new THREE.Mesh(shellTopGeo, matGoldShell);
  shellTop.position.y = 17.8;
  shellTop.castShadow = true;
  shellTop.receiveShadow = true;
  group.add(shellMid, shellTop);

  // 5. Iconic sweeping golden cantilevered roof canopy with open rectangular oculus (y = 29..33.5 m)
  const roofGeo = createStadiumRingGeometry(w + 2, d + 2, 89, pitchW + 16, pitchD + 16, 12, 3.6, 1.1);
  const oculusRimGeo = createStadiumRingGeometry(pitchW + 22, pitchD + 22, 14, pitchW + 14, pitchD + 14, 10, 1.4);
  ownedGeos.push(roofGeo, oculusRimGeo);
  const roof = new THREE.Mesh(roofGeo, matGoldRoof);
  roof.position.y = h - 4.0;
  roof.castShadow = true;
  roof.receiveShadow = true;
  const oculusRim = new THREE.Mesh(oculusRimGeo, matTruss);
  oculusRim.position.y = h - 4.6;
  group.add(roof, oculusRim);

  // 6. Architectural vertical metallic facade ribs encircling the rounded stadium perimeter (InstancedMesh)
  const ribPts = createRoundedRectPath(w + 0.8, d + 0.8, 88, false).getSpacedPoints(48);
  const ribGeo = new THREE.BoxGeometry(1.1, h - 5.5, 2.2);
  ownedGeos.push(ribGeo);
  const ribs = new THREE.InstancedMesh(ribGeo, matGoldRib, ribPts.length - 1);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < ribPts.length - 1; i++) {
    const p = ribPts[i];
    const next = ribPts[i + 1];
    const ang = Math.atan2(next.y - p.y, next.x - p.x);
    dummy.position.set(p.x, (h - 5.5) / 2 + 2.2, -p.y);
    dummy.rotation.set(0, ang, 0);
    dummy.updateMatrix();
    ribs.setMatrixAt(i, dummy.matrix);
  }
  ribs.instanceMatrix.needsUpdate = true;
  ribs.castShadow = true;
  group.add(ribs);

  // 7. Sleek glowing rooftop floodlight strips along East & West inner oculus edges
  const floodGeo = new THREE.BoxGeometry(2.2, 1.2, pitchD * 0.62);
  ownedGeos.push(floodGeo);
  for (const side of [-1, 1]) {
    const flood = new THREE.Mesh(floodGeo, matFlood);
    flood.position.set(side * (pitchW / 2 + 9), h - 3.6, 0);
    group.add(flood);
  }

  return group;
}

/** Create a proper triangular-prism pitched gable roof (not a tapering cone!). */
function createGableRoofGeometry(widthX: number, depthZ: number, peakH: number): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-depthZ / 2, 0);
  shape.lineTo(depthZ / 2, 0);
  shape.lineTo(0, peakH);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: widthX, bevelEnabled: false });
  // Extrude runs along +Z; rotate so ridge runs along X (widthX) and gable spans Z (depthZ)
  geo.translate(0, 0, -widthX / 2);
  geo.rotateY(Math.PI / 2);
  return geo;
}

/**
 * Builds rich, realistic 3D exterior surroundings at true 1:1 Haifa scale:
 *   - Unified, zero-Z-fighting animated Mediterranean Sea + stone breakwaters (West, wx <= -1140)
 *   - Smooth sculpted Mount Carmel ridge strictly east of Route 11 (wx >= 400)
 *   - Separate `parkingGroup` (all 3 underground garage portals) & `oceanGroup` (hides cleanly on raw Satellite/Street Map if desired)
 *   - Multi-species trees, parked cars in all 5 lots, live Hwy 4 & Hwy 2 traffic, and Coastal Train
 *   - Full 3D buildings from Shmurat Almogim all the way to the sea shore (`neighborsGroup`)
 */
/**
 * Real footprints of the other Neot Navon developers' buildings (traced from the zoning plan and the
 * neighbourhood map, see tools/build_neot_navon_plan.py), extruded to their published storey counts.
 * A white floor slab marks every storey; towers get a slightly cooler body colour. Everything is merged
 * into four meshes (midrise bodies, tower bodies, slabs, edges) so the 27 buildings cost four draw calls.
 */
/**
 * Ground outline of every Neot Navon plot, coloured by developer: one merged mesh of 2.4 m wide kerb ribbons
 * standing 0.5 m proud of the ground, so it reads on the landscape and the satellite layer alike.
 */
export function buildPlotMarks(ownedGeos: THREE.BufferGeometry[], ownedMats: THREE.Material[]): THREE.Group {
  const group = new THREE.Group();
  group.name = 'neot-navon-plot-marks';
  const W = 2.4;
  const H = 0.5;
  const parts: THREE.BufferGeometry[] = [];
  const color = new THREE.Color();
  for (const m of PLOT_MARKS) {
    const [x0, y0, x1, y1] = m.rect;
    color.set(m.color);
    const sides: [number, number, number, number][] = [
      [(x0 + x1) / 2, y0, x1 - x0 + W, W],
      [(x0 + x1) / 2, y1, x1 - x0 + W, W],
      [x0, (y0 + y1) / 2, W, y1 - y0 - W],
      [x1, (y0 + y1) / 2, W, y1 - y0 - W],
    ];
    for (const [cx, cy, w, d] of sides) {
      const g = new THREE.BoxGeometry(w, H, d);
      g.translate(cx, H / 2 + 0.05, -cy);
      const n = g.attributes.position.count;
      const cols = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) color.toArray(cols, i * 3);
      g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
      parts.push(g);
    }
  }
  const geo = mergeGeometries(parts);
  parts.forEach((g) => g.dispose());
  if (!geo) return group;
  const mat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  ownedGeos.push(geo);
  ownedMats.push(mat);
  group.add(new THREE.Mesh(geo, mat));
  return group;
}

/**
 * One storey (3.15 m) × one 3.6 m bay of an apartment facade: rendered plaster with a dark glazed window band.
 * Extruded walls get world-metre UVs (u along the wall, v = 1 − height), so a repeat of (1/3.6, −1/3.15)
 * puts one window per bay on every floor.
 */
function createMassingWindowTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const W = 144;
  const H = 126; // 40 px per metre
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);
  // canvas y = 0 is the top of the storey
  const glass = ctx.createLinearGradient(0, 22, 0, 90);
  glass.addColorStop(0, '#4b5a6e');
  glass.addColorStop(0.55, '#2f3b4c');
  glass.addColorStop(1, '#3d4a5c');
  ctx.fillStyle = glass;
  ctx.fillRect(14, 22, 116, 68);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(14, 22, 116, 6);
  ctx.fillStyle = '#d9dde2';
  ctx.fillRect(70, 22, 4, 68); // mullion
  ctx.fillStyle = '#c9ccd0';
  ctx.fillRect(10, 90, 124, 4); // sill
  ctx.fillStyle = '#e4e2dc';
  ctx.fillRect(0, H - 8, W, 8); // floor slab line
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1 / 3.6, -1 / FLOOR_H);
  tex.offset.set(0, 1 / FLOOR_H);
  tex.anisotropy = 4;
  return tex;
}

export function buildNeotNavonMassing(
  ownedGeos: THREE.BufferGeometry[],
  ownedMats: THREE.Material[],
  ownedTextures?: THREE.Texture[],
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'neot-navon-massing';
  const windows = createMassingWindowTexture();
  const matBody = new THREE.MeshStandardMaterial({ color: 0xf3f1ea, roughness: 0.84, map: windows });
  const matTower = new THREE.MeshStandardMaterial({ color: 0xe9edf1, roughness: 0.78, map: windows });
  if (windows) ownedTextures?.push(windows);
  const matSlab = new THREE.MeshStandardMaterial({ color: 0xfdfdfb, roughness: 0.7 });
  const matEdge = new THREE.LineBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.35 });
  ownedMats.push(matBody, matTower, matSlab, matEdge);

  const bodies: THREE.BufferGeometry[] = [];
  const towers: THREE.BufferGeometry[] = [];
  const slabs: THREE.BufferGeometry[] = [];
  const edges: THREE.BufferGeometry[] = [];
  for (const m of NEOT_NAVON_MASSING) {
    const xs = m.poly.map((p) => p[0]);
    const ys = m.poly.map((p) => p[1]);
    const cx = xs.reduce((a, v) => a + v, 0) / xs.length;
    const cy = ys.reduce((a, v) => a + v, 0) / ys.length;
    const shape = new THREE.Shape(m.poly.map(([x, y]) => new THREE.Vector2(x - cx, y - cy)));
    const body = new THREE.ExtrudeGeometry(shape, { depth: m.heightM, bevelEnabled: false });
    // Roof cap (group 0) samples a plain wall texel, so only the walls show windows
    const uv = body.attributes.uv;
    const cap = body.groups[0];
    if (uv && cap) for (let i = cap.start; i < cap.start + cap.count; i++) uv.setXY(i, 0.3, 0.85);
    body.rotateX(-Math.PI / 2);
    const edge = new THREE.EdgesGeometry(body);
    body.translate(cx, 0, -cy);
    edge.translate(cx, 0, -cy);
    (m.kind === 'tower' ? towers : bodies).push(body);
    edges.push(edge);

    // Slabs stick out ~0.6 m: scale the footprint about its centre by the matching factor.
    const sx = 1 + 1.2 / Math.max(4, Math.max(...xs) - Math.min(...xs));
    const sz = 1 + 1.2 / Math.max(4, Math.max(...ys) - Math.min(...ys));
    const slab = new THREE.ExtrudeGeometry(shape, { depth: 0.22, bevelEnabled: false });
    slab.rotateX(-Math.PI / 2);
    slab.scale(sx, 1, sz);
    for (let f = 1; f < m.storeys; f++) slabs.push(slab.clone().translate(cx, f * FLOOR_H - 0.11, -cy));
    slab.dispose();
  }

  const merge = (parts: THREE.BufferGeometry[]): THREE.BufferGeometry | null => {
    if (!parts.length) return null;
    const geo = mergeGeometries(parts.map((g) => (g.index ? g.toNonIndexed() : g)));
    parts.forEach((g) => g.dispose());
    if (geo) ownedGeos.push(geo);
    return geo;
  };
  for (const [parts, mat] of [
    [bodies, matBody],
    [towers, matTower],
    [slabs, matSlab],
  ] as const) {
    const geo = merge(parts);
    if (!geo) continue;
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }
  const edgeGeo = merge(edges);
  if (edgeGeo) group.add(new THREE.LineSegments(edgeGeo, matEdge));
  return group;
}

const RESIDENTIAL_KINDS = new Set(['tower', 'boutique', 'commercial-res']);

/**
 * Gives every residential context block (Neot Navon, Neot Peres, …) a recognisable apartment-building
 * facade: a white balcony slab at every floor plus a dark ribbon-window band between slabs. All bands
 * across the whole neighbourhood are drawn with two InstancedMeshes (2 draw calls in total).
 */
export function buildResidentialFacadeBands(
  ownedGeos: THREE.BufferGeometry[],
  ownedMats: THREE.Material[],
): THREE.Group {
  const group = new THREE.Group();
  const slabs: THREE.Matrix4[] = [];
  const glass: THREE.Matrix4[] = [];
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  for (const nb of CONTEXT_BLOCKS) {
    if (!RESIDENTIAL_KINDS.has(nb.kind)) continue;
    q.setFromAxisAngle(up, nb.rotY ?? 0);
    // Commercial podiums hide the ground floor, so their bands start one floor higher.
    const first = nb.kind === 'commercial-res' ? 2 : 1;
    for (let f = first; f < nb.floors; f++) {
      slabs.push(
        new THREE.Matrix4().compose(
          new THREE.Vector3(nb.cx, f * FLOOR_H, -nb.cy),
          q,
          new THREE.Vector3(nb.w + 1.3, 0.22, nb.d + 1.3),
        ),
      );
    }
    for (let f = first - 1; f < nb.floors; f++) {
      glass.push(
        new THREE.Matrix4().compose(
          new THREE.Vector3(nb.cx, (f + 0.55) * FLOOR_H, -nb.cy),
          q,
          new THREE.Vector3(nb.w + 0.12, FLOOR_H * 0.42, nb.d + 0.12),
        ),
      );
    }
  }
  const unit = new THREE.BoxGeometry(1, 1, 1);
  const slabMat = new THREE.MeshStandardMaterial({ color: 0xfafaf7, roughness: 0.7 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x51657a, roughness: 0.3, metalness: 0.35 });
  ownedGeos.push(unit);
  ownedMats.push(slabMat, glassMat);
  for (const [mats, mat, shadow] of [
    [slabs, slabMat, true],
    [glass, glassMat, false],
  ] as const) {
    if (!mats.length) continue;
    const mesh = new THREE.InstancedMesh(unit, mat, mats.length);
    mats.forEach((m, i) => mesh.setMatrixAt(i, m));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    mesh.computeBoundingSphere();
    group.add(mesh);
  }
  return group;
}

export function buildSiteSurroundings(
  buildings: BuildingDef[],
  ownedGeos: THREE.BufferGeometry[],
  ownedMats: THREE.Material[],
  ownedTextures?: THREE.Texture[],
): {
  landscapeGroup: THREE.Group;
  oceanGroup: THREE.Group;
  parkingGroup: THREE.Group;
  neighborsGroup: THREE.Group;
  update: (dt: number) => void;
} {
  const landscapeGroup = new THREE.Group();
  const oceanGroup = new THREE.Group();
  const parkingGroup = new THREE.Group();
  const neighborsGroup = new THREE.Group();

  // --- 1. Unified Zero-Z-Fighting Shimmering Mediterranean Sea & Stone Breakwaters (wx <= -1140) ---
  const oceanColor = createCoastalOceanColorTexture();
  const waterBump = createOrganicWaterBumpTexture();
  if (oceanColor && ownedTextures) ownedTextures.push(oceanColor);
  if (waterBump && ownedTextures) ownedTextures.push(waterBump);

  const seaGeo = new THREE.PlaneGeometry(2400, 5400);
  const seaMat = new THREE.MeshStandardMaterial({
    map: oceanColor,
    color: oceanColor ? 0xffffff : 0x16669c,
    roughness: 0.18,
    metalness: 0.34,
    bumpMap: waterBump,
    bumpScale: 0.35,
  });
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x9c9484, roughness: 0.96 });
  ownedGeos.push(seaGeo);
  ownedMats.push(seaMat, rockMat);

  // Single continuous ocean plane abutting the golden beach cleanly at wx = -1258 (ZERO overlap!)
  const sea = new THREE.Mesh(seaGeo, seaMat);
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(-1258 - 1200, -0.04, -260);
  oceanGroup.add(sea);

  // Iconic Haifa Dado / Hof HaCarmel coastal stone breakwaters jutting gently into the surf
  const bwGeo = new THREE.BoxGeometry(34, 2.0, 12);
  ownedGeos.push(bwGeo);
  for (const wy of [540, 270, 30, -180]) {
    const bw = new THREE.Mesh(bwGeo, rockMat);
    bw.position.set(-1274, 0.7, -wy);
    bw.castShadow = true;
    bw.receiveShadow = true;
    oceanGroup.add(bw);
  }

  // --- 2. Smooth Sculpted Mount Carmel Ridge (Strictly East of Route 11, wx >= 355) ---
  // Grouped with procedural ocean terrain so raw Satellite / Hybrid / Street Map tiles show seamlessly across Carmel!
  oceanGroup.add(buildMountCarmelRidge(ownedGeos, ownedMats));

  // --- 3. 3D Underground Parking Garage Portals & Ramps (Plots 211, 214, 215) ---
  parkingGroup.add(buildGarageRamps(SITE_GARAGE_RAMPS, ownedGeos, ownedMats));

  // --- 3b. Iconic 3D Sammy Ofer Stadium (Haifa's 30,780-seat golden landmark at exact GPS offset!) ---
  neighborsGroup.add(buildSammyOferStadium(ownedGeos, ownedMats, ownedTextures));

  // --- 4. SW Park Circular Multi-Sail Playground Canopy ---
  const poleGeo = new THREE.CylinderGeometry(0.14, 0.14, 4.4, 8);
  const poleMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.4, metalness: 0.5 });
  const sailOrange = new THREE.MeshStandardMaterial({ color: 0xea583c, roughness: 0.62, side: THREE.DoubleSide });
  const sailBlue = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.62, side: THREE.DoubleSide });
  ownedGeos.push(poleGeo);
  ownedMats.push(poleMat, sailOrange, sailBlue);

  const parkCx = -68;
  const parkCz = 54; // y = -54, the middle of the park strip south of Plot 211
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

  // --- 5. Multi-Species Trees, Parked Cars in All 5 Lots, Hwy 4 & Hwy 2 Cars, Coastal Train & Street Props ---
  const props = buildSiteLandscapeProps(buildings, ownedGeos, ownedMats);
  landscapeGroup.add(props.group);
  parkingGroup.add(props.parkedCarsGroup);

  // --- 6. Surrounding Neot Navon & Full Coastal Corridor Buildings Up to the Sea Shore ---
  const matNeighborBody = new THREE.MeshStandardMaterial({ color: 0xf7f6f2, roughness: 0.85 });
  const matNeighborTower = new THREE.MeshStandardMaterial({ color: 0xf1f0eb, roughness: 0.82 });
  const matNeighborRoof = new THREE.MeshStandardMaterial({ color: 0xe2e0d8, roughness: 0.9 });
  const matCommercialBase = new THREE.MeshStandardMaterial({ color: 0xe6d6d2, roughness: 0.78 });
  const matPublic = new THREE.MeshStandardMaterial({ color: 0xe2ebf2, roughness: 0.84 });
  const matOfficeGlass = new THREE.MeshStandardMaterial({ color: 0x5c85a6, roughness: 0.24, metalness: 0.45 });
  const matOfficeMullion = new THREE.MeshStandardMaterial({ color: 0xdbe4ed, roughness: 0.5, metalness: 0.35 });
  const matIndustrialWall = new THREE.MeshStandardMaterial({ color: 0xe8e2d5, roughness: 0.88 });
  const matIndustrialRoof = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.68, metalness: 0.22 });
  const matCampusWall = new THREE.MeshStandardMaterial({ color: 0xf4eee1, roughness: 0.88 });
  const matTerracotta = new THREE.MeshStandardMaterial({ color: 0xb85a3a, roughness: 0.82 });
  const matBeachTower = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.48, metalness: 0.12 });
  const matBeachGlass = new THREE.MeshStandardMaterial({ color: 0x2c6f9e, roughness: 0.18, metalness: 0.52 });
  const matNeighborEdge = new THREE.LineBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.28 });

  ownedMats.push(
    matNeighborBody,
    matNeighborTower,
    matNeighborRoof,
    matCommercialBase,
    matPublic,
    matOfficeGlass,
    matOfficeMullion,
    matIndustrialWall,
    matIndustrialRoof,
    matCampusWall,
    matTerracotta,
    matBeachTower,
    matBeachGlass,
    matNeighborEdge,
  );

  for (const nb of CONTEXT_BLOCKS) {
    const h = nb.floors * FLOOR_H;
    const boxGeo = new THREE.BoxGeometry(nb.w, h, nb.d);
    const edgeGeo = new THREE.EdgesGeometry(boxGeo);
    ownedGeos.push(boxGeo, edgeGeo);

    const bodyMat =
      nb.kind === 'tower'
        ? matNeighborTower
        : nb.kind === 'public'
          ? matPublic
          : nb.kind === 'office'
            ? matOfficeGlass
            : nb.kind === 'industrial'
              ? matIndustrialWall
              : nb.kind === 'campus'
                ? matCampusWall
                : nb.kind === 'beach-tower'
                  ? matBeachGlass
                  : matNeighborBody;

    const mesh = new THREE.Mesh(boxGeo, bodyMat);
    mesh.position.set(nb.cx, h / 2, -nb.cy);
    if (nb.rotY) mesh.rotation.y = nb.rotY;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.add(new THREE.LineSegments(edgeGeo, matNeighborEdge));
    neighborsGroup.add(mesh);

    if (nb.kind === 'industrial') {
      // True extruded triangular-prism gable roof (matching Kfar Samir coastal warehouses!)
      const peakH = Math.min(4.6, nb.d * 0.16);
      const roofGeo = createGableRoofGeometry(nb.w + 0.6, nb.d + 0.6, peakH);
      ownedGeos.push(roofGeo);
      const roof = new THREE.Mesh(roofGeo, matIndustrialRoof);
      roof.position.set(nb.cx, h, -nb.cy);
      roof.castShadow = true;
      neighborsGroup.add(roof);
    } else if (nb.kind === 'campus') {
      // Classic terracotta hip roof for Kfar Galim Youth Village buildings
      const roofH = 2.6;
      const hipGeo = new THREE.ConeGeometry(1, roofH, 4);
      hipGeo.rotateY(Math.PI / 4);
      hipGeo.scale(nb.w * 0.74, 1, nb.d * 0.74);
      ownedGeos.push(hipGeo);
      const roof = new THREE.Mesh(hipGeo, matTerracotta);
      roof.position.set(nb.cx, h + roofH / 2, -nb.cy);
      roof.castShadow = true;
      neighborsGroup.add(roof);
    } else if (nb.kind === 'office') {
      // MATAM / Hi-Tech sleek horizontal aluminum spandrel bands + rooftop mechanical screen
      const bandGeo = new THREE.BoxGeometry(nb.w + 0.4, 0.55, nb.d + 0.4);
      const coreGeo = new THREE.BoxGeometry(nb.w * 0.65, 2.2, nb.d * 0.55);
      ownedGeos.push(bandGeo, coreGeo);
      for (let f = 2; f <= nb.floors; f += 2) {
        const band = new THREE.Mesh(bandGeo, matOfficeMullion);
        band.position.set(nb.cx, f * FLOOR_H, -nb.cy);
        neighborsGroup.add(band);
      }
      const core = new THREE.Mesh(coreGeo, matOfficeMullion);
      core.position.set(nb.cx, h + 1.1, -nb.cy);
      core.castShadow = true;
      neighborsGroup.add(core);
    } else if (nb.kind === 'beach-tower') {
      // Iconic Hof HaCarmel / Dado seafront towers (Almog Tower, Leonardo Plaza, Carmel Beach Towers):
      // reflective sea-glass facade body wrapped by white cantilevered balcony decks & rooftop crown!
      const slabGeo = new THREE.BoxGeometry(nb.w + 2.2, 0.65, nb.d + 2.2);
      const crownGeo = new THREE.BoxGeometry(nb.w * 0.76, 4.2, nb.d * 0.76);
      ownedGeos.push(slabGeo, crownGeo);
      for (let f = 1; f <= nb.floors; f += 2) {
        const slab = new THREE.Mesh(slabGeo, matBeachTower);
        slab.position.set(nb.cx, f * FLOOR_H, -nb.cy);
        neighborsGroup.add(slab);
      }
      const crown = new THREE.Mesh(crownGeo, matBeachTower);
      crown.position.set(nb.cx, h + 2.1, -nb.cy);
      crown.castShadow = true;
      neighborsGroup.add(crown);
    } else {
      const roofInsetGeo = new THREE.BoxGeometry(Math.max(4, nb.w - 2.2), 0.35, Math.max(4, nb.d - 2.2));
      ownedGeos.push(roofInsetGeo);
      const roofInset = new THREE.Mesh(roofInsetGeo, matNeighborRoof);
      roofInset.position.set(nb.cx, h + 0.05, -nb.cy);
      neighborsGroup.add(roofInset);

      if (nb.kind === 'commercial-res') {
        const podiumGeo = new THREE.BoxGeometry(nb.w + 1.6, FLOOR_H * 1.35, nb.d + 1.6);
        ownedGeos.push(podiumGeo);
        const podium = new THREE.Mesh(podiumGeo, matCommercialBase);
        podium.position.set(nb.cx, (FLOOR_H * 1.35) / 2, -nb.cy);
        podium.castShadow = true;
        podium.receiveShadow = true;
        neighborsGroup.add(podium);
      }
    }
  }

  neighborsGroup.add(buildResidentialFacadeBands(ownedGeos, ownedMats));
  neighborsGroup.add(buildNeotNavonMassing(ownedGeos, ownedMats, ownedTextures));

  const update = (dt: number) => {
    if (waterBump) {
      waterBump.offset.x += dt * 0.02;
      waterBump.offset.y += dt * 0.012;
    }
    props.update(dt);
  };

  return { landscapeGroup, oceanGroup, parkingGroup, neighborsGroup, update };
}

/** Plots whose ground Almogim's own detailed decal draws: the traced map paving leaves them out. */
const ALMOGIM_PLOTS = new Set([211, 214, 215]);

/**
 * Transparent ground decal over NEOT_NAVON_PAVING_BOUNDS with every street, internal driveway, parking court,
 * sidewalk and courtyard path traced from the developers' neighbourhood map (src/data/neotNavonPaving.ts).
 */
export function createNeotNavonPavingTexture(style: 'landscape' | 'plan' = 'landscape'): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const [x0, y0, x1, y1] = NEOT_NAVON_PAVING_BOUNDS;
  const PX_PER_M = 2;
  const W = Math.round((x1 - x0) * PX_PER_M);
  const H = Math.round((y1 - y0) * PX_PER_M);
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const isPlan = style === 'plan';

  const trace = (poly: [number, number][][]) => {
    for (const ring of poly) {
      ring.forEach(([x, y], i) => {
        const px = (x - x0) * PX_PER_M;
        const py = (y1 - y) * PX_PER_M;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
    }
  };

  ctx.save();
  // Leave Almogim's plots to their own decal
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  for (const p of PLAN_PLOTS) {
    if (!ALMOGIM_PLOTS.has(p.plot)) continue;
    const [px0, py0, px1, py1] = p.site;
    ctx.rect((px0 - x0) * PX_PER_M, (y1 - py1) * PX_PER_M, (px1 - px0) * PX_PER_M, (py1 - py0) * PX_PER_M);
  }
  ctx.clip('evenodd');

  // Sidewalks, courtyards and footpaths
  ctx.fillStyle = isPlan ? '#e7e1d3' : '#d9d0bd';
  ctx.strokeStyle = isPlan ? '#d6cdb9' : '#c6bba4';
  ctx.lineWidth = 1;
  for (const poly of NEOT_NAVON_PAVING) {
    ctx.beginPath();
    trace(poly);
    ctx.fill('evenodd');
    ctx.stroke();
  }

  // Streets, internal driveways and parking courts, with a light kerb
  ctx.lineJoin = 'round';
  for (const poly of NEOT_NAVON_ASPHALT) {
    ctx.beginPath();
    trace(poly);
    ctx.strokeStyle = isPlan ? '#cbd5e1' : '#d6d2c7';
    ctx.lineWidth = 1.6 * PX_PER_M;
    ctx.stroke();
    ctx.fillStyle = isPlan ? '#64748b' : '#475569';
    ctx.fill('evenodd');
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
