import { NEIGHBOR_DEVELOPERS } from '../data/neighborhoodData';
import { t, type Lang } from '../domain/i18n';

interface NeighborhoodModalProps {
  open: boolean;
  lang: Lang;
  onClose: () => void;
}

const LANDMARKS = [
  {
    icon: '🏖️',
    en: 'Dado Beach & Hof HaCarmel Coast',
    he: 'חוף דדו ורצועת חוף הכרמל',
    distEn: '~5 min drive · West',
    distHe: 'כ-5 דק׳ נסיעה · מערב',
    noteEn: 'Prevailing west sea breeze & golden sunsets for W/NW-facing balconies.',
    noteHe: 'בריזת ים מערבית ושקיעות לדירות עם כיוון מערב / צפון-מערב.',
  },
  {
    icon: '🚆',
    en: 'Hof HaCarmel Train & Central Bus Station',
    he: 'תחנת רכבת חוף הכרמל ומרכזית חוף הכרמל',
    distEn: '~6 min drive · North',
    distHe: 'כ-6 דק׳ נסיעה · צפון',
    noteEn: 'Direct rail to Tel Aviv (~55 min), Metronit rapid transit, and intercity buses.',
    noteHe: 'רכבת ישירה לתל אביב, מטרונית ותחבורה בין-עירונית.',
  },
  {
    icon: '💻',
    en: 'MATAM Hi-Tech Park',
    he: 'פארק ההייטק מת"ם',
    distEn: '~5 min drive · North',
    distHe: 'כ-5 דק׳ נסיעה · צפון',
    noteEn: 'Major Haifa tech employment hub (Google, Intel, Microsoft, Apple, Amazon).',
    noteHe: 'מרכז התעסוקה הגדול בחיפה (אינטל, מיקרוסופט, אפל, גוגל, אמזון).',
  },
  {
    icon: '🛣️',
    en: 'Highway 4, Highway 2 & Carmel Tunnels',
    he: 'כביש 4, כביש 2 ומנהרות הכרמל',
    distEn: '~2–4 min access · South / West',
    distHe: 'גישה מהירה כ-2–4 דק׳ · דרום / מערב',
    noteEn: 'Fast exit south toward Tel Aviv; consider road noise on westernmost edges.',
    noteHe: 'יציאה מהירה דרומה ולמנהרות; שימו לב לקרבה לכביש בחזיתות מערביות נמוכות.',
  },
  {
    icon: '🌳',
    en: 'SW Neighborhood Park & N–S Green Promenade',
    he: 'פארק שכונתי מדרום-מערב ושדרה ירוקה',
    distEn: 'Directly bordering B2, C3, B4 & between Plots 211/214',
    distHe: 'גובל ישירות ב-B2, C3, B4 ובין מגרשים 211/214',
    noteEn: 'Shade-sail playground, outdoor fitness zone, and red bike lane right outside the buildings.',
    noteHe: 'גינת משחקים מוצללת, מתחם כושר ושביל אופניים אדום ממש מתחת לבניינים.',
  },
  {
    icon: '📋',
    en: 'Statutory Plan 304-0086512 (חפ/2096ב/1)',
    he: 'תב״ע 304-0086512 (חפ/2096ב/1 · נאות נבון)',
    distEn: 'Plots 211, 214, 215 · 324 target units · ₪15,460/m² base',
    distHe: 'מגרשים 211, 214, 215 · 324 דירות מטרה · ₪15,460 למ"ר בסיס',
    noteEn: 'Every unit in the ג-4 declaration includes 2 underground parking spots + storage.',
    noteHe: 'כל דירה בטבלת ג-4 כוללת 2 חניות תת-קרקעיות ומחסן.',
  },
];

export function NeighborhoodModal({ open, lang, onClose }: NeighborhoodModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-label={t(lang, 'surroundingsTitle')}
      className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-slate-950/65 backdrop-blur-sm p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="glass w-full max-w-4xl max-h-[88dvh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-2 px-4 sm:px-5 py-3.5 border-b border-white/10">
          <div>
            <h2 className="text-base font-bold">🗺 {t(lang, 'surroundingsTitle')}</h2>
            <p className="text-xs text-slate-400">{t(lang, 'surroundingsSub')}</p>
          </div>
          <button type="button" onClick={onClose} className="btn !py-1.5 text-xs shrink-0">
            ✕ {t(lang, 'close')}
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto custom-scroll space-y-4">
          {/* Interactive OpenStreetMap centered on Neot Navon / Shmurat Almogim */}
          <div className="rounded-xl overflow-hidden border border-white/15 bg-slate-900 h-52 sm:h-60">
            <iframe
              title="Shmurat Almogim Haifa Neighborhood Map"
              className="w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              src="https://www.openstreetmap.org/export/embed.html?bbox=34.950%2C32.765%2C35.015%2C32.805&layer=mapnik&marker=32.785%2C34.985"
            />
          </div>

          {/* Surrounding Constructors, Land Ownership & Future Plans (Neot Navon · Plan 304-0086512) */}
          <div className="space-y-2">
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-amber-300">
                🏗️{' '}
                {lang === 'he'
                  ? 'יזמים, בעלויות קרקע ותוכניות שכנות בשכונת נאות נבון (תב״ע 304-0086512 · מכרז חי/292/2021)'
                  : 'Neighboring Constructors, Land Ownership & Plans (Neot Navon · Plan 304-0086512 · Tender חי/292/2021)'}
              </h3>
              <p className="text-[11px] text-slate-400">
                {lang === 'he'
                  ? 'זוכי רמ״י והפרויקטים המתוכננים סביב מגרשים 211, 214 ו-215 — להערכת הסתרת נוף, גובה מגדלים עתידיים ומסחר שכונתי.'
                  : 'Verified ILA tender winners & planned developments surrounding Plots 211, 214, and 215 — use this to anticipate nearby tower heights, commercial boulevards, and open park edges.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {NEIGHBOR_DEVELOPERS.map((dev) => (
                <div
                  key={dev.id}
                  className={`rounded-xl p-3 border space-y-1 ${
                    dev.isSelf ? 'bg-amber-400/10 border-amber-400/40' : 'bg-white/5 border-white/10'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-xs font-bold text-white leading-snug">
                      {lang === 'he' ? dev.developerHe : dev.developerEn}
                    </div>
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-white/10 text-sky-200 shrink-0">
                      {dev.units}
                    </span>
                  </div>
                  <div className="text-[11px] font-semibold text-amber-300">
                    {lang === 'he' ? dev.projectHe : dev.projectEn}
                  </div>
                  <div className="text-[10.5px] text-slate-300">
                    {lang === 'he' ? dev.tenderPlotsHe : dev.tenderPlotsEn}
                  </div>
                  <div className="text-[10.5px] text-emerald-300">
                    {lang === 'he' ? dev.heightsHe : dev.heightsEn}
                  </div>
                  <div className="text-[10.5px] text-slate-400 leading-snug">
                    {lang === 'he' ? dev.relationHe : dev.relationEn} ·{' '}
                    {lang === 'he' ? dev.statusHe : dev.statusEn}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Surrounding landmarks & buyer considerations */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {LANDMARKS.map((item) => (
              <div key={item.en} className="bg-white/5 border border-white/10 rounded-xl p-3 space-y-1">
                <div className="text-xs font-bold text-white">
                  {item.icon} {lang === 'he' ? item.he : item.en}
                </div>
                <div className="text-[11px] font-semibold text-amber-300">
                  {lang === 'he' ? item.distHe : item.distEn}
                </div>
                <p className="text-[11px] text-slate-300 leading-snug">
                  {lang === 'he' ? item.noteHe : item.noteEn}
                </p>
              </div>
            ))}
          </div>

          {/* Quick orientation cheat-sheet for Haifa */}
          <div className="bg-sky-500/10 border border-sky-400/25 rounded-xl p-3.5 text-xs space-y-1.5">
            <div className="font-bold text-sky-200">
              {lang === 'he'
                ? '💡 טיפים לבחירת כיוון וקומה בשמורת אלמוגים (במיוחד למיקום #249/325)'
                : '💡 Practical Choosing-Day Tips for Shmurat Almogim (Especially Around #249 / 325)'}
            </div>
            <ul className="list-disc ps-4 space-y-1 text-[11px] text-slate-200 leading-relaxed">
              {lang === 'he' ? (
                <>
                  <li>
                    <b>בנו רשימת גיבוי של 30–50 דירות:</b> במיקום 249 מתוך 325 יישארו כ-76 דירות מחיר מטרה —
                    השתמשו ברשימת העדיפויות (A/B/C) וסמנו דירות שנבחרו בזמן אמת.
                  </li>
                  <li>
                    <b>חזיתות פתוחות לפארק:</b> דרום B2/C3/B4 פונה ישירות לגינת המשחקים ומתחם הכושר (שצ״פ ירוק
                    ללא בנייה ממול!), והשדרה הירוקה מפרידה בין מגרש 211 ל-214.
                  </li>
                  <li>
                    <b>בנייה שכנה מצפון:</b> מצפון ל-A1/B6/B12/A7 מתוכננת שדרת מסחר ומגורים (מתחם ב׳ של
                    סלע/איסתא/בראל) עם מגדלים — קומות גבוהות יותר נהנות מאור ופרטיות עדיפים.
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <b>Prepare 30–50 ranked backups:</b> At pick #249 of 325, ~76 target-price apartments
                    remain — organize Tiers A/B/C in your Wishlist and check off taken units live.
                  </li>
                  <li>
                    <b>Protected park frontages:</b> South-facing stacks in B2, C3, and B4 overlook the SW
                    municipal park (playground + fitness zone), while the green spine separates Plots 211 and
                    214.
                  </li>
                  <li>
                    <b>Watch future North neighbors:</b> Directly north of A1/B6/B12/A7 sits Complex ב׳ (Sela
                    / Issta / Barel) with commercial boulevards and 18–20 floor towers — toggle Neighbors in
                    3D to check sightlines.
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
