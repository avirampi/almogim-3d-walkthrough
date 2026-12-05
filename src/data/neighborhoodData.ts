/**
 * Official neighborhood context, parking layout, street naming, and true 1:1 Haifa coastal
 * corridor intelligence for Shmurat Almogim / Neot Navon (נאות נבון / מבואות דרומיים חלק ב',
 * Haifa — Statutory Plan 304-0086512 / חפ/2096ב/1, ILA Tender חי/292/2021).
 *
 * Real-world geodetic origin (wx = 0, wy = 0):
 *   lat = 32.7755° N, lon = 34.9672° E (Plots 211 / 214 / 215 center, Neot Navon, Haifa)
 *   At 32.7755° N: 1° lat ≈ 110,900 m, 1° lon ≈ 93,590 m.
 *   • Highway 4 (lon 34.9625° E)        → wx ≈ -445 m
 *   • Highway 2 / Coastal Rd (34.9569°E) → wx ≈ -960 m
 *   • Coastal Railway (34.9564° E)       → wx ≈ -1010 m
 *   • Dado / Student Shoreline (34.9550) → wx ≈ -1140 m
 *   • Route 11 / Carmel Edge (34.9710°E) → wx ≈ +360 m
 */

export const SITE_GEO_ORIGIN = {
  lat: 32.7755,
  lon: 34.9672,
  metersPerDegLat: 110900,
  metersPerDegLon: 93590,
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

export type RoadLabelKind = 'highway' | 'street' | 'parking' | 'landmark';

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
    cx: -95,
    cy: 99,
    w: 78,
    d: 15.5,
    layout: 'double-ew',
    stalls: 52,
    accessibleStalls: 3,
    openSide: 'W',
    labelEn: 'P · Plot 211 North Lot',
    labelHe: 'P · חניון אורחים 211',
  },
  {
    id: 'park-214-215-central',
    plot: 215,
    cx: 94,
    cy: -34,
    w: 74,
    d: 15.5,
    layout: 'double-ew',
    stalls: 50,
    accessibleStalls: 3,
    openSide: 'EW',
    labelEn: 'P · Plot 214/215 Lot',
    labelHe: 'P · חניון 214/215',
  },
  {
    id: 'park-214-east-n',
    plot: 214,
    cx: 151.8,
    cy: 24,
    w: 5.6,
    d: 90,
    layout: 'single-ns',
    stalls: 32,
    accessibleStalls: 2,
    openSide: 'E',
    labelEn: 'P · East Curb Bays (N)',
    labelHe: 'P · חניות מזרח 214',
  },
  {
    id: 'park-214-east-s',
    plot: 215,
    cx: 151.8,
    cy: -70,
    w: 5.6,
    d: 48,
    layout: 'single-ns',
    stalls: 17,
    accessibleStalls: 2,
    openSide: 'E',
    labelEn: 'P · East Curb Bays (S)',
    labelHe: 'P · חניות מזרח 215',
  },
  {
    id: 'park-215-south',
    plot: 215,
    cx: 84,
    cy: -133.2,
    w: 94,
    d: 5.6,
    layout: 'single-ew',
    stalls: 34,
    accessibleStalls: 2,
    openSide: 'S',
    labelEn: 'P · Plot 215 South Bays',
    labelHe: 'P · חניות דרום 215',
  },
  {
    id: 'park-211-west',
    plot: 211,
    cx: -151.8,
    cy: 28,
    w: 5.6,
    d: 90,
    layout: 'single-ns',
    stalls: 32,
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
    cx: -89,
    cy: 80,
    w: 6.8,
    len: 15,
    descendDir: 'S',
    labelEn: 'Plot 211 Underground Garage',
    labelHe: 'כניסה לחניון תת-קרקעי 211',
  },
  {
    id: 'ramp-214',
    plot: 214,
    cx: 54,
    cy: -16,
    w: 6.8,
    len: 15,
    descendDir: 'N',
    labelEn: 'Plot 214 Underground Garage',
    labelHe: 'כניסה לחניון תת-קרקעי 214',
  },
  {
    id: 'ramp-215',
    plot: 215,
    cx: 24,
    cy: -54,
    w: 6.4,
    len: 14,
    descendDir: 'S',
    labelEn: 'Plot 215 Underground Garage',
    labelHe: 'כניסה לחניון תת-קרקעי 215',
  },
];

/**
 * Full 1:1 metre-scale 3D architectural context massing from Shmurat Almogim all the way west
 * to the real Mediterranean Sea shoreline (wx ≈ -1140 m), verified strictly clear of ALL streets,
 * roundabouts, highway corridors, and interchange ramps:
 *   - Neot Navon (wx = -410 .. +330): Plan חפ/2096ב/1 official neighborhood blocks
 *   - Highway 4 (wx = -445): 6-lane divided arterial
 *   - Coastal Plain (wx = -930 .. -475): MATAM Hi-Tech Park (NW), Kfar Samir Commerce/Logistics (W),
 *     Kfar Galim Youth Village & Football Pitches (SW)
 *   - Highway 2 / Coastal Road (wx = -960) & Haifa Coastal Railway (wx = -1010)
 *   - Sea Shore (wx = -1120 .. -1045): Hof HaCarmel / Dado Beach Towers (Almog Tower, Leonardo Plaza,
 *     Carmel Beach Towers) & Student Beach promenade pavilions facing the Mediterranean Sea!
 */
export const NEIGHBOR_CONTEXT_BLOCKS: NeighborContextBlock[] = [
  // =========================================================================
  // 1. NORTH NEOT NAVON: Commercial Boulevard + Central Park & School Campus
  // =========================================================================
  { id: 'N-1',  cx: -118, cy: 142, w: 28, d: 22, floors: 8,  kind: 'commercial-res', labelEn: 'Yitzhak Navon Blvd Retail+Res', labelHe: 'שדרות יצחק נבון · מסחר ומגורים', developerEn: 'Sela / Issta / Barel (Plot 210/212)' },
  { id: 'N-2',  cx: -70,  cy: 146, w: 26, d: 24, floors: 18, kind: 'tower',          labelEn: 'North Tower (~18 fl)',         labelHe: 'מגדל צפוני (~18 ק׳)',           developerEn: 'Sela / Issta / Barel' },
  { id: 'N-3',  cx: -22,  cy: 142, w: 28, d: 22, floors: 8,  kind: 'commercial-res', labelEn: 'North Blvd Retail+Res',        labelHe: 'שדרת מסחר ומגורים (צפון)',      developerEn: 'Sela / Issta / Barel' },
  { id: 'N-4',  cx: 34,   cy: 142, w: 28, d: 22, floors: 8,  kind: 'commercial-res', labelEn: 'North Blvd Retail+Res',        labelHe: 'שדרת מסחר ומגורים (צפון)',      developerEn: 'Sela / Issta / Barel (Plot 213)' },
  { id: 'N-5',  cx: 86,   cy: 146, w: 26, d: 26, floors: 20, kind: 'tower',          labelEn: 'NE Tower (~20 fl)',            labelHe: 'מגדל צפון-מזרחי (~20 ק׳)',      developerEn: 'Sela / Issta / Barel' },
  { id: 'N-6',  cx: 132,  cy: 142, w: 24, d: 22, floors: 8,  kind: 'commercial-res', labelEn: 'NE Blvd Retail+Res',           labelHe: 'שדרת מסחר צפון-מזרח',           developerEn: 'Neot Navon Neighbor' },

  // Second northern residential row + Health Clinic + Main School Campus (strictly clear of Shweger & Benedikt St!)
  { id: 'N-7',  cx: 38,   cy: 215, w: 26, d: 22, floors: 9,  kind: 'boutique', labelEn: 'North-Central Boutique', labelHe: 'בנייה מרקמית צפונית',      developerEn: 'Eshel / Shoval' },
  { id: 'N-8',  cx: 92,   cy: 220, w: 24, d: 24, floors: 22, kind: 'tower',    labelEn: 'North-Central Tower',    labelHe: 'מגדל צפון-מרכז (~22 ק׳)', developerEn: 'Shoval Touch / Eshel' },
  { id: 'N-9',  cx: 134,  cy: 215, w: 22, d: 22, floors: 8,  kind: 'boutique', labelEn: 'NE Residential Block',   labelHe: 'מתחם מגורים צפון-מזרח',    developerEn: 'Neot Navon' },
  { id: 'N-10', cx: -116, cy: 230, w: 32, d: 26, floors: 4,  kind: 'public',   labelEn: 'Health Clinic & Plaza',  labelHe: 'קופת חולים ומרכז מסחרי',   developerEn: 'Haifa Municipality' },
  { id: 'N-11', cx: -222, cy: 318, w: 54, d: 34, floors: 4,  kind: 'public',   labelEn: 'Neot Navon School Main', labelHe: 'בית-ספר שש-שנתי נאות נבון', developerEn: 'Haifa Municipality' },
  { id: 'N-12', cx: -118, cy: 318, w: 36, d: 42, floors: 3,  kind: 'public',   labelEn: 'School Sports Hall',     labelHe: 'אולם ספורט קריית חינוך',   developerEn: 'Haifa Municipality' },

  // =========================================================================
  // 2. IMMEDIATE WEST NEOT NAVON BLOCK (Between Shweger St -162 & Neot Yam Blvd -286)
  // =========================================================================
  { id: 'W-1',  cx: -198, cy: 76,   w: 26, d: 22, floors: 8,  kind: 'boutique',       labelEn: 'West Cluster N (~8 fl)',   labelHe: 'מתחם מערבי (~8 ק׳)',       developerEn: 'Eshel / Y.A. Alon' },
  { id: 'W-2',  cx: -248, cy: 76,   w: 24, d: 22, floors: 9,  kind: 'boutique',       labelEn: 'West Cluster NW (~9 fl)',  labelHe: 'מתחם צפון-מערב (~9 ק׳)',   developerEn: 'Eshel / Y.A. Alon' },
  { id: 'W-3',  cx: -200, cy: 14,   w: 25, d: 25, floors: 18, kind: 'tower',          labelEn: 'West Tower (~18 fl)',      labelHe: 'מגדל מערבי (~18 ק׳)',      developerEn: 'Eshel Sea & Cloud' },
  { id: 'W-4',  cx: -250, cy: 14,   w: 24, d: 22, floors: 8,  kind: 'boutique',       labelEn: 'West Courtyard (~8 fl)',   labelHe: 'מתחם מערבי (~8 ק׳)',       developerEn: 'Eshel Sea & Cloud' },
  { id: 'W-5',  cx: -198, cy: -48,  w: 26, d: 22, floors: 7,  kind: 'boutique',       labelEn: 'SW Residential (~7 fl)',   labelHe: 'מתחם דרום-מערב (~7 ק׳)',   developerEn: 'Shoval / Neot Navon' },
  { id: 'W-6',  cx: -248, cy: -48,  w: 24, d: 22, floors: 8,  kind: 'boutique',       labelEn: 'SW Residential (~8 fl)',   labelHe: 'מתחם דרום-מערב (~8 ק׳)',   developerEn: 'Shoval / Neot Navon' },
  { id: 'W-7',  cx: -204, cy: -108, w: 30, d: 22, floors: 3,  kind: 'public',         labelEn: 'Kindergartens & Youth',    labelHe: 'גני ילדים ומועדון נוער',   developerEn: 'Yefe Nof / Municipality' },
  { id: 'W-8',  cx: -252, cy: -112, w: 24, d: 22, floors: 3,  kind: 'public',         labelEn: 'Daycare & Synagogue',      labelHe: 'מעונות יום ובית כנסת',     developerEn: 'Haifa Municipality' },
  { id: 'W-9',  cx: -202, cy: 142,  w: 28, d: 22, floors: 8,  kind: 'commercial-res', labelEn: 'West Blvd Retail+Res',     labelHe: 'שדרת מסחר מערבית',         developerEn: 'Complex ג׳ / ד׳' },
  { id: 'W-10', cx: -250, cy: 144,  w: 24, d: 24, floors: 20, kind: 'tower',          labelEn: 'NW Blvd Tower (~20 fl)',   labelHe: 'מגדל שדרה מערבי (~20 ק׳)', developerEn: 'Complex ג׳ / ד׳' },

  // =========================================================================
  // 3. FAR-WEST NEOT NAVON SEA-LINE & OFFICES (Between Neot Yam Blvd -286 & Hwy 4 -445)
  // =========================================================================
  { id: 'FW-1',  cx: -326, cy: 146, w: 26, d: 22, floors: 10, kind: 'commercial-res', labelEn: 'Neot Yam Blvd Retail',     labelHe: 'שדרת נאות ים · מסחר',        developerEn: 'WZN Neot Yam' },
  { id: 'FW-2',  cx: -384, cy: 146, w: 26, d: 24, floors: 22, kind: 'tower',          labelEn: 'Neot Yam Sea Tower N',     labelHe: 'מגדל נאות ים צפוני (~22 ק׳)', developerEn: 'WZN Neot Yam' },
  { id: 'FW-3',  cx: -326, cy: 76,  w: 26, d: 22, floors: 9,  kind: 'commercial-res', labelEn: 'Sea-Line Boutique N',      labelHe: 'קו מערבי לים (~9 ק׳)',       developerEn: 'WZN Neot Yam' },
  { id: 'FW-4',  cx: -384, cy: 76,  w: 26, d: 24, floors: 21, kind: 'tower',          labelEn: 'Neot Yam Sea Tower C',     labelHe: 'מגדל קו ראשון לים (~21 ק׳)', developerEn: 'WZN Neot Yam' },
  { id: 'FW-5',  cx: -326, cy: 12,  w: 26, d: 22, floors: 9,  kind: 'commercial-res', labelEn: 'Sea-Line Boutique C',      labelHe: 'בנייה מרקמית מערבית',        developerEn: 'WZN / Eshel' },
  { id: 'FW-6',  cx: -384, cy: 12,  w: 25, d: 24, floors: 19, kind: 'tower',          labelEn: 'Neot Yam Sea Tower S',     labelHe: 'מגדל נאות ים דרומי (~19 ק׳)', developerEn: 'WZN / Eshel' },
  { id: 'FW-7',  cx: -326, cy: -52, w: 26, d: 22, floors: 8,  kind: 'boutique',       labelEn: 'SW Sea-Line Boutique',     labelHe: 'מגורים דרום-מערב (~8 ק׳)',   developerEn: 'Neot Navon West' },
  { id: 'FW-8',  cx: -384, cy: -52, w: 26, d: 24, floors: 16, kind: 'tower',          labelEn: 'SW Corner Tower (~16 fl)', labelHe: 'מגדל פינתי לכביש 4 (~16 ק׳)', developerEn: 'Neot Navon West' },

  // NW Neot Navon Employment / Offices Campus along Highway 4 (strictly between cross-streets wy=204 & wy=385)
  { id: 'OFF-1', cx: -384, cy: 250, w: 42, d: 28, floors: 8,  kind: 'office', labelEn: 'Neot Navon Offices S', labelHe: 'קריית משרדים נאות נבון', developerEn: 'Employment Zone חפ/2096' },
  { id: 'OFF-2', cx: -326, cy: 250, w: 32, d: 28, floors: 7,  kind: 'office', labelEn: 'Neot Navon Offices E', labelHe: 'מתחם תעסוקה נאות נבון',  developerEn: 'Employment Zone חפ/2096' },
  { id: 'OFF-3', cx: -384, cy: 332, w: 42, d: 34, floors: 10, kind: 'office', labelEn: 'Neot Navon Offices N', labelHe: 'מגדל משרדים צפון-מערב',  developerEn: 'Employment Zone חפ/2096' },
  { id: 'OFF-4', cx: -326, cy: 332, w: 32, d: 34, floors: 9,  kind: 'office', labelEn: 'Neot Navon Tech Hub',  labelHe: 'מתחם משרדים ותעסוקה',    developerEn: 'Employment Zone חפ/2096' },

  // =========================================================================
  // 4. EAST & SOUTH NEOT NAVON BLOCKS (Between Benedikt St +162 & Route 11 +360)
  // =========================================================================
  { id: 'E-1', cx: 198, cy: 70,   w: 24, d: 24, floors: 8,  kind: 'boutique', labelEn: 'East Boutique (~8 fl)',   labelHe: 'מתחם מזרחי (~8 ק׳)',       developerEn: 'Neot Navon East' },
  { id: 'E-2', cx: 254, cy: 70,   w: 24, d: 24, floors: 9,  kind: 'boutique', labelEn: 'East Outer (~9 fl)',      labelHe: 'מתחם מזרחי (~9 ק׳)',       developerEn: 'Neot Navon East' },
  { id: 'E-3', cx: 200, cy: 10,   w: 26, d: 26, floors: 18, kind: 'tower',    labelEn: 'East Tower (~18 fl)',     labelHe: 'מגדל מזרחי (~18 ק׳)',      developerEn: 'Neot Navon East' },
  { id: 'E-4', cx: 258, cy: 10,   w: 24, d: 24, floors: 8,  kind: 'boutique', labelEn: 'Carmel Edge (~8 fl)',     labelHe: 'חזית לכרמל (~8 ק׳)',       developerEn: 'Neot Navon East' },
  { id: 'E-5', cx: 198, cy: -48,  w: 24, d: 24, floors: 8,  kind: 'boutique', labelEn: 'SE Boutique (~8 fl)',     labelHe: 'מתחם דרום-מזרח (~8 ק׳)',   developerEn: 'Neot Navon East' },
  { id: 'E-6', cx: 256, cy: -52,  w: 24, d: 22, floors: 16, kind: 'tower',    labelEn: 'SE Tower (~16 fl)',       labelHe: 'מגדל דרום-מזרחי (~16 ק׳)', developerEn: 'Neot Navon East' },
  { id: 'E-7', cx: 198, cy: -102, w: 26, d: 22, floors: 7,  kind: 'boutique', labelEn: 'SE Cluster (~7 fl)',      labelHe: 'בנייה מרקמית (~7 ק׳)',     developerEn: 'Neot Navon East' },
  { id: 'E-8', cx: 256, cy: -104, w: 24, d: 22, floors: 8,  kind: 'boutique', labelEn: 'SE Carmel Row (~8 fl)',   labelHe: 'שורה מזרחית (~8 ק׳)',      developerEn: 'Neot Navon East' },

  { id: 'S-1', cx: -112, cy: -178, w: 28, d: 22, floors: 7, kind: 'boutique', labelEn: 'South Cluster W',   labelHe: 'מתחם דרומי (~7 ק׳)',      developerEn: 'Southern Neot Navon' },
  { id: 'S-2', cx: -48,  cy: -182, w: 26, d: 24, floors: 8, kind: 'boutique', labelEn: 'South Cluster C',   labelHe: 'מתחם דרומי (~8 ק׳)',      developerEn: 'Southern Neot Navon' },
  { id: 'S-3', cx: 36,   cy: -178, w: 28, d: 22, floors: 7, kind: 'boutique', labelEn: 'South of 215',      labelHe: 'מדרום למגרש 215 (~7 ק׳)', developerEn: 'Southern Neot Navon' },
  { id: 'S-4', cx: 102,  cy: -180, w: 26, d: 24, floors: 8, kind: 'boutique', labelEn: 'SE South Cluster',  labelHe: 'מתחם דרום-מזרח (~8 ק׳)',  developerEn: 'Southern Neot Navon' },
  { id: 'S-5', cx: 198,  cy: -180, w: 26, d: 22, floors: 8, kind: 'boutique', labelEn: 'Tirat Carmel Edge', labelHe: 'גבול טירת כרמל (~8 ק׳)',  developerEn: 'Southern Neot Navon' },

  // =========================================================================
  // 5. TRUE-SCALE COASTAL PLAIN BETWEEN HIGHWAY 4 (-445) & HIGHWAY 2 (-960)
  //    Internal coastal spine road runs cleanly along wx = -710 (24 m clear corridor!)
  //    • NW (wy = +240..+640): MATAM Hi-Tech Park (Intel, Microsoft, Apple, Google, Elbit)
  //    • W  (wy = -110..+190): Kfar Samir Commercial / Logistics & Tirat Carmel Tech Park
  //    • SW (wy = -520..-170): Kfar Galim Youth Village & Maccabi Haifa Football Academy
  // =========================================================================
  // MATAM Hi-Tech Park (East & West of wx = -710 spine)
  { id: 'MATAM-1', cx: -585, cy: 315, w: 68, d: 34, floors: 9,  kind: 'office', labelEn: 'MATAM Intel Campus',     labelHe: 'מת״ם · קמפוס אינטל',       developerEn: 'MATAM Hi-Tech Park' },
  { id: 'MATAM-2', cx: -820, cy: 325, w: 62, d: 38, floors: 11, kind: 'office', labelEn: 'MATAM Microsoft / R&D',  labelHe: 'מת״ם · מיקרוסופט ופיתוח',  developerEn: 'MATAM Hi-Tech Park' },
  { id: 'MATAM-3', cx: -590, cy: 420, w: 72, d: 34, floors: 12, kind: 'office', labelEn: 'MATAM Tech Towers N',    labelHe: 'מת״ם · בנייני הייטק',      developerEn: 'MATAM Hi-Tech Park' },
  { id: 'MATAM-4', cx: -825, cy: 430, w: 64, d: 34, floors: 9,  kind: 'office', labelEn: 'MATAM Google / Apple',   labelHe: 'מת״ם · מרכזי מו״פ',        developerEn: 'MATAM Hi-Tech Park' },
  { id: 'MATAM-5', cx: -600, cy: 555, w: 78, d: 38, floors: 7,  kind: 'office', labelEn: 'Hof HaCarmel Station',   labelHe: 'מרכזית ותחנת חוף הכרמל',   developerEn: 'Haifa Transit Hub' },
  { id: 'MATAM-6', cx: -815, cy: 555, w: 64, d: 36, floors: 8,  kind: 'office', labelEn: 'MATAM North / Elbit',    labelHe: 'מת״ם צפון · אלביט',        developerEn: 'MATAM Hi-Tech Park' },
  { id: 'MATAM-7', cx: -585, cy: 235, w: 58, d: 30, floors: 7,  kind: 'office', labelEn: 'MATAM South / SoMA',     labelHe: 'מת״ם דרום · משרדים',       developerEn: 'MATAM South' },

  // Kfar Samir Coastal Commercial / Logistics Halls (East & West of wx = -710 spine)
  { id: 'KS-1', cx: -575, cy: 135, w: 56, d: 30, floors: 3, kind: 'industrial', labelEn: 'Kfar Samir Hall N',     labelHe: 'מתחם כפר סמיר צפון',  developerEn: 'Kfar Samir Coastal Strip' },
  { id: 'KS-2', cx: -825, cy: 140, w: 54, d: 30, floors: 3, kind: 'industrial', labelEn: 'Kfar Samir Logistics',  labelHe: 'מבני תעסוקה כפר סמיר', developerEn: 'Kfar Samir Coastal Strip' },
  { id: 'KS-3', cx: -580, cy: 48,  w: 62, d: 28, floors: 3, kind: 'industrial', labelEn: 'Kfar Samir Commerce',   labelHe: 'מרכז מסחרי כפר סמיר', developerEn: 'Kfar Samir Coastal Strip' },
  { id: 'KS-4', cx: -830, cy: 38,  w: 52, d: 30, floors: 2, kind: 'industrial', labelEn: 'Coastal Service Hall',  labelHe: 'מבנה שירות חופי',     developerEn: 'Kfar Samir Coastal Strip' },
  { id: 'KS-5', cx: -585, cy: -48, w: 54, d: 26, floors: 2, kind: 'industrial', labelEn: 'Kfar Samir South Hub',  labelHe: 'כפר סמיר דרום',       developerEn: 'Kfar Samir Coastal Strip' },
  { id: 'KS-6', cx: -825, cy: -58, w: 52, d: 26, floors: 3, kind: 'office',     labelEn: 'Tirat Carmel Hi-Tech',  labelHe: 'פארק תעסוקה טירת כרמל', developerEn: 'Tirat Carmel Tech Park' },

  // Kfar Galim Youth Village & Coastal Educational Campus (strictly clear of wx = -710 spine)
  { id: 'KG-1', cx: -600, cy: -185, w: 46, d: 22, floors: 3, kind: 'campus', labelEn: 'Kfar Galim Dorms N',    labelHe: 'כפר גלים · מגורים',       developerEn: 'Kfar Galim Youth Village' },
  { id: 'KG-2', cx: -815, cy: -195, w: 42, d: 22, floors: 2, kind: 'campus', labelEn: 'Kfar Galim School',     labelHe: 'כפר גלים · בית ספר',      developerEn: 'Kfar Galim Youth Village' },
  { id: 'KG-3', cx: -600, cy: -265, w: 52, d: 24, floors: 2, kind: 'campus', labelEn: 'Kfar Galim Campus C',   labelHe: 'כפר גלים · קמפוס מרכזי',  developerEn: 'Kfar Galim Youth Village' },
  { id: 'KG-4', cx: -820, cy: -280, w: 42, d: 20, floors: 2, kind: 'campus', labelEn: 'Kfar Galim Dining',     labelHe: 'כפר גלים · חדר אוכל',     developerEn: 'Kfar Galim Youth Village' },
  { id: 'KG-5', cx: -600, cy: -345, w: 48, d: 24, floors: 2, kind: 'campus', labelEn: 'Kfar Galim Academy',    labelHe: 'אקדמיית כדורגל כפר גלים', developerEn: 'Kfar Galim / Maccabi Haifa' },

  // =========================================================================
  // 6. SEA SHORE / HOF HACARMEL & DADO BEACHFRONT BUILDINGS (wx = -1085)
  //    West of Highway 2 (-960), Coastal Railway (-1010) & David Elazar Blvd (-1045)
  //    Directly facing the golden sand & Mediterranean Sea (shoreline wx = -1140)!
  // =========================================================================
  { id: 'SEA-1', cx: -1082, cy: 525,  w: 34, d: 46, floors: 24, kind: 'beach-tower', labelEn: 'Almog Tower (Meridian)',  labelHe: 'מגדל אלמוג (מרידיאן)',    developerEn: 'Hof HaCarmel Seafront' },
  { id: 'SEA-2', cx: -1082, cy: 405,  w: 36, d: 54, floors: 18, kind: 'beach-tower', labelEn: 'Leonardo Plaza Hotel',    labelHe: 'מלון לאונרדו פלאזה חיפה', developerEn: 'Hof HaCarmel Seafront' },
  { id: 'SEA-3', cx: -1080, cy: 285,  w: 32, d: 36, floors: 21, kind: 'beach-tower', labelEn: 'Carmel Beach Tower N',    labelHe: 'מגדלי חוף הכרמל צפון',    developerEn: 'Hof HaCarmel Seafront' },
  { id: 'SEA-4', cx: -1080, cy: 205,  w: 32, d: 36, floors: 19, kind: 'beach-tower', labelEn: 'Carmel Beach Tower S',    labelHe: 'מגדלי חוף הכרמל דרום',    developerEn: 'Hof HaCarmel Seafront' },
  // Low-rise Dado & Student Beachfront Promenade Pavilions (preserving wide open sea views!)
  { id: 'SEA-5', cx: -1092, cy: 95,   w: 22, d: 30, floors: 2,  kind: 'public',      labelEn: 'Dado Beach Pavilion',     labelHe: 'טיילת ומסעדות חוף דדו',    developerEn: 'Haifa Coast Promenade' },
  { id: 'SEA-6', cx: -1094, cy: -45,  w: 20, d: 26, floors: 2,  kind: 'public',      labelEn: 'Student Beach Club',      labelHe: 'חוף הסטודנטים · מבנה חוף', developerEn: 'Haifa Coast Promenade' },
  { id: 'SEA-7', cx: -1096, cy: -210, w: 18, d: 22, floors: 1,  kind: 'public',      labelEn: 'Southern Beach Station',  labelHe: 'תחנת הצלה חוף דרומי',      developerEn: 'Haifa Coast Promenade' },
];

/**
 * Floating 3D map labels for roads, streets, highways, parking lots, and coastal landmarks.
 * Paired with screen-space priority collision avoidance so labels never overlap buildings or each other.
 */
export const SITE_ROAD_LABELS: SiteRoadLabelDef[] = [
  // --- Official Israeli Highways & Regional Arterials ---
  { id: 'lbl-hw4-n',  wx: -445,  wy: 225,  elev: 8,  kind: 'highway', routeNum: '4',  en: 'Highway 4 · Sderot HaHagana',       he: 'כביש 4 · שדרות ההגנה',        minDist: 160, maxDist: 1900 },
  { id: 'lbl-hw4-s',  wx: -445,  wy: -210, elev: 8,  kind: 'highway', routeNum: '4',  en: 'Highway 4 · Tirat Carmel',          he: 'כביש 4 · טירת כרמל',          minDist: 220, maxDist: 1900 },
  { id: 'lbl-hw2',    wx: -960,  wy: 130,  elev: 10, kind: 'highway', routeNum: '2',  en: 'Highway 2 · Coastal Road',          he: 'כביש 2 · כביש החוף',          minDist: 220, maxDist: 2100 },
  { id: 'lbl-hw11',   wx: 360,   wy: 25,   elev: 8,  kind: 'highway', routeNum: '11', en: 'Route 11 · Carmel Foothills',       he: 'כביש 11 · מורדות הכרמל',       minDist: 180, maxDist: 1800 },
  { id: 'lbl-rail',   wx: -1010, wy: -150, elev: 6,  kind: 'street',                  en: 'Haifa Coastal Railway',             he: 'מסילת הרכבת החופית',          minDist: 240, maxDist: 1600 },

  // --- Neot Navon Neighborhood Streets Surrounding Shmurat Almogim ---
  { id: 'lbl-navon',    wx: -2,    wy: 114,  elev: 4.5, kind: 'street', en: 'Yitzhak Navon Blvd (Commercial)', he: 'שדרות יצחק נבון (מסחר)',    minDist: 25,  maxDist: 700 },
  { id: 'lbl-shweger',  wx: -162,  wy: 32,   elev: 4.5, kind: 'street', en: 'Yeshayahu Shweger St',            he: 'רחוב ישעיהו שווגר',         minDist: 25,  maxDist: 620 },
  { id: 'lbl-benedikt', wx: 162,   wy: 32,   elev: 4.5, kind: 'street', en: 'Rabbi B.Z. Benedikt St',          he: 'רחוב הרב בנימין זאב בנידיק', minDist: 25,  maxDist: 620 },
  { id: 'lbl-spark',    wx: 0,     wy: -144, elev: 4.5, kind: 'street', en: 'South Park Rd · Tirat Carmel',    he: 'דרך הפארק הדרומי',          minDist: 25,  maxDist: 700 },
  { id: 'lbl-neotyam',  wx: -286,  wy: 40,   elev: 5,   kind: 'street', en: 'Neot Yam Sea-Line Blvd',          he: 'שדרות נאות ים',             minDist: 110, maxDist: 950 },
  { id: 'lbl-spine',    wx: -2,    wy: -24,  elev: 3.5, kind: 'street', en: 'Green Promenade & Bike Trail',    he: 'השדרה הירוקה ושביל אופניים', minDist: 20,  maxDist: 420 },
  { id: 'lbl-elazar',   wx: -1045, wy: 160,  elev: 7,   kind: 'street', en: 'David Elazar Blvd · Dado Prom.',  he: 'שדרות דוד אלעזר · טיילת דדו', minDist: 220, maxDist: 1700 },

  // --- Project Parking Lots ---
  { id: 'lbl-p211n', wx: -95,   wy: 99,    elev: 3.5, kind: 'parking', en: 'P · Plot 211 North Lot',   he: 'P · חניון אורחים 211', minDist: 15, maxDist: 430 },
  { id: 'lbl-p215c', wx: 94,    wy: -34,   elev: 3.5, kind: 'parking', en: 'P · Plot 214/215 Lot',     he: 'P · חניון 214/215',    minDist: 15, maxDist: 430 },
  { id: 'lbl-p214e', wx: 151.8, wy: 24,    elev: 3.5, kind: 'parking', en: 'P · East Curb Bays',       he: 'P · חניות מזרח 214',   minDist: 15, maxDist: 360 },
  { id: 'lbl-p215s', wx: 84,    wy: -133,  elev: 3.5, kind: 'parking', en: 'P · Plot 215 South Bays',  he: 'P · חניות דרום 215',   minDist: 15, maxDist: 380 },
  { id: 'lbl-p211w', wx: -151.8, wy: 28,   elev: 3.5, kind: 'parking', en: 'P · West Curb Bays',       he: 'P · חניות מערב 211',   minDist: 15, maxDist: 360 },

  // --- Coastal & Regional Landmarks (True 1:1 Scale to the Sea Shore) ---
  { id: 'lbl-matam',   wx: -705,  wy: 410,  elev: 44, kind: 'landmark', en: 'MATAM Hi-Tech Park',                he: 'פארק ההייטק מת״ם',           minDist: 240, maxDist: 2100 },
  { id: 'lbl-dado',    wx: -1082, wy: 405,  elev: 78, kind: 'landmark', en: 'Almog Tower · Leonardo · Dado',     he: 'מגדל אלמוג · לאונרדו · דדו',  minDist: 240, maxDist: 2200 },
  { id: 'lbl-student', wx: -1120, wy: -40,  elev: 14, kind: 'landmark', en: 'Student Beach · Mediterranean Sea', he: 'חוף הסטודנטים · הים התיכון', minDist: 200, maxDist: 2200 },
  { id: 'lbl-ks',      wx: -705,  wy: 78,   elev: 16, kind: 'landmark', en: 'Kfar Samir Coastal Strip',          he: 'כפר סמיר · רצועת החוף',      minDist: 240, maxDist: 1800 },
  { id: 'lbl-kg',      wx: -705,  wy: -275, elev: 16, kind: 'landmark', en: 'Kfar Galim Youth Village',          he: 'כפר גלים · מגרשי אימון',     minDist: 240, maxDist: 1900 },
  { id: 'lbl-school',  wx: -175,  wy: 318,  elev: 20, kind: 'landmark', en: 'Neot Navon School Campus',          he: 'קריית חינוך נאות נבון',      minDist: 150, maxDist: 1200 },
  { id: 'lbl-swpark',  wx: -88,   wy: -86,  elev: 8,  kind: 'landmark', en: 'SW Park & Playground',              he: 'פארק וגינת משחקים',          minDist: 20,  maxDist: 440 },
  { id: 'lbl-carmel',  wx: 620,   wy: 30,   elev: 98, kind: 'landmark', en: 'Mount Carmel Ridge',                he: 'מורדות הר הכרמל',            minDist: 220, maxDist: 2000 },
];
