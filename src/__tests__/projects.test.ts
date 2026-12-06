import { describe, expect, it } from 'vitest';
import { DEVELOPERS, PROJECTS, projectById, projectsByDeveloper } from '../data/projects';
import { PROJECT_UNITS_RAW } from '../data/projectUnits';
import { UNITS_RAW } from '../data/siteData';
import { PROJECT_BUILDINGS } from '../data/projectBuildings';
import { bOrder, groupUnits, hydrateProjectUnits, hydrateUnits, SORTS } from '../domain/explorer';

describe('Neot Navon multi-developer registry', () => {
  it('links every project to a known developer with unique ids', () => {
    const devIds = new Set(DEVELOPERS.map((d) => d.id));
    expect(new Set(PROJECTS.map((p) => p.id)).size).toBe(PROJECTS.length);
    for (const p of PROJECTS) {
      expect(devIds.has(p.developerId), p.id).toBe(true);
      expect(p.sources.length, `${p.id} cites a source`).toBeGreaterThan(0);
      for (const d of p.docs) expect(d.url).toMatch(/^https:\/\//);
      if (p.ingest === 'docs' || p.ingest === 'units' || p.ingest === 'models')
        expect(p.docs.length).toBeGreaterThan(0);
    }
    expect(projectsByDeveloper().flatMap((g) => g.projects)).toHaveLength(PROJECTS.length);
  });

  it('hydrates other-developer units with project-scoped ids that never collide with Almogim', () => {
    const extra = hydrateProjectUnits(PROJECT_UNITS_RAW);
    const almogim = hydrateUnits(UNITS_RAW);
    const ids = new Set([...almogim, ...extra].map((u) => u.id));
    expect(ids.size).toBe(almogim.length + extra.length);

    for (const u of extra) {
      const p = projectById(u.project!);
      expect(p, u.id).toBeDefined();
      expect(p!.ingest).toBe('units');
      expect(p!.plots.length).toBeGreaterThan(0);
      expect(u.id.startsWith(`${u.project}:`)).toBe(true);
      expect(u.air).toMatch(/^[NESW]*$/);
      if (!u.air) expect(u.note).toMatch(/missing/);
      expect(u.price).toBeGreaterThan(0);
      if (u.project === 'eshel-2183') expect(u.b).toMatch(/^20[78]-[1-6]$/);
      expect(u.ppm).toBeGreaterThan(5000);
      expect(u.m).toBeNull();
    }
  });

  it('matches the unit counts each developer publishes', () => {
    const count = (id: string) => PROJECT_UNITS_RAW.filter((r) => r[0] === id).length;
    expect(count('shbiro-218')).toBe(164); // מחיר למשתכן units on the building pages
    expect(count('shbiro-222')).toBe(38); // lottery 2025 price list
    expect(count('shbiro-223')).toBe(54); // lottery 2024 price list
    expect(count('eshel-2183')).toBe(356); // full ג'4 table
    for (const p of PROJECTS.filter((x) => x.ingest === 'units')) {
      expect(count(p.id)).toBeLessThanOrEqual(p.unitsTotal ?? Infinity);
    }
  });

  it('sorts and groups mixed building ids without NaN', () => {
    expect(Number.isFinite(bOrder('A'))).toBe(true);
    expect(Number.isFinite(bOrder('21'))).toBe(true);
    const extra = hydrateProjectUnits(PROJECT_UNITS_RAW);
    for (const fn of Object.values(SORTS)) {
      const sorted = [...extra].sort(fn);
      expect(sorted.every((u) => Number.isFinite(bOrder(u.b)))).toBe(true);
    }
    const groups = groupUnits(
      extra.filter((u) => u.project === 'shbiro-218'),
      'b',
      'bldg',
      {},
    );
    expect(groups.map((g) => g.key)).toEqual(['A', 'B1', 'B2', 'B3', 'B4', 'B5', 'C', 'D1', 'D2']);
  });
});

describe('Neot Navon project buildings', () => {
  it('declares every building that has units, within its floor count and unit total', () => {
    const extra = hydrateProjectUnits(PROJECT_UNITS_RAW);
    for (const u of extra) {
      const b = PROJECT_BUILDINGS.find((x) => x.project === u.project && x.id === u.b);
      expect(b, `building ${u.project}/${u.b}`).toBeDefined();
      if (b!.floors != null) expect(u.floor).toBeLessThanOrEqual(b!.floors);
    }
    for (const b of PROJECT_BUILDINGS) {
      expect(projectById(b.project), b.project).toBeDefined();
      const n = extra.filter((u) => u.project === b.project && u.b === b.id).length;
      if (b.units != null) expect(n).toBeLessThanOrEqual(b.units);
    }
    for (const p of ['shbiro-218', 'shbiro-222', 'shbiro-223', 'eshel-2183']) {
      const sum = PROJECT_BUILDINGS.filter((b) => b.project === p).reduce((s, b) => s + (b.units ?? 0), 0);
      expect(sum, p).toBe(projectById(p)!.unitsTotal);
    }
  });
});
