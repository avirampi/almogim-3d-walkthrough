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
    distEn: '~2–4 min access · South / East',
    distHe: 'גישה מהירה כ-2–4 דק׳ · דרום / מזרח',
    noteEn: 'Fast exit south toward Tel Aviv; consider road noise on lower south/west facades.',
    noteHe: 'יציאה מהירה דרומה ולמנהרות; שימו לב לקרבה לכביש בקומות נמוכות.',
  },
  {
    icon: '🌲',
    en: 'Mount Carmel Ridge & Neighborhood Parks',
    he: 'שיפולי הכרמל ופארקים שכונתיים (שצ"פ)',
    distEn: 'East & internal green strips',
    distHe: 'מזרח ושטחים ירוקים במתחם',
    noteEn: 'Cool morning sun and green views on East-facing stacks; quieter internal courtyards.',
    noteHe: 'שמש בוקר נעימה ונוף ירוק לכיוון מזרח; חזיתות פנימיות שקטות יותר.',
  },
  {
    icon: '📋',
    en: 'Lottery #2181 Official Target-Price Facts',
    he: 'נתוני הגרלה 2181 (מחיר מטרה)',
    distEn: 'Plots 211, 214, 215 · 324 target units',
    distHe: 'מגרשים 211, 214, 215 · 324 דירות מטרה',
    noteEn: 'Base price ₪15,460.36/m² incl. VAT (before indexation). Every unit in the ג-4 table includes 2 underground parking spots + storage.',
    noteHe: 'מחיר בסיס ₪15,460.36 למ"ר כולל מע"מ (ללא הצמדה). כל דירה בטבלת ג-4 כוללת 2 חניות תת-קרקעיות ומחסן.',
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
          {/* Interactive OpenStreetMap centered on Mevo'ot Haifa / Shmurat Almogim */}
          <div className="rounded-xl overflow-hidden border border-white/15 bg-slate-900 h-56 sm:h-64">
            <iframe
              title="Shmurat Almogim Haifa Neighborhood Map"
              className="w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              src="https://www.openstreetmap.org/export/embed.html?bbox=34.950%2C32.765%2C35.015%2C32.805&layer=mapnik&marker=32.785%2C34.985"
            />
          </div>

          {/* Surrounding landmarks & buyer considerations */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {LANDMARKS.map((item) => (
              <div
                key={item.en}
                className="bg-white/5 border border-white/10 rounded-xl p-3 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-bold text-white">
                    {item.icon} {lang === 'he' ? item.he : item.en}
                  </div>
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
                    <b>בנו רשימת גיבוי של 30–50 דירות:</b> במיקום 249 מתוך 325 יישארו כ-76 דירות מחיר מטרה — השתמשו ברשימת העדיפויות (A/B/C) וסמנו דירות שנבחרו בזמן אמת.
                  </li>
                  <li>
                    <b>בדקו קו ראייה והסתרה:</b> קומה 4–5 בבניין פנימי עם מרחק &gt;30 מ׳ או מעל גג הבניין ממול מרגישה פתוחה ומוארת בהרבה מקומה נמוכה מול קיר קרוב.
                  </li>
                  <li>
                    <b>מחסן גדול ומרפסת רחבה:</b> לכל הדירות בפרויקט 2 חניות, אך חלק מהדירות כוללות מחסן &gt;8 מ"ר או מרפסת &gt;30 מ"ר — יתרון אדיר בערך עתידי.
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <b>Prepare 30–50 ranked backups:</b> At pick #249 of 325, ~76 target-price apartments remain — organize Tiers A/B/C in your Wishlist and check off taken units live.
                  </li>
                  <li>
                    <b>Check balcony line-of-sight:</b> A mid-floor unit that clears the facing roof (or has &gt;30 m clearance) feels far brighter and more private than a lower floor facing a close facade.
                  </li>
                  <li>
                    <b>Watch for hidden value:</b> All apartments include 2 underground parking spots, while select 3–5 room units also come with &gt;8 m² storage or &gt;30 m² balconies — big resale & daily-life boosters.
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
