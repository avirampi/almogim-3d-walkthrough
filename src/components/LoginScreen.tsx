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
    intro: 'Sign in to continue. We email you a one-time link, no password needed.',
    email: 'Email',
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
    intro: 'יש להתחבר כדי להמשיך. נשלח אליך קישור חד־פעמי למייל, בלי סיסמה.',
    email: 'אימייל',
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
    <main
      data-testid="login-screen"
      className="fixed inset-0 overflow-auto bg-[radial-gradient(ellipse_at_top,_#1e3a5f_0%,_#0b1220_60%)] text-slate-100 flex items-center justify-center p-4"
    >
      <button
        type="button"
        onClick={onToggleLang}
        aria-label="Switch language"
        className="btn absolute top-4 end-4 !py-1.5 !px-2.5 text-[12px] font-bold"
      >
        {lang === 'he' ? 'EN' : 'עב'}
      </button>
      <div className="w-full max-w-[380px] rounded-2xl border border-white/10 bg-slate-900/80 backdrop-blur shadow-2xl p-6">
        <div className="text-[22px] font-bold leading-tight">{tx.title}</div>
        <div className="text-[13px] text-slate-400 mb-5">{tx.sub}</div>
        {checking ? (
          <div className="flex items-center gap-3 text-[13px] text-slate-300 py-6" role="status">
            <span className="w-4 h-4 rounded-full border-2 border-slate-500 border-t-amber-300 animate-spin" />
            {tx.checking}
          </div>
        ) : phase === 'sent' ? (
          <div className="flex flex-col gap-2 text-[13px]" role="status">
            <div className="text-[16px] font-bold">✉️ {tx.sentTitle}</div>
            <div>
              {tx.sent}{' '}
              <span dir="ltr" className="font-semibold">
                {email.trim()}
              </span>
            </div>
            <div className="text-slate-400">{tx.sentHint}</div>
            <button type="button" className="btn mt-3" onClick={() => setPhase('idle')}>
              {tx.other}
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="flex flex-col gap-3">
            <p className="text-[13px] text-slate-300 leading-snug">{tx.intro}</p>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] text-slate-400">{tx.email}</span>
              <input
                type="email"
                required
                autoFocus
                autoComplete="email"
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-lg bg-white/5 border border-white/15 px-3 py-2.5 text-[14px] text-slate-100 outline-none focus:border-sky-400"
              />
            </label>
            {formError && <div className="text-rose-300 text-[12px] break-words">{formError}</div>}
            <button type="submit" className="btn primary !py-2.5 text-[14px]" disabled={phase === 'sending'}>
              {phase === 'sending' ? tx.sending : tx.send}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}

const PENDING_TEXT = {
  en: {
    title: 'Waiting for approval',
    body: 'Thanks for signing in. The site owner approves each new account; you will get in as soon as yours is approved.',
    as: 'Signed in as',
    check: 'Check again',
    checking: 'Checking…',
    signOut: 'Sign out',
  },
  he: {
    title: 'ממתין לאישור',
    body: 'תודה שהתחברת. בעל האתר מאשר כל חשבון חדש, והכניסה תיפתח מיד לאחר האישור.',
    as: 'מחובר/ת כ־',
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
      className="fixed inset-0 overflow-auto bg-[radial-gradient(ellipse_at_top,_#1e3a5f_0%,_#0b1220_60%)] text-slate-100 flex items-center justify-center p-4"
    >
      <button
        type="button"
        onClick={onToggleLang}
        aria-label="Switch language"
        className="btn absolute top-4 end-4 !py-1.5 !px-2.5 text-[12px] font-bold"
      >
        {lang === 'he' ? 'EN' : 'עב'}
      </button>
      <div className="w-full max-w-[380px] rounded-2xl border border-white/10 bg-slate-900/80 backdrop-blur shadow-2xl p-6 flex flex-col gap-3 text-[13px]">
        <div className="text-[20px] font-bold">⏳ {tx.title}</div>
        <p className="text-slate-300 leading-snug">{tx.body}</p>
        <div className="text-slate-400">
          {tx.as}{' '}
          <span dir="ltr" className="font-semibold text-slate-200">
            {email}
          </span>
        </div>
        {error && <div className="text-rose-300 text-[12px] break-words">{error}</div>}
        <div className="flex gap-2 mt-2">
          <button
            type="button"
            className="btn primary flex-1"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              await onCheckAgain();
              setBusy(false);
            }}
          >
            {busy ? tx.checking : tx.check}
          </button>
          <button type="button" className="btn flex-1" onClick={onSignOut}>
            {tx.signOut}
          </button>
        </div>
      </div>
    </main>
  );
}
