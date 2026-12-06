import { describe, expect, it } from 'vitest';
import { PROJECT_BUILDINGS } from '../data/projectBuildings';
import { PLAN_CALIBRATION, PLAN_FOOTPRINTS, PLAN_PLOTS } from '../data/neotNavonPlan';
import { BUILDINGS } from '../data/siteData';
import { CONTEXT_BLOCKS, NEOT_NAVON_MASSING, rayIntersectPolygon } from '../domain/neotNavon';

function inside(x: number, y: number, poly: [number, number][]): boolean {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

describe('Neot Navon buildings placed from the zoning plan', () => {
  it('fits the neighbourhood map to the Almogim site frame within 1.5 m', () => {
    expect(PLAN_CALIBRATION.mapToSiteRmsM).toBeLessThan(1.5);
    expect(PLAN_PLOTS.length).toBeGreaterThanOrEqual(25);
  });

  it('places every published Shbiro building and the two Eshel towers once', () => {
    const counts: Record<string, number> = {};
    for (const f of PLAN_FOOTPRINTS)
      counts[`${f.project}/${f.plot}`] = (counts[`${f.project}/${f.plot}`] ?? 0) + 1;
    expect(counts).toEqual({
      'shbiro-218/218': 9,
      'shbiro-222/222': 4,
      'shbiro-223/223': 2,
      'eshel-2183/207': 6,
      'eshel-2183/208': 6,
    });
    for (const b of PROJECT_BUILDINGS.filter((x) => x.project !== 'eshel-2183' || x.kind === 'tower')) {
      expect(
        PLAN_FOOTPRINTS.filter((f) => f.project === b.project && f.id === b.id),
        `${b.project} ${b.id}`,
      ).toHaveLength(1);
    }
  });

  // 3 m tolerance: the Almogim frame comes from an illustrated map and is a few percent off the zoning plan.
  it('keeps every footprint inside its plot and clear of the Almogim buildings', () => {
    for (const f of PLAN_FOOTPRINTS) {
      const plot = PLAN_PLOTS.find((p) => p.plot === f.plot);
      expect(plot, `plot ${f.plot}`).toBeDefined();
      const [x0, y0, x1, y1] = plot!.site;
      for (const [x, y] of f.poly) {
        expect(x).toBeGreaterThanOrEqual(x0 - 3);
        expect(x).toBeLessThanOrEqual(x1 + 3);
        expect(y).toBeGreaterThanOrEqual(y0 - 3);
        expect(y).toBeLessThanOrEqual(y1 + 3);
      }
      for (const b of BUILDINGS) for (const [x, y] of f.poly) expect(inside(x, y, b.poly)).toBe(false);
    }
  });

  it('keeps the placed buildings off the avenues re-aligned to the zoning plan', () => {
    for (const m of NEOT_NAVON_MASSING) {
      const ys = m.poly.map((p) => p[1]);
      const xs = m.poly.map((p) => p[0]);
      for (const [y, half] of [
        [106, 5],
        [347, 5.5],
      ])
        expect(Math.max(...ys) < y - half || Math.min(...ys) > y + half, `${m.key} vs road ${y}`).toBe(true);
      expect(Math.max(...xs), `${m.key} vs Route 11`).toBeLessThan(344 - 11);
    }
  });

  it('extrudes towers above the midrises using the published storey counts', () => {
    expect(NEOT_NAVON_MASSING).toHaveLength(PLAN_FOOTPRINTS.length);
    const a = NEOT_NAVON_MASSING.find((m) => m.key === 'shbiro-218:A')!;
    expect(a.storeys).toBe(25);
    expect(a.storeysAssumed).toBe(false);
    for (const m of NEOT_NAVON_MASSING) {
      expect(m.heightM).toBeGreaterThan(9);
      if (m.kind === 'tower') expect(m.storeys).toBeGreaterThanOrEqual(20);
      else expect(m.storeys).toBeLessThanOrEqual(10);
    }
  });

  it('drops schematic context blocks that overlap the placed buildings', () => {
    for (const nb of CONTEXT_BLOCKS)
      for (const m of NEOT_NAVON_MASSING)
        for (const [x, y] of m.poly)
          expect(
            Math.abs(x - nb.cx) < nb.w / 2 && Math.abs(y - nb.cy) < nb.d / 2,
            `${nb.id} / ${m.key}`,
          ).toBe(false);
  });

  it('finds the nearest edge of a footprint along a ray', () => {
    const sq: [number, number][] = [
      [10, -5],
      [20, -5],
      [20, 5],
      [10, 5],
    ];
    expect(rayIntersectPolygon(0, 0, 1, 0, sq)).toBeCloseTo(10);
    expect(rayIntersectPolygon(0, 0, -1, 0, sq)).toBeNull();
  });
});
