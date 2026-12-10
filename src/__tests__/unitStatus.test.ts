import { describe, expect, it } from 'vitest';
import { ACTIVE_PROJECT, PROJECTS, projectStorageKey, projectsByDeveloper } from '../domain/projects';
import {
  countStatuses,
  matchesListView,
  parseUnitIdList,
  picksBeforeMe,
  pushUndo,
  setTaken,
  toggleMine,
  unitStatus,
  UNDO_LIMIT,
  type ChoiceMarks,
} from '../domain/unitStatus';

const EMPTY: ChoiceMarks = { takenIds: [], sheetTakenIds: [], mineId: null };

describe('choosing-period unit status', () => {
  it('derives available / taken / mine', () => {
    const m: ChoiceMarks = { takenIds: ['A1-1'], sheetTakenIds: ['B2-3'], mineId: 'C3-4' };
    expect(unitStatus('A1-1', m)).toBe('taken');
    expect(unitStatus('B2-3', m)).toBe('taken');
    expect(unitStatus('C3-4', m)).toBe('mine');
    expect(unitStatus('D13-5', m)).toBe('available');
  });

  it('bulk marks taken and restores, overriding the sheet', () => {
    let m = setTaken({ ...EMPTY, sheetTakenIds: ['B2-3'] }, ['A1-1', 'A1-2', 'B2-3'], true);
    expect(m.takenIds.sort()).toEqual(['A1-1', 'A1-2']);
    m = setTaken(m, ['A1-1', 'B2-3'], false);
    expect(m.takenIds).toEqual(['A1-2']);
    expect(m.sheetTakenIds).toEqual([]);
  });

  it('keeps a single "my pick" that cannot also be taken', () => {
    let m = toggleMine({ ...EMPTY, takenIds: ['A1-1'] }, 'A1-1');
    expect(m.mineId).toBe('A1-1');
    expect(m.takenIds).toEqual([]);
    m = toggleMine(m, 'A1-2');
    expect(m.mineId).toBe('A1-2');
    m = toggleMine(m, 'A1-2');
    expect(m.mineId).toBeNull();
    m = setTaken(toggleMine(m, 'A1-3'), ['A1-3'], true);
    expect(m.mineId).toBeNull();
  });

  it('filters list views', () => {
    expect(matchesListView('available', 'available', false)).toBe(true);
    expect(matchesListView('available', 'mine', false)).toBe(true);
    expect(matchesListView('available', 'taken', true)).toBe(false);
    expect(matchesListView('taken', 'taken', false)).toBe(true);
    expect(matchesListView('shortlist', 'available', true)).toBe(true);
    expect(matchesListView('shortlist', 'available', false)).toBe(false);
    expect(matchesListView('all', 'taken', false)).toBe(true);
  });

  it('counts statuses and picks before me', () => {
    const m: ChoiceMarks = { takenIds: ['a', 'b'], sheetTakenIds: [], mineId: 'c' };
    expect(countStatuses(['a', 'b', 'c', 'd'], m, new Set(['a', 'b']))).toEqual({
      available: 1,
      taken: 2,
      mine: 1,
    });
    expect(picksBeforeMe(249, 100)).toBe(148);
    expect(picksBeforeMe(10, 50)).toBe(0);
  });

  it('parses pasted id lists with any separator', () => {
    const valid = new Set(['A1-45', 'C14-13', 'B2-7']);
    const r = parseUnitIdList('a1-45, C14 13\nB2/7 ; Z9-99 foo C14-13', valid);
    expect(r.ids).toEqual(['A1-45', 'C14-13', 'B2-7']);
    expect(r.unknown).toEqual(['Z9-99', 'foo']);
  });

  it('bounds the undo stack', () => {
    let st: number[] = [];
    for (let i = 0; i < UNDO_LIMIT + 5; i++) st = pushUndo(st, i);
    expect(st.length).toBe(UNDO_LIMIT);
    expect(st[st.length - 1]).toBe(UNDO_LIMIT + 4);
  });
});

describe('project registry', () => {
  it('namespaces storage per project and groups by developer', () => {
    expect(projectStorageKey('almogim', 'winner-v1')).toBe('nn:almogim:winner-v1');
    expect(ACTIVE_PROJECT.id).toBe('almogim-shmurat');
    const groups = projectsByDeveloper(PROJECTS);
    expect(groups[0].developer.id).toBe('almogim');
    expect(groups.flatMap((g) => g.projects).length).toBe(PROJECTS.length);
  });
});

describe('target price sorting', () => {
  it('sorts by target price both ways with unpriced apartments last', async () => {
    const { SORTS, hydrateUnits } = await import('../domain/explorer');
    const { UNITS_RAW } = await import('../data/siteData');
    const UNITS = hydrateUnits(UNITS_RAW);
    const asc = [...UNITS].sort(SORTS['price-asc']);
    const desc = [...UNITS].sort(SORTS['price-desc']);
    const priced = UNITS.filter((u) => u.price != null).length;
    expect(priced).toBeGreaterThan(0);
    for (const list of [asc, desc]) {
      expect(list.slice(0, priced).every((u) => u.price != null)).toBe(true);
      expect(list.slice(priced).every((u) => u.price == null)).toBe(true);
    }
    expect(asc[0].price!).toBeLessThanOrEqual(asc[priced - 1].price!);
    expect(desc[0].price!).toBeGreaterThanOrEqual(desc[priced - 1].price!);
  });
});
