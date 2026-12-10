import { useEffect, useRef, useState, type FormEvent } from 'react';
import { CLOUD_ENABLED } from '../config/cloud';
import type { Lang } from '../domain/i18n';
import { AdminUsersPanel } from './AdminUsersPanel';
import {
  getCloudState,
  listAppUsers,
  sendSignInLink,
  signOut,
  subscribeCloudState,
  syncNow,
  type CloudState,
} from '../services/cloudSync';

interface AccountButtonProps {
  lang: Lang;
  className?: string;
}

const TEXT = {
  en: {
    signIn: 'Sign in',
    title: 'Sign in to sync',
    blurb:
      'Your wishlist, taken marks and budget follow you to every device. We email you a one-time link, no password.',
    email: 'Email',
    send: 'Email me a link',
    sending: 'Sending…',
    sent: 'Check your inbox and open the link on this device.',
    signedInAs: 'Signed in as',
    syncing: 'Syncing…',
    synced: 'Synced across your devices',
    error: 'Sync failed',
    retry: 'Retry',
    signOut: 'Sign out',
    manageUsers: 'Manage users',
    signOutNote: 'You will need to sign in again to open the app.',
  },
  he: {
    signIn: 'כניסה',
    title: 'כניסה לסנכרון',
    blurb: 'רשימת המועדפות, הסימונים והתקציב שלך יעברו איתך לכל מכשיר. נשלח קישור חד־פעמי למייל, בלי סיסמה.',
    email: 'אימייל',
    send: 'שלחו לי קישור',
    sending: 'שולח…',
    sent: 'בדקו את תיבת הדואר ופתחו את הקישור במכשיר הזה.',
    signedInAs: 'מחובר/ת כ־',
    syncing: 'מסנכרן…',
    synced: 'מסונכרן בין המכשירים שלך',
    error: 'הסנכרון נכשל',
    retry: 'נסו שוב',
    signOut: 'יציאה',
    manageUsers: 'ניהול משתמשים',
    signOutNote: 'כדי לפתוח שוב את האפליקציה יהיה צורך להתחבר.',
  },
} as const;

/** Sign-in / account menu. Renders nothing when no Supabase project is configured (guest mode). */
export function AccountButton({ lang, className = '' }: AccountButtonProps) {
  const [cloud, setCloud] = useState<CloudState>(getCloudState);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [phase, setPhase] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [formError, setFormError] = useState<string | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const tx = TEXT[lang];

  useEffect(() => subscribeCloudState(setCloud), []);
  // Admins see how many accounts are waiting for approval.
  useEffect(() => {
    if (!cloud.isAdmin) return;
    const load = () =>
      listAppUsers()
        .then((list) => setPendingCount(list.filter((u) => !u.approved && !u.is_admin).length))
        .catch(() => {});
    void load();
    const id = setInterval(load, 60_000);
    return () => clearInterval(id);
  }, [cloud.isAdmin]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!CLOUD_ENABLED) return null;

  const signedIn = cloud.email != null;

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

  const dot =
    cloud.status === 'error' ? 'bg-rose-400' : cloud.status === 'syncing' ? 'bg-amber-300' : 'bg-emerald-400';

  return (
    <div ref={rootRef} className={`relative items-center gap-1 ${className || 'flex'}`}>
      <button
        type="button"
        data-testid="account-button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="dialog"
        title={signedIn ? `${tx.signedInAs} ${cloud.email}` : tx.title}
        className="btn !py-1.5 !px-2.5 min-h-[36px] text-[12px] font-bold inline-flex items-center gap-1.5"
      >
        {signedIn ? (
          <>
            <span className={`w-2 h-2 rounded-full ${dot}`} aria-hidden />
            <span className="uppercase">{cloud.email!.charAt(0)}</span>
            {cloud.isAdmin && pendingCount > 0 && (
              <span
                data-testid="pending-users-badge"
                className="min-w-[18px] h-[18px] px-1 rounded-full bg-amber-400 text-slate-900 text-[10.5px] leading-[18px] text-center"
              >
                {pendingCount}
              </span>
            )}
          </>
        ) : (
          tx.signIn
        )}
      </button>
      {signedIn && (
        <button
          type="button"
          data-testid="sign-out-button"
          onClick={() => {
            setOpen(false);
            setPhase('idle');
            void signOut();
          }}
          title={tx.signOut}
          aria-label={tx.signOut}
          className="btn !py-1.5 !px-2.5 min-h-[36px] text-[12px] font-bold whitespace-nowrap"
        >
          <span aria-hidden>⎋</span>
          <span className="hidden sm:inline ms-1">{tx.signOut}</span>
        </button>
      )}
      {open && (
        <div
          role="dialog"
          aria-label={tx.title}
          className="absolute end-0 top-full mt-2 w-[280px] z-50 rounded-xl border border-white/10 bg-slate-900 text-slate-100 shadow-xl p-3 text-[12.5px]"
        >
          {signedIn ? (
            <div className="flex flex-col gap-2">
              <div>
                <div className="text-slate-400 text-[11px]">{tx.signedInAs}</div>
                <div className="font-semibold truncate">{cloud.email}</div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${dot}`} aria-hidden />
                <span>
                  {cloud.status === 'syncing' ? tx.syncing : cloud.status === 'error' ? tx.error : tx.synced}
                </span>
                {cloud.status === 'error' && (
                  <button
                    type="button"
                    className="btn !py-0.5 !px-2 text-[11px] ms-auto"
                    onClick={() => void syncNow()}
                  >
                    {tx.retry}
                  </button>
                )}
              </div>
              {cloud.error && <div className="text-rose-300 text-[11px] break-words">{cloud.error}</div>}
              {cloud.isAdmin && (
                <button
                  type="button"
                  data-testid="manage-users-button"
                  className="btn primary mt-1"
                  onClick={() => {
                    setOpen(false);
                    setAdminOpen(true);
                  }}
                >
                  👥 {tx.manageUsers}
                  {pendingCount > 0 ? ` (${pendingCount})` : ''}
                </button>
              )}
              <button
                type="button"
                className="btn mt-1"
                onClick={() => {
                  setOpen(false);
                  setPhase('idle');
                  void signOut();
                }}
              >
                {tx.signOut}
              </button>
              <div className="text-slate-400 text-[11px]">{tx.signOutNote}</div>
            </div>
          ) : phase === 'sent' ? (
            <div>{tx.sent}</div>
          ) : (
            <form onSubmit={submit} className="flex flex-col gap-2">
              <div className="font-bold">{tx.title}</div>
              <p className="text-slate-400 text-[11.5px] leading-snug">{tx.blurb}</p>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-slate-400">{tx.email}</span>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="rounded-lg bg-white/5 border border-white/15 px-2 py-1.5 text-slate-100 outline-none focus:border-sky-400"
                />
              </label>
              {formError && <div className="text-rose-300 text-[11px] break-words">{formError}</div>}
              <button type="submit" className="btn primary" disabled={phase === 'sending'}>
                {phase === 'sending' ? tx.sending : tx.send}
              </button>
            </form>
          )}
        </div>
      )}
      {adminOpen && (
        <AdminUsersPanel lang={lang} onClose={() => setAdminOpen(false)} onPendingCount={setPendingCount} />
      )}
    </div>
  );
}
