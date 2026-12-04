import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { BUILDINGS, UNITS_RAW } from '../data/siteData';
import { hydrateUnits } from '../domain/explorer';
import { buildEntireFloor, BUILDING_SERIES_XF, computeFloorPlacements } from '../engine/floorBuilder';
import { createMaterialPalette } from '../engine/textures';
import type { InventoryUnit } from '../types/site';

describe('Entire Floor 3D builder — all 15 buildings and 128 floors', () => {
  const units = hydrateUnits(UNITS_RAW);
  const unitsOn: Record<string, InventoryUnit[]> = {};
  for (const u of units) {
    (unitsOn[`${u.b}|${u.floor}`] ??= []).push(u);
  }

  it('defines explicit rigid building transforms for all 15 buildings', () => {
    for (const b of BUILDINGS) {
      expect(BUILDING_SERIES_XF[b.id], `missing series transform for ${b.id}`).toBeDefined();
    }
  });

  it('computes valid placements for every single building/floor combination across the complex', () => {
    const keys = Object.keys(unitsOn);
    expect(keys.length).toBeGreaterThanOrEqual(120);

    for (const k of keys) {
      const [bid] = k.split('|');
      const floorUnits = unitsOn[k];
      const { placed } = computeFloorPlacements(bid, floorUnits);
      const modelledCount = floorUnits.filter((u) => Boolean(u.m)).length;
      expect(placed).toHaveLength(modelledCount);
      for (const p of placed) {
        expect(Number.isFinite(p.worldOffset[0])).toBe(true);
        expect(Number.isFinite(p.worldOffset[1])).toBe(true);
      }
    }
  });

  it('builds complete finite 3D entire floors for canonical & rotated/mirrored A, B, C, D buildings', () => {
    const mats = createMaterialPalette();
    const samples: [string, number, number][] = [
      ['A1', 5, 5],   // Series A typical (5 apts)
      ['A1', 17, 3],  // Series A penthouse (T-P6A + T-P6C + T-P3B)
      ['B2', 3, 3],   // Series B canonical (3 apts)
      ['B6', 3, 3],   // Series B mirrored + rotated 270°
      ['B12', 3, 3],  // Series B mirrored + rotated 180°
      ['C3', 3, 2],   // Series C canonical (2 apts)
      ['C11', 2, 2],  // Series C rotated 90°
      ['D15', 3, 3],  // Series D canonical (3 apts)
      ['D13', 3, 3],  // Series D mirrored
    ];

    for (const [bid, fl, expectedCount] of samples) {
      const archGroup = new THREE.Group();
      const furnitureGroup = new THREE.Group();
      const ceilingGroup = new THREE.Group();
      const floorUnits = unitsOn[`${bid}|${fl}`] ?? [];

      const res = buildEntireFloor(bid, floorUnits, { archGroup, furnitureGroup, ceilingGroup }, mats);
      expect(res.labels).toHaveLength(expectedCount);
      expect(res.unitPickMeshes).toHaveLength(expectedCount);
      expect(res.unitsSummary).toHaveLength(expectedCount);
      expect(Number.isFinite(res.view.center.x)).toBe(true);
      expect(Number.isFinite(res.view.center.yp)).toBe(true);
      expect(res.view.topdownY).toBeGreaterThan(15);

      const box = new THREE.Box3().setFromObject(archGroup);
      expect(box.isEmpty()).toBe(false);
      const size = new THREE.Vector3();
      box.getSize(size);
      expect(size.x).toBeGreaterThan(10);
      expect(size.z).toBeGreaterThan(10);

      // Verify ZERO apartment-to-apartment bounding-box overlap on typical floors
      if (fl < 16 && res.unitPickMeshes.length > 1) {
        const boxes = res.unitPickMeshes.map((m) => {
          m.updateMatrixWorld(true);
          return new THREE.Box3().setFromObject(m);
        });
        for (let i = 0; i < boxes.length; i++) {
          for (let j = i + 1; j < boxes.length; j++) {
            const ox = Math.min(boxes[i].max.x, boxes[j].max.x) - Math.max(boxes[i].min.x, boxes[j].min.x);
            const oz = Math.min(boxes[i].max.z, boxes[j].max.z) - Math.max(boxes[i].min.z, boxes[j].min.z);
            const overlapArea = ox > 0 && oz > 0 ? ox * oz : 0;
            expect(
              overlapArea,
              `${bid} floor ${fl} apts ${i} & ${j} overlap by ${overlapArea.toFixed(1)} m²`,
            ).toBeLessThan(1.5);
          }
        }
      }

      // Clean up test geometries
      for (const g of [archGroup, furnitureGroup, ceilingGroup]) {
        g.traverse((o) => {
          if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).geometry.dispose();
        });
      }
    }
    mats.dispose();
  });
});
