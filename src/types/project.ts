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
  poly: [number, number][];
}
