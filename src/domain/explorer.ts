import type {
  BuildingDef,
  ExplorerFilters,
  GroupKey,
  InventoryUnit,
  RawUnitTuple,
  SortKey,
} from '../types/site';
import type { ProjectUnitTuple } from '../types/project';

export const FLOOR_H = 3.15;

export const ROOM_COLORS: Record<number, string> = {
  3: '#38bdf8',
  4: '#34d399',
  4.5: '#a3e635',
  5: '#fbbf24',
  5.5: '#fb923c',
  6: '#f472b6',
  6.5: '#c084fc',
};

export const FILTER_DEFAULT: ExplorerFilters = {
  rooms: [],
  b: '',
  fmin: -1,
  fmax: 17,
  air: [],
  kind: [],
  target: false,
  sort: 'rooms-desc',
  group: 'rooms',
};

export const MAX_COMPARE_UNITS = 4;

export const roomColor = (r: number): string => ROOM_COLORS[r] ?? '#94a3b8';

/** Darker shade of each room colour, for text on the light theme (WCAG AA on #faf7f2 / white). */
export const ROOM_INK: Record<number, string> = {
  3: '#0369a1',
  4: '#047857',
  4.5: '#4d7c0f',
  5: '#a16207',
  5.5: '#c2410c',
  6: '#be185d',
  6.5: '#7e22ce',
};
export const roomInk = (r: number): string => ROOM_INK[r] ?? '#5b5247';
export const bOrder = (id: string): number => id.charCodeAt(0) * 100 + (parseInt(id.slice(1), 10) || 0);
export const baseFloor = (b: BuildingDef): number => Math.min(b.minFloor, 0);
export const bldHeight = (b: BuildingDef): number => (b.maxFloor - baseFloor(b) + 1) * FLOOR_H;

export const floorName = (f: number): string =>
  f === -1 ? 'Lower ground' : f === 0 ? 'Ground floor' : `Floor ${f}`;

export const floorShort = (f: number): string => (f === -1 ? 'LG' : f === 0 ? 'G' : String(f));

export const fmtM = (p: number): string => `₪${(p / 1e6).toFixed(2)}M`;
export const fmtILS = (p: number): string => '₪' + Math.round(p).toLocaleString('en-US');

export const outdoorLabel = (u: InventoryUnit): string =>
  u.kind === 'garden' ? 'Garden' : u.kind === 'penthouse' ? 'Terrace' : 'Balcony';

export function hydrateUnits(raw: RawUnitTuple[]): InventoryUnit[] {
  return raw.map(
    ([b, apt, floor, type, rooms, area, bal, store, target, price, air, m, fit, note, park]) => ({
      id: `${b}-${apt}`,
      b,
      apt,
      floor,
      type,
      rooms,
      area,
      bal,
      store,
      park: park ?? null,
      target,
      price,
      air: air ?? '',
      m,
      fit,
      note,
      kind: type.startsWith('T-G') ? 'garden' : type.startsWith('T-P') ? 'penthouse' : 'regular',
      ppm: price && area ? price / area : null,
    }),
  );
}

/**
 * Units of the other Neot Navon projects (src/data/projectUnits.ts). Ids are `${project}:${b}-${apt}`
 * so they never collide with Almogim's `${b}-${apt}`. They have no 3D model yet (`m` and `fit` are null).
 */
export function hydrateProjectUnits(raw: ProjectUnitTuple[]): InventoryUnit[] {
  return raw.map(
    ([project, b, apt, floor, rooms, area, bal, store, park, price, air, kind, target, note]) => ({
      id: `${project}:${b}-${apt}`,
      project,
      b,
      apt,
      floor,
      type: '',
      rooms,
      area,
      bal,
      store,
      park,
      target,
      price,
      air,
      m: null,
      fit: null,
      note,
      kind,
      ppm: price && area ? price / area : null,
    }),
  );
}

export function isFiltered(f: ExplorerFilters): boolean {
  return Boolean(
    f.rooms.length || f.b || f.fmin > -1 || f.fmax < 17 || f.air.length || f.kind.length || f.target,
  );
}

export function matchesFilters(u: InventoryUnit, f: ExplorerFilters): boolean {
  if (f.rooms.length && !f.rooms.includes(u.rooms)) return false;
  if (f.b && u.b !== f.b) return false;
  if (u.floor < f.fmin || u.floor > f.fmax) return false;
  if (f.air.some((d) => !u.air.includes(d))) return false;
  if (f.kind.length && !f.kind.includes(u.kind)) return false;
  if (f.target && !u.target) return false;
  return true;
}

/**
 * Counts how many units in each building match all active filters EXCEPT `filters.b`.
 * Used to dynamically narrow the Building dropdown (e.g. picking 6 rooms shows only buildings that have 6-room units).
 */
export function getAvailableBuildingCounts(
  units: InventoryUnit[],
  f: ExplorerFilters,
  extraPredicate?: (u: InventoryUnit) => boolean,
): Record<string, number> {
  const withoutB: ExplorerFilters = { ...f, b: '' };
  const counts: Record<string, number> = {};
  for (const u of units) {
    if (!matchesFilters(u, withoutB)) continue;
    if (extraPredicate && !extraPredicate(u)) continue;
    counts[u.b] = (counts[u.b] ?? 0) + 1;
  }
  return counts;
}

/**
 * Returns sorted unique floors that match all active filters EXCEPT `fmin` / `fmax`.
 * Used to dynamically narrow the Floor min/max dropdowns to floors that actually exist for the current selection.
 */
export function getAvailableFloors(
  units: InventoryUnit[],
  f: ExplorerFilters,
  extraPredicate?: (u: InventoryUnit) => boolean,
): number[] {
  const withoutFloor: ExplorerFilters = { ...f, fmin: -1, fmax: 17 };
  const set = new Set<number>();
  for (const u of units) {
    if (!matchesFilters(u, withoutFloor)) continue;
    if (extraPredicate && !extraPredicate(u)) continue;
    set.add(u.floor);
  }
  return [...set].sort((a, b) => a - b);
}

/** Fast multi-token text search across building, apartment number, model type, room count & floor. */
export function matchesUnitSearch(u: InventoryUnit, rawQuery: string): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;
  const tokens = q.split(/[\s,/-]+/).filter(Boolean);
  const hay = `${u.id} ${u.b} ${u.apt} ${u.type} ${u.rooms} ${u.rooms}r fl${u.floor}`.toLowerCase();
  return tokens.every((tok) => hay.includes(tok));
}

/** Ascending compare with nulls (no target price) always last; `swapped` keeps nulls last for descending. */
const cmpNull = (a: number | null, b: number | null, swapped = false): number => {
  const [x, y] = swapped ? [b, a] : [a, b];
  if (x == null) return y == null ? 0 : 1;
  if (y == null) return -1;
  return a! - b!;
};

export const byPlace = (a: InventoryUnit, b: InventoryUnit): number =>
  bOrder(a.b) - bOrder(b.b) || a.floor - b.floor || a.apt - b.apt;

export const SORTS: Record<SortKey, (a: InventoryUnit, b: InventoryUnit) => number> = {
  'score-desc': (a, b) => b.rooms - a.rooms || b.area - a.area || byPlace(a, b), // overridden with live scores when sorting by score
  'rooms-desc': (a, b) => b.rooms - a.rooms || b.area - a.area || byPlace(a, b),
  'rooms-asc': (a, b) => a.rooms - b.rooms || a.area - b.area || byPlace(a, b),
  bldg: byPlace,
  'floor-desc': (a, b) => b.floor - a.floor || byPlace(a, b),
  'floor-asc': (a, b) => a.floor - b.floor || byPlace(a, b),
  'area-desc': (a, b) => b.area - a.area || byPlace(a, b),
  'bal-desc': (a, b) => b.bal - a.bal || byPlace(a, b),
  'price-asc': (a, b) => cmpNull(a.price, b.price) || byPlace(a, b),
  'price-desc': (a, b) => cmpNull(b.price, a.price, true) || byPlace(a, b),
  'ppm-asc': (a, b) => cmpNull(a.ppm, b.ppm) || byPlace(a, b),
};

export interface UnitGroup {
  key: string;
  label: string;
  units: InventoryUnit[];
}

export function groupUnits(
  units: InventoryUnit[],
  groupBy: GroupKey,
  sort: SortKey,
  buildingsById: Record<string, BuildingDef>,
): UnitGroup[] {
  if (groupBy === 'none') {
    return [{ key: 'all', label: '', units }];
  }

  const buckets = new Map<string, InventoryUnit[]>();
  const keyOf = (u: InventoryUnit): string => {
    switch (groupBy) {
      case 'rooms':
        return String(u.rooms);
      case 'b':
        return u.b;
      case 'bf':
        return `${u.b}|${u.floor}`;
      case 'floor':
        return String(u.floor);
      case 'type':
        return u.type;
    }
  };

  for (const u of units) {
    const k = keyOf(u);
    const list = buckets.get(k);
    if (list) list.push(u);
    else buckets.set(k, [u]);
  }

  const keys = [...buckets.keys()].sort((a, b) => {
    switch (groupBy) {
      case 'rooms':
        return sort === 'rooms-asc' ? Number(a) - Number(b) : Number(b) - Number(a);
      case 'b':
        return bOrder(a) - bOrder(b);
      case 'bf': {
        const [ab, af] = a.split('|');
        const [bb, bf] = b.split('|');
        return bOrder(ab) - bOrder(bb) || Number(af) - Number(bf);
      }
      case 'floor':
        return sort === 'floor-asc' ? Number(a) - Number(b) : Number(b) - Number(a);
      case 'type': {
        const ra = buckets.get(a)?.[0]?.rooms ?? 0;
        const rb = buckets.get(b)?.[0]?.rooms ?? 0;
        return rb - ra || a.localeCompare(b);
      }
    }
  });

  const labelOf = (k: string): string => {
    switch (groupBy) {
      case 'rooms':
        return `${k} rooms`;
      case 'b':
        return `Building ${k} · plot ${buildingsById[k]?.plot ?? ''}`;
      case 'bf': {
        const [b, f] = k.split('|');
        return `${b} · ${floorName(Number(f))}`;
      }
      case 'floor':
        return floorName(Number(k));
      case 'type':
        return `${k} · ${buckets.get(k)?.[0]?.rooms ?? ''} rooms`;
    }
  };

  return keys.map((k) => ({
    key: k,
    label: labelOf(k),
    units: buckets.get(k) ?? [],
  }));
}

export function toggleCompareId(list: string[], unitId: string): string[] {
  if (list.includes(unitId)) return list.filter((id) => id !== unitId);
  if (list.length >= MAX_COMPARE_UNITS) return [...list.slice(1), unitId];
  return [...list, unitId];
}

export function computeSiteCenter(buildings: BuildingDef[]): { x: number; z: number } {
  const xs = buildings.flatMap((b) => b.poly.map((p) => p[0]));
  const ys = buildings.flatMap((b) => b.poly.map((p) => p[1]));
  return {
    x: (Math.min(...xs) + Math.max(...xs)) / 2,
    z: -(Math.min(...ys) + Math.max(...ys)) / 2,
  };
}
