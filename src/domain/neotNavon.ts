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

/** Default label and building height per non-residential plot type. Heights are typical, not from the plan. */
const FACILITY_USE = {
  public: { en: 'Public buildings (use not published)', he: 'מבני ציבור (ייעוד לא פורסם)', storeys: 3, coverX: 0.62, coverY: 0.5 },
  commercial: { en: 'Commercial centre', he: 'מרכז מסחרי', storeys: 2, coverX: 0.7, coverY: 0.6 },
  employment: { en: 'Hi-tech office buildings', he: 'בנייני משרדים הייטק', storeys: 6, coverX: 0.6, coverY: 0.45 },
} as const;

/**
 * What stands on each facility plot. Uses come from the developers' neighbourhood map (Shbiro, plot 223
 * brochure, "Haifa | project location"), and for 3008 / 3009–3011 from the plan's own regulations (sections
 * 4.4.1–4.4.2). `at` is the building centre in the site frame, `w` × `d` its size along / across the plot,
 * storeys 0 = open ground (courts) with a label only. Sizes and storeys are estimates.
 */
interface ProgramItem {
  en: string;
  he: string;
  at: [number, number];
  w: number;
  d: number;
  storeys: number;
  /** Axis-aligned instead of along the plot's main axis. */
  square?: boolean;
}
const EDU_PUBLIC = { en: 'Education & public institutions', he: 'מוסדות חינוך וציבור' };
const FACILITY_PROGRAM: Record<string, ProgramItem[]> = {
  'plan:305+3005': [
    { en: 'Campus Navon high school (54 classrooms)', he: 'קמפוס נבון · תיכון (54 כיתות)', at: [-300, 680], w: 70, d: 40, storeys: 4, square: true },
    { en: 'Sports hall', he: 'אולם ספורט', at: [-215, 672], w: 40, d: 32, storeys: 3, square: true },
    { ...EDU_PUBLIC, at: [-265, 560], w: 60, d: 34, storeys: 3, square: true },
  ],
  'plan:302+3002': [{ ...EDU_PUBLIC, at: [-111, 627], w: 90, d: 32, storeys: 3 }],
  'plan:3001': [{ ...EDU_PUBLIC, at: [-281, 443], w: 100, d: 36, storeys: 3 }],
  'plan:3006': [
    { en: 'Community centre', he: 'מרכז קהילתי', at: [-460, 4], w: 34, d: 24, storeys: 3 },
    { en: 'Sports courts', he: 'מגרשי ספורט', at: [-415, -22], w: 34, d: 22, storeys: 0 },
    { en: 'Synagogue', he: 'בית כנסת', at: [-370, -40], w: 20, d: 16, storeys: 2 },
    { en: 'Family health centre', he: 'מרכז לבריאות המשפחה', at: [-315, -64], w: 30, d: 20, storeys: 3 },
    { en: 'Elementary school', he: 'בית ספר יסודי', at: [-232, -95], w: 64, d: 32, storeys: 3 },
  ],
  'plan:3008': [{ en: 'Public buildings · may serve transport', he: 'מבני ציבור · מותר לתחבורה', at: [298, -262], w: 52, d: 26, storeys: 2 }],
  'plan:3009+3010': [
    { en: 'Public · non-sensitive uses, recycling & green-waste yard', he: 'ציבור · שימושים לא רגישים, מחזור וגזם', at: [-390, -143], w: 120, d: 22, storeys: 2 },
  ],
  'plan:3011': [{ en: 'Public · non-sensitive uses', he: 'ציבור · שימושים לא רגישים', at: [-216, -209], w: 40, d: 18, storeys: 2 }],
};

export interface PlanFacility {
  key: string;
  plots: string[];
  use: 'public' | 'commercial' | 'employment';
  /** Plot outline from the zoning plan, site frame. */
  area: [number, number][];
  centroid: [number, number];
}

export interface PlanFacilityBuilding {
  key: string;
  facilityKey: string;
  use: PlanFacility['use'];
  /** Label: plot number(s) and what the building is. */
  labelEn: string;
  labelHe: string;
  /** Footprint (of the courts when storeys is 0). */
  poly: [number, number][];
  storeys: number;
  heightM: number;
  at: [number, number];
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

/** Centroid and main-axis angle (PCA) of a plot outline. */
function principalAxis(poly: [number, number][]): { cx: number; cy: number; ang: number } {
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
  return { cx, cy, ang: 0.5 * Math.atan2(2 * sxy, sxx - syy) };
}

function rectAt(cx: number, cy: number, w: number, d: number, ang: number): [number, number][] {
  const ux = Math.cos(ang);
  const uy = Math.sin(ang);
  return (
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ] as const
  ).map(([a, b]) => [cx + ((a * w) / 2) * ux - ((b * d) / 2) * uy, cy + ((a * w) / 2) * uy + ((b * d) / 2) * ux]);
}

/** Largest centred rectangle along the plot's main axis that fits inside it, shrunk by the use's cover. */
function innerRect(poly: [number, number][], coverX: number, coverY: number): [number, number][] {
  const { cx, cy, ang } = principalAxis(poly);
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
  const mx = cx + uc * ux - vc * uy;
  const my = cy + uc * uy + vc * ux;
  for (let k = 1; k > 0.2; k -= 0.05) {
    const c = rectAt(mx, my, k * coverX * (u1 - u0), k * coverY * (v1 - v0), ang);
    const mids = c.map((p, i) => [(p[0] + c[(i + 1) % 4][0]) / 2, (p[1] + c[(i + 1) % 4][1]) / 2] as const);
    if ([...c, ...mids].every(([x, y]) => pointInPolygon(x, y, poly))) return c;
  }
  return rectAt(mx, my, 0.2 * coverX * (u1 - u0), 0.2 * coverY * (v1 - v0), ang);
}

/** Public-building, commercial and employment plots of zoning plan 304-0086512. */
export const PLAN_FACILITIES: PlanFacility[] = PLAN_LANDUSE.map((l) => {
  const n = l.poly.length;
  return {
    key: `plan:${l.plots.join('+')}`,
    plots: l.plots,
    use: l.use,
    area: l.poly,
    centroid: [l.poly.reduce((a, p) => a + p[0], 0) / n, l.poly.reduce((a, p) => a + p[1], 0) / n],
  };
});

/** The buildings (and labelled grounds) on those plots: the published programme where there is one, else one schematic building. */
export const PLAN_FACILITY_BUILDINGS: PlanFacilityBuilding[] = PLAN_FACILITIES.flatMap((f) => {
  const u = FACILITY_USE[f.use];
  const plots = f.plots.join(' / ');
  const program = FACILITY_PROGRAM[f.key];
  if (!program) {
    const poly = innerRect(f.area, u.coverX, u.coverY);
    return [
      {
        key: `${f.key}#0`,
        facilityKey: f.key,
        use: f.use,
        labelEn: `${plots} · ${u.en}`,
        labelHe: `${plots} · ${u.he}`,
        poly,
        storeys: u.storeys,
        heightM: u.storeys * FLOOR_H,
        at: [poly.reduce((a, p) => a + p[0], 0) / 4, poly.reduce((a, p) => a + p[1], 0) / 4],
      },
    ];
  }
  const { ang } = principalAxis(f.area);
  return program.map((item, i) => ({
    key: `${f.key}#${i}`,
    facilityKey: f.key,
    use: f.use,
    labelEn: `${plots} · ${item.en}`,
    labelHe: `${plots} · ${item.he}`,
    poly: rectAt(item.at[0], item.at[1], item.w, item.d, item.square ? 0 : ang),
    storeys: item.storeys,
    heightM: item.storeys * FLOOR_H,
    at: item.at,
  }));
});
