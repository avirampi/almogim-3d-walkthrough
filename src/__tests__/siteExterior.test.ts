import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { APARTMENTS } from '../data/apartments';
import { BUILDINGS, UNITS_RAW } from '../data/siteData';
import { hydrateUnits } from '../domain/explorer';
import {
  buildRealisticBuildingExteriors,
  createLimestoneWindowTextures,
  getBuildingBalconyBearings,
} from '../engine/buildingExteriorBuilder';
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

    const { landscapeGroup, neighborsGroup, update } = buildSiteSurroundings(
      BUILDINGS,
      ownedGeos,
      ownedMats,
      ownedTex,
    );

    let instancedCount = 0;
    const mat4 = new THREE.Matrix4();
    landscapeGroup.traverse((obj) => {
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

    // Pines, cypresses, palms, shrubs, parked/highway cars, street lamps, benches
    expect(instancedCount).toBeGreaterThanOrEqual(8);
    expect(neighborsGroup.children.length).toBeGreaterThanOrEqual(10);
    // Live water shimmer + Highway 4 car update should run cleanly
    expect(() => update(0.016)).not.toThrow();

    for (const g of ownedGeos) g.dispose();
    for (const m of ownedMats) m.dispose();
    for (const t of ownedTex) t.dispose();
  });
});
