/**
 * Official neighborhood context & land-ownership intelligence for Neot Navon (נאות נבון /
 * מבואות דרומיים חלק ב', Haifa — Statutory Plan 304-0086512 / חפ/2096ב/1, ILA Tender חי/292/2021).
 */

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

export interface NeighborContextBlock {
  id: string;
  /** Center (x East, y North) in Shmurat Almogim site metres. */
  cx: number;
  cy: number;
  /** Footprint width (East-West) and depth (North-South) in metres. */
  w: number;
  d: number;
  floors: number;
  kind: 'commercial-res' | 'tower' | 'boutique' | 'public';
  labelEn: string;
  labelHe: string;
  developerEn: string;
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
 * Schematic 3D neighboring building massing envelopes surrounding Plots 211, 214, and 215,
 * positioned directly from the official Neot Navon neighborhood masterplan (מפת שכונה)
 * and Plan 304-0086512 / Tender חי/292/2021 heights (illustrative context massing —
 * helps winners visualize street enclosures, commercial avenue, and nearby heights).
 */
export const NEIGHBOR_CONTEXT_BLOCKS: NeighborContextBlock[] = [
  // NORTH: Commercial-base residential boulevard (Plots 210 / 212 / 213 — Sela / Issta / Barel)
  { id: 'N-1', cx: -115, cy: 140, w: 28, d: 22, floors: 8,  kind: 'commercial-res', labelEn: 'North Blvd (Retail + Res)', labelHe: 'שדרת מסחר ומגורים (צפון)', developerEn: 'Sela / Issta / Barel (Plot 210/212)' },
  { id: 'N-2', cx: -68,  cy: 142, w: 26, d: 24, floors: 18, kind: 'tower',          labelEn: 'North Tower (~18 fl)',      labelHe: 'מגדל צפוני (~18 ק׳)',     developerEn: 'Sela / Issta / Barel' },
  { id: 'N-3', cx: -22,  cy: 140, w: 28, d: 22, floors: 8,  kind: 'commercial-res', labelEn: 'North Blvd (Retail + Res)', labelHe: 'שדרת מסחר ומגורים (צפון)', developerEn: 'Sela / Issta / Barel' },
  { id: 'N-4', cx: 32,   cy: 140, w: 28, d: 22, floors: 8,  kind: 'commercial-res', labelEn: 'North Blvd (Retail + Res)', labelHe: 'שדרת מסחר ומגורים (צפון)', developerEn: 'Sela / Issta / Barel (Plot 213)' },
  { id: 'N-5', cx: 82,   cy: 144, w: 26, d: 26, floors: 20, kind: 'tower',          labelEn: 'NE Tower (~20 fl)',         labelHe: 'מגדל צפון-מזרחי (~20 ק׳)', developerEn: 'Sela / Issta / Barel' },
  { id: 'N-6', cx: 130,  cy: 140, w: 26, d: 22, floors: 8,  kind: 'commercial-res', labelEn: 'NE Blvd (Retail + Res)',    labelHe: 'שדרת מסחר צפון-מזרח',      developerEn: 'Neot Navon Neighbor' },

  // WEST: Across the North-South collector road (toward Highway 4 & Sea)
  { id: 'W-1', cx: -192, cy: 62,  w: 26, d: 24, floors: 8,  kind: 'boutique', labelEn: 'West Cluster (~8 fl)',   labelHe: 'מתחם מערבי (~8 ק׳)',    developerEn: 'Neighboring Plot (West)' },
  { id: 'W-2', cx: -195, cy: 6,   w: 24, d: 26, floors: 18, kind: 'tower',    labelEn: 'West Tower (~18 fl)',    labelHe: 'מגדל מערבי (~18 ק׳)',   developerEn: 'Neighboring Plot (West)' },
  { id: 'W-3', cx: -192, cy: -52, w: 26, d: 22, floors: 7,  kind: 'boutique', labelEn: 'SW Cluster (~7 fl)',     labelHe: 'מתחם דרום-מערב (~7 ק׳)', developerEn: 'Neighboring Plot (West)' },
  { id: 'W-4', cx: -198, cy: -115, w: 30, d: 24, floors: 3, kind: 'public',   labelEn: 'Kindergarten / Youth',   labelHe: 'גני ילדים / מועדון נוער', developerEn: 'Yefe Nof / Municipality' },

  // EAST: Adjacent residential plots toward Mount Carmel Ridge
  { id: 'E-1', cx: 192,  cy: 68,  w: 24, d: 24, floors: 8,  kind: 'boutique', labelEn: 'East Boutique (~8 fl)',  labelHe: 'מתחם מזרחי (~8 ק׳)',    developerEn: 'Neighboring Plot (East)' },
  { id: 'E-2', cx: 196,  cy: 10,  w: 26, d: 26, floors: 18, kind: 'tower',    labelEn: 'East Tower (~18 fl)',    labelHe: 'מגדל מזרחי (~18 ק׳)',   developerEn: 'Neighboring Plot (East)' },
  { id: 'E-3', cx: 192,  cy: -48, w: 24, d: 24, floors: 8,  kind: 'boutique', labelEn: 'SE Boutique (~8 fl)',    labelHe: 'מתחם דרום-מזרח (~8 ק׳)', developerEn: 'Neighboring Plot (East)' },
  { id: 'E-4', cx: 192,  cy: -102, w: 26, d: 22, floors: 7, kind: 'boutique', labelEn: 'SE Cluster (~7 fl)',     labelHe: 'בנייה מרקמית (~7 ק׳)',   developerEn: 'Neighboring Plot (East)' },

  // SOUTH: Across the southern road below SW Park & Plot 215
  { id: 'S-1', cx: -108, cy: -168, w: 28, d: 22, floors: 7, kind: 'boutique', labelEn: 'South Cluster (~7 fl)',  labelHe: 'מתחם דרומי (~7 ק׳)',    developerEn: 'Neighboring Plot (South)' },
  { id: 'S-2', cx: -48,  cy: -172, w: 26, d: 24, floors: 8, kind: 'boutique', labelEn: 'South Cluster (~8 fl)',  labelHe: 'מתחם דרומי (~8 ק׳)',    developerEn: 'Neighboring Plot (South)' },
  { id: 'S-3', cx: 36,   cy: -170, w: 28, d: 22, floors: 7, kind: 'boutique', labelEn: 'South of 215 (~7 fl)',   labelHe: 'מדרום למגרש 215 (~7 ק׳)', developerEn: 'Neighboring Plot (South)' },
  { id: 'S-4', cx: 98,   cy: -172, w: 26, d: 24, floors: 8, kind: 'boutique', labelEn: 'SE South Cluster (~8 fl)', labelHe: 'מתחם דרום-מזרח (~8 ק׳)', developerEn: 'Neighboring Plot (South)' },
];
