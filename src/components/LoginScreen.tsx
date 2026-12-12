import { useEffect, useState, type FormEvent } from 'react';
import type { Lang } from '../domain/i18n';
import { sendSignInLink } from '../services/cloudSync';

interface LoginScreenProps {
  lang: Lang;
  onToggleLang: () => void;
  /** True while the saved session is being checked: show a spinner instead of the form. */
  checking: boolean;
  /** Error from restoring the session, if any. */
  error: string | null;
}

const TEXT = {
  en: {
    title: 'Shmurat Almogim',
    sub: '3D walkthrough & apartment explorer',
    kicker: 'Lottery #2181 · Mechir Matara · Neot Navon, Haifa',
    headline: 'Choose your apartment with confidence',
    lede: 'Explore all 406 apartments in 15 buildings, shortlist your favourites and be ready on choosing day.',
    points: [
      'Live list of every apartment with filters, ₪/m² and match score',
      'Walk through each apartment in 3D, with sun hours and views',
      'Your shortlist, budget and marks sync across your devices',
    ],
    signIn: 'Sign in',
    intro: 'No password needed. We email you a one-time link.',
    email: 'Email address',
    trust: 'Only approved lottery winners can use the app. New accounts are reviewed by an admin first.',
    send: 'Email me a sign-in link',
    sending: 'Sending…',
    sentTitle: 'Check your inbox',
    sent: 'We sent a sign-in link to',
    sentHint: 'Open it in this same browser. It can take a minute to arrive; check spam too.',
    other: 'Use a different email',
    checking: 'Checking your sign-in…',
  },
  he: {
    title: 'שמורת אלמוגים',
    sub: 'סיור תלת־ממדי וחיפוש דירות',
    kicker: 'הגרלה 2181 · מחיר מטרה · נאות נבון, חיפה',
    headline: 'בוחרים דירה בביטחון',
    lede: 'כל 406 הדירות ב־15 בניינים, רשימת מועדפים אישית, ומוכנים ליום הבחירה.',
    points: [
      'רשימה חיה של כל הדירות עם סינון, מחיר למ"ר וציון התאמה',
      'סיור תלת־ממדי בכל דירה, כולל שעות שמש ונוף',
      'המועדפים, התקציב והסימונים שלך מסונכרנים בין המכשירים',
    ],
    signIn: 'כניסה',
    intro: 'בלי סיסמה. נשלח אליך קישור חד־פעמי למייל.',
    email: 'כתובת אימייל',
    trust: 'רק זוכי ההגרלה שאושרו יכולים להשתמש באפליקציה. כל חשבון חדש נבדק קודם על ידי מנהל.',
    send: 'שלחו לי קישור כניסה',
    sending: 'שולח…',
    sentTitle: 'בדקו את תיבת הדואר',
    sent: 'שלחנו קישור כניסה אל',
    sentHint: 'פתחו אותו באותו דפדפן. ייתכן שיעבור רגע עד שיגיע, כדאי לבדוק גם בספאם.',
    other: 'שימוש במייל אחר',
    checking: 'בודק התחברות…',
  },
} as const;

/** Full-screen gate shown before the app when sign-in is required. */
export function LoginScreen({ lang, onToggleLang, checking, error }: LoginScreenProps) {
  const tx = TEXT[lang];
  const [email, setEmail] = useState('');
  const [phase, setPhase] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [formError, setFormError] = useState<string | null>(error);

  useEffect(() => setFormError(error), [error]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setPhase('sending');
    try {
      await sendSignInLink(email.trim());
      setPhase('sent');
    } catch (err) {
      setPhase('idle');
      setFormError(err instanceof Error ? err.message : String(err));
    }
  };

  return (
    <main data-testid="login-screen" className="fixed inset-0 overflow-auto bg-slate-950 text-slate-100">
      <div className="min-h-full max-w-[1200px] mx-auto px-5 sm:px-8 py-5 flex flex-col">
        <header className="flex items-center justify-between gap-3">
          <BrandMark title={tx.title} sub={tx.sub} />
          <LangButton lang={lang} onToggle={onToggleLang} />
        </header>
        <div className="flex-1 flex flex-wrap items-center gap-10 py-10">
          <section className="flex-[999_1_420px] min-w-0">
            <p className="text-[13px] font-semibold text-amber-300 mb-3">{tx.kicker}</p>
            <h1 className="text-[34px] sm:text-[46px] leading-[1.08] font-bold m-0 mb-4">{tx.headline}</h1>
            <p className="text-[16px] sm:text-[17px] text-slate-400 leading-relaxed max-w-[52ch] mb-6">
              {tx.lede}
            </p>
            <ul className="flex flex-col gap-2.5 m-0 p-0 list-none">
              {tx.points.map((p) => (
                <li key={p} className="flex items-start gap-2.5 text-[15px] text-slate-300">
                  <CheckIcon />
                  {p}
                </li>
              ))}
            </ul>
          </section>
          <section
            aria-labelledby="signin-h"
            className="flex-[1_1_340px] max-w-[420px] rounded-[14px] border border-slate-800 bg-slate-900 shadow-[0_12px_32px_rgba(31,27,22,0.08)] p-6 sm:p-7"
          >
            <h2 id="signin-h" className="text-[24px] font-bold m-0 mb-1">
              {tx.signIn}
            </h2>
            {checking ? (
              <div className="flex items-center gap-3 text-[14px] text-slate-300 py-6" role="status">
                <span className="w-4 h-4 rounded-full border-2 border-slate-700 border-t-amber-300 animate-spin motion-reduce:animate-none" />
                {tx.checking}
              </div>
            ) : phase === 'sent' ? (
              <div className="flex flex-col gap-2 text-[14px] mt-3" role="status">
                <div className="text-[17px] font-bold">{tx.sentTitle}</div>
                <div>
                  {tx.sent}{' '}
                  <bdi dir="ltr" className="font-semibold">
                    {email.trim()}
                  </bdi>
                </div>
                <div className="text-slate-400">{tx.sentHint}</div>
                <button type="button" className="btn mt-3 min-h-11" onClick={() => setPhase('idle')}>
                  {tx.other}
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="flex flex-col gap-3">
                <p className="text-[14px] text-slate-400 leading-snug m-0 mb-2">{tx.intro}</p>
                <label className="flex flex-col gap-1.5">
                  <span className="text-[14px] font-semibold text-slate-200">{tx.email}</span>
                  <input
                    type="email"
                    required
                    autoFocus
                    autoComplete="email"
                    dir="ltr"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="min-h-11 rounded-[10px] bg-slate-900 border border-slate-700 px-3 text-[15px] text-slate-100 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/25"
                  />
                </label>
                {formError && (
                  <div role="alert" className="text-rose-300 text-[13px] break-words">
                    {formError}
                  </div>
                )}
                <button
                  type="submit"
                  className="btn primary min-h-11 text-[15px]"
                  disabled={phase === 'sending'}
                >
                  {phase === 'sending' ? tx.sending : tx.send}
                </button>
                <p className="flex items-start gap-2 text-[13px] text-slate-400 leading-snug m-0 mt-2 rounded-[10px] bg-slate-950 border border-slate-800 p-3">
                  <ShieldIcon />
                  {tx.trust}
                </p>
              </form>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

function BrandMark({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="flex items-center gap-2.5 min-w-0">
      <span
        aria-hidden="true"
        className="w-9 h-9 rounded-[10px] bg-amber-400 text-slate-900 grid place-items-center flex-none"
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M3 8.5 9 3l6 5.5V15H3z" />
          <path d="M7.5 15v-4h3v4" />
        </svg>
      </span>
      <span className="min-w-0">
        <span className="block font-serif text-[18px] font-bold leading-tight truncate">{title}</span>
        <span className="block text-[12px] text-slate-400 truncate">{sub}</span>
      </span>
    </div>
  );
}

function LangButton({ lang, onToggle }: { lang: Lang; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label="Switch language"
      className="btn min-h-11 min-w-11 text-[13px] font-bold"
    >
      {lang === 'he' ? 'EN' : 'עב'}
    </button>
  );
}

function CheckIcon() {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="flex-none mt-0.5 text-amber-300"
    >
      <path d="m4 9.5 3 3 7-7" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      className="flex-none mt-0.5 text-amber-300"
    >
      <path d="M8 1.5 2.5 3.5v4c0 3.3 2.3 5.9 5.5 7 3.2-1.1 5.5-3.7 5.5-7v-4z" />
      <path d="m5.5 8 1.8 1.8L10.5 6.5" />
    </svg>
  );
}

const PENDING_TEXT = {
  en: {
    title: 'Waiting for approval',
    body: 'Thanks for signing in. The site owner approves each new account; you will get in as soon as yours is approved.',
    as: 'Signed in as',
    badge: 'Pending approval',
    next: 'What happens next',
    steps: [
      ['Email confirmed', 'Your sign-in link worked.'],
      ['Admin review', 'An admin matches your email to the lottery winners list.'],
      ['Full access', 'Site map, all 406 apartments, shortlist and budget, synced across devices.'],
    ],
    auto: 'This page checks again every 30 seconds and lets you in as soon as you are approved.',
    check: 'Check again',
    checking: 'Checking…',
    signOut: 'Sign out',
  },
  he: {
    title: 'ממתין לאישור',
    body: 'תודה שהתחברת. בעל האתר מאשר כל חשבון חדש, והכניסה תיפתח מיד לאחר האישור.',
    as: 'מחובר/ת כ־',
    badge: 'ממתין לאישור',
    next: 'מה קורה עכשיו',
    steps: [
      ['האימייל אומת', 'קישור הכניסה עבד.'],
      ['בדיקת מנהל', 'מנהל מתאים את האימייל שלך לרשימת זוכי ההגרלה.'],
      ['גישה מלאה', 'מפת האתר, כל 406 הדירות, מועדפים ותקציב, מסונכרנים בין המכשירים.'],
    ],
    auto: 'העמוד בודק שוב כל 30 שניות ונפתח מיד לאחר האישור.',
    check: 'בדיקה חוזרת',
    checking: 'בודק…',
    signOut: 'יציאה',
  },
} as const;

interface PendingApprovalScreenProps {
  lang: Lang;
  email: string;
  error: string | null;
  onToggleLang: () => void;
  onCheckAgain: () => Promise<void>;
  onSignOut: () => void;
}

/** Shown to a signed-in user whose account an admin has not approved yet. */
export function PendingApprovalScreen({
  lang,
  email,
  error,
  onToggleLang,
  onCheckAgain,
  onSignOut,
}: PendingApprovalScreenProps) {
  const tx = PENDING_TEXT[lang];
  const [busy, setBusy] = useState(false);
  // Let the user in on their own once approved, without a reload.
  useEffect(() => {
    const id = setInterval(() => void onCheckAgain(), 30_000);
    return () => clearInterval(id);
  }, [onCheckAgain]);
  return (
    <main
      data-testid="pending-approval-screen"
      className="fixed inset-0 overflow-auto bg-slate-950 text-slate-100"
    >
      <div className="min-h-full max-w-[1200px] mx-auto px-5 sm:px-8 py-5 flex flex-col">
        <header className="flex items-center justify-between gap-3">
          <BrandMark title={TEXT[lang].title} sub={TEXT[lang].sub} />
          <div className="flex items-center gap-2">
            <LangButton lang={lang} onToggle={onToggleLang} />
            <button type="button" className="btn min-h-11" onClick={onSignOut}>
              {tx.signOut}
            </button>
          </div>
        </header>
        <div className="flex-1 grid place-items-center py-10">
          <section
            aria-labelledby="pending-h"
            className="w-full max-w-[520px] rounded-[14px] border border-slate-800 bg-slate-900 shadow-[0_12px_32px_rgba(31,27,22,0.08)] p-6 sm:p-8 flex flex-col gap-4 text-[14px]"
          >
            <span className="self-start inline-flex items-center gap-1.5 text-[13px] font-semibold text-violet-300 bg-violet-500/10 border border-violet-400/30 rounded-full px-3 py-1">
              <svg
                aria-hidden="true"
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              >
                <circle cx="7" cy="7" r="5.5" />
                <path d="M7 4v3l2 1.5" />
              </svg>
              {tx.badge}
            </span>
            <h1 id="pending-h" className="text-[30px] font-bold leading-tight m-0">
              {tx.title}
            </h1>
            <p className="text-slate-300 leading-relaxed m-0">
              {tx.body}{' '}
              <span className="text-slate-400">
                {tx.as}{' '}
                <bdi dir="ltr" className="font-semibold text-slate-200">
                  {email}
                </bdi>
              </span>
            </p>
            <h2 className="text-[17px] font-bold m-0 mt-2">{tx.next}</h2>
            <ol className="m-0 p-0 list-none flex flex-col">
              {tx.steps.map(([t, d], i) => (
                <li key={t} className="flex gap-3 py-2.5 border-t border-slate-800">
                  <span
                    aria-hidden="true"
                    className={`w-7 h-7 rounded-full grid place-items-center text-[13px] font-bold flex-none ${
                      i === 0
                        ? 'bg-emerald-500 text-slate-900'
                        : i === 1
                          ? 'border-2 border-amber-400 text-amber-300'
                          : 'border border-slate-700 text-slate-400'
                    }`}
                  >
                    {i === 0 ? '✓' : i + 1}
                  </span>
                  <span>
                    <span className="block font-semibold">{t}</span>
                    <span className="block text-slate-400">{d}</span>
                  </span>
                </li>
              ))}
            </ol>
            <p className="text-[13px] text-slate-400 m-0" role="status">
              {tx.auto}
            </p>
            {error && (
              <div role="alert" className="text-rose-300 text-[13px] break-words">
                {error}
              </div>
            )}
            <button
              type="button"
              className="btn primary min-h-11 text-[15px]"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                await onCheckAgain();
                setBusy(false);
              }}
            >
              {busy ? tx.checking : tx.check}
            </button>
          </section>
        </div>
      </div>
    </main>
  );
}
