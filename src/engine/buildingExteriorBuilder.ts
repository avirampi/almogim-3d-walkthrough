import * as THREE from 'three';
import { baseFloor, FLOOR_H } from '../domain/explorer';
import { computeBalconyBearing } from '../domain/orientation';
import type { ApartmentDef } from '../types/apartment';
import type { BuildingDef, InventoryUnit } from '../types/site';

/**
 * Pure Jerusalem-limestone & charcoal-slate facade textures with crisp tall narrow vertical
 * dark-aluminum windows (matching Schwartz-Besnosoff's real solid-wall elevations in Almogim's
 * aerial render — balconies are modeled as TRUE 3D protruding geometry, not painted on walls!).
 */
export function createLimestoneWindowTextures(): {
  limestone: THREE.CanvasTexture | null;
  charcoal: THREE.CanvasTexture | null;
  dispose: () => void;
} {
  if (typeof document === 'undefined') {
    return { limestone: null, charcoal: null, dispose: () => {} };
  }

  const makeStoneWall = (variant: 'limestone' | 'charcoal'): THREE.CanvasTexture | null => {
    const W = 512;
    const H = 256;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const isDark = variant === 'charcoal';
    // Warm off-white Jerusalem limestone vs architectural charcoal-basalt stone
    ctx.fillStyle = isDark ? '#585e66' : '#f3f0e8';
    ctx.fillRect(0, 0, W, H);

    // Subtle ashlar stone tile variation + horizontal & vertical stone joints
    for (let row = 0; row < 8; row++) {
      const y = row * 32;
      const offset = row % 2 === 0 ? 0 : 48;
      for (let col = -1; col < 6; col++) {
        const x = col * 96 + offset;
        const delta = ((row * 7 + col * 13) % 5) - 2;
        ctx.fillStyle = isDark
          ? `rgba(${82 + delta * 3}, ${88 + delta * 3}, ${96 + delta * 3}, 0.35)`
          : `rgba(${236 + delta * 3}, ${232 + delta * 3}, ${223 + delta * 3}, 0.55)`;
        ctx.fillRect(x + 1, y + 1, 94, 30);
      }
    }

    ctx.strokeStyle = isDark ? 'rgba(20, 26, 34, 0.32)' : 'rgba(130, 122, 108, 0.18)';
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

    // Subtle crisp floor-slab reveal line at bottom of storey
    ctx.fillStyle = isDark ? 'rgba(15, 23, 42, 0.35)' : 'rgba(148, 138, 122, 0.28)';
    ctx.fillRect(0, H - 5, W, 5);

    // Neat vertical narrow dark-aluminum architectural windows (matches solid facades of B8/B9/B10/D15/A1/A7)
    const winPositions = [58, 172, 298, 412];
    for (const wx of winPositions) {
      const ww = 42;
      const wy = 46;
      const wh = 128;

      // Deep shadow reveal around window
      ctx.fillStyle = '#18202c';
      ctx.fillRect(wx - 4, wy - 4, ww + 8, wh + 8);

      // Architectural glass gradient with subtle sky glint
      const g = ctx.createLinearGradient(wx, wy, wx + ww, wy + wh);
      g.addColorStop(0, '#445e78');
      g.addColorStop(0.45, '#1f2d3d');
      g.addColorStop(1, '#2b3b4e');
      ctx.fillStyle = g;
      ctx.fillRect(wx, wy, ww, wh);

      // Subtle glass reflection
      ctx.fillStyle = 'rgba(219, 234, 254, 0.18)';
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.lineTo(wx + ww * 0.65, wy);
      ctx.lineTo(wx, wy + wh * 0.45);
      ctx.closePath();
      ctx.fill();

      // Dark aluminum transom bar & sill
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(wx, wy + wh * 0.62, ww, 3);
      ctx.fillStyle = isDark ? '#94a3b8' : '#d6d1c4';
      ctx.fillRect(wx - 5, wy + wh + 2, ww + 10, 5);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1 / 11.0, 1 / FLOOR_H);
    return tex;
  };

  const limestone = makeStoneWall('limestone');
  const charcoal = makeStoneWall('charcoal');

  return {
    limestone,
    charcoal,
    dispose: () => {
      limestone?.dispose();
      charcoal?.dispose();
    },
  };
}

function pointInsidePoly(x: number, y: number, poly: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    const hit = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-9) + xi;
    if (hit) inside = !inside;
  }
  return inside;
}

/** Collects the unique cardinal balcony compass bearings (0/90/180/270) for a building from its units. */
export function getBuildingBalconyBearings(
  b: BuildingDef,
  unitsOn: Record<string, InventoryUnit[]>,
  apartments: Record<string, ApartmentDef>,
): number[] {
  const dirs = new Set<number>();
  for (let f = b.minFloor; f <= b.maxFloor; f++) {
    for (const u of unitsOn[`${b.id}|${f}`] ?? []) {
      if (!u.m || u.kind === 'penthouse') continue;
      const bear = computeBalconyBearing(apartments, u.m);
      if (bear != null) {
        dirs.add((Math.round(bear / 90) * 90) % 360);
      }
    }
  }
  return [...dirs];
}

interface FacadeSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  len: number;
  /** Outward normal in site (x East, y North) coordinates. */
  nx: number;
  ny: number;
  /** Compass bearing 0..360° (0=N, 90=E, 180=S, 270=W). */
  bearing: number;
}

/** Extracts clean long facade edges (>= 5.2 m) with verified outward normals from a building footprint polygon. */
function extractFacadeSegments(poly: [number, number][]): FacadeSegment[] {
  const segs: FacadeSegment[] = [];
  for (let i = 0; i < poly.length; i++) {
    const [x1, y1] = poly[i];
    const [x2, y2] = poly[(i + 1) % poly.length];
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 5.2) continue;

    // Two candidate unit normals; pick the one pointing OUTSIDE the polygon
    let nx = dy / len;
    let ny = -dx / len;
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    if (pointInsidePoly(mx + nx * 0.6, my + ny * 0.6, poly)) {
      nx = -nx;
      ny = -ny;
    }
    const bearing = ((Math.atan2(nx, ny) * 180) / Math.PI + 360) % 360;
    segs.push({ x1, y1, x2, y2, len, nx, ny, bearing });
  }
  return segs;
}

/**
 * Builds true 3D realistic exterior architecture for all 15 Shmurat Almogim buildings,
 * faithful to Almogim's official aerial render & Schwartz-Besnosoff architectural language:
 *   - Protruding white limestone balcony slabs with warm teak/wood decks & cedar soffits
 *   - Translucent tinted glass balcony balustrades + slim aluminum handrails
 *   - Recessed dark sliding-glass doors behind balconies + white vertical architectural frames
 *   - Stepped-back dark charcoal penthouse top floors with wrap-around terraces & glass railings
 *   - Shimmering turquoise rooftop plunge pools on penthouse terraces (A1, A7, B & C buildings)
 *   - Signature white rooftop portal/pergola crowns on towers A1 & A7 + pergolas & solar arrays on all roofs
 */
export function buildRealisticBuildingExteriors(
  buildings: BuildingDef[],
  unitsOn: Record<string, InventoryUnit[]>,
  apartments: Record<string, ApartmentDef>,
  ownedGeos: THREE.BufferGeometry[],
  ownedMats: THREE.Material[],
): THREE.Group {
  const root = new THREE.Group();

  // Shared high-craft architectural materials
  const matWhiteStone = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.72, metalness: 0.04 });
  const matCharcoal = new THREE.MeshStandardMaterial({ color: 0x4b525c, roughness: 0.78, metalness: 0.08 });
  const matWoodDeck = new THREE.MeshStandardMaterial({ color: 0xb68656, roughness: 0.78 });
  const matGlassDoor = new THREE.MeshStandardMaterial({
    color: 0x1e2c3a,
    roughness: 0.16,
    metalness: 0.45,
  });
  const matGlassRail = new THREE.MeshStandardMaterial({
    color: 0x93c5fd,
    roughness: 0.12,
    metalness: 0.15,
    transparent: true,
    opacity: 0.46,
    depthWrite: false,
  });
  const matHandrail = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.6 });
  const matPoolWater = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x0e7490,
    emissiveIntensity: 0.25,
    roughness: 0.15,
    metalness: 0.15,
  });
  const matSolarPanel = new THREE.MeshStandardMaterial({
    color: 0x1e3a5f,
    roughness: 0.28,
    metalness: 0.55,
  });
  const matPlanter = new THREE.MeshStandardMaterial({ color: 0x4d7c3f, roughness: 0.9 });
  const matRoofGravel = new THREE.MeshStandardMaterial({ color: 0xd1cec6, roughness: 0.92 });
  const matLobbyWarm = new THREE.MeshStandardMaterial({
    color: 0x2a3441,
    emissive: 0xd97706,
    emissiveIntensity: 0.22,
    roughness: 0.25,
  });

  ownedMats.push(
    matWhiteStone,
    matCharcoal,
    matWoodDeck,
    matGlassDoor,
    matGlassRail,
    matHandrail,
    matPoolWater,
    matSolarPanel,
    matPlanter,
    matRoofGravel,
    matLobbyWarm,
  );

  // Batch matrices per material using InstancedMesh for silky 60 FPS even on mobile!
  const unitBoxGeo = new THREE.BoxGeometry(1, 1, 1);
  ownedGeos.push(unitBoxGeo);

  const buckets = new Map<THREE.Material, THREE.Matrix4[]>();
  const pushBox = (
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    sx: number,
    sy: number,
    sz: number,
    rotY = 0,
  ) => {
    let arr = buckets.get(mat);
    if (!arr) {
      arr = [];
      buckets.set(mat, arr);
    }
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
    m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(sx, sy, sz));
    arr.push(m);
  };

  for (const b of buildings) {
    const base = baseFloor(b);
    const isTower = b.maxFloor >= 14;
    const balBearings = getBuildingBalconyBearings(b, unitsOn, apartments);
    const segments = extractFacadeSegments(b.poly);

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

    // 1. Real 3D Protruding Balconies, Glass Railings, Teak Decks, Recessed Doors & Architectural Frames
    for (const seg of segments) {
      const isBalconySide = balBearings.some((bb) => Math.abs(((seg.bearing - bb + 540) % 360) - 180) <= 32);
      if (!isBalconySide) continue;

      // Keep crisp corner stone piers at both ends of long facades (just like Almogim's render!)
      const edgeInset = Math.min(isTower ? 2.4 : 1.3, seg.len * 0.16);
      const balLen = seg.len - edgeInset * 2;
      if (balLen < 3.4) continue;

      const balDepth = isTower ? 2.2 : 2.35;
      const mx = (seg.x1 + seg.x2) / 2;
      const my = (seg.y1 + seg.y2) / 2;
      // Angle around +Y so local +X aligns along the facade and local +Z points outward
      // In Three.js world (X = site x, Z = -site y), outward vector is (nx, -ny)
      const rotY = Math.atan2(seg.nx, -seg.ny);

      // Local helper: offset from facade midpoint by `out` metres along outward normal and `along` along edge
      const tx = (seg.x2 - seg.x1) / seg.len;
      const ty = (seg.y2 - seg.y1) / seg.len;
      const at = (out: number, along = 0): [number, number] => [
        mx + seg.nx * out + tx * along,
        -(my + seg.ny * out + ty * along),
      ];

      // Ground floor warm-lit lobby glazing strip
      {
        const [gx, gz] = at(0.18);
        pushBox(
          matLobbyWarm,
          gx,
          FLOOR_H * 0.45,
          gz,
          Math.min(balLen * 0.55, 6.5),
          FLOOR_H * 0.72,
          0.25,
          rotY,
        );
      }

      // Residential floors (from floor 1 up to maxFloor - 1; top floor is the stepped-back penthouse!)
      const firstBalFloor = Math.max(base + 1, 1);
      const lastBalFloor = Math.max(firstBalFloor, b.maxFloor - 1);

      for (let f = firstBalFloor; f <= lastBalFloor; f++) {
        const y0 = (f - base) * FLOOR_H;

        // Crisp protruding white limestone balcony floor slab
        const [sx, sz] = at(balDepth * 0.5);
        pushBox(matWhiteStone, sx, y0 + 0.13, sz, balLen, 0.26, balDepth, rotY);

        // Warm teak/wood balcony deck & warm cedar soffit underside (the warm brown glow seen in Almogim's render!)
        pushBox(matWoodDeck, sx, y0 + 0.28, sz, balLen - 0.2, 0.05, balDepth - 0.18, rotY);
        pushBox(matWoodDeck, sx, y0 - 0.02, sz, balLen - 0.25, 0.04, balDepth - 0.25, rotY);

        // Recessed dark aluminum sliding glass door wall behind the balcony
        const [dx, dz] = at(0.14);
        pushBox(matGlassDoor, dx, y0 + FLOOR_H * 0.48, dz, balLen - 0.6, FLOOR_H * 0.76, 0.22, rotY);

        // Translucent blue-tinted glass railing along front + side returns
        const [rx, rz] = at(balDepth - 0.08);
        pushBox(matGlassRail, rx, y0 + 0.78, rz, balLen - 0.08, 1.02, 0.06, rotY);
        pushBox(matHandrail, rx, y0 + 1.31, rz, balLen, 0.07, 0.09, rotY);

        // Side glass returns / privacy dividers
        for (const side of [-1, 1]) {
          const [px, pz] = at(balDepth * 0.5, side * (balLen / 2 - 0.08));
          pushBox(matWhiteStone, px, y0 + FLOOR_H * 0.5, pz, 0.24, FLOOR_H, balDepth, rotY);
        }

        // Occasional lush green balcony planter boxes (subtle life & realism!)
        if ((f + b.id.charCodeAt(0)) % 2 === 0 && balLen >= 5.5) {
          const [plx, plz] = at(balDepth - 0.45, -balLen * 0.26);
          pushBox(matPlanter, plx, y0 + 0.58, plz, 1.5, 0.55, 0.45, rotY);
        }
      }

      // Signature Schwartz-Besnosoff white concrete top brow capping the balcony stack
      const topBalY = (lastBalFloor - base + 1) * FLOOR_H;
      const [bx, bz] = at(balDepth * 0.5);
      pushBox(matWhiteStone, bx, topBalY + 0.14, bz, balLen + 0.2, 0.3, balDepth + 0.1, rotY);

      // Penthouse-level glass terrace parapet running along the top terrace rim!
      const [prx, prz] = at(balDepth - 0.1);
      pushBox(matGlassRail, prx, topBalY + 0.8, prz, balLen, 1.05, 0.06, rotY);
      pushBox(matHandrail, prx, topBalY + 1.34, prz, balLen, 0.07, 0.09, rotY);
    }

    // 2. Stepped-Back Penthouse Roof Deck, Pergola Crown, Rooftop Plunge Pools & Solar Arrays
    const roofY = (b.maxFloor - base + 1) * FLOOR_H;

    // Gravel roof deck surface + perimeter white parapet
    const shape = new THREE.Shape(b.poly.map(([x, y]) => new THREE.Vector2(x, y)));
    const roofCapGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.45, bevelEnabled: false });
    roofCapGeo.rotateX(-Math.PI / 2);
    ownedGeos.push(roofCapGeo);
    const roofCap = new THREE.Mesh(roofCapGeo, matRoofGravel);
    roofCap.position.y = roofY - 0.18;
    roofCap.receiveShadow = true;
    root.add(roofCap);

    // Central elevator overrun / mechanical penthouse core
    const coreW = Math.min(bw * 0.34, isTower ? 11.2 : 8.2);
    const coreD = Math.min(bd * 0.34, isTower ? 10.2 : 7.2);
    const coreH = isTower ? 3.2 : 2.2;
    pushBox(matWhiteStone, cx, roofY + coreH / 2 + 0.15, -cy, coreW, coreH, coreD);
    pushBox(matCharcoal, cx, roofY + coreH + 0.25, -cy, coreW + 0.7, 0.32, coreD + 0.7);

    // Rooftop angled solar panel banks (verified on A1 & C3 official roof plans!)
    const panelRows = isTower ? 3 : 2;
    for (let r = 0; r < panelRows; r++) {
      pushBox(
        matSolarPanel,
        cx + (r - (panelRows - 1) / 2) * 3.4,
        roofY + 0.75,
        -(cy - coreD * 0.65),
        2.6,
        0.16,
        1.5,
      );
    }

    if (isTower) {
      // Iconic white concrete rooftop portal/pergola crown around A1 & A7 penthouse terraces
      const crownH = 3.8;
      const pw = Math.max(10, bw - 1.8);
      const pd = Math.max(10, bd - 1.8);
      pushBox(matWhiteStone, cx, roofY + crownH, -(cy + pd / 2), pw, 0.9, 0.85);
      pushBox(matWhiteStone, cx, roofY + crownH, -(cy - pd / 2), pw, 0.9, 0.85);
      pushBox(matWhiteStone, cx + pw / 2, roofY + crownH, -cy, 0.85, 0.9, pd);
      pushBox(matWhiteStone, cx - pw / 2, roofY + crownH, -cy, 0.85, 0.9, pd);
      for (const sx of [-1, 1]) {
        for (const sy of [-1, 1]) {
          pushBox(
            matWhiteStone,
            cx + (sx * pw) / 2,
            roofY + crownH / 2,
            -(cy + (sy * pd) / 2),
            1.3,
            crownH,
            1.3,
          );
        }
      }
      // Penthouse slatted pergola slats on West terrace side
      for (let i = -3; i <= 3; i++) {
        pushBox(matWhiteStone, cx - pw * 0.32, roofY + crownH, -(cy + i * 2.1), pw * 0.34, 0.22, 0.26);
      }
      // Dual turquoise rooftop penthouse plunge pools (T-P6A North + T-P6C South!)
      pushBox(matPoolWater, cx - pw * 0.32, roofY + 0.45, -(cy + pd * 0.28), 3.6, 0.35, 6.2);
      pushBox(matPoolWater, cx - pw * 0.32, roofY + 0.45, -(cy - pd * 0.28), 3.6, 0.35, 6.2);
    } else {
      // Boutique B/C/D buildings: signature floating white rooftop pergola frame + penthouse plunge pool!
      const pRoofY = roofY;
      const pergW = Math.min(bw * 0.62, 13);
      const pergD = Math.min(bd * 0.56, 11);
      // Floating white architectural roof canopy frame over terrace
      pushBox(matWhiteStone, cx, pRoofY + 0.45, -(cy + pergD * 0.28), pergW, 0.42, 0.55);
      pushBox(matWhiteStone, cx, pRoofY + 0.45, -(cy - pergD * 0.28), pergW, 0.42, 0.55);
      // Turquoise penthouse pool (visible on B8, B9, C14, C3 rooftops in Almogim's render!)
      const poolAngle = ((balBearings[0] ?? 180) * Math.PI) / 180;
      const px = cx + Math.sin(poolAngle) * (Math.min(bw, bd) * 0.26);
      const py = cy + Math.cos(poolAngle) * (Math.min(bw, bd) * 0.26);
      pushBox(matPoolWater, px, roofY + 0.38, -py, 4.6, 0.28, 2.8, -poolAngle);
    }
  }

  // Materialize each bucket into a single GPU-instanced mesh (total ~11 draw calls for ALL 15 buildings!)
  for (const [mat, matrices] of buckets.entries()) {
    if (matrices.length === 0) continue;
    const inst = new THREE.InstancedMesh(unitBoxGeo, mat, matrices.length);
    const isGlass = mat === matGlassRail;
    inst.castShadow = !isGlass;
    inst.receiveShadow = true;
    for (let i = 0; i < matrices.length; i++) {
      inst.setMatrixAt(i, matrices[i]);
    }
    inst.instanceMatrix.needsUpdate = true;
    root.add(inst);
  }

  return root;
}
