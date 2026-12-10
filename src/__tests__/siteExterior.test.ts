import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { APARTMENTS } from '../data/apartments';
import { CONTEXT_BLOCKS, NEOT_NAVON_MASSING, PLACED_PLOT_RECTS } from '../domain/neotNavon';
import {
  NEIGHBOR_CONTEXT_BLOCKS,
  SAMMY_OFER_STADIUM,
  SITE_GARAGE_RAMPS,
  SITE_GEO_ORIGIN,
  SITE_PARKING_LOTS,
  SITE_ROAD_LABELS,
} from '../data/neighborhoodData';
import { BUILDINGS, UNITS_RAW } from '../data/siteData';
import { hydrateUnits } from '../domain/explorer';
import {
  buildRealisticBuildingExteriors,
  createLimestoneWindowTextures,
  getBuildingBalconyBearings,
} from '../engine/buildingExteriorBuilder';
import { latLonToTileFrac, worldToLatLon } from '../engine/mapTileLayers';
import {
  buildNeotNavonMassing,
  buildResidentialFacadeBands,
  buildSiteSurroundings,
} from '../engine/siteEnvironment';
import type { InventoryUnit } from '../types/site';

function buildUnitsOn(): Record<string, InventoryUnit[]> {
  const map: Record<string, InventoryUnit[]> = {};
  for (const u of hydrateUnits(UNITS_RAW)) {
    const k = `${u.b}|${u.floor}`;
    if (!map[k]) map[k] = [];
    map[k].push(u);
  }
  return map;
}

describe('buildingExteriorBuilder', () => {
  it('extracts valid cardinal balcony bearings for every Shmurat Almogim building', () => {
    const unitsOn = buildUnitsOn();
    const validBearings = new Set([0, 90, 180, 270]);

    for (const b of BUILDINGS) {
      const dirs = getBuildingBalconyBearings(b, unitsOn, APARTMENTS);
      expect(dirs.length, `${b.id} should have at least one balcony direction`).toBeGreaterThanOrEqual(1);
      for (const deg of dirs) {
        expect(validBearings.has(deg), `${b.id} bearing ${deg} should be cardinal`).toBe(true);
      }
    }
  });

  it('builds finite instanced 3D exterior geometry (balconies, decks, railings, pools, crowns) across all 15 buildings', () => {
    const unitsOn = buildUnitsOn();
    const ownedGeos: THREE.BufferGeometry[] = [];
    const ownedMats: THREE.Material[] = [];

    const group = buildRealisticBuildingExteriors(BUILDINGS, unitsOn, APARTMENTS, ownedGeos, ownedMats);

    const instancedMeshes = group.children.filter((c): c is THREE.InstancedMesh => c instanceof THREE.InstancedMesh);
    // Expect ~10-12 batched instanced meshes (slabs, wood decks, glass railings, handrails, sliding doors, planters, pools, etc.)
    expect(instancedMeshes.length).toBeGreaterThanOrEqual(8);

    let totalInstances = 0;
    const mat4 = new THREE.Matrix4();
    for (const mesh of instancedMeshes) {
      expect(mesh.count).toBeGreaterThan(0);
      totalInstances += mesh.count;
      for (let i = 0; i < mesh.count; i++) {
        mesh.getMatrixAt(i, mat4);
        for (const el of mat4.elements) {
          expect(Number.isFinite(el)).toBe(true);
        }
      }
    }
    // 15 buildings * ~8-17 floors * multiple facade balcony layers should create hundreds of architectural instances
    expect(totalInstances).toBeGreaterThan(500);
    expect(ownedGeos.length).toBeGreaterThanOrEqual(1);
    expect(ownedMats.length).toBeGreaterThanOrEqual(8);

    // Clean disposal should not throw
    for (const g of ownedGeos) g.dispose();
    for (const m of ownedMats) m.dispose();
  });

  it('handles createLimestoneWindowTextures safely in non-DOM test environments', () => {
    const result = createLimestoneWindowTextures();
    expect(typeof result.dispose).toBe('function');
    expect(() => result.dispose()).not.toThrow();
  });

  it('builds finite multi-species landscape, cars, street lamps, and live update loop', () => {
    const ownedGeos: THREE.BufferGeometry[] = [];
    const ownedMats: THREE.Material[] = [];
    const ownedTex: THREE.Texture[] = [];

    const { landscapeGroup, oceanGroup, parkingGroup, neighborsGroup, update } = buildSiteSurroundings(
      BUILDINGS,
      ownedGeos,
      ownedMats,
      ownedTex,
    );

    let instancedCount = 0;
    const mat4 = new THREE.Matrix4();
    for (const grp of [landscapeGroup, parkingGroup]) {
      grp.traverse((obj) => {
        if (obj instanceof THREE.InstancedMesh) {
          instancedCount++;
          expect(obj.count).toBeGreaterThan(0);
          for (let i = 0; i < obj.count; i++) {
            obj.getMatrixAt(i, mat4);
            for (const el of mat4.elements) {
              expect(Number.isFinite(el)).toBe(true);
            }
          }
        }
      });
    }

    // Pines, cypresses, palms, shrubs, parked/highway cars, street lamps, benches
    expect(instancedCount).toBeGreaterThanOrEqual(8);
    expect(oceanGroup.children.length).toBeGreaterThanOrEqual(5);
    expect(parkingGroup.children.length).toBeGreaterThanOrEqual(2);
    // Full Neot Navon + coastal corridor up to the sea shore (MATAM, Kfar Samir, Kfar Galim, Dado towers)
    expect(neighborsGroup.children.length).toBeGreaterThanOrEqual(60);
    // Live water shimmer + Highway 4 & Highway 2 cars + Coastal Train update should run cleanly
    expect(() => update(0.016)).not.toThrow();

    for (const g of ownedGeos) g.dispose();
    for (const m of ownedMats) m.dispose();
    for (const t of ownedTex) t.dispose();
  });

  it('QA spatial & scale invariants: zero building-on-road overlaps, realistic parking scale, and 1:1 Haifa geodetic alignment', () => {
    expect(SITE_PARKING_LOTS.length).toBe(6);
    expect(SITE_GARAGE_RAMPS.length).toBe(3);

    // 1. Verify realistic parking lot dimensions (5-6m single row, 15-16m double row) & no driveway blockage at wy = -34
    for (const lot of SITE_PARKING_LOTS) {
      if (lot.layout === 'double-ew') {
        expect(lot.d).toBeGreaterThanOrEqual(14);
        expect(lot.d).toBeLessThanOrEqual(17);
      } else if (lot.layout === 'single-ns') {
        expect(lot.w).toBeGreaterThanOrEqual(4.8);
        expect(lot.w).toBeLessThanOrEqual(6.5);
        // East curbside lots must NEVER block the Plot 214/215 entrance driveway at wy = -34
        if (lot.cx > 105) {
          const minY = lot.cy - lot.d / 2;
          const maxY = lot.cy + lot.d / 2;
          expect(maxY < -38 || minY > -30, `${lot.id} must not overlap wy=-34 driveway`).toBe(true);
        }
      } else {
        expect(lot.d).toBeGreaterThanOrEqual(4.8);
        expect(lot.d).toBeLessThanOrEqual(6.5);
      }
    }

    // 1b. Scale invariants, measured on the official plot plans (מגרש-211/214/215 ground-floor sheets)
    const allXs = BUILDINGS.flatMap((b) => b.poly.map((p) => p[0]));
    expect(Math.min(...allXs)).toBeGreaterThan(-115);
    expect(Math.max(...allXs)).toBeLessThan(115);
    // Plot 215: D13 west wall -> D15 east wall measures ~83-88 m on the 1:100 sheet
    const p215Xs = BUILDINGS.filter((b) => b.plot === 215).flatMap((b) => b.poly.map((p) => p[0]));
    const p215Span = Math.max(...p215Xs) - Math.min(...p215Xs);
    expect(p215Span).toBeGreaterThan(80);
    expect(p215Span).toBeLessThan(90);
    // Plot 211: B2 west wall -> B4 east wall measures ~99 m on the 1:250 sheet
    const spanX = (ids: string[]) => {
      const xs = BUILDINGS.filter((b) => ids.includes(b.id)).flatMap((b) => b.poly.map((p) => p[0]));
      return Math.max(...xs) - Math.min(...xs);
    };
    expect(spanX(['B2', 'B4'])).toBeGreaterThan(94);
    expect(spanX(['B2', 'B4'])).toBeLessThan(104);
    // Every footprint must be able to hold its own floor: footprint area >= net apartment area of its
    // largest floor (a too-small scale makes the 3D floor plates spill out of their buildings).
    const polyArea = (p: [number, number][]) =>
      Math.abs(p.reduce((a, [x, y], i) => a + x * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * y, 0)) / 2;
    const netByFloor = new Map<string, number>();
    for (const u of UNITS_RAW) {
      const k = `${u[0]}|${u[2]}`;
      netByFloor.set(k, (netByFloor.get(k) ?? 0) + u[5]);
    }
    for (const b of BUILDINGS) {
      const maxNet = Math.max(...[...netByFloor].filter(([k]) => k.startsWith(`${b.id}|`)).map(([, v]) => v));
      expect(polyArea(b.poly), `${b.id} footprint smaller than its apartments`).toBeGreaterThan(maxNet * 1.1);
    }
    // No project building may sit on a surface parking lot or garage ramp
    for (const b of BUILDINGS) {
      const xs = b.poly.map((p) => p[0]);
      const ys = b.poly.map((p) => p[1]);
      const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      const rects = [
        ...SITE_PARKING_LOTS.map((l) => ({ id: l.id, cx: l.cx, cy: l.cy, w: l.w, d: l.d })),
        ...SITE_GARAGE_RAMPS.map((r) => {
          const ns = r.descendDir === 'N' || r.descendDir === 'S';
          return { id: r.id, cx: r.cx, cy: r.cy, w: ns ? r.w : r.len, d: ns ? r.len : r.w };
        }),
      ];
      for (const r of rects) {
        const hit = x1 > r.cx - r.w / 2 && x0 < r.cx + r.w / 2 && y1 > r.cy - r.d / 2 && y0 < r.cy + r.d / 2;
        expect(hit, `${b.id} overlaps ${r.id}`).toBe(false);
      }
    }

    // 2. Verify ZERO neighbor/coastal/Neot-Peres buildings overlap any N-S or E-W street or highway corridor!
    const nsRoads: { name: string; x: number; halfW: number; yMin: number; yMax: number }[] = [
      { name: 'David Elazar Blvd', x: -1165, halfW: 7.5, yMin: -850, yMax: 1350 },
      { name: 'Coastal Railway', x: -1127, halfW: 7.0, yMin: -900, yMax: 1350 },
      { name: 'Highway 2', x: -1080, halfW: 15.0, yMin: -900, yMax: 1350 },
      { name: 'Coastal Spine', x: -790, halfW: 6.5, yMin: -395, yMax: 1080 },
      { name: 'Highway 4', x: -560, halfW: 16.0, yMin: -900, yMax: 1350 },
      { name: 'Neot Yam Blvd', x: -402, halfW: 6.0, yMin: -222, yMax: 370 },
      { name: 'Plot street 205/207', x: -271, halfW: 5.0, yMin: -30, yMax: 347 },
      { name: 'Shweger / Sammy Ofer Blvd', x: -129, halfW: 7.5, yMin: -240, yMax: 1320 },
      { name: 'Benedikt St', x: 129, halfW: 6.0, yMin: -105, yMax: 347 },
      { name: 'Benedikt St north', x: 113, halfW: 6.0, yMin: 347, yMax: 610 },
      { name: 'Neot Peres East Ring', x: 205, halfW: 6.5, yMin: 610, yMax: 1280 },
      { name: 'Route 11', x: 344, halfW: 12.0, yMin: -900, yMax: 1350 },
    ];
    const ewRoads: { name: string; y: number; halfW: number; xMin: number; xMax: number }[] = [
      { name: 'Yitzhak Navon Blvd', y: 106, halfW: 4.5, xMin: -272, xMax: 333 },
      { name: 'Street north of 229–231', y: -105, halfW: 4.0, xMin: 10, xMax: 333 },
      { name: 'South Park Rd', y: -222, halfW: 5.5, xMin: -545, xMax: 333 },
      { name: 'Mid Neot Navon Cross', y: 216, halfW: 5.5, xMin: -545, xMax: 333 },
      { name: 'North Neot Navon Rd', y: 347, halfW: 5.5, xMin: -545, xMax: 333 },
      { name: 'Sammy Ofer South Rd', y: 610, halfW: 6.5, xMin: -545, xMax: 333 },
      { name: 'Flieman Ave (Stadium N)', y: 1045, halfW: 8.0, xMin: -545, xMax: 205 },
      { name: 'Coastal E-W S', y: 198, halfW: 7.0, xMin: -1165, xMax: -575 },
      { name: 'Coastal E-W N', y: 510, halfW: 7.5, xMin: -1165, xMax: -575 },
      { name: 'Coastal E-W MATAM N', y: 880, halfW: 7.0, xMin: -1165, xMax: -575 },
    ];
    // Placed Neot Navon buildings (real footprints) as their bounding boxes, plus the remaining schematic blocks
    const placed = NEOT_NAVON_MASSING.map((m) => {
      const xs = m.poly.map((p) => p[0]);
      const ys = m.poly.map((p) => p[1]);
      const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      return { id: m.key, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, d: y1 - y0 };
    });
    for (const nb of [...CONTEXT_BLOCKS, ...placed]) {
      const bMinX = nb.cx - nb.w / 2;
      const bMaxX = nb.cx + nb.w / 2;
      const bMinY = nb.cy - nb.d / 2;
      const bMaxY = nb.cy + nb.d / 2;
      for (const rd of nsRoads) {
        const yHits = bMaxY > rd.yMin && bMinY < rd.yMax;
        const xHits = bMaxX > rd.x - rd.halfW && bMinX < rd.x + rd.halfW;
        expect(yHits && xHits, `Building ${nb.id} must not overlap ${rd.name}`).toBe(false);
      }
      for (const rd of ewRoads) {
        const xHits = bMaxX > rd.xMin && bMinX < rd.xMax;
        const yHits = bMaxY > rd.y - rd.halfW && bMinY < rd.y + rd.halfW;
        expect(xHits && yHits, `Building ${nb.id} must not overlap ${rd.name}`).toBe(false);
      }
      // Must not overlap Sammy Ofer Stadium footprint
      const stadOverlap =
        Math.abs(nb.cx - SAMMY_OFER_STADIUM.cx) < (nb.w + SAMMY_OFER_STADIUM.w) / 2 &&
        Math.abs(nb.cy - SAMMY_OFER_STADIUM.cy) < (nb.d + SAMMY_OFER_STADIUM.d) / 2;
      expect(stadOverlap, `Building ${nb.id} must not overlap Sammy Ofer Stadium`).toBe(false);
    }

    // 2b. Context blocks never overlap each other (Neot Navon / Neot Peres infill stays on its own plots)
    const blocks = NEIGHBOR_CONTEXT_BLOCKS;
    for (let i = 0; i < blocks.length; i++) {
      for (let j = i + 1; j < blocks.length; j++) {
        const a = blocks[i];
        const c = blocks[j];
        const hit = Math.abs(a.cx - c.cx) < (a.w + c.w) / 2 && Math.abs(a.cy - c.cy) < (a.d + c.d) / 2;
        expect(hit, `${a.id} overlaps ${c.id}`).toBe(false);
      }
    }
    // Neot Peres reads as a full neighbourhood (more than 25 blocks north of Sammy Ofer South Rd)
    expect(blocks.filter((b) => b.id.startsWith('NP-')).length).toBeGreaterThan(25);
    const bands = buildResidentialFacadeBands([], []);
    const counts = bands.children.map((m) => (m as THREE.InstancedMesh).count);
    expect(counts).toHaveLength(2);
    // Neot Navon itself is drawn from traced footprints (buildNeotNavonMassing); bands cover the rest
    expect(Math.min(...counts)).toBeGreaterThan(150);
    const massing = buildNeotNavonMassing([], []);
    expect(massing.children).toHaveLength(4);
    for (const child of massing.children) {
      const pos = (child as THREE.Mesh).geometry.getAttribute('position');
      expect(pos.count).toBeGreaterThan(1000);
      for (let i = 0; i < pos.array.length; i += 97) expect(Number.isFinite(pos.array[i])).toBe(true);
    }

    // 3. True 1:1 Haifa scale: coastal towers sit ~1,200 m west (~1.26 km to sea), Neot Peres extends north > +1100 m
    const minWx = Math.min(...NEIGHBOR_CONTEXT_BLOCKS.map((b) => b.cx));
    const maxWy = Math.max(...NEIGHBOR_CONTEXT_BLOCKS.map((b) => b.cy));
    expect(minWx).toBeLessThan(-1180);
    expect(maxWy).toBeGreaterThan(1100);
    expect(NEIGHBOR_CONTEXT_BLOCKS.some((b) => b.id.startsWith('NP-'))).toBe(true);
    expect(NEIGHBOR_CONTEXT_BLOCKS.some((b) => b.kind === 'beach-tower')).toBe(true);
    expect(NEIGHBOR_CONTEXT_BLOCKS.some((b) => b.kind === 'office')).toBe(true);
    expect(NEIGHBOR_CONTEXT_BLOCKS.some((b) => b.kind === 'industrial')).toBe(true);
    expect(NEIGHBOR_CONTEXT_BLOCKS.some((b) => b.kind === 'campus')).toBe(true);

    // 4. Web Mercator geodetic projection around Shmurat Almogim & Sammy Ofer Stadium (32.7831°N, 34.9652°E)
    const origin = worldToLatLon(0, 0);
    expect(origin.lat).toBeCloseTo(SITE_GEO_ORIGIN.lat, 5);
    expect(origin.lon).toBeCloseTo(SITE_GEO_ORIGIN.lon, 5);
    const stadiumGeo = worldToLatLon(SAMMY_OFER_STADIUM.cx, SAMMY_OFER_STADIUM.cy);
    expect(stadiumGeo.lat).toBeCloseTo(32.78311, 3);
    expect(stadiumGeo.lon).toBeCloseTo(34.96517, 3);
    const tile = latLonToTileFrac(origin.lat, origin.lon, 16);
    expect(Math.floor(tile.x)).toBeGreaterThan(39100);
    expect(Math.floor(tile.x)).toBeLessThan(39200);
    expect(Math.floor(tile.y)).toBeGreaterThan(26400);
    expect(Math.floor(tile.y)).toBeLessThan(26500);

    // 5. Every road/street/parking/landmark label has both EN and HE text (including Stadium & Neot Peres)
    expect(SITE_ROAD_LABELS.length).toBeGreaterThanOrEqual(24);
    expect(SITE_ROAD_LABELS.some((l) => l.id === 'lbl-stadium')).toBe(true);
    expect(SITE_ROAD_LABELS.some((l) => l.id === 'lbl-nperes')).toBe(true);
    for (const lbl of SITE_ROAD_LABELS) {
      expect(lbl.en.trim().length).toBeGreaterThan(0);
      expect(lbl.he.trim().length).toBeGreaterThan(0);
    }
  });

  it("keeps Almogim's parking bays off the other developers' plots (e.g. Shoval 228–229 to the south)", () => {
    for (const lot of SITE_PARKING_LOTS) {
      const [lx0, lx1, ly0, ly1] = [lot.cx - lot.w / 2, lot.cx + lot.w / 2, lot.cy - lot.d / 2, lot.cy + lot.d / 2];
      for (const [x0, y0, x1, y1] of PLACED_PLOT_RECTS) {
        const overlaps = lx0 < x1 && lx1 > x0 && ly0 < y1 && ly1 > y0;
        expect(overlaps, `${lot.id} overlaps plot rect ${[x0, y0, x1, y1].join(',')}`).toBe(false);
      }
    }
  });
});
