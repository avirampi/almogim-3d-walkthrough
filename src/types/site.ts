export type UnitFit = 'exact' | 'building' | 'type' | null;
export type UnitKind = 'regular' | 'garden' | 'penthouse';
export type CardinalDir = 'N' | 'E' | 'S' | 'W';

export type RawUnitTuple = [
  b: string,
  apt: number,
  floor: number,
  type: string,
  rooms: number,
  area: number,
  bal: number,
  store: number | null,
  target: boolean,
  price: number | null,
  air: string | null,
  m: string | null,
  fit: UnitFit,
  note: string | null,
  park?: number | null,
];

export interface InventoryUnit {
  id: string;
  /** Project id from src/data/projects.ts; undefined means Shmurat Almogim ('almogim-shmurat'). */
  project?: string;
  b: string;
  apt: number;
  floor: number;
  type: string;
  rooms: number;
  area: number;
  bal: number;
  store: number | null;
  park: number | null;
  target: boolean;
  price: number | null;
  air: string;
  m: string | null;
  fit: UnitFit;
  note: string | null;
  kind: UnitKind;
  ppm: number | null;
}

export interface BuildingDef {
  id: string;
  plot: number;
  minFloor: number;
  maxFloor: number;
  poly: [number, number][];
  label: [number, number];
}

export interface SiteMapMeta {
  file: string;
  w: number;
  h: number;
  cx: number;
  cy: number;
}

export type SortKey =
  | 'score-desc'
  | 'rooms-desc'
  | 'rooms-asc'
  | 'bldg'
  | 'floor-desc'
  | 'floor-asc'
  | 'area-desc'
  | 'bal-desc'
  | 'price-asc'
  | 'price-desc'
  | 'ppm-asc';

export type GroupKey = 'rooms' | 'b' | 'bf' | 'floor' | 'type' | 'none';

export interface ExplorerFilters {
  rooms: number[];
  b: string;
  fmin: number;
  fmax: number;
  air: CardinalDir[];
  kind: UnitKind[];
  target: boolean;
  sort: SortKey;
  group: GroupKey;
}
