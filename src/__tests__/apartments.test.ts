import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { APARTMENTS } from '../data/apartments';
import { CEILING_H, createBuilderApi, pz, type WallOptions } from '../engine/builders';
import { createMaterialPalette } from '../engine/textures';

describe('All 20 apartment 3D models — geometry, Z-fighting, and quality gates', () => {
  const mats = createMaterialPalette();
  const ids = Object.keys(APARTMENTS);

  it('registers all 20 apartment models with complete metadata and anchors', () => {
    expect(ids.length).toBeGreaterThanOrEqual(20);
    for (const id of ids) {
      const apt = APARTMENTS[id];
      expect(apt.title.length, `${id} title`).toBeGreaterThan(0);
      expect(apt.subtitle.length, `${id} subtitle`).toBeGreaterThan(0);
      expect(Number.isFinite(apt.balconyDir), `${id} explicit balconyDir`).toBe(true);
      expect(apt.transform.axisW, `${id} explicit axisW`).toBeGreaterThan(0);
      expect(apt.topdownY, `${id} topdownY`).toBeGreaterThan(0);
      expect(apt.rooms.length, `${id} rooms`).toBeGreaterThanOrEqual(3);
      expect(
        apt.rooms.some((r) => /^(balcony|terrace|garden)/.test(r.id)),
        `${id} outdoor anchor room`,
      ).toBe(true);
      expect(
        apt.rooms.some((r) => /^living/.test(r.id) || /living/i.test(r.name)),
        `${id} living room anchor`,
      ).toBe(true);

      if (apt.variants?.length) {
        for (const v of apt.variants) {
          expect(v.blueprint?.url, `${id}@${v.id} blueprint`).toBeTruthy();
        }
      } else {
        expect(apt.blueprint?.url, `${id} blueprint`).toBeTruthy();
      }
    }
  });

  it('builds valid finite geometry with ZERO same-Y floor Z-fighting overlaps and valid wall openings', () => {
    for (const id of ids) {
      const apt = APARTMENTS[id];
      const testVariants = [
        { label: id, xf: { ...apt.transform } },
        ...(apt.variants?.find((v) => v.transform?.mirrorX)
          ? [
              {
                label: `${id}@mirrored`,
                xf: { ...apt.transform, ...apt.variants.find((v) => v.transform?.mirrorX)?.transform },
              },
            ]
          : []),
      ];

      for (const tv of testVariants) {
        const archGroup = new THREE.Group();
        const furnitureGroup = new THREE.Group();
        const ceilingGroup = new THREE.Group();
        const rawBuilder = createBuilderApi({ archGroup, furnitureGroup, ceilingGroup }, mats, tv.xf);

        // Wrap addWall and addFloorRect to capture exact geometry contracts during live execution
        const floorRects: { x1: number; y1: number; x2: number; y2: number; y: number }[] = [];
        const wallIssues: string[] = [];

        const wrappedBuilder = {
          ...rawBuilder,
          addFloorRect: (
            x1: number,
            yp1: number,
            x2: number,
            yp2: number,
            mat: THREE.Material,
            y = 0.01,
          ) => {
            floorRects.push({
              x1: Math.min(x1, x2),
              y1: Math.min(yp1, yp2),
              x2: Math.max(x1, x2),
              y2: Math.max(yp1, yp2),
              y,
            });
            return rawBuilder.addFloorRect(x1, yp1, x2, yp2, mat, y);
          },
          addWall: (
            x1: number,
            yp1: number,
            x2: number,
            yp2: number,
            thickness: number,
            options?: WallOptions,
          ) => {
            const len = Math.hypot(x2 - x1, yp2 - yp1);
            const wallH = options?.height ?? CEILING_H;
            const ops = [...(options?.openings ?? [])].sort((a, b) => a.offset - b.offset);
            for (const op of ops) {
              const sill = op.sill ?? 0;
              const oh = op.height ?? 2.1;
              if (op.offset < -0.01 || op.width <= 0 || op.offset + op.width > len + 0.05) {
                wallIssues.push(
                  `${tv.label} wall (${x1},${yp1})->(${x2},${yp2}) len=${len.toFixed(2)}: opening [${op.offset}..${(op.offset + op.width).toFixed(2)}] out of bounds`,
                );
              }
              if (sill < 0 || oh <= 0 || sill + oh > wallH + 0.05) {
                wallIssues.push(
                  `${tv.label} wall (${x1},${yp1})->(${x2},${yp2}): vertical [${sill}..${sill + oh}] exceeds H=${wallH}`,
                );
              }
            }
            for (let i = 0; i + 1 < ops.length; i++) {
              if (ops[i + 1].offset < ops[i].offset + ops[i].width - 0.01) {
                wallIssues.push(`${tv.label} wall (${x1},${yp1})->(${x2},${yp2}): overlapping openings`);
              }
            }
            rawBuilder.addWall(x1, yp1, x2, yp2, thickness, options);
          },
        };

        apt.build(wrappedBuilder, mats);

        expect(wallIssues, `${tv.label} wall opening violations`).toEqual([]);

        // Assert ZERO same-Y floor overlaps (no Z-fighting)
        const overlaps: string[] = [];
        for (let i = 0; i < floorRects.length; i++) {
          for (let j = i + 1; j < floorRects.length; j++) {
            const a = floorRects[i];
            const b = floorRects[j];
            if (Math.abs(a.y - b.y) < 0.0005) {
              const ox = Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1);
              const oy = Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1);
              if (ox > 0.02 && oy > 0.02) {
                overlaps.push(`y=${a.y} overlap ${ox.toFixed(2)}x${oy.toFixed(2)}m`);
              }
            }
          }
        }
        expect(overlaps, `${tv.label} same-Y floor Z-fighting overlaps`).toEqual([]);

        // Assert finite coordinates on every mesh
        let archCount = 0;
        let furnCount = 0;
        const checkFinite = (g: THREE.Group) => {
          let count = 0;
          g.traverse((o) => {
            expect(Number.isFinite(o.position.x)).toBe(true);
            expect(Number.isFinite(o.position.y)).toBe(true);
            expect(Number.isFinite(o.position.z)).toBe(true);
            if ((o as THREE.Mesh).isMesh) count++;
          });
          return count;
        };
        archCount = checkFinite(archGroup);
        furnCount = checkFinite(furnitureGroup);
        expect(archCount, `${tv.label} arch meshes`).toBeGreaterThanOrEqual(10);
        expect(furnCount, `${tv.label} furniture meshes`).toBeGreaterThanOrEqual(5);
        expect(ceilingGroup.children.length, `${tv.label} ceilings`).toBeGreaterThanOrEqual(1);

        // Room labels within floor bounding box (+2 m margin)
        const minX = Math.min(...floorRects.map((r) => Math.min(rawBuilder.px(r.x1), rawBuilder.px(r.x2))));
        const maxX = Math.max(...floorRects.map((r) => Math.max(rawBuilder.px(r.x1), rawBuilder.px(r.x2))));
        const minZ = Math.min(...floorRects.map((r) => pz(r.y2)));
        const maxZ = Math.max(...floorRects.map((r) => pz(r.y1)));
        for (const r of apt.rooms) {
          const rx = rawBuilder.px(r.x);
          const rz = pz(r.yp);
          expect(rx, `${tv.label} room ${r.id} x`).toBeGreaterThanOrEqual(minX - 2.0);
          expect(rx, `${tv.label} room ${r.id} x`).toBeLessThanOrEqual(maxX + 2.0);
          expect(rz, `${tv.label} room ${r.id} z`).toBeGreaterThanOrEqual(minZ - 2.0);
          expect(rz, `${tv.label} room ${r.id} z`).toBeLessThanOrEqual(maxZ + 2.0);
        }

        // Penthouses must NOT cover their open terrace anchor with a ceiling slab
        if (id.startsWith('T-P')) {
          const terrace = apt.rooms.find((r) => /^(terrace|balcony)/.test(r.id));
          if (terrace) {
            const tx = rawBuilder.px(terrace.x);
            const tz = pz(terrace.yp);
            for (const c of ceilingGroup.children) {
              const mesh = c as THREE.Mesh;
              const params = (mesh.geometry as THREE.BoxGeometry).parameters;
              const covered =
                Math.abs(tx - mesh.position.x) < params.width / 2 &&
                Math.abs(tz - mesh.position.z) < params.depth / 2;
              expect(covered, `${tv.label}: penthouse terrace anchor covered by ceiling`).toBe(false);
            }
          }
        }
      }
    }
  });
});
