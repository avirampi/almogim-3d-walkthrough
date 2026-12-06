/**
 * Massing of the other Neot Navon developers' buildings, ready for the 3D scene, sun hours and view analysis.
 * Pure TS (no Three.js / React). Footprints come from src/data/neotNavonPlan.ts, floors from projectBuildings.ts.
 */
import { NEIGHBOR_CONTEXT_BLOCKS, type NeighborContextBlock } from '../data/neighborhoodData';
import { DEVELOPERS, PROJECTS } from '../data/projects';
import { PROJECT_BUILDINGS } from '../data/projectBuildings';
import { PLAN_FOOTPRINTS, PLAN_PLOTS } from '../data/neotNavonPlan';
import { plotInfo } from '../data/neotNavonPlots';
import { FLOOR_H } from './explorer';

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
