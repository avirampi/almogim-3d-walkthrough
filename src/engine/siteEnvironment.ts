import * as THREE from 'three';
import {
  NEIGHBOR_CONTEXT_BLOCKS,
  SITE_GARAGE_RAMPS,
  SITE_PARKING_LOTS,
  type GarageRampDef,
  type SiteParkingLotDef,
} from '../data/neighborhoodData';
import { FLOOR_H } from '../domain/explorer';
import type { BuildingDef } from '../types/site';
import { buildSiteLandscapeProps } from './siteLandscapeProps';

/**
 * True 1:1 metre regional ground plane anchored to Shmurat Almogim (32.7755°N, 34.9672°E):
 *   - East(wx): -1720 (deep Mediterranean Sea) .. -1140 (shoreline) .. -960 (Hwy 2) .. -445 (Hwy 4) .. 0 (Almogim) .. +360 (Route 11) .. +1080 (Carmel)
 *   - North(wy): -1060 (Kfar Galim / Tirat Carmel) .. +1140 (MATAM / Sammy Ofer / Dado)
 */
export const REGIONAL_GROUND = {
  w: 2800,
  h: 2200,
  cx: -320,
  cy: 40,
} as const;

/** Transparent internal site overlay covering Plots 211/214/215, SW Park, and all 6 parking lots cleanly without clipping outer roads/roundabouts. */
export const SITE_OVERLAY_BOUNDS = {
  w: 336,
  h: 286,
  cx: 0,
  cy: -14, // wy = -157 .. +129 (reaches South Park Rd at -144 & Yitzhak Navon Blvd at +114 cleanly)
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

  // Base terrain gradient across wx = -1720 (u=0) .. -1140 (u=0.207 shoreline) .. +1080 (u=1.0 Carmel)
  const baseGrad = ctx.createLinearGradient(0, 0, W, 0);
  if (isPlan) {
    baseGrad.addColorStop(0.0, '#cfe8f7');
    baseGrad.addColorStop(0.205, '#f2ead8');
    baseGrad.addColorStop(0.24, '#ece7dc');
    baseGrad.addColorStop(0.76, '#e6e2d8');
    baseGrad.addColorStop(1.0, '#d7decb');
  } else {
    baseGrad.addColorStop(0.0, '#16669c');  // Submerged ocean floor
    baseGrad.addColorStop(0.204, '#dec99f'); // Golden Dado & Student Beach sand (wx ≈ -1140)
    baseGrad.addColorStop(0.232, '#cbb68a'); // Upper coastal dunes
    baseGrad.addColorStop(0.258, '#7a9c5a'); // Coastal plain (MATAM / Kfar Samir / Kfar Galim)
    baseGrad.addColorStop(0.45, '#729853');  // Neot Navon green urban fabric
    baseGrad.addColorStop(0.75, '#6c914f');  // Eastern Neot Navon
    baseGrad.addColorStop(0.84, '#5e8245');  // Lower Carmel foothills
    baseGrad.addColorStop(1.0, '#4f6e3b');   // Mount Carmel slopes
  }
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, W, H);

  if (isPlan) {
    // Crisp 50 m architectural CAD grid
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.14)';
    ctx.lineWidth = 1;
    for (let wx = -1700; wx <= 1050; wx += 50) {
      const [px] = toPx(wx, 0);
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, H);
      ctx.stroke();
    }
    for (let wy = -1050; wy <= 1100; wy += 50) {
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
    for (let i = 0; i < 340; i++) {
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

  // --- Coastal Plain Zones (between Highway 4 wx=-445 & Highway 2 wx=-960) ---
  // 1. MATAM Hi-Tech Park campus apron (NW)
  {
    const [mx, my] = toPx(-905, 610);
    ctx.fillStyle = isPlan ? 'rgba(148, 163, 184, 0.25)' : 'rgba(203, 210, 217, 0.72)';
    ctx.beginPath();
    ctx.roundRect(mx, my, 385 * mToPxX, 410 * mToPxY, 18);
    ctx.fill();
  }
  // 2. Kfar Samir logistics / commercial aprons (West)
  {
    const [kx, ky] = toPx(-905, 178);
    ctx.fillStyle = isPlan ? 'rgba(148, 163, 184, 0.22)' : 'rgba(205, 200, 188, 0.65)';
    ctx.beginPath();
    ctx.roundRect(kx, ky, 385 * mToPxX, 275 * mToPxY, 14);
    ctx.fill();
  }
  // 3. Kfar Galim football training pitches (SW, south of campus)
  {
    const [fx, fy] = toPx(-890, -395);
    ctx.fillStyle = isPlan ? '#b8d9a8' : '#4e8f3c';
    ctx.fillRect(fx, fy, 330 * mToPxX, 130 * mToPxY);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.lineWidth = 1.5;
    for (let f = 0; f < 3; f++) {
      const [px, py] = toPx(-868 + f * 96, -412);
      const pw = 66 * mToPxX;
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

  // --- Neot Navon Civic & Park Zones from Official Masterplan (מפת שכונה) ---
  // Central Neighborhood Park & Lake (north of Yitzhak Navon Blvd)
  {
    const [px, py] = toPx(-272, 232);
    ctx.fillStyle = isPlan ? '#cde0bd' : '#6da14f';
    ctx.beginPath();
    ctx.roundRect(px, py, 204 * mToPxX, 82 * mToPxY, 26);
    ctx.fill();
    const [lx, ly] = toPx(-215, 195);
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.ellipse(lx, ly, 22 * mToPxX, 13 * mToPxY, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d9cfba';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
  // Health Clinic & Commercial Plaza (rose-pink civic paving from מפת שכונה)
  {
    const [cx, cy] = toPx(-142, 256);
    ctx.fillStyle = 'rgba(219, 134, 152, 0.45)';
    ctx.beginPath();
    ctx.roundRect(cx, cy, 52 * mToPxX, 58 * mToPxY, 10);
    ctx.fill();
  }
  // School Sports Courts
  {
    const [sx, sy] = toPx(-246, 284);
    ctx.fillStyle = '#b45348';
    ctx.fillRect(sx, sy, 48 * mToPxX, 24 * mToPxY);
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(sx + 2, sy + 2, 48 * mToPxX - 4, 24 * mToPxY - 4);
  }
  // SW Community Tennis / Basketball Courts
  {
    const [tx, ty] = toPx(-382, -96);
    ctx.fillStyle = '#b45348';
    ctx.fillRect(tx, ty, 38 * mToPxX, 22 * mToPxY);
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(tx + 2, ty + 2, 17 * mToPxX, 18 * mToPxY);
    ctx.strokeRect(tx + 20 * mToPxX, ty + 2, 16 * mToPxX, 18 * mToPxY);
  }

  // Soft architectural plot pads beneath all neighbor & coastal buildings
  for (const nb of NEIGHBOR_CONTEXT_BLOCKS) {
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

  // --- 1. Dado Beach Promenade & David Elazar Blvd (wx = -1115 & -1045) ---
  {
    const [bx] = toPx(-1115, 0);
    ctx.fillStyle = '#d8c5a3';
    ctx.fillRect(bx - 10 * mToPxX, 0, 20 * mToPxX, H);
    drawRoadStroke([[-1045, 950], [-1045, -850]], 11, true);
  }

  // --- 2. Haifa Coastal Railway (wx = -1010) ---
  {
    const [rx] = toPx(-1010, 0);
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

  // --- 3. Highway 2 (wx = -960), Highway 4 (wx = -445), Route 11 (wx = +360) ---
  drawHighway(-960, 28);
  drawHighway(-445, 30);
  drawHighway(360, 22);

  // --- 4. Coastal Plain Connector Roads (MATAM / Kfar Samir / Dado Beach — strictly clear of buildings!) ---
  drawRoadStroke([[-1045, 198], [-445, 198]], 11);
  drawRoadStroke([[-1045, 490], [-445, 490]], 12, true);
  drawRoadStroke([[-710, 610], [-710, -395]], 10); // Clean central spine dividing MATAM / Kfar Samir / Kfar Galim East & West!

  // --- 5. Clean Highway 4 Interchange Connectors into Neot Navon (strictly clear of FW-2 & FW-4!) ---
  drawRoadStroke([[-445, 204], [-286, 204]], 11);   // North Neot Navon interchange connector
  drawRoadStroke([[-445, 114], [-286, 114]], 14, true); // Yitzhak Navon Blvd direct interchange
  drawRoadStroke([[-445, -144], [-286, -144]], 11); // South Park Rd connector

  // --- 6. Full Neot Navon Road Grid (Continuous, Uncut, Matching מפת שכונה!) ---
  drawRoadStroke([[-286, 114], [352, 114]], 14, true); // Yitzhak Navon Blvd (planted green median)
  drawRoadStroke([[-286, -144], [352, -144]], 11);     // South Park Rd
  drawRoadStroke([[-445, -195], [-180, -242], [352, -242]], 12, true); // Diagonal Tirat Carmel Border Rd
  drawRoadStroke([[-435, 385], [352, 385]], 12, true); // Northern Neot Navon Perimeter Rd
  drawRoadStroke([[-435, 290], [-286, 290]], 9);       // Offices mid-street
  drawRoadStroke([[162, 265], [352, 265]], 9.5);       // NE Residential avenue

  // N-S Collectors: Neot Yam Blvd (-286), Yeshayahu Shweger St (-162), Rabbi B.Z. Benedikt St (+162)
  drawRoadStroke([[-286, 385], [-286, -220]], 11);
  drawRoadStroke([[-162, 385], [-162, -238]], 11);
  drawRoadStroke([[162, 385],  [162, -240]], 11);
  drawRoadStroke([[296, 265],  [296, -240]], 9.5);

  // Shmurat Almogim Parking Entrance Driveways painted continuously on regional layer too (ZERO seam!)
  drawRoadStroke([[-162, 99], [-130, 99]], 8.5);
  drawRoadStroke([[130, -34], [162, -34]], 8.5);

  // Landscaped Neot Navon Circular Roundabouts (100% intact & unclipped!)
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
  drawRoundabout(-286, 114, 6.5);
  drawRoundabout(-162, 114, 6.5);
  drawRoundabout(162, 114, 6.5);
  drawRoundabout(-286, 385, 6.0);
  drawRoundabout(-162, 385, 6.0);
  drawRoundabout(-286, 204, 5.2);
  drawRoundabout(-162, -144, 5.5);
  drawRoundabout(162, -144, 5.5);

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
  drawCrosswalk(-2, 114, false);
  drawCrosswalk(-98, 114, false);
  drawCrosswalk(85, 114, false);
  drawCrosswalk(-2, -144, false);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a SEAMLESS TRANSPARENT-BACKGROUND high-resolution architectural site decal texture
 * for Shmurat Almogim (Plots 211, 214, 215 & SW Park):
 *   - ZERO opaque green rectangle → ZERO rectangular seams or cut roundabouts!
 *   - Composites cleanly over Architectural Landscape, Satellite Hybrid, and Plot Plan layers!
 *   - Draws all 6 properly scaled parking lots (open curb throats, realistic 5.2 m stalls, blue accessible bays)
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

  // --- 1. SW Neighborhood Park (directly South of B2, C3, B4 down to South Park Rd) ---
  {
    const [parkX, parkY] = toPx(-86, -86);
    ctx.fillStyle = 'rgba(115, 166, 85, 0.55)';
    ctx.beginPath();
    ctx.roundRect(parkX - 58 * mToPx, parkY - 40 * mToPx, 118 * mToPx, 82 * mToPx, 28);
    ctx.fill();
    drawPath([[-145, -110], [-110, -82], [-62, -82], [-2, -92]], 5.2, '#e6e1d3');
    drawPath([[-148, -124], [-108, -106], [-58, -118], [-2, -134]], 2.3, '#d9776c');
    ctx.fillStyle = '#d9c5a3';
    ctx.beginPath();
    ctx.roundRect(parkX - 30 * mToPx, parkY - 12 * mToPx, 36 * mToPx, 24 * mToPx, 12);
    ctx.fill();
  }

  // --- 2. Plot 211, 214, 215 Pedestrian Courtyards & Signature Circular Lawn ---
  drawPath([[-112, 55], [-80, 50], [-42, 42], [-42, -5], [-82, -18], [-112, -10], [-112, 55]], 7.0);
  {
    const [c211x, c211y] = toPx(-78, 22);
    ctx.fillStyle = '#ddd7c7';
    ctx.beginPath();
    ctx.arc(c211x, c211y, 23 * mToPx, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5c9142';
    ctx.beginPath();
    ctx.arc(c211x, c211y, 16.5 * mToPx, 0, Math.PI * 2);
    ctx.fill();
  }

  // Plot 214 courtyard walkways (strictly north of wy = -8 so clear of ramp-214!)
  drawPath([[34, 62], [68, 52], [95, 25], [88, 6], [42, 6], [38, 22], [34, 62]], 6.5);
  drawPath([[52, 22], [108, 22]], 5.5);

  // Plot 215 courtyard walkway (D13, C14, D15)
  drawPath([[38, -60], [120, -60]], 6.5);
  drawPath([[78, -60], [78, -82]], 5.5);

  // Winding N-S Green Promenade + Red Bike Lane running continuously from Yitzhak Navon Blvd (106) to South Park Rd (-138)!
  const spinePts: [number, number][] = [
    [-2, 106], [-6, 62], [2, 20], [-4, -28], [0, -82], [-2, -138],
  ];
  drawPath(spinePts, 9.0, '#e6e1d3');
  drawPath(
    spinePts.map(([x, y]) => [x + 2.5, y]),
    2.4,
    '#d9776c',
  );
  // Northern red bike lane along Yitzhak Navon Blvd south sidewalk (wy = 107.5, clear of ramp-211 mouth!)
  drawPath([[-148, 107.5], [-60, 107.5], [-2, 107.5], [60, 107.5], [148, 107.5]], 2.2, '#d9776c');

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

  drawDriveway(-156, 99, -133, 99, 8.2);     // Shweger St → Plot 211 North Lot
  drawDriveway(-89, 87, -89, 95, 7.2);       // Plot 211 North Lot → Plot 211 Underground Garage Ramp
  drawDriveway(130, -34, 156, -34, 8.2);     // Benedikt St → Plot 214/215 Central Lot
  drawDriveway(54, -34, 54, -22, 7.2);       // Plot 214/215 West Throat → Plot 214 Underground Garage Ramp
  drawDriveway(24, -47, 58, -34, 7.0);       // Plot 214/215 West Throat → Plot 215 Underground Garage Ramp

  // --- 4. ALL 6 PROPERLY SCALED SURFACE PARKING LOTS (with open entry throats!) ---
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
    ['PLOT 211', -128, 86],
    ['PLOT 214', 22, 86],
    ['PLOT 215', 32, -93],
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

/** Build a smooth, crease-free sculpted Mount Carmel ridge strictly east of Route 11 (wx >= 400). */
function buildMountCarmelRidge(
  ownedGeos: THREE.BufferGeometry[],
  ownedMats: THREE.Material[],
): THREE.Mesh {
  const widthX = 760; // Spans wx = 400 .. 1160 (40 m clear east of Route 11 at wx = 360!)
  const depthZ = 2400;
  const segX = 36;
  const segZ = 60;
  const geo = new THREE.PlaneGeometry(widthX, depthZ, segX, segZ);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const lx = pos.getX(i); // -widthX/2 .. +widthX/2
    const lz = pos.getZ(i); // -depthZ/2 .. +depthZ/2
    const t = Math.max(0, (lx + widthX / 2) / widthX); // 0 at west toe (wx=400), 1 at east crest (wx=1160)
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
  mesh.position.set(400 + widthX / 2, 0, -40);
  mesh.receiveShadow = true;
  return mesh;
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
 *   - Multi-species trees, parked cars in all 6 lots, live Hwy 4 & Hwy 2 traffic, and Coastal Train
 *   - Full 3D buildings from Shmurat Almogim all the way to the sea shore (`neighborsGroup`)
 */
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

  // Single continuous ocean plane abutting the golden beach cleanly at wx = -1140 (ZERO overlap!)
  const sea = new THREE.Mesh(seaGeo, seaMat);
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(-1140 - 1200, -0.04, -40);
  oceanGroup.add(sea);

  // Iconic Haifa Dado / Hof HaCarmel coastal stone breakwaters jutting gently into the surf
  const bwGeo = new THREE.BoxGeometry(34, 2.0, 12);
  ownedGeos.push(bwGeo);
  for (const wy of [460, 230, 30, -180]) {
    const bw = new THREE.Mesh(bwGeo, rockMat);
    bw.position.set(-1156, 0.7, -wy);
    bw.castShadow = true;
    bw.receiveShadow = true;
    oceanGroup.add(bw);
  }

  // --- 2. Smooth Sculpted Mount Carmel Ridge (Strictly East of Route 11, wx >= 400) ---
  // Grouped with procedural ocean terrain so raw Satellite / Hybrid / Street Map tiles show seamlessly across Carmel!
  oceanGroup.add(buildMountCarmelRidge(ownedGeos, ownedMats));

  // --- 3. 3D Underground Parking Garage Portals & Ramps (Plots 211, 214, 215) ---
  parkingGroup.add(buildGarageRamps(SITE_GARAGE_RAMPS, ownedGeos, ownedMats));

  // --- 4. SW Park Circular Multi-Sail Playground Canopy ---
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

  // --- 5. Multi-Species Trees, Parked Cars in All 6 Lots, Hwy 4 & Hwy 2 Cars, Coastal Train & Street Props ---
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

  for (const nb of NEIGHBOR_CONTEXT_BLOCKS) {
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

  const update = (dt: number) => {
    if (waterBump) {
      waterBump.offset.x += dt * 0.02;
      waterBump.offset.y += dt * 0.012;
    }
    props.update(dt);
  };

  return { landscapeGroup, oceanGroup, parkingGroup, neighborsGroup, update };
}
