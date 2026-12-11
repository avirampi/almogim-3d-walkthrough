/**
 * Massing of the other Neot Navon developers' buildings, ready for the 3D scene, sun hours and view analysis.
 * Pure TS (no Three.js / React). Footprints come from src/data/neotNavonPlan.ts, floors from projectBuildings.ts.
 */
import { NEIGHBOR_CONTEXT_BLOCKS, type NeighborContextBlock } from '../data/neighborhoodData';
import { DEVELOPERS, PROJECTS } from '../data/projects';
import { PROJECT_BUILDINGS } from '../data/projectBuildings';
import { PLAN_FOOTPRINTS, PLAN_LANDUSE, PLAN_PLOTS } from '../data/neotNavonPlan';
import { plotInfo } from '../data/neotNavonPlots';
import { BUILDINGS } from '../data/siteData';
import { baseFloor, FLOOR_H } from './explorer';

export interface NeighborMassing {
  key: string;
  project: string;
  plot: number;
  /** Building id in the project's unit table, or null when not published. */
  id: string | null;
  labelEn: string;
  labelHe: string;
  developerEn: string;
  kind: 'tower' | 'midrise';
  /** Floors above street level (ground floor included). */
  storeys: number;
  heightM: number;
  /** True when the storey count is a typical value for the project, not the building's own. */
  storeysAssumed: boolean;
  poly: [number, number][];
}

export const NEOT_NAVON_MASSING: NeighborMassing[] = PLAN_FOOTPRINTS.map((f, i) => {
  const proj = PROJECTS.find((p) => p.id === f.project);
  const dev = DEVELOPERS.find((d) => d.id === proj?.developerId);
  const def = f.id ? PROJECT_BUILDINGS.find((b) => b.project === f.project && b.id === f.id) : undefined;
  const info = plotInfo(f.plot);
  const towerRank = PLAN_FOOTPRINTS.filter(
    (o) => o.plot === f.plot && o.kind === 'tower' && o.areaM2 > f.areaM2,
  ).length;
  const kind =
    def?.kind ?? (f.kind === 'tower' && towerRank < (info?.maxTowers ?? Infinity) ? 'tower' : 'midrise');
  // A building's own published top floor wins; otherwise the plot's tower / midrise storeys.
  const storeys =
    def?.floors != null ? def.floors + 1 : ((kind === 'tower' ? info?.towerStoreys : info?.midStoreys) ?? 8);
  const nameEn = f.id ? `Building ${f.id}` : `Plot ${f.plot} ${kind === 'tower' ? 'tower' : 'building'}`;
  const nameHe = f.id ? `בניין ${f.id}` : `${kind === 'tower' ? 'מגדל' : 'בניין'} במגרש ${f.plot}`;
  return {
    key: `${f.project}:${f.id ?? `${f.plot}#${i}`}`,
    project: f.project,
    plot: f.plot,
    id: f.id,
    labelEn: `${dev?.name.en ?? f.project} · ${nameEn} (${storeys} fl)`,
    labelHe: `${dev?.name.he ?? f.project} · ${nameHe} (${storeys} קומות)`,
    developerEn: dev?.name.en ?? f.project,
    kind,
    storeys,
    heightM: storeys * FLOOR_H,
    storeysAssumed: !def && info?.storeysFrom !== 'published',
    poly: f.poly,
  };
});

/** Plots whose real buildings are placed, so schematic context massing there is dropped. */
export const PLACED_PLOT_RECTS = PLAN_PLOTS.filter((p) => PLAN_FOOTPRINTS.some((f) => f.plot === p.plot)).map(
  (p) => p.site,
);

/** Distance along the ray (ox, oy) + t·(dx, dy) to the first polygon edge it crosses, or null. */
export function rayIntersectPolygon(
  ox: number,
  oy: number,
  dx: number,
  dy: number,
  poly: [number, number][],
): number | null {
  let best: number | null = null;
  for (let i = 0; i < poly.length; i++) {
    const [ax, ay] = poly[i];
    const [bx, by] = poly[(i + 1) % poly.length];
    const ex = bx - ax;
    const ey = by - ay;
    const den = dx * ey - dy * ex;
    if (Math.abs(den) < 1e-12) continue;
    const t = ((ax - ox) * ey - (ay - oy) * ex) / den;
    const u = ((ax - ox) * dy - (ay - oy) * dx) / den;
    if (t > 0 && u >= 0 && u <= 1 && (best == null || t < best)) best = t;
  }
  return best;
}

function polyBox(poly: [number, number][]): [number, number, number, number] {
  const xs = poly.map((p) => p[0]);
  const ys = poly.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

/** The plan's residential area (plots 201–231 and their streets), site frame [x0, y0, x1, y1]. */
export const NEOT_NAVON_AREA = ((): [number, number, number, number] => {
  const r = PLAN_PLOTS.map((p) => p.site);
  return [
    Math.min(...r.map((b) => b[0])) - 6,
    Math.min(...r.map((b) => b[1])) - 6,
    Math.max(...r.map((b) => b[2])) + 6,
    Math.max(...r.map((b) => b[3])) + 6,
  ];
})();

/**
 * Schematic context blocks that stay in the scene: every block inside the plan area is replaced by the
 * traced buildings, and none may touch a traced footprint.
 */
export const CONTEXT_BLOCKS: NeighborContextBlock[] = NEIGHBOR_CONTEXT_BLOCKS.filter((nb) => {
  const [ax0, ay0, ax1, ay1] = NEOT_NAVON_AREA;
  if (nb.cx > ax0 && nb.cx < ax1 && nb.cy > ay0 && nb.cy < ay1) return false;
  return !NEOT_NAVON_MASSING.some((m) => {
    const [x0, y0, x1, y1] = polyBox(m.poly);
    return nb.cx + nb.w / 2 > x0 && nb.cx - nb.w / 2 < x1 && nb.cy + nb.d / 2 > y0 && nb.cy - nb.d / 2 < y1;
  });
});

/** Plot outline colour per developer, shared by the 3D plot marks and their labels. */
export const DEVELOPER_COLORS: Record<string, string> = {
  almogim: '#facc15',
  shbiro: '#38bdf8',
  'eshel-hayarden': '#4ade80',
  sela: '#f472b6',
  'y-alon': '#fb923c',
  shoval: '#a78bfa',
  sharabat: '#f87171',
  'hanan-mor': '#2dd4bf',
  topaz: '#fde047',
  zn: '#a3e635',
  ila: '#cbd5e1',
};

export interface PlotMark {
  plot: number;
  project: string;
  developerId: string;
  developerEn: string;
  developerHe: string;
  color: string;
  /** Plot rectangle in site metres: [x0, y0, x1, y1]. */
  rect: [number, number, number, number];
  /** Height of the tallest placed building on the plot (m), for the label anchor. */
  topM: number;
}

/** Every Neot Navon plot with its developer: the ground outline and number shown in the 3D scene. */
export const PLOT_MARKS: PlotMark[] = PLAN_PLOTS.map((p) => {
  const project = plotInfo(p.plot)?.project ?? 'almogim-shmurat';
  const developerId = PROJECTS.find((pr) => pr.id === project)?.developerId ?? 'almogim';
  const dev = DEVELOPERS.find((d) => d.id === developerId);
  const heights = [
    ...NEOT_NAVON_MASSING.filter((m) => m.plot === p.plot).map((m) => m.heightM),
    ...BUILDINGS.filter((b) => b.plot === p.plot).map((b) => (b.maxFloor - baseFloor(b) + 1) * FLOOR_H),
  ];
  return {
    plot: p.plot,
    project,
    developerId,
    developerEn: dev?.name.en ?? developerId,
    developerHe: dev?.name.he ?? developerId,
    color: DEVELOPER_COLORS[developerId] ?? '#e2e8f0',
    rect: p.site,
    topM: heights.length ? Math.max(...heights) : 0,
  };
});

export type NeighbourhoodView = 'top' | 'south' | 'north' | 'east' | 'west' | 'southwest';
export const NEIGHBOURHOOD_VIEWS: NeighbourhoodView[] = [
  'top',
  'south',
  'north',
  'east',
  'west',
  'southwest',
];

/** Centre of all plots in site metres (x East, y North). */
export const NEOT_NAVON_CENTER = ((): [number, number] => {
  const xs = PLAN_PLOTS.flatMap((p) => [p.site[0], p.site[2]]);
  const ys = PLAN_PLOTS.flatMap((p) => [p.site[1], p.site[3]]);
  return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
})();

/** Short developer name for plot labels. */
export const DEVELOPER_SHORT: Record<string, string> = {
  almogim: 'Almogim',
  shbiro: 'Shbiro',
  'eshel-hayarden': 'Eshel',
  sela: 'Sela',
  'y-alon': 'Alon',
  shoval: 'Shoval',
  sharabat: 'Sharabat',
  'hanan-mor': 'Hanan Mor',
  topaz: 'Topaz',
  zn: 'Z.N.',
  ila: 'Unknown',
};

/** Land-use label and building height per non-residential plot type of the plan. Heights are typical, not from the plan. */
const FACILITY_USE = {
  public: { en: 'Public buildings', he: 'מבני ציבור', storeys: 3, coverX: 0.62, coverY: 0.5 },
  commercial: { en: 'Commercial', he: 'מסחר', storeys: 2, coverX: 0.7, coverY: 0.6 },
  employment: { en: 'Hi-tech employment', he: 'תעסוקה עתירת ידע', storeys: 6, coverX: 0.6, coverY: 0.45 },
} as const;

export interface PlanFacility {
  key: string;
  plots: string[];
  use: 'public' | 'commercial' | 'employment';
  labelEn: string;
  labelHe: string;
  /** Plot outline from the zoning plan, site frame. */
  area: [number, number][];
  /** A schematic building inside the plot: the plan fixes the use, not the building. */
  building: [number, number][];
  storeys: number;
  heightM: number;
  centroid: [number, number];
}

export function pointInPolygon(x: number, y: number, poly: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Largest centred rectangle along the plot's main axis (PCA) that fits inside it, shrunk by the use's cover. */
function innerRect(poly: [number, number][], coverX: number, coverY: number): [number, number][] {
  const n = poly.length;
  const cx = poly.reduce((a, p) => a + p[0], 0) / n;
  const cy = poly.reduce((a, p) => a + p[1], 0) / n;
  let sxx = 0;
  let syy = 0;
  let sxy = 0;
  for (const [x, y] of poly) {
    sxx += (x - cx) ** 2;
    syy += (y - cy) ** 2;
    sxy += (x - cx) * (y - cy);
  }
  const ang = 0.5 * Math.atan2(2 * sxy, sxx - syy);
  const ux = Math.cos(ang);
  const uy = Math.sin(ang);
  let u0 = Infinity;
  let u1 = -Infinity;
  let v0 = Infinity;
  let v1 = -Infinity;
  for (const [x, y] of poly) {
    const u = (x - cx) * ux + (y - cy) * uy;
    const v = -(x - cx) * uy + (y - cy) * ux;
    u0 = Math.min(u0, u);
    u1 = Math.max(u1, u);
    v0 = Math.min(v0, v);
    v1 = Math.max(v1, v);
  }
  const uc = (u0 + u1) / 2;
  const vc = (v0 + v1) / 2;
  const corners = (k: number): [number, number][] =>
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([a, b]) => {
      const u = uc + (a * k * coverX * (u1 - u0)) / 2;
      const v = vc + (b * k * coverY * (v1 - v0)) / 2;
      return [cx + u * ux - v * uy, cy + u * uy + v * ux] as [number, number];
    });
  for (let k = 1; k > 0.2; k -= 0.05) {
    const c = corners(k);
    const mids = c.map((p, i) => [(p[0] + c[(i + 1) % 4][0]) / 2, (p[1] + c[(i + 1) % 4][1]) / 2] as const);
    if ([...c, ...mids].every(([x, y]) => pointInPolygon(x, y, poly))) return c;
  }
  return corners(0.2);
}

/** Public-building, commercial and employment plots of zoning plan 304-0086512, each with one schematic building. */
export const PLAN_FACILITIES: PlanFacility[] = PLAN_LANDUSE.map((l) => {
  const u = FACILITY_USE[l.use];
  const n = l.poly.length;
  return {
    key: `plan:${l.plots.join('+')}`,
    plots: l.plots,
    use: l.use,
    labelEn: `${l.plots.join(' / ')} · ${u.en}`,
    labelHe: `${l.plots.join(' / ')} · ${u.he}`,
    area: l.poly,
    building: innerRect(l.poly, u.coverX, u.coverY),
    storeys: u.storeys,
    heightM: u.storeys * FLOOR_H,
    centroid: [l.poly.reduce((a, p) => a + p[0], 0) / n, l.poly.reduce((a, p) => a + p[1], 0) / n],
  };
});
