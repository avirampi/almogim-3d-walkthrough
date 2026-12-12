import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Lang } from '../domain/i18n';
import { listAppUsers, setUserApproved, type AppUser } from '../services/cloudSync';

interface AdminUsersPanelProps {
  lang: Lang;
  onClose: () => void;
  /** Called with the number of accounts still waiting after every load. */
  onPendingCount?: (n: number) => void;
}

const TEXT = {
  en: {
    title: 'Manage users',
    pending: 'Waiting for approval',
    approved: 'Approved',
    none: 'No one is waiting.',
    approve: 'Approve',
    revoke: 'Remove access',
    admin: 'admin',
    close: 'Close',
    refresh: 'Refresh',
    loading: 'Loading…',
  },
  he: {
    title: 'ניהול משתמשים',
    pending: 'ממתינים לאישור',
    approved: 'מאושרים',
    none: 'אין ממתינים.',
    approve: 'אישור',
    revoke: 'ביטול גישה',
    admin: 'מנהל',
    close: 'סגירה',
    refresh: 'רענון',
    loading: 'טוען…',
  },
} as const;

/** Admin-only list of accounts: approve new sign-ups or remove access. */
export function AdminUsersPanel({ lang, onClose, onPendingCount }: AdminUsersPanelProps) {
  const tx = TEXT[lang];
  const [users, setUsers] = useState<AppUser[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const list = await listAppUsers();
      setUsers(list);
      setError(null);
      onPendingCount?.(list.filter((u) => !u.approved && !u.is_admin).length);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, [onPendingCount]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const toggle = async (u: AppUser, approved: boolean) => {
    setBusyId(u.user_id);
    try {
      await setUserApproved(u.user_id, approved);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusyId(null);
    }
  };

  const fmt = (iso: string) =>
    new Date(iso).toLocaleString(lang === 'he' ? 'he-IL' : 'en-GB', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  const pending = users?.filter((u) => !u.approved && !u.is_admin) ?? [];
  const approved = users?.filter((u) => u.approved || u.is_admin) ?? [];

  const row = (u: AppUser) => (
    <li key={u.user_id} className="flex items-center gap-2 py-2 border-b border-white/5 last:border-0">
      <div className="min-w-0 flex-1">
        <div dir="ltr" className="font-semibold truncate text-start">
          {u.email}
          {u.is_admin && <span className="ms-2 text-[10px] text-amber-300 uppercase">{tx.admin}</span>}
        </div>
        <div className="text-[11px] text-slate-400">{fmt(u.created_at)}</div>
      </div>
      {!u.is_admin &&
        (u.approved ? (
          <button
            type="button"
            className="btn !py-1 !px-2 text-[11.5px]"
            disabled={busyId === u.user_id}
            onClick={() => void toggle(u, false)}
          >
            {tx.revoke}
          </button>
        ) : (
          <button
            type="button"
            className="btn primary !py-1 !px-2.5 text-[11.5px]"
            disabled={busyId === u.user_id}
            onClick={() => void toggle(u, true)}
          >
            {tx.approve}
          </button>
        ))}
    </li>
  );

  // Portal to <body>: parents with backdrop-filter would otherwise trap this fixed overlay.
  return createPortal(
    <div
      className="fixed inset-0 z-[60] bg-black/60 flex items-center justify-center p-4"
      onPointerDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-label={tx.title}
        data-testid="admin-users-panel"
        className="w-full max-w-[460px] max-h-[85vh] overflow-auto rounded-2xl border border-white/10 bg-slate-900 text-slate-100 shadow-2xl p-5 text-[13px]"
      >
        <div className="flex items-center gap-2 mb-3">
          <div className="text-[17px] font-bold flex-1">{tx.title}</div>
          <button type="button" className="btn !py-1 !px-2 text-[11.5px]" onClick={() => void load()}>
            {tx.refresh}
          </button>
          <button type="button" className="btn !py-1 !px-2 text-[11.5px]" onClick={onClose}>
            {tx.close}
          </button>
        </div>
        {error && <div className="text-rose-300 text-[12px] mb-2 break-words">{error}</div>}
        {users == null ? (
          <div className="text-slate-400">{tx.loading}</div>
        ) : (
          <>
            <div className="text-[11px] uppercase tracking-wide text-amber-300 font-bold mt-1">
              {tx.pending} ({pending.length})
            </div>
            {pending.length === 0 ? (
              <div className="text-slate-400 py-2">{tx.none}</div>
            ) : (
              <ul>{pending.map(row)}</ul>
            )}
            <div className="text-[11px] uppercase tracking-wide text-emerald-300 font-bold mt-4">
              {tx.approved} ({approved.length})
            </div>
            <ul>{approved.map(row)}</ul>
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}
