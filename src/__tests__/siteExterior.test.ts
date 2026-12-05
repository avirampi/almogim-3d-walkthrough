import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { APARTMENTS } from '../data/apartments';
import {
  NEIGHBOR_CONTEXT_BLOCKS,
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
import { buildSiteSurroundings } from '../engine/siteEnvironment';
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
        if (lot.cx > 140) {
          const minY = lot.cy - lot.d / 2;
          const maxY = lot.cy + lot.d / 2;
          expect(maxY < -38 || minY > -30, `${lot.id} must not overlap wy=-34 driveway`).toBe(true);
        }
      } else {
        expect(lot.d).toBeGreaterThanOrEqual(4.8);
        expect(lot.d).toBeLessThanOrEqual(6.5);
      }
    }

    // 2. Verify ZERO neighbor/coastal buildings overlap any N-S or E-W street or highway corridor!
    const nsRoads: { name: string; x: number; halfW: number; yMin: number; yMax: number }[] = [
      { name: 'David Elazar Blvd', x: -1045, halfW: 7.5, yMin: -850, yMax: 950 },
      { name: 'Coastal Railway', x: -1010, halfW: 7.0, yMin: -900, yMax: 900 },
      { name: 'Highway 2', x: -960, halfW: 15.0, yMin: -900, yMax: 900 },
      { name: 'Coastal Spine', x: -710, halfW: 6.5, yMin: -395, yMax: 610 },
      { name: 'Highway 4', x: -445, halfW: 16.0, yMin: -900, yMax: 900 },
      { name: 'Neot Yam Blvd', x: -286, halfW: 7.0, yMin: -220, yMax: 385 },
      { name: 'Shweger St', x: -162, halfW: 7.0, yMin: -238, yMax: 385 },
      { name: 'Benedikt St', x: 162, halfW: 7.0, yMin: -240, yMax: 385 },
      { name: 'Route 11', x: 360, halfW: 12.0, yMin: -900, yMax: 900 },
    ];
    const ewRoads: { name: string; y: number; halfW: number; xMin: number; xMax: number }[] = [
      { name: 'Yitzhak Navon Blvd', y: 114, halfW: 8.5, xMin: -445, xMax: 352 },
      { name: 'South Park Rd', y: -144, halfW: 7.0, xMin: -445, xMax: 352 },
      { name: 'North Hwy4 Connector', y: 204, halfW: 7.0, xMin: -445, xMax: -286 },
      { name: 'Coastal E-W S', y: 198, halfW: 7.0, xMin: -1045, xMax: -445 },
      { name: 'Coastal E-W N', y: 490, halfW: 7.5, xMin: -1045, xMax: -445 },
      { name: 'North Perimeter', y: 385, halfW: 7.5, xMin: -435, xMax: 352 },
    ];
    for (const nb of NEIGHBOR_CONTEXT_BLOCKS) {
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
    }

    // 3. True 1:1 Haifa scale: coastal towers sit ~1,080 m west of Shmurat Almogim (~1.14 km to sea)
    const minWx = Math.min(...NEIGHBOR_CONTEXT_BLOCKS.map((b) => b.cx));
    expect(minWx).toBeLessThan(-1050);
    expect(NEIGHBOR_CONTEXT_BLOCKS.some((b) => b.kind === 'beach-tower')).toBe(true);
    expect(NEIGHBOR_CONTEXT_BLOCKS.some((b) => b.kind === 'office')).toBe(true);
    expect(NEIGHBOR_CONTEXT_BLOCKS.some((b) => b.kind === 'industrial')).toBe(true);
    expect(NEIGHBOR_CONTEXT_BLOCKS.some((b) => b.kind === 'campus')).toBe(true);

    // 4. Web Mercator geodetic projection around Shmurat Almogim produces valid Haifa tiles
    const origin = worldToLatLon(0, 0);
    expect(origin.lat).toBeCloseTo(SITE_GEO_ORIGIN.lat, 5);
    expect(origin.lon).toBeCloseTo(SITE_GEO_ORIGIN.lon, 5);
    const tile = latLonToTileFrac(origin.lat, origin.lon, 16);
    expect(Math.floor(tile.x)).toBeGreaterThan(39100);
    expect(Math.floor(tile.x)).toBeLessThan(39200);
    expect(Math.floor(tile.y)).toBeGreaterThan(26400);
    expect(Math.floor(tile.y)).toBeLessThan(26500);

    // 5. Every road/street/parking/landmark label has both EN and HE text
    expect(SITE_ROAD_LABELS.length).toBeGreaterThanOrEqual(20);
    for (const lbl of SITE_ROAD_LABELS) {
      expect(lbl.en.trim().length).toBeGreaterThan(0);
      expect(lbl.he.trim().length).toBeGreaterThan(0);
    }
  });
});
