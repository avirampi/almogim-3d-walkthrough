import { describe, expect, it } from 'vitest';
import { APARTMENTS } from '../data/apartments';
import { BUILDINGS, UNITS_RAW } from '../data/siteData';
import {
  FILTER_DEFAULT,
  getAvailableBuildingCounts,
  getAvailableFloors,
  groupUnits,
  hydrateUnits,
  matchesFilters,
  MAX_COMPARE_UNITS,
  SORTS,
  toggleCompareId,
} from '../domain/explorer';
import { computeBalconyBearing, resolveUnitKey } from '../domain/orientation';
import type { GroupKey, SortKey } from '../types/site';

describe('406-unit inventory, air-direction cross-check, explorer & compare logic', () => {
  const units = hydrateUnits(UNITS_RAW);
  const bldById = Object.fromEntries(BUILDINGS.map((b) => [b.id, b]));

  it('validates all 406 units schema, building bounds, model links, and air-direction consistency', () => {
    expect(units).toHaveLength(406);
    const seen = new Set<string>();

    for (const u of units) {
      expect(seen.has(u.id), `duplicate unit ${u.id}`).toBe(false);
      seen.add(u.id);

      const b = bldById[u.b];
      expect(b, `building ${u.b} exists`).toBeDefined();
      expect(u.floor).toBeGreaterThanOrEqual(b.minFloor);
      expect(u.floor).toBeLessThanOrEqual(b.maxFloor);
      expect(u.rooms).toBeGreaterThan(0);
      expect(u.area).toBeGreaterThan(0);
      expect(u.bal).toBeGreaterThanOrEqual(0);
      expect(u.air).toMatch(/^[NESW]+$/);
      if (u.park != null) {
        expect(Number.isInteger(u.park)).toBe(true);
        expect(u.park).toBeGreaterThanOrEqual(1);
        expect(u.park).toBeLessThanOrEqual(3);
      }
      if (u.target) expect(u.price).toBeGreaterThan(0);

      if (u.m) {
        expect(u.fit, `${u.id} should be oriented to its building, not generic 'type'`).not.toBe('type');
        const res = resolveUnitKey(APARTMENTS, u.m);
        expect(res.apt, `${u.id} model ${u.m}`).toBeDefined();
        if (u.m.includes('@')) expect(res.key).toBe(u.m);

        if (u.fit !== 'type' && !u.note) {
          const bear = computeBalconyBearing(APARTMENTS, u.m);
          expect(bear).not.toBeNull();
          const dir = 'NESW'[Math.round((bear ?? 0) / 90) % 4];
          expect(
            u.air.includes(dir),
            `${u.id} (${u.m}) balcony faces ${dir} (${bear}°) not in air "${u.air}"`,
          ).toBe(true);
        }
      }
    }
  });

  it('filters, sorts, and groups all 406 units cleanly', () => {
    expect(units.filter((u) => matchesFilters(u, FILTER_DEFAULT))).toHaveLength(406);

    const fiveRooms = units.filter((u) => matchesFilters(u, { ...FILTER_DEFAULT, rooms: [5] }));
    expect(fiveRooms.length).toBeGreaterThan(0);
    expect(fiveRooms.every((u) => u.rooms === 5)).toBe(true);

    const targetB2 = units.filter((u) =>
      matchesFilters(u, { ...FILTER_DEFAULT, b: 'B2', target: true, air: ['N', 'W'] }),
    );
    expect(
      targetB2.every((u) => u.b === 'B2' && u.target && u.air.includes('N') && u.air.includes('W')),
    ).toBe(true);

    const penthouses = units.filter((u) => matchesFilters(u, { ...FILTER_DEFAULT, kind: ['penthouse'] }));
    expect(penthouses.length).toBeGreaterThan(0);
    expect(penthouses.every((u) => u.kind === 'penthouse')).toBe(true);

    for (const key of Object.keys(SORTS) as SortKey[]) {
      const sorted = units.slice().sort(SORTS[key]);
      expect(sorted).toHaveLength(406);
    }

    for (const g of ['rooms', 'b', 'bf', 'floor', 'type', 'none'] as GroupKey[]) {
      const grouped = groupUnits(units, g, 'rooms-desc', bldById);
      const total = grouped.reduce((sum, item) => sum + item.units.length, 0);
      expect(total).toBe(406);
    }

    // Cascading filter dropdowns: 6-room units exist only in A1, A7, B-buildings, and C3 (never in C11, C14, D13, D15)
    const sixRoomBldgs = getAvailableBuildingCounts(units, { ...FILTER_DEFAULT, rooms: [6] });
    expect(sixRoomBldgs['A1']).toBeGreaterThan(0);
    expect(sixRoomBldgs['A7']).toBeGreaterThan(0);
    expect(sixRoomBldgs['D13']).toBeUndefined();
    expect(sixRoomBldgs['D15']).toBeUndefined();
    // 6-room Target Price units exist ONLY in towers A1 & A7
    const sixRoomTargetBldgs = getAvailableBuildingCounts(units, {
      ...FILTER_DEFAULT,
      rooms: [6],
      target: true,
    });
    expect(Object.keys(sixRoomTargetBldgs).sort()).toEqual(['A1', 'A7']);

    // Cascading floor options: 6-room units in B2 exist ONLY on floor 6 (penthouse)
    expect(getAvailableFloors(units, { ...FILTER_DEFAULT, rooms: [6], b: 'B2' })).toEqual([6]);
  });

  it('manages the side-by-side compare shortlist up to MAX_COMPARE_UNITS', () => {
    let list: string[] = [];
    list = toggleCompareId(list, 'B2-1');
    list = toggleCompareId(list, 'B2-2');
    expect(list).toEqual(['B2-1', 'B2-2']);

    // Removing existing item
    list = toggleCompareId(list, 'B2-1');
    expect(list).toEqual(['B2-2']);

    // Rolling cap at MAX_COMPARE_UNITS (4)
    list = toggleCompareId(list, 'A1-1');
    list = toggleCompareId(list, 'A1-2');
    list = toggleCompareId(list, 'A1-3');
    list = toggleCompareId(list, 'D15-5');
    expect(list).toHaveLength(MAX_COMPARE_UNITS);
    expect(list).toEqual(['A1-1', 'A1-2', 'A1-3', 'D15-5']);
  });
});
