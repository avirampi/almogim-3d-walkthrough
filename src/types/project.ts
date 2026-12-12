import type { UnitKind } from './site';

/** Bilingual label. */
export interface Localized {
  en: string;
  he: string;
}

/** Housing program the units are sold under. */
export type ProjectProgram =
  | 'mechir-matara' // מחיר מטרה / דירה בהנחה
  | 'mechir-lamishtaken' // מחיר למשתכן
  | 'rental' // דירה להשכיר
  | 'free-market'; // שוק חופשי

export type DocKind =
  'floorplan' | 'inventory' | 'pricelist' | 'air' | 'sitemap' | 'spec' | 'brochure' | 'contract' | 'other';

/** A public document published by the developer (or the lottery authority). */
export interface ProjectDoc {
  kind: DocKind;
  title: string;
  url: string;
}

/**
 * How far a project has been brought into the walkthrough:
 * - `models`  : unit inventory + 3D apartment models + site massing (Almogim)
 * - `units`   : unit inventory only (list, filters, compare; no 3D interior yet)
 * - `docs`    : public documents found, unit table not yet extracted
 * - `listed`  : known from tender/press only, no public documents found
 */
export type IngestLevel = 'models' | 'units' | 'docs' | 'listed';

export interface DeveloperDef {
  id: string;
  name: Localized;
  website: string | null;
}

export interface ProjectDef {
  id: string;
  developerId: string;
  /** Partner companies in the winning consortium, if any. */
  partners?: Localized;
  name: Localized;
  programs: ProjectProgram[];
  plots: number[];
  /** Lottery number at the Ministry of Housing, when known. */
  lottery: number | null;
  /** Total units in the project (all programs), when known. */
  unitsTotal: number | null;
  buildings: string | null;
  status: string;
  website: string | null;
  ingest: IngestLevel;
  docs: ProjectDoc[];
  /** Where the facts above come from. */
  sources: string[];
  /** Facts that are not confirmed by an official source. */
  caveats?: string;
}

/** Compact unit row for non-Almogim projects (see tools/build_project_units.py). */
export type ProjectUnitTuple = [
  project: string,
  b: string,
  apt: number,
  floor: number,
  rooms: number,
  area: number,
  bal: number,
  store: number | null,
  park: number | null,
  price: number | null,
  air: string,
  kind: UnitKind,
  target: boolean,
  note: string | null,
];

/** A residential plot of zoning plan 304-0086512 (bounding boxes [x0, y0, x1, y1]). */
export interface PlanPlot {
  plot: number;
  /** Israeli grid (ITM) metres: [E0, N0, E1, N1]. */
  itm: [number, number, number, number];
  /** Site frame metres (x East, y North): [x0, y0, x1, y1]. */
  site: [number, number, number, number];
}

/** A building footprint of another developer, in site-frame metres. */
export interface PlanFootprint {
  project: string;
  plot: number;
  /** Building id as used in the project's unit table; null when the developer has not published which is which. */
  id: string | null;
  /** Tower when the traced footprint is at least 600 m² (every published tower here is 700–920 m²). */
  kind: 'tower' | 'midrise';
  areaM2: number;
  poly: [number, number][];
}

/** A non-residential plot of zoning plan 304-0086512 (public buildings, commerce, employment), site-frame metres. */
export interface PlanLandUse {
  /** Plot numbers as printed on the plan; touching plots of one use are traced as one area. */
  plots: string[];
  use: 'public' | 'commercial' | 'employment';
  areaM2: number;
  poly: [number, number][];
}

/** A plot number printed on the zoning plan that has no other layer (open space, road, small residential). */
export interface PlanNumber {
  plot: string;
  use: 'open-space' | 'road' | 'residential';
  /** Where the number is printed, site frame. */
  at: [number, number];
}

/** How sure a plot's facts are: high = official record, medium = consistent with several sources, low = inferred. */
export type Confidence = 'high' | 'medium' | 'low';

/** One residential plot of plan 304-0086512 and what stands on it. */
export interface PlotInfo {
  plot: number;
  project: string;
  /** Units the plan's rights table allows on the plot. */
  planUnits: number | null;
  /** Floors the plan allows: 20 (72.5 m) or 7 (24.5 m). */
  planFloors: number;
  /** Floors above ground used for towers and for the other buildings on this plot. */
  towerStoreys: number;
  midStoreys: number;
  /** Whether the storey counts were published for this project, or assumed from the plan and the area. */
  storeysFrom: 'published' | 'assumed';
  /** At most this many towers on the plot (the largest ≥ 600 m² footprints); the rest are midrise. */
  maxTowers?: number;
  tender: string | null;
  confidence: Confidence;
  note?: string;
}
