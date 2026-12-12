import { describe, expect, it } from 'vitest';
import { PROJECT_BUILDINGS } from '../data/projectBuildings';
import { PROJECTS } from '../data/projects';
import { PLOT_INFO } from '../data/neotNavonPlots';
import { PLAN_CALIBRATION, PLAN_FOOTPRINTS, PLAN_PLOTS } from '../data/neotNavonPlan';
import { BUILDINGS } from '../data/siteData';
import {
  CONTEXT_BLOCKS,
  DEVELOPER_COLORS,
  DEVELOPER_SHORT,
  NEOT_NAVON_MASSING,
  PLAN_FACILITIES,
  PLAN_FACILITY_BUILDINGS,
  PLOT_MARKS,
  pointInPolygon,
  rayIntersectPolygon,
} from '../domain/neotNavon';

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

  it('traces every other residential plot and finds each published building once', () => {
    const perPlot: Record<number, number> = {};
    for (const f of PLAN_FOOTPRINTS) perPlot[f.plot] = (perPlot[f.plot] ?? 0) + 1;
    expect(Object.keys(perPlot).map(Number).sort()).toEqual(
      PLOT_INFO.filter((p) => p.project !== 'almogim-shmurat').map((p) => p.plot),
    );
    expect(perPlot[218]).toBe(9);
    expect(perPlot[222]).toBe(4);
    expect(perPlot[223]).toBe(2);
    expect(perPlot[207]).toBe(6);
    expect(perPlot[208]).toBe(6);
    for (const b of PROJECT_BUILDINGS.filter((x) => x.project !== 'eshel-2183' || x.kind === 'tower')) {
      expect(
        PLAN_FOOTPRINTS.filter((f) => f.project === b.project && f.id === b.id),
        `${b.project} ${b.id}`,
      ).toHaveLength(1);
    }
    // Every footprint belongs to the project registered on its plot
    for (const f of PLAN_FOOTPRINTS)
      expect(f.project).toBe(PLOT_INFO.find((p) => p.plot === f.plot)?.project);
  });

  it('matches the published programs: Sela 6 towers, Shoval 2 towers + 12, Sharabat 6, Shbiro rental 1 tower', () => {
    const of = (project: string) => PLAN_FOOTPRINTS.filter((f) => f.project === project);
    const towers = (project: string) => of(project).filter((f) => f.kind === 'tower').length;
    expect(towers('sela-sea-sun')).toBe(6);
    expect(towers('shoval-touch')).toBe(2);
    expect(of('shoval-touch')).toHaveLength(14);
    expect(of('sharabat-hifa')).toHaveLength(6);
    expect(towers('shbiro-rental')).toBe(1);
    expect(towers('shbiro-218')).toBe(1);
    expect(towers('shbiro-223')).toBe(1);
    expect(towers('shbiro-222')).toBe(0);
  });

  it('keeps every plot in the registry and the registry in the plot table', () => {
    for (const info of PLOT_INFO) {
      const proj = PROJECTS.find((p) => p.id === info.project);
      expect(proj, info.project).toBeDefined();
      expect(proj!.plots, `${info.project} lists plot ${info.plot}`).toContain(info.plot);
      expect(PLAN_PLOTS.some((p) => p.plot === info.plot)).toBe(true);
      expect(info.towerStoreys).toBeGreaterThanOrEqual(info.midStoreys);
    }
  });

  // 4 m tolerance: the Almogim frame comes from an illustrated map and is a few percent off the zoning plan.
  it('keeps every footprint inside its plot and clear of the Almogim buildings', () => {
    for (const f of PLAN_FOOTPRINTS) {
      const plot = PLAN_PLOTS.find((p) => p.plot === f.plot);
      expect(plot, `plot ${f.plot}`).toBeDefined();
      const [x0, y0, x1, y1] = plot!.site;
      for (const [x, y] of f.poly) {
        expect(x).toBeGreaterThanOrEqual(x0 - 4);
        expect(x).toBeLessThanOrEqual(x1 + 4);
        expect(y).toBeGreaterThanOrEqual(y0 - 4);
        expect(y).toBeLessThanOrEqual(y1 + 4);
      }
      for (const b of BUILDINGS) for (const [x, y] of f.poly) expect(inside(x, y, b.poly)).toBe(false);
    }
  });

  it('extrudes towers above the midrises using the published storey counts', () => {
    expect(NEOT_NAVON_MASSING).toHaveLength(PLAN_FOOTPRINTS.length);
    expect(NEOT_NAVON_MASSING.length).toBeGreaterThan(150);
    const a = NEOT_NAVON_MASSING.find((m) => m.key === 'shbiro-218:A')!;
    expect(a.storeys).toBe(25);
    expect(a.storeysAssumed).toBe(false);
    for (const m of NEOT_NAVON_MASSING) {
      expect(m.heightM).toBeGreaterThan(9);
      if (m.kind === 'tower') expect(m.storeys).toBeGreaterThanOrEqual(20);
      else expect(m.storeys).toBeLessThanOrEqual(10);
      expect(m.storeys, m.key).toBeLessThanOrEqual(25);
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

  // Density check of the storey counts: built floor area (footprint × storeys) per unit the plan allows.
  // Almogim's own buildings give 162–169 m²/unit and the published neighbours 157–224, so a plot far outside
  // 120–240 means a wrong storey count or tower count.
  it('keeps every plot near the neighbourhood density (120–240 m² of floor area per plan unit)', () => {
    const area = (p: [number, number][]) =>
      Math.abs(
        p.reduce((s, [x, y], i) => s + x * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * y, 0),
      ) / 2;
    for (const info of PLOT_INFO) {
      if (!info.planUnits || info.project === 'almogim-shmurat') continue;
      const gfa = NEOT_NAVON_MASSING.filter((m) => m.plot === info.plot).reduce(
        (s, m) => s + area(m.poly) * m.storeys,
        0,
      );
      const perUnit = gfa / info.planUnits;
      expect(perUnit, `plot ${info.plot}`).toBeGreaterThan(120);
      expect(perUnit, `plot ${info.plot}`).toBeLessThan(240);
    }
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

  it('marks every plot with its developer colour and a label above its tallest building', () => {
    expect(PLOT_MARKS).toHaveLength(PLAN_PLOTS.length);
    for (const m of PLOT_MARKS) {
      expect(DEVELOPER_COLORS[m.developerId], `plot ${m.plot}`).toBeDefined();
      expect(DEVELOPER_SHORT[m.developerId], `plot ${m.plot}`).toBeDefined();
      expect(m.topM, `plot ${m.plot}`).toBeGreaterThan(0);
    }
    expect(PLOT_MARKS.filter((m) => m.developerId === 'almogim').map((m) => m.plot)).toEqual([211, 214, 215]);
  });

  it('places every public, commercial and employment plot of the plan, each building inside its plot', () => {
    const plots = PLAN_FACILITIES.flatMap((f) => f.plots).sort();
    expect(plots).toEqual(
      ['302', '305', '701', '7001', '8001', ...Array.from({ length: 11 }, (_, i) => String(3001 + i))].sort(),
    );
    for (const b of PLAN_FACILITY_BUILDINGS) {
      const f = PLAN_FACILITIES.find((x) => x.key === b.facilityKey);
      expect(f, b.key).toBeDefined();
      for (const [x, y] of b.poly) expect(pointInPolygon(x, y, f!.area), b.labelEn).toBe(true);
      // never on a traced residential building
      for (const r of PLAN_FOOTPRINTS) {
        for (const [x, y] of r.poly) expect(pointInPolygon(x, y, b.poly), `${b.key} vs plot ${r.plot}`).toBe(false);
      }
    }
    expect(PLAN_FACILITY_BUILDINGS.map((b) => b.labelEn)).toContain('3006 · Elementary school');
  });
});
