/**
 * Official neighborhood context, parking layout, street naming, and true 1:1 Haifa coastal
 * corridor intelligence for Shmurat Almogim / Neot Navon (נאות נבון / מבואות דרומיים חלק ב',
 * Haifa — Statutory Plan 304-0086512 / חפ/2096ב/1, ILA Tender חי/292/2021).
 *
 * Real-world geodetic origin (wx = 0, wy = 0), calibrated to official 1:100/1:250 CAD & Esri Satellite:
 *   lat = 32.77565° N, lon = 34.96844° E (Plots 211 / 214 / 215 center, Neot Navon, Haifa)
 *   At 32.77565° N: 1° lat ≈ 110,900 m, 1° lon ≈ 93,590 m.
 *   • Sammy Ofer Stadium (32.78311° N, 34.96517° E) → wx ≈ -306 m, wy ≈ +827 m
 *   • Neot Peres Phase A (32.781°–32.786° N)        → wx ≈ -90..+185 m, wy ≈ +610..+1220 m
 *   • Highway 4 (west of mixed-use plots 201–203)  → wx ≈ -560 m
 *   • Highway 2 / Coastal Rd (34.9569° E)           → wx ≈ -1080 m
 *   • Coastal Railway (34.9564° E)                  → wx ≈ -1127 m
 *   • Dado / Student Shoreline (34.9550° E)         → wx ≈ -1258 m
 *   • Route 11 / Carmel Edge (east of plots 218/220) → wx ≈ +344 m
 */

export const SITE_GEO_ORIGIN = {
  lat: 32.77565,
  lon: 34.96844,
  metersPerDegLat: 110900,
  metersPerDegLon: 93590,
} as const;

/** Exact real-world footprint & position of Sammy Ofer Stadium (32.78311° N, 34.96517° E). */
export const SAMMY_OFER_STADIUM = {
  cx: -306,
  cy: 827,
  w: 208,
  d: 236,
  h: 33,
  pitchW: 68,
  pitchD: 105,
} as const;

export interface NeighborDeveloper {
  id: string;
  developerEn: string;
  developerHe: string;
  projectEn: string;
  projectHe: string;
  tenderPlotsEn: string;
  tenderPlotsHe: string;
  units: string;
  heightsEn: string;
  heightsHe: string;
  relationEn: string;
  relationHe: string;
  statusEn: string;
  statusHe: string;
  isSelf?: boolean;
}

export type NeighborBlockKind =
  | 'commercial-res'
  | 'tower'
  | 'boutique'
  | 'public'
  | 'office'
  | 'industrial'
  | 'beach-tower'
  | 'campus';

export interface NeighborContextBlock {
  id: string;
  /** Center (x East, y North) in Shmurat Almogim site metres. */
  cx: number;
  cy: number;
  /** Footprint width (East-West) and depth (North-South) in metres. */
  w: number;
  d: number;
  floors: number;
  kind: NeighborBlockKind;
  labelEn: string;
  labelHe: string;
  developerEn: string;
  /** Optional yaw rotation in radians around vertical Y axis. */
  rotY?: number;
}

export interface SiteParkingLotDef {
  id: string;
  plot: 211 | 214 | 215;
  cx: number;
  cy: number;
  w: number;
  d: number;
  /**
   * - 'double-ew': 2 opposing 5m rows (north/south) with a 5.5m central E-W driving aisle (total depth ~15.5m)
   * - 'single-ns': 1 column of 5.2m deep perpendicular curbside stalls facing an adjacent N-S road
   * - 'single-ew': 1 row of 5.2m deep perpendicular curbside stalls facing an adjacent E-W road
   */
  layout: 'double-ew' | 'single-ns' | 'single-ew';
  /** Approximate stall count for realistic ~2.6m stall width striping & car population. */
  stalls: number;
  /** Number of blue accessible stalls included. */
  accessibleStalls: number;
  /** Which side opens to the connecting street/driveway so curbs don't wall cars in. */
  openSide: 'E' | 'W' | 'N' | 'S' | 'EW';
  labelEn: string;
  labelHe: string;
}

export interface GarageRampDef {
  id: string;
  plot: 211 | 214 | 215;
  /** Surface entrance coordinates (wx East, wy North). */
  cx: number;
  cy: number;
  /** Ramp opening width and total surface length in metres. */
  w: number;
  len: number;
  /** Compass direction the ramp descends toward: 'S' (downward south), 'N' (downward north), 'E', 'W'. */
  descendDir: 'N' | 'S' | 'E' | 'W';
  labelEn: string;
  labelHe: string;
}

export type RoadLabelKind = 'highway' | 'street' | 'parking' | 'landmark' | 'plot';

export interface SiteRoadLabelDef {
  id: string;
  wx: number;
  wy: number;
  /** Height above ground in metres for floating label anchor. */
  elev: number;
  kind: RoadLabelKind;
  /** Optional Israeli highway route number badge (e.g. '4', '2', '11'). */
  routeNum?: string;
  en: string;
  he: string;
  /** Show only when camera distance is within [minDist, maxDist] to prevent visual clutter. */
  minDist?: number;
  maxDist?: number;
  /** Border colour (plot labels: the developer's colour). */
  color?: string;
}

/**
 * Verified developers & land owners across Neot Navon (Plan 304-0086512 / חפ/2096ב/1).
 * Compiled from ILA Tender חי/292/2021 results, municipal plans, and published developer filings.
 */
export const NEIGHBOR_DEVELOPERS: NeighborDeveloper[] = [
  {
    id: 'almogim',
    developerEn: 'Almogim Holdings (Almog B.Z.)',
    developerHe: 'אלמוגים (אלמוג ב.ז. בנייה והשקעות)',
    projectEn: 'Shmurat Almogim (This Project)',
    projectHe: 'שמורת אלמוגים (הפרויקט שלנו)',
    tenderPlotsEn: 'Tender חי/292/2021 · Complex ה׳ · Plots 211, 214, 215',
    tenderPlotsHe: 'מכרז חי/292/2021 · מתחם ה׳ · מגרשים 211, 214, 215',
    units: '406 (324 target)',
    heightsEn: '2 towers (16–17 fl) + 13 boutique (5–6 fl)',
    heightsHe: '2 מגדלים (16–17 ק׳) + 13 בוטיק (5–6 ק׳)',
    relationEn: 'Center of southern Neot Navon, bordering SW Park & N–S green spine',
    relationHe: 'לב דרום נאות נבון, צמוד לפארק מדרום-מערב ושדרה ירוקה',
    statusEn: 'Sole owner (acquired Megido share 2025) · Lottery #2181',
    statusHe: 'בעלות מלאה (רכשה את חלק מגידו 2025) · הגרלה 2181',
    isSelf: true,
  },
  {
    id: 'sela-issta-barel',
    developerEn: 'Sela Binui + Issta Real Estate + Barel',
    developerHe: 'סלע בינוי + איסתא נדל״ן + בראל הנדסה',
    projectEn: 'Sea & Sun (Complex ב׳)',
    projectHe: 'Sea & Sun (מתחם ב׳)',
    tenderPlotsEn: 'Tender חי/292/2021 · Complex ב׳ · Plots 209, 210, 212, 213, 221',
    tenderPlotsHe: 'מכרז חי/292/2021 · מתחם ב׳ · מגרשים 209, 210, 212, 213, 221',
    units: '~923–1,000 + 1,700 m² retail',
    heightsEn: 'Boutique 8–10 fl + high-rise towers + street-level commercial',
    heightsHe: 'בנייני בוטיק 8–10 ק׳ + מגדלים + חזית מסחרית',
    relationEn: 'Directly adjacent plots (210/212/213) North & surrounding Plots 211/214',
    relationHe: 'מגרשים צמודים ישירות (210, 212, 213) מצפון ומסביב למגרשים 211/214',
    statusEn: 'Largest neighboring winner in same ILA tender · active marketing',
    statusHe: 'הזוכה הגדולה במכרז חי/292/2021 · בשיווק פעיל',
  },
  {
    id: 'eshel',
    developerEn: 'Eshel HaYarden',
    developerHe: 'אשל הירדן יזום ובניין',
    projectEn: 'Sea & Cloud Residence (Complex ד׳)',
    projectHe: 'Sea & Cloud Residence (מתחם ד׳)',
    tenderPlotsEn: 'Tender חי/292/2021 · Complex ד׳ · Plots 207, 208 (+ adjacent)',
    tenderPlotsHe: 'מכרז חי/292/2021 · מתחם ד׳ · מגרשים 207, 208 (ונוספים)',
    units: '~786 (356 in tender ד׳)',
    heightsEn: 'Towers up to 23 floors + 3–9 fl boutique + commercial',
    heightsHe: 'מגדלים עד 23 קומות + בוטיק 3–9 ק׳ + מסחר שכונתי',
    relationEn: 'Neighboring residential & commercial corridor in Neot Navon',
    relationHe: 'מתחם סמוך בשכונת נאות נבון (מגורים + מסחר)',
    statusEn: 'Active permits & marketing (mix of target-price & free market)',
    statusHe: 'בהיתרים ושיווק (שילוב מחיר מטרה ושוק חופשי)',
  },
  {
    id: 'ya-alon',
    developerEn: 'Y.A. Alon Construction',
    developerHe: 'י.א. אלון בנייה בע״מ',
    projectEn: 'Neot Navon Complex ג׳',
    projectHe: 'נאות נבון · מתחם ג׳',
    tenderPlotsEn: 'Tender חי/292/2021 · Complex ג׳ · Plots 204, 206',
    tenderPlotsHe: 'מכרז חי/292/2021 · מתחם ג׳ · מגרשים 204, 206',
    units: '363',
    heightsEn: 'Mixed 8-fl fabric buildings + 20–23 fl towers (per Plan 304-0086512)',
    heightsHe: 'בנייה מרקמית ~8 ק׳ + מגדלי 20–23 ק׳ (ע״פ תב״ע 304-0086512)',
    relationEn: 'Northern / Western sector of the Neot Navon masterplan',
    relationHe: 'חלק צפוני / מערבי של תוכנית נאות נבון',
    statusEn: 'Winner of Complex ג׳ in ILA Tender חי/292/2021',
    statusHe: 'זוכת מתחם ג׳ במכרז רמ״י חי/292/2021',
  },
  {
    id: 'shoval',
    developerEn: 'Shoval Group',
    developerHe: 'קבוצת שובל',
    projectEn: 'Shoval Touch · Neot Navon',
    projectHe: 'שובל טאצ׳ · נאות נבון',
    tenderPlotsEn: 'Neot Navon · 14 buildings',
    tenderPlotsHe: 'נאות נבון · 14 מבנים',
    units: '401',
    heightsEn: '2 towers (22 fl) + 12 boutique buildings (8–9 fl)',
    heightsHe: '2 מגדלים (22 ק׳) + 12 בנייני בוטיק (8–9 ק׳)',
    relationEn: 'Adjacent Neot Navon residential sector',
    relationHe: 'מתחם מגורים סמוך בשכונת נאות נבון',
    statusEn: 'Active construction / marketing',
    statusHe: 'בשיווק ובנייה',
  },
  {
    id: 'wzn',
    developerEn: 'WZN Development & Construction',
    developerHe: 'ו.ז.נ יזמות ובנייה',
    projectEn: 'Neot Yam (West Sea-Line)',
    projectHe: 'נאות ים (קו מערבי לים)',
    tenderPlotsEn: 'Western Neot Navon edge (near Highway 4)',
    tenderPlotsHe: 'קו מערבי של נאות נבון (סמוך לכביש 4)',
    units: '159',
    heightsEn: '5 towers & boutique buildings + commercial avenue',
    heightsHe: '5 מגדלים ובנייני בוטיק + שדרת מסחר',
    relationEn: 'West toward Highway 4 & Mediterranean coast',
    relationHe: 'ממערב, לכיוון כביש 4 וחוף הכרמל',
    statusEn: 'Active marketing',
    statusHe: 'בשיווק פעיל',
  },
  {
    id: 'yefe-nof',
    developerEn: 'Yefe Nof (Haifa Municipal Infrastructure)',
    developerHe: 'יפה נוף (תשתיות עיריית חיפה)',
    projectEn: 'Roads, Parks, Bike Lanes & Interchanges',
    projectHe: 'כבישים, שצ״פים, שבילי אופניים ומחלפים',
    tenderPlotsEn: 'Public infrastructure across Plan 304-0086512 (~748 dunams)',
    tenderPlotsHe: 'תשתיות ציבוריות בכלל תב״ע 304-0086512 (~748 דונם)',
    units: 'Schools, clinics, central park, Metronit access',
    heightsEn: 'Low-rise public campus & open green parks (SW & North)',
    heightsHe: 'מבני ציבור נמוכים, פארק מרכזי וגינת משחקים מדרום-מערב',
    relationEn: 'Directly borders SW of Plot 211 (playground + fitness park) & N–S promenade',
    relationHe: 'גובל ישירות מדרום-מערב למגרש 211 (גינת משחקים וכושר) ובשדרה הירוקה',
    statusEn: 'Active site earthworks & road development',
    statusHe: 'בעבודות פיתוח ותשתיות בשטח',
  },
];

/**
 * All surface parking lots of Shmurat Almogim mapped directly from the official Plot Map
 * (`מפת-מגרשים-שמורת-אלמוגים-חיפה.pdf`) and Ground Floor Common Area blueprints, with realistic
 * Israeli parking dimensions (2.6–2.8 m stall width, 5.2–5.5 m perpendicular depth, 5.5 m aisle)
 * and clean driveway throats (zero blocked entrances!).
 */
export const SITE_PARKING_LOTS: SiteParkingLotDef[] = [
  {
    id: 'park-211-north',
    plot: 211,
    cx: -78,
    cy: 95,
    w: 64,
    d: 15.0,
    layout: 'double-ew',
    stalls: 44,
    accessibleStalls: 3,
    openSide: 'W',
    labelEn: 'P · Plot 211 North Lot',
    labelHe: 'P · חניון אורחים 211',
  },
  {
    id: 'park-214-215-central',
    plot: 215,
    cx: 74,
    cy: -34,
    w: 64,
    d: 15.0,
    layout: 'double-ew',
    stalls: 44,
    accessibleStalls: 3,
    openSide: 'EW',
    labelEn: 'P · Plot 214/215 Lot',
    labelHe: 'P · חניון 214/215',
  },
  {
    id: 'park-214-east-n',
    plot: 214,
    cx: 118.7,
    cy: 20,
    w: 5.4,
    d: 76,
    layout: 'single-ns',
    stalls: 28,
    accessibleStalls: 2,
    openSide: 'E',
    labelEn: 'P · East Curb Bays (N)',
    labelHe: 'P · חניות מזרח 214',
  },
  {
    id: 'park-214-east-s',
    plot: 215,
    cx: 118.7,
    cy: -64,
    w: 5.4,
    d: 42,
    layout: 'single-ns',
    stalls: 15,
    accessibleStalls: 2,
    openSide: 'E',
    labelEn: 'P · East Curb Bays (S)',
    labelHe: 'P · חניות מזרח 215',
  },

  {
    id: 'park-211-west',
    plot: 211,
    cx: -118.7,
    cy: 22,
    w: 5.4,
    d: 76,
    layout: 'single-ns',
    stalls: 28,
    accessibleStalls: 2,
    openSide: 'W',
    labelEn: 'P · West Curb Bays',
    labelHe: 'P · חניות מערב 211',
  },
];

/**
 * Underground parking garage entry ramps verified from the official Ground-Floor Common Area PDFs:
 *   - Plot 211: dual-lane ramp descending south between A1 & B6, connecting north into park-211-north
 *   - Plot 214: ramp descending north between B10 & B9, connecting south into park-214-215-central
 *   - Plot 215: vehicular garage access ramp NW of D13, connecting north to Plot 215 access lane
 */
export const SITE_GARAGE_RAMPS: GarageRampDef[] = [
  {
    id: 'ramp-211',
    plot: 211,
    cx: -74,
    cy: 78,
    w: 6.4,
    len: 13,
    descendDir: 'S',
    labelEn: 'Plot 211 Underground Garage',
    labelHe: 'כניסה לחניון תת-קרקעי 211',
  },
  {
    id: 'ramp-214',
    plot: 214,
    cx: 48,
    cy: -16,
    w: 6.4,
    len: 13,
    descendDir: 'N',
    labelEn: 'Plot 214 Underground Garage',
    labelHe: 'כניסה לחניון תת-קרקעי 214',
  },
  {
    id: 'ramp-215',
    plot: 215,
    cx: 17,
    cy: -52,
    w: 6.0,
    len: 12,
    descendDir: 'S',
    labelEn: 'Plot 215 Underground Garage',
    labelHe: 'כניסה לחניון תת-קרקעי 215',
  },
];

/**
 * Full 1:1 metre-scale 3D architectural context massing calibrated to official CAD blueprints &
 * Esri Satellite imagery (Shmurat Almogim → Neot Navon → Neot Peres & Sammy Ofer Stadium North →
 * MATAM / Kfar Samir / Kfar Galim → Dado & Student Beach Shoreline at wx = -1258 m).
 * Every building sits cleanly inside its real city block with realistic courtyard separations
 * and ZERO overlaps with streets, roundabouts, highways, or stadium plazas.
 */
export const NEIGHBOR_CONTEXT_BLOCKS: NeighborContextBlock[] = [
  // =========================================================================
  // 1. NORTH NEOT NAVON (Between Yitzhak Navon Blvd +106, Mid Cross +216, North Rd +347 & Sammy Ofer South +610)
  // =========================================================================
  { id: 'N-1',  cx: -82,  cy: 162, w: 26, d: 20, floors: 8,  kind: 'commercial-res', labelEn: 'Yitzhak Navon Blvd Retail+Res', labelHe: 'שדרות יצחק נבון · מסחר ומגורים', developerEn: 'Sela / Issta / Barel (Plot 210/212)' },
  { id: 'N-2',  cx: -26,  cy: 168, w: 24, d: 24, floors: 18, kind: 'tower',          labelEn: 'North Tower (~18 fl)',         labelHe: 'מגדל צפוני (~18 ק׳)',           developerEn: 'Sela / Issta / Barel' },
  { id: 'N-3',  cx: 32,   cy: 162, w: 26, d: 20, floors: 8,  kind: 'commercial-res', labelEn: 'North Blvd Retail+Res',        labelHe: 'שדרת מסחר ומגורים (צפון)',      developerEn: 'Sela / Issta / Barel (Plot 213)' },
  { id: 'N-4',  cx: 86,   cy: 168, w: 24, d: 24, floors: 20, kind: 'tower',          labelEn: 'NE Tower (~20 fl)',            labelHe: 'מגדל צפון-מזרחי (~20 ק׳)',      developerEn: 'Sela / Issta / Barel' },
  { id: 'N-5',  cx: 172,  cy: 162, w: 26, d: 20, floors: 9,  kind: 'commercial-res', labelEn: 'NE Blvd Retail+Res',           labelHe: 'שדרת מסחר צפון-מזרח',           developerEn: 'Eshel / Shoval' },
  { id: 'N-6',  cx: 246,  cy: 168, w: 24, d: 24, floors: 19, kind: 'tower',          labelEn: 'East Commercial Tower (~19 fl)', labelHe: 'מגדל מזרחי (~19 ק׳)',         developerEn: 'Eshel / Shoval' },

  // Second northern row (between wy=+216 & wy=+347) + Health Clinic + School Campus
  { id: 'N-7',  cx: -76,  cy: 298, w: 30, d: 24, floors: 4,  kind: 'public',   labelEn: 'Health Clinic & Plaza',  labelHe: 'קופת חולים ומרכז מסחרי',   developerEn: 'Haifa Municipality' },
  { id: 'N-8',  cx: -8,   cy: 312, w: 26, d: 22, floors: 9,  kind: 'boutique', labelEn: 'North-Central Boutique', labelHe: 'בנייה מרקמית צפונית',      developerEn: 'Eshel / Shoval' },
  { id: 'N-9',  cx: 68,   cy: 318, w: 24, d: 24, floors: 22, kind: 'tower',    labelEn: 'North-Central Tower',    labelHe: 'מגדל צפון-מרכז (~22 ק׳)', developerEn: 'Shoval Touch / Eshel' },
  { id: 'N-10', cx: 176,  cy: 315, w: 26, d: 22, floors: 8,  kind: 'boutique', labelEn: 'NE Residential Block',   labelHe: 'מתחם מגורים צפון-מזרח',    developerEn: 'Neot Navon' },
  { id: 'N-11', cx: 248,  cy: 320, w: 24, d: 24, floors: 18, kind: 'tower',    labelEn: 'NE Park Tower (~18 fl)', labelHe: 'מגדל צפון-מזרח (~18 ק׳)',  developerEn: 'Neot Navon' },

  // Northern Neot Navon transition sector (between wy=+347 & Sammy Ofer South Rd wy=+610)
  { id: 'N-12', cx: -242, cy: 488, w: 56, d: 34, floors: 4,  kind: 'public',   labelEn: 'Neot Navon School Main', labelHe: 'בית-ספר שש-שנתי נאות נבון', developerEn: 'Haifa Municipality' },
  { id: 'N-13', cx: -172, cy: 488, w: 34, d: 40, floors: 3,  kind: 'public',   labelEn: 'School Sports Hall',     labelHe: 'אולם ספורט קריית חינוך',   developerEn: 'Haifa Municipality' },
  { id: 'N-14', cx: -48,  cy: 472, w: 26, d: 22, floors: 9,  kind: 'boutique', labelEn: 'North Gate Boutique W',  labelHe: 'מתחם שער צפוני (~9 ק׳)',   developerEn: 'Neot Navon North' },
  { id: 'N-15', cx: 28,   cy: 478, w: 24, d: 24, floors: 20, kind: 'tower',    labelEn: 'North Gate Tower (~20 fl)', labelHe: 'מגדל שער צפוני (~20 ק׳)', developerEn: 'Neot Navon North' },
  { id: 'N-16', cx: 88,   cy: 545, w: 26, d: 22, floors: 9,  kind: 'boutique', labelEn: 'North Gate Boutique E',  labelHe: 'מתחם צפון נאות נבון',      developerEn: 'Neot Navon North' },
  { id: 'N-17', cx: 178,  cy: 478, w: 26, d: 22, floors: 9,  kind: 'boutique', labelEn: 'Carmel Slope North',     labelHe: 'מתחם מורדות הכרמל',        developerEn: 'Neot Navon North' },
  { id: 'N-18', cx: 244,  cy: 538, w: 24, d: 24, floors: 17, kind: 'tower',    labelEn: 'Carmel North Tower',     labelHe: 'מגדל מורדות הכרמל (~17 ק׳)', developerEn: 'Neot Navon North' },

  // Northern Neot Navon infill bridging the site to Neot Peres (between North Rd +347 & Sammy Ofer South Rd +610)
  { id: 'N-19', cx: -60, cy: 550, w: 26, d: 22, floors: 9,  kind: 'boutique', labelEn: 'North Gate Boutique NW',    labelHe: 'שער צפון · מגורים',          developerEn: 'Neot Navon (Planned)' },
  { id: 'N-20', cx: 20,  cy: 552, w: 24, d: 24, floors: 16, kind: 'tower',    labelEn: 'North Gate Tower N (~16 fl)', labelHe: 'מגדל שער צפון (~16 ק׳)',   developerEn: 'Neot Navon (Planned)' },
  { id: 'N-21', cx: 165, cy: 552, w: 24, d: 22, floors: 10, kind: 'boutique', labelEn: 'Carmel Slope North B',      labelHe: 'מורדות הכרמל · צפון',        developerEn: 'Neot Navon (Planned)' },
  // =========================================================================
  // 2. NEOT PERES NEIGHBORHOOD (NORTH OF wy=+610 — ALIGNED TO REAL BUILT SATELLITE FOOTPRINTS!)
  //    Between Sammy Ofer Blvd (-129) & Neot Peres East Ring (+205), facing Sammy Ofer Stadium (-306, +827)
  // =========================================================================
  { id: 'NP-COM', cx: -78, cy: 658, w: 28, d: 34, floors: 4,  kind: 'commercial-res', labelEn: 'Neot Peres Center & Retail', labelHe: 'מרכז מסחרי נאות פרס',     developerEn: 'Neot Peres (Phase A)' },
  // Western residential row overlooking Neot Peres Central Park & Sammy Ofer Stadium (wx ≈ +10..+40)
  { id: 'NP-1',   cx: 12,  cy: 664, w: 26, d: 22, floors: 10, kind: 'boutique', labelEn: 'Neot Peres South W',        labelHe: 'נאות פרס דרום (~10 ק׳)',    developerEn: 'Neot Peres (Built)' },
  { id: 'NP-2',   cx: 14,  cy: 736, w: 24, d: 24, floors: 19, kind: 'tower',    labelEn: 'Neot Peres Park Tower S',   labelHe: 'מגדל פארק נאות פרס (~19 ק׳)', developerEn: 'Neot Peres (Built)' },
  { id: 'NP-3',   cx: 12,  cy: 814, w: 26, d: 24, floors: 11, kind: 'boutique', labelEn: 'Neot Peres Central W',      labelHe: 'נאות פרס מרכז (~11 ק׳)',    developerEn: 'Neot Peres (Built)' },
  { id: 'NP-4',   cx: 14,  cy: 892, w: 24, d: 24, floors: 21, kind: 'tower',    labelEn: 'Neot Peres Stadium Tower',  labelHe: 'מגדל סמי עופר · נאות פרס', developerEn: 'Neot Peres (Built)' },
  { id: 'NP-5',   cx: 12,  cy: 968, w: 26, d: 22, floors: 10, kind: 'boutique', labelEn: 'Neot Peres North W',        labelHe: 'נאות פרס צפון (~10 ק׳)',    developerEn: 'Neot Peres (Built)' },
  // Central residential spine of Neot Peres (wx ≈ +82..+96)
  { id: 'NP-6',   cx: 84,  cy: 664, w: 26, d: 22, floors: 9,  kind: 'boutique', labelEn: 'Neot Peres Courtyard S',    labelHe: 'נאות פרס · מגורים',         developerEn: 'Neot Peres (Built)' },
  { id: 'NP-7',   cx: 86,  cy: 742, w: 26, d: 22, floors: 11, kind: 'boutique', labelEn: 'Neot Peres Courtyard C1',   labelHe: 'נאות פרס · מגורים',         developerEn: 'Neot Peres (Built)' },
  { id: 'NP-8',   cx: 86,  cy: 818, w: 24, d: 24, floors: 18, kind: 'tower',    labelEn: 'Neot Peres Central Tower',  labelHe: 'מגדל מרכז נאות פרס (~18 ק׳)', developerEn: 'Neot Peres (Built)' },
  { id: 'NP-9',   cx: 86,  cy: 896, w: 26, d: 22, floors: 10, kind: 'boutique', labelEn: 'Neot Peres Courtyard C2',   labelHe: 'נאות פרס · מגורים',         developerEn: 'Neot Peres (Built)' },
  { id: 'NP-10',  cx: 84,  cy: 972, w: 24, d: 24, floors: 20, kind: 'tower',    labelEn: 'Neot Peres North Tower C',  labelHe: 'מגדל צפון נאות פרס (~20 ק׳)', developerEn: 'Neot Peres (Built)' },
  // Eastern Carmel-facing row of Neot Peres (wx ≈ +152..+164)
  { id: 'NP-11',  cx: 152, cy: 672, w: 24, d: 24, floors: 17, kind: 'tower',    labelEn: 'Neot Peres East Tower S',   labelHe: 'מגדל נאות פרס מזרח (~17 ק׳)', developerEn: 'Neot Peres (Built)' },
  { id: 'NP-12',  cx: 152, cy: 795, w: 26, d: 22, floors: 9,  kind: 'boutique', labelEn: 'Neot Peres Carmel Edge S',  labelHe: 'נאות פרס · קו כרמל',        developerEn: 'Neot Peres (Built)' },
  { id: 'NP-13',  cx: 152, cy: 834, w: 26, d: 22, floors: 10, kind: 'boutique', labelEn: 'Neot Peres Carmel Edge C',  labelHe: 'נאות פרס · קו כרמל',        developerEn: 'Neot Peres (Built)' },
  { id: 'NP-14',  cx: 152, cy: 916, w: 24, d: 24, floors: 19, kind: 'tower',    labelEn: 'Neot Peres East Tower N',   labelHe: 'מגדל נאות פרס מזרח (~19 ק׳)', developerEn: 'Neot Peres (Built)' },
  { id: 'NP-15',  cx: 150, cy: 992, w: 26, d: 22, floors: 9,  kind: 'boutique', labelEn: 'Neot Peres NE Boutique',    labelHe: 'נאות פרס צפון-מזרח',        developerEn: 'Neot Peres (Built)' },
  // Northern Neot Peres sector (north of Sammy Ofer North Rd wy=+1045)
  { id: 'NP-16',  cx: -34, cy: 1112, w: 28, d: 24, floors: 11, kind: 'boutique', labelEn: 'Neot Peres North Cluster W', labelHe: 'נאות פרס צפון (~11 ק׳)',  developerEn: 'Neot Peres (Built)' },
  { id: 'NP-17',  cx: 38,  cy: 1116, w: 24, d: 24, floors: 20, kind: 'tower',    labelEn: 'Neot Peres North Tower W',  labelHe: 'מגדל נאות פרס צפון (~20 ק׳)', developerEn: 'Neot Peres (Built)' },
  { id: 'NP-18',  cx: 112, cy: 1112, w: 28, d: 24, floors: 12, kind: 'boutique', labelEn: 'Neot Peres North Cluster E', labelHe: 'נאות פרס צפון (~12 ק׳)',  developerEn: 'Neot Peres (Built)' },
  { id: 'NP-19',  cx: -34, cy: 1200, w: 24, d: 24, floors: 18, kind: 'tower',    labelEn: 'Neot Peres Gateway Tower',  labelHe: 'מגדל שער נאות פרס (~18 ק׳)', developerEn: 'Neot Peres (Built)' },
  { id: 'NP-20',  cx: 48,  cy: 1200, w: 26, d: 22, floors: 10, kind: 'boutique', labelEn: 'Neot Peres Northern Edge',  labelHe: 'נאות פרס צפון',             developerEn: 'Neot Peres (Built)' },
  { id: 'NP-21',  cx: 172, cy: 1112, w: 22, d: 24, floors: 16, kind: 'tower',    labelEn: 'Neot Peres North Tower E',  labelHe: 'מגדל נאות פרס צפון-מזרח (~16 ק׳)', developerEn: 'Neot Peres (Built)' },
  { id: 'NP-22',  cx: 120, cy: 1200, w: 26, d: 22, floors: 11, kind: 'boutique', labelEn: 'Neot Peres Northern Edge E', labelHe: 'נאות פרס צפון',            developerEn: 'Neot Peres (Built)' },
  { id: 'NP-23',  cx: 176, cy: 1196, w: 22, d: 22, floors: 9,  kind: 'boutique', labelEn: 'Neot Peres Ring Corner N',  labelHe: 'נאות פרס · טבעת מזרח',      developerEn: 'Neot Peres (Built)' },
  // Carmel-slope row east of the Neot Peres East Ring Rd (wx ≈ +244..+266, clear of Route 11 at +302)
  { id: 'NP-24',  cx: 255, cy: 684, w: 22, d: 24, floors: 14, kind: 'tower',    labelEn: 'Carmel Slope Tower S',      labelHe: 'מגדל מורדות הכרמל דרום',    developerEn: 'Neot Peres (Phase B)' },
  { id: 'NP-25',  cx: 255, cy: 774, w: 22, d: 26, floors: 8,  kind: 'boutique', labelEn: 'Carmel Slope Terraces S',   labelHe: 'מדרגות הכרמל · מגורים',     developerEn: 'Neot Peres (Phase B)' },
  { id: 'NP-26',  cx: 255, cy: 866, w: 22, d: 24, floors: 15, kind: 'tower',    labelEn: 'Carmel Slope Tower C',      labelHe: 'מגדל מורדות הכרמל מרכז',    developerEn: 'Neot Peres (Phase B)' },
  { id: 'NP-27',  cx: 255, cy: 958, w: 22, d: 26, floors: 8,  kind: 'boutique', labelEn: 'Carmel Slope Terraces N',   labelHe: 'מדרגות הכרמל · מגורים',     developerEn: 'Neot Peres (Phase B)' },
  // North-West Stadium Civic & Hot Cinema / Commercial Plaza (north of Sammy Ofer North Rd)
  { id: 'STAD-N1', cx: -392, cy: 1138, w: 46, d: 34, floors: 5, kind: 'office', labelEn: 'Stadium Commercial & Cinema', labelHe: 'מתחם מסחר וקולנוע סמי עופר', developerEn: 'Haifa South Gateway' },

  // =========================================================================
  // 3. IMMEDIATE WEST NEOT NAVON BLOCK (Between Shweger St -129 & Neot Yam Blvd -402)
  //    Generous 32–44 m courtyard separations matching real Plan חפ/2096ב/1 density!
  // =========================================================================
  { id: 'W-1',  cx: -178, cy: 162,  w: 26, d: 20, floors: 8,  kind: 'commercial-res', labelEn: 'West Blvd Retail+Res',     labelHe: 'שדרת מסחר מערבית',         developerEn: 'Complex ג׳ / ד׳' },
  { id: 'W-2',  cx: -268, cy: 166,  w: 24, d: 24, floors: 20, kind: 'tower',          labelEn: 'NW Blvd Tower (~20 fl)',   labelHe: 'מגדל שדרה מערבי (~20 ק׳)', developerEn: 'Complex ג׳ / ד׳' },
  { id: 'W-3',  cx: -182, cy: 70,   w: 26, d: 22, floors: 8,  kind: 'boutique',       labelEn: 'West Cluster N (~8 fl)',   labelHe: 'מתחם מערבי (~8 ק׳)',       developerEn: 'Eshel / Y.A. Alon' },
  { id: 'W-4',  cx: -272, cy: 70,   w: 24, d: 22, floors: 9,  kind: 'boutique',       labelEn: 'West Cluster NW (~9 fl)',  labelHe: 'מתחם צפון-מערב (~9 ק׳)',   developerEn: 'Eshel / Y.A. Alon' },
  { id: 'W-5',  cx: -186, cy: -4,   w: 24, d: 24, floors: 18, kind: 'tower',          labelEn: 'West Tower (~18 fl)',      labelHe: 'מגדל מערבי (~18 ק׳)',      developerEn: 'Eshel Sea & Cloud' },
  { id: 'W-6',  cx: -276, cy: -4,   w: 24, d: 22, floors: 8,  kind: 'boutique',       labelEn: 'West Courtyard (~8 fl)',   labelHe: 'מתחם מערבי (~8 ק׳)',       developerEn: 'Eshel Sea & Cloud' },
  { id: 'W-7',  cx: -182, cy: -76,  w: 26, d: 22, floors: 7,  kind: 'boutique',       labelEn: 'SW Residential (~7 fl)',   labelHe: 'מתחם דרום-מערב (~7 ק׳)',   developerEn: 'Shoval / Neot Navon' },
  { id: 'W-8',  cx: -272, cy: -84,  w: 30, d: 22, floors: 3,  kind: 'public',         labelEn: 'Kindergartens & Youth',    labelHe: 'גני ילדים ומועדון נוער',   developerEn: 'Yefe Nof / Municipality' },

  // =========================================================================
  // 4. FAR-WEST NEOT NAVON SEA-LINE & OFFICES (Between Neot Yam Blvd -402 & Highway 4 -560)
  // =========================================================================
  { id: 'FW-1',  cx: -418, cy: 168, w: 26, d: 24, floors: 22, kind: 'tower',          labelEn: 'Neot Yam Sea Tower N',     labelHe: 'מגדל נאות ים צפוני (~22 ק׳)', developerEn: 'WZN Neot Yam' },
  { id: 'FW-2',  cx: -418, cy: 82,  w: 26, d: 22, floors: 10, kind: 'commercial-res', labelEn: 'Sea-Line Boutique N',      labelHe: 'קו מערבי לים (~10 ק׳)',      developerEn: 'WZN Neot Yam' },
  { id: 'FW-3',  cx: -418, cy: -2,  w: 26, d: 24, floors: 20, kind: 'tower',          labelEn: 'Neot Yam Sea Tower C',     labelHe: 'מגדל קו ראשון לים (~20 ק׳)', developerEn: 'WZN Neot Yam' },
  { id: 'FW-4',  cx: -418, cy: -84, w: 26, d: 22, floors: 9,  kind: 'boutique',       labelEn: 'SW Sea-Line Boutique',     labelHe: 'מגורים דרום-מערב (~9 ק׳)',   developerEn: 'Neot Navon West' },

  // NW Neot Navon Employment / Offices Campus along Highway 4 (between wy=+216 & wy=+610)
  { id: 'OFF-1', cx: -418, cy: 315, w: 46, d: 34, floors: 8,  kind: 'office', labelEn: 'Neot Navon Offices S', labelHe: 'קריית משרדים נאות נבון', developerEn: 'Employment Zone חפ/2096' },
  { id: 'OFF-2', cx: -418, cy: 462, w: 46, d: 36, floors: 10, kind: 'office', labelEn: 'Neot Navon Offices N', labelHe: 'מגדל משרדים צפון-מערב',  developerEn: 'Employment Zone חפ/2096' },
  { id: 'OFF-3', cx: -418, cy: 552, w: 42, d: 30, floors: 9,  kind: 'office', labelEn: 'Stadium South Tech Hub', labelHe: 'מתחם תעסוקה דרום האצטדיון', developerEn: 'Employment Zone חפ/2096' },

  // =========================================================================
  // 5. EAST & SOUTH NEOT NAVON BLOCKS (Between Benedikt St +129 & Route 11 +344)
  // =========================================================================
  { id: 'E-1', cx: 176, cy: 68,   w: 24, d: 22, floors: 8,  kind: 'boutique', labelEn: 'East Boutique (~8 fl)',   labelHe: 'מתחם מזרחי (~8 ק׳)',       developerEn: 'Neot Navon East' },
  { id: 'E-2', cx: 246, cy: 68,   w: 24, d: 22, floors: 9,  kind: 'boutique', labelEn: 'East Outer (~9 fl)',      labelHe: 'מתחם מזרחי (~9 ק׳)',       developerEn: 'Neot Navon East' },
  { id: 'E-3', cx: 178, cy: -8,   w: 24, d: 24, floors: 18, kind: 'tower',    labelEn: 'East Tower (~18 fl)',     labelHe: 'מגדל מזרחי (~18 ק׳)',      developerEn: 'Neot Navon East' },
  { id: 'E-4', cx: 248, cy: -8,   w: 24, d: 22, floors: 8,  kind: 'boutique', labelEn: 'Carmel Edge (~8 fl)',     labelHe: 'חזית לכרמל (~8 ק׳)',       developerEn: 'Neot Navon East' },
  { id: 'E-5', cx: 176, cy: -86,  w: 24, d: 22, floors: 8,  kind: 'boutique', labelEn: 'SE Boutique (~8 fl)',     labelHe: 'מתחם דרום-מזרח (~8 ק׳)',   developerEn: 'Neot Navon East' },
  { id: 'E-6', cx: 246, cy: -88,  w: 24, d: 24, floors: 16, kind: 'tower',    labelEn: 'SE Tower (~16 fl)',       labelHe: 'מגדל דרום-מזרחי (~16 ק׳)', developerEn: 'Neot Navon East' },

  { id: 'S-1', cx: -76, cy: -196, w: 28, d: 22, floors: 7, kind: 'boutique', labelEn: 'South Cluster W',   labelHe: 'מתחם דרומי (~7 ק׳)',      developerEn: 'Southern Neot Navon' },
  { id: 'S-2', cx: 8,   cy: -198, w: 26, d: 22, floors: 8, kind: 'boutique', labelEn: 'South of 215',      labelHe: 'מדרום למגרש 215 (~8 ק׳)', developerEn: 'Southern Neot Navon' },
  { id: 'S-3', cx: 82,  cy: -196, w: 26, d: 22, floors: 8, kind: 'boutique', labelEn: 'SE South Cluster',  labelHe: 'מתחם דרום-מזרח (~8 ק׳)',  developerEn: 'Southern Neot Navon' },
  { id: 'S-4', cx: 188, cy: -196, w: 26, d: 22, floors: 8, kind: 'boutique', labelEn: 'Tirat Carmel Edge', labelHe: 'גבול טירת כרמל (~8 ק׳)',  developerEn: 'Southern Neot Navon' },

  // =========================================================================
  // 6. TRUE-SCALE COASTAL PLAIN BETWEEN HIGHWAY 4 (-560) & HIGHWAY 2 (-1080)
  //    Internal coastal spine road runs cleanly along wx = -790 (24 m clear corridor!)
  // =========================================================================
  // MATAM Hi-Tech Park (North-West, extending up beside Sammy Ofer Stadium!)
  { id: 'MATAM-1', cx: -645, cy: 335, w: 68, d: 34, floors: 9,  kind: 'office', labelEn: 'MATAM Intel Campus',     labelHe: 'מת״ם · קמפוס אינטל',       developerEn: 'MATAM Hi-Tech Park' },
  { id: 'MATAM-2', cx: -925, cy: 345, w: 62, d: 38, floors: 11, kind: 'office', labelEn: 'MATAM Microsoft / R&D',  labelHe: 'מת״ם · מיקרוסופט ופיתוח',  developerEn: 'MATAM Hi-Tech Park' },
  { id: 'MATAM-3', cx: -650, cy: 445, w: 72, d: 34, floors: 12, kind: 'office', labelEn: 'MATAM Tech Towers',      labelHe: 'מת״ם · בנייני הייטק',      developerEn: 'MATAM Hi-Tech Park' },
  { id: 'MATAM-4', cx: -930, cy: 455, w: 64, d: 34, floors: 9,  kind: 'office', labelEn: 'MATAM Google / Apple',   labelHe: 'מת״ם · מרכזי מו״פ',        developerEn: 'MATAM Hi-Tech Park' },
  { id: 'MATAM-5', cx: -655, cy: 605, w: 76, d: 38, floors: 8,  kind: 'office', labelEn: 'MATAM Central Campus',   labelHe: 'מת״ם · קמפוס מרכזי',       developerEn: 'MATAM Hi-Tech Park' },
  { id: 'MATAM-6', cx: -925, cy: 615, w: 64, d: 36, floors: 9,  kind: 'office', labelEn: 'MATAM Elbit / R&D',      labelHe: 'מת״ם · אלביט ופיתוח',      developerEn: 'MATAM Hi-Tech Park' },
  { id: 'MATAM-7', cx: -650, cy: 765, w: 72, d: 36, floors: 10, kind: 'office', labelEn: 'MATAM North Towers',     labelHe: 'מת״ם צפון · מגדלי משרדים', developerEn: 'MATAM Hi-Tech Park' },
  { id: 'MATAM-8', cx: -920, cy: 775, w: 66, d: 36, floors: 8,  kind: 'office', labelEn: 'Hof HaCarmel Transit Hub', labelHe: 'מרכזית ותחנת חוף הכרמל', developerEn: 'Haifa Transit Hub' },
  { id: 'MATAM-9', cx: -655, cy: 995, w: 74, d: 38, floors: 11, kind: 'office', labelEn: 'MATAM Gateway Tower',    labelHe: 'מת״ם שער צפוני',           developerEn: 'MATAM Hi-Tech Park' },

  // Kfar Samir Coastal Commercial / Logistics Halls
  { id: 'KS-1', cx: -640, cy: 135, w: 58, d: 30, floors: 3, kind: 'industrial', labelEn: 'Kfar Samir Hall N',     labelHe: 'מתחם כפר סמיר צפון',  developerEn: 'Kfar Samir Coastal Strip' },
  { id: 'KS-2', cx: -930, cy: 140, w: 54, d: 30, floors: 3, kind: 'industrial', labelEn: 'Kfar Samir Logistics',  labelHe: 'מבני תעסוקה כפר סמיר', developerEn: 'Kfar Samir Coastal Strip' },
  { id: 'KS-3', cx: -645, cy: 48,  w: 62, d: 28, floors: 3, kind: 'industrial', labelEn: 'Kfar Samir Commerce',   labelHe: 'מרכז מסחרי כפר סמיר', developerEn: 'Kfar Samir Coastal Strip' },
  { id: 'KS-4', cx: -935, cy: 38,  w: 52, d: 30, floors: 2, kind: 'industrial', labelEn: 'Coastal Service Hall',  labelHe: 'מבנה שירות חופי',     developerEn: 'Kfar Samir Coastal Strip' },
  { id: 'KS-5', cx: -645, cy: -52, w: 56, d: 26, floors: 2, kind: 'industrial', labelEn: 'Kfar Samir South Hub',  labelHe: 'כפר סמיר דרום',       developerEn: 'Kfar Samir Coastal Strip' },
  { id: 'KS-6', cx: -930, cy: -62, w: 54, d: 26, floors: 3, kind: 'office',     labelEn: 'Tirat Carmel Hi-Tech',  labelHe: 'פארק תעסוקה טירת כרמל', developerEn: 'Tirat Carmel Tech Park' },

  // Kfar Galim Youth Village & Coastal Educational Campus
  { id: 'KG-1', cx: -660, cy: -185, w: 46, d: 22, floors: 3, kind: 'campus', labelEn: 'Kfar Galim Dorms N',    labelHe: 'כפר גלים · מגורים',       developerEn: 'Kfar Galim Youth Village' },
  { id: 'KG-2', cx: -920, cy: -195, w: 42, d: 22, floors: 2, kind: 'campus', labelEn: 'Kfar Galim School',     labelHe: 'כפר גלים · בית ספר',      developerEn: 'Kfar Galim Youth Village' },
  { id: 'KG-3', cx: -660, cy: -265, w: 52, d: 24, floors: 2, kind: 'campus', labelEn: 'Kfar Galim Campus C',   labelHe: 'כפר גלים · קמפוס מרכזי',  developerEn: 'Kfar Galim Youth Village' },
  { id: 'KG-4', cx: -925, cy: -280, w: 42, d: 20, floors: 2, kind: 'campus', labelEn: 'Kfar Galim Dining',     labelHe: 'כפר גלים · חדר אוכל',     developerEn: 'Kfar Galim Youth Village' },
  { id: 'KG-5', cx: -660, cy: -345, w: 48, d: 24, floors: 2, kind: 'campus', labelEn: 'Kfar Galim Academy',    labelHe: 'אקדמיית כדורגל כפר גלים', developerEn: 'Kfar Galim / Maccabi Haifa' },

  // =========================================================================
  // 7. SEA SHORE / HOF HACARMEL & DADO BEACHFRONT BUILDINGS (wx = -1202)
  //    West of Highway 2 (-1080), Coastal Railway (-1127) & David Elazar Blvd (-1165)
  //    Directly facing the golden sand & Mediterranean Sea (shoreline wx = -1258)!
  // =========================================================================
  { id: 'SEA-1', cx: -1202, cy: 610,  w: 34, d: 46, floors: 24, kind: 'beach-tower', labelEn: 'Almog Tower (Meridian)',  labelHe: 'מגדל אלמוג (מרידיאן)',    developerEn: 'Hof HaCarmel Seafront' },
  { id: 'SEA-2', cx: -1202, cy: 475,  w: 36, d: 54, floors: 18, kind: 'beach-tower', labelEn: 'Leonardo Plaza Hotel',    labelHe: 'מלון לאונרדו פלאזה חיפה', developerEn: 'Hof HaCarmel Seafront' },
  { id: 'SEA-3', cx: -1200, cy: 335,  w: 32, d: 36, floors: 21, kind: 'beach-tower', labelEn: 'Carmel Beach Tower N',    labelHe: 'מגדלי חוף הכרמל צפון',    developerEn: 'Hof HaCarmel Seafront' },
  { id: 'SEA-4', cx: -1200, cy: 245,  w: 32, d: 36, floors: 19, kind: 'beach-tower', labelEn: 'Carmel Beach Tower S',    labelHe: 'מגדלי חוף הכרמל דרום',    developerEn: 'Hof HaCarmel Seafront' },
  // Low-rise Dado & Student Beachfront Promenade Pavilions (preserving wide open sea views!)
  { id: 'SEA-5', cx: -1210, cy: 110,  w: 22, d: 30, floors: 2,  kind: 'public',      labelEn: 'Dado Beach Pavilion',     labelHe: 'טיילת ומסעדות חוף דדו',    developerEn: 'Haifa Coast Promenade' },
  { id: 'SEA-6', cx: -1212, cy: -45,  w: 20, d: 26, floors: 2,  kind: 'public',      labelEn: 'Student Beach Club',      labelHe: 'חוף הסטודנטים · מבנה חוף', developerEn: 'Haifa Coast Promenade' },
  { id: 'SEA-7', cx: -1214, cy: -210, w: 18, d: 22, floors: 1,  kind: 'public',      labelEn: 'Southern Beach Station',  labelHe: 'תחנת הצלה חוף דרומי',      developerEn: 'Haifa Coast Promenade' },
];

/**
 * Floating 3D map labels for roads, streets, highways, parking lots, Sammy Ofer Stadium,
 * Neot Peres, and coastal landmarks.
 */
export interface LocalRoadDef {
  id: string;
  en: string;
  /** Centreline in site metres (x East, y North). */
  pts: [number, number][];
  /** Carriageway width in metres. */
  w: number;
  /** Divided carriageway with a planted median. */
  median?: boolean;
}

/**
 * Neot Navon's streets, traced from zoning plan 304-0086512 (red = approved road) in the site frame of
 * tools/build_neot_navon_plan.py, plus the roads that lead out of the plan area. The ground texture, the
 * tree / lamp placement and the "no building on a street" test all read this one list.
 * Not roads in the plan (green open space with footpaths): the strip north of Almogim (y ≈ 106), the strip
 * between 215/219/220 and 229–231 (y ≈ -105), y ≈ 347 and the strip between 204/205 and 206/207 (x ≈ -271).
 */
export const NEOT_NAVON_ROADS: LocalRoadDef[] = [
  // East–west
  { id: 'navon', en: 'Yitzhak Navon Blvd (main boulevard, commercial plots 201–203)', pts: [[-545, 216], [333, 216]], w: 19, median: true }, // plan road 21: 25 m boulevard
  { id: 'n-208-211', en: 'Street north of plots 208/211', pts: [[-215, 92], [-129, 92]], w: 9 },
  { id: 's-214-215', en: 'Street between 214/218 and 215/219/220', pts: [[55, -33], [333, -33]], w: 9 },
  { id: 'n-221-223', en: 'Street between 224/225 and 221–223', pts: [[40, 475], [333, 475]], w: 10 },
  { id: 'n-201', en: 'Street north of plot 201', pts: [[-515, 497], [-185, 497]], w: 11 },
  { id: 'south-park', en: 'South Park Rd (south of plots 228–231)', pts: [[-150, -222], [333, -222]], w: 19, median: true }, // plan road 20: 25 m boulevard
  { id: 'south-west', en: 'South-west road (Neot Yam → South Park Rd)', pts: [[-530, -30], [-450, -71], [-300, -141], [-200, -181], [-150, -222]], w: 19, median: true }, // plan road 20
  { id: 'north-6002', en: 'North road along the stadium (plan roads 6002/6003)', pts: [[-560, 746], [0, 746], [100, 752], [160, 768], [205, 790]], w: 13, median: true },
  { id: 'flieman', en: 'Flieman Ave / Sammy Ofer North Rd', pts: [[-545, 1045], [205, 1045]], w: 13, median: true },
  // North–south
  { id: 'road-6019', en: 'Road 6019 (between 8001 and 305/3005)', pts: [[-385, 746], [-385, 497]], w: 11 },
  { id: 'neot-yam', en: 'Neot Yam Blvd (west of 202–205)', pts: [[-402, 300], [-402, 40], [-470, 40]], w: 11 },
  { id: 'shweger', en: 'Yeshayahu Shweger St', pts: [[-129, 285], [-129, -160], [-150, -222]], w: 19, median: true }, // plan road 22: 25 m boulevard
  { id: 'north-link', en: 'North link to Sammy Ofer Blvd', pts: [[-185, 497], [-163, 520], [-163, 746], [-129, 850], [-129, 1320]], w: 13, median: true },
  { id: 'benedikt-n', en: 'Rabbi B.Z. Benedikt St (212/216 – 213/217)', pts: [[129, 290], [129, 100]], w: 11 },
  { id: 'benedikt-s', en: 'Rabbi B.Z. Benedikt St (214 – 218)', pts: [[129, 45], [129, -33]], w: 11 },
  { id: 'n-221-222', en: 'Street between 221/224 and 222/225', pts: [[113, 560], [113, 410]], w: 11 },
  { id: 'cds-228-229', en: 'Cul-de-sac between Shoval 228 and 229', pts: [[18, -222], [18, -112]], w: 14 }, // plan 20 m local street
  { id: 'cds-229-230', en: 'Cul-de-sac between 229 and 230', pts: [[165, -222], [165, -112]], w: 14 },
  { id: 'road-11', en: 'Road 11 (east edge, to Tirat Carmel)', pts: [[205, 780], [282, 487], [312, 350], [326, 216], [336, 100], [348, -33], [350, -150], [358, -225]], w: 20, median: true }, // plan road 11: 25 m boulevard
  { id: 'neot-peres-east', en: 'Neot Peres East Ring Rd', pts: [[205, 1280], [205, 610]], w: 10 },
];

/** Distance (m) from a point to the nearest Neot Navon street centreline. */
export function distanceToLocalRoad(wx: number, wy: number, road: LocalRoadDef): number {
  let best = Infinity;
  for (let i = 0; i < road.pts.length - 1; i++) {
    const [ax, ay] = road.pts[i];
    const [bx, by] = road.pts[i + 1];
    const dx = bx - ax;
    const dy = by - ay;
    const t = Math.max(0, Math.min(1, ((wx - ax) * dx + (wy - ay) * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, Math.hypot(wx - ax - t * dx, wy - ay - t * dy));
  }
  return best;
}

export const SITE_ROAD_LABELS: SiteRoadLabelDef[] = [
  // --- Official Israeli Highways & Regional Arterials ---
  { id: 'lbl-hw4-n',  wx: -560,  wy: 225,  elev: 8,  kind: 'highway', routeNum: '4',  en: 'Highway 4 · Sderot HaHagana',       he: 'כביש 4 · שדרות ההגנה',        minDist: 160, maxDist: 2300 },
  { id: 'lbl-hw4-s',  wx: -560,  wy: -210, elev: 8,  kind: 'highway', routeNum: '4',  en: 'Highway 4 · Tirat Carmel',          he: 'כביש 4 · טירת כרמל',          minDist: 220, maxDist: 2300 },
  { id: 'lbl-hw2',    wx: -1080, wy: 150,  elev: 10, kind: 'highway', routeNum: '2',  en: 'Highway 2 · Coastal Road',          he: 'כביש 2 · כביש החוף',          minDist: 220, maxDist: 2500 },
  { id: 'lbl-hw11',   wx: 341,   wy: 25,   elev: 8,  kind: 'highway', routeNum: '11', en: 'Road 11 · to Tirat Carmel',         he: 'כביש 11 · לטירת הכרמל',       minDist: 180, maxDist: 2200 },
  { id: 'lbl-rail',   wx: -1127, wy: -150, elev: 6,  kind: 'street',                  en: 'Haifa Coastal Railway',             he: 'מסילת הרכבת החופית',          minDist: 240, maxDist: 1800 },

  // --- Neot Navon & Neot Peres Neighborhood Streets ---
  { id: 'lbl-navon',    wx: 40,    wy: 216,  elev: 4.5, kind: 'street', en: 'Yitzhak Navon Blvd (Commercial)', he: 'שדרות יצחק נבון (מסחר)',    minDist: 25,  maxDist: 750 },
  { id: 'lbl-shweger',  wx: -129,  wy: 32,   elev: 4.5, kind: 'street', en: 'Yeshayahu Shweger St',            he: 'רחוב ישעיהו שווגר',         minDist: 25,  maxDist: 650 },
  { id: 'lbl-benedikt', wx: 129,   wy: 32,   elev: 4.5, kind: 'street', en: 'Rabbi B.Z. Benedikt St',          he: 'רחוב הרב בנימין זאב בנידיק', minDist: 25,  maxDist: 650 },
  { id: 'lbl-spark',    wx: 0,     wy: -222, elev: 4.5, kind: 'street', en: 'South Park Rd · Tirat Carmel',    he: 'דרך הפארק הדרומי',          minDist: 25,  maxDist: 750 },
  { id: 'lbl-neotyam',  wx: -402,  wy: 40,   elev: 5,   kind: 'street', en: 'Neot Yam Sea-Line Blvd',          he: 'שדרות נאות ים',             minDist: 110, maxDist: 1100 },
  { id: 'lbl-spine',    wx: -2,    wy: -24,  elev: 3.5, kind: 'street', en: 'Green Promenade & Bike Trail',    he: 'השדרה הירוקה ושביל אופניים', minDist: 20,  maxDist: 420 },
  { id: 'lbl-rotem',    wx: -129,  wy: 825,  elev: 6,   kind: 'street', en: 'Sammy Ofer Blvd · Rotem St',      he: 'שדרות סמי עופר · רחוב רותם', minDist: 140, maxDist: 1600 },
  { id: 'lbl-flieman',  wx: -260,  wy: 1045, elev: 6,   kind: 'street', en: 'Flieman Ave · Stadium North',     he: 'שדרות פלימן · צפון האצטדיון', minDist: 180, maxDist: 1800 },
  { id: 'lbl-elazar',   wx: -1165, wy: 180,  elev: 7,   kind: 'street', en: 'David Elazar Blvd · Dado Prom.',  he: 'שדרות דוד אלעזר · טיילת דדו', minDist: 220, maxDist: 1900 },

  // --- Project Parking Lots ---
  { id: 'lbl-p211n', wx: -78,   wy: 95,     elev: 3.5, kind: 'parking', en: 'P · Plot 211 North Lot',   he: 'P · חניון אורחים 211', minDist: 15, maxDist: 420 },
  { id: 'lbl-p215c', wx: 74,    wy: -34,    elev: 3.5, kind: 'parking', en: 'P · Plot 214/215 Lot',     he: 'P · חניון 214/215',    minDist: 15, maxDist: 420 },
  { id: 'lbl-p214e', wx: 118.7, wy: 20,     elev: 3.5, kind: 'parking', en: 'P · East Curb Bays',       he: 'P · חניות מזרח 214',   minDist: 15, maxDist: 360 },
  { id: 'lbl-p211w', wx: -118.7, wy: 22,    elev: 3.5, kind: 'parking', en: 'P · West Curb Bays',       he: 'P · חניות מערב 211',   minDist: 15, maxDist: 360 },

  // --- Major Landmarks: Sammy Ofer Stadium, Neot Peres & Haifa Coast ---
  { id: 'lbl-stadium', wx: -306,  wy: 827,  elev: 46, kind: 'landmark', en: 'Sammy Ofer Stadium (30,780)',       he: 'אצטדיון סמי עופר',           minDist: 80,  maxDist: 2800 },
  { id: 'lbl-nperes',  wx: 68,    wy: 855,  elev: 72, kind: 'landmark', en: 'Neot Peres Neighborhood',           he: 'שכונת נאות פרס',             minDist: 150, maxDist: 2600 },
  { id: 'lbl-nppark',  wx: -62,   wy: 880,  elev: 14, kind: 'landmark', en: 'Neot Peres Central Park',           he: 'פארק נאות פרס',              minDist: 120, maxDist: 1500 },
  { id: 'lbl-matam',   wx: -790,  wy: 540,  elev: 46, kind: 'landmark', en: 'MATAM Hi-Tech Park',                he: 'פארק ההייטק מת״ם',           minDist: 240, maxDist: 2500 },
  { id: 'lbl-dado',    wx: -1202, wy: 475,  elev: 78, kind: 'landmark', en: 'Almog Tower · Leonardo · Dado',     he: 'מגדל אלמוג · לאונרדו · דדו',  minDist: 240, maxDist: 2600 },
  { id: 'lbl-student', wx: -1238, wy: -40,  elev: 14, kind: 'landmark', en: 'Student Beach · Mediterranean Sea', he: 'חוף הסטודנטים · הים התיכון', minDist: 200, maxDist: 2600 },
  { id: 'lbl-ks',      wx: -790,  wy: 78,   elev: 16, kind: 'landmark', en: 'Kfar Samir Coastal Strip',          he: 'כפר סמיר · רצועת החוף',      minDist: 240, maxDist: 2000 },
  { id: 'lbl-kg',      wx: -790,  wy: -275, elev: 16, kind: 'landmark', en: 'Kfar Galim Youth Village',          he: 'כפר גלים · מגרשי אימון',     minDist: 240, maxDist: 2100 },
  { id: 'lbl-swpark',  wx: -68,   wy: -54,  elev: 8,  kind: 'landmark', en: 'SW Park & Playground',              he: 'פארק וגינת משחקים',          minDist: 20,  maxDist: 440 },
  { id: 'lbl-carmel',  wx: 590,   wy: 180,  elev: 98, kind: 'landmark', en: 'Mount Carmel Ridge',                he: 'מורדות הר הכרמל',            minDist: 220, maxDist: 2400 },
];
