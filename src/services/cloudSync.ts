/**
 * Accounts + cross-device sync of personal state (wishlist, taken marks, budget, compare, filters…).
 *
 * localStorage stays the app's source of truth, so guest mode and offline use work exactly as before.
 * When a user is signed in, every `persist()` also schedules an upload, and each sign-in / page load /
 * return to the tab pulls the cloud copy and merges it per key with `planSync` (newer wins).
 * If the merge changed this browser, listeners are told so the app can re-read its state.
 *
 * The Supabase SDK is loaded lazily, and only when `CLOUD_ENABLED`, so guests never download it.
 */
import type { Session, SupabaseClient } from '@supabase/supabase-js';
import { CLOUD_ENABLED, SUPABASE_ANON_KEY, SUPABASE_URL } from '../config/cloud';
import { planSync, type SyncSnapshot } from '../domain/syncState';

const META_KEY = 'nn:sync-meta';
const TABLE = 'user_state';
const PUSH_DELAY_MS = 1500;

export type SyncStatus = 'off' | 'checking' | 'signed-out' | 'syncing' | 'synced' | 'error';

/** Whether the signed-in user may use the app: an admin approves each new account (table `app_users`). */
export type AccessState = 'unknown' | 'pending' | 'approved';

export interface CloudState {
  status: SyncStatus;
  email: string | null;
  error: string | null;
  access: AccessState;
  isAdmin: boolean;
}

let state: CloudState = {
  status: CLOUD_ENABLED ? 'checking' : 'off',
  email: null,
  error: null,
  access: 'unknown',
  isAdmin: false,
};
const stateListeners = new Set<(s: CloudState) => void>();
const remoteListeners = new Set<() => void>();

let syncedKeys: string[] = [];
let clientPromise: Promise<SupabaseClient> | null = null;
let session: Session | null = null;
let pushTimer: ReturnType<typeof setTimeout> | null = null;
const dirty = new Set<string>();

function setState(patch: Partial<CloudState>) {
  state = { ...state, ...patch };
  for (const fn of stateListeners) fn(state);
}

export function getCloudState(): CloudState {
  return state;
}

export function subscribeCloudState(fn: (s: CloudState) => void): () => void {
  stateListeners.add(fn);
  return () => stateListeners.delete(fn);
}

/** Called after cloud data overwrote this browser's copy; the app should reload its state from storage. */
export function onRemoteApplied(fn: () => void): () => void {
  remoteListeners.add(fn);
  return () => remoteListeners.delete(fn);
}

// ---------- local storage + change times ----------

function readMeta(): Record<string, number> {
  try {
    const raw = localStorage.getItem(META_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeMeta(meta: Record<string, number>) {
  try {
    localStorage.setItem(META_KEY, JSON.stringify(meta));
  } catch {
    // ignore
  }
}

/** Save a synced value: writes localStorage now and, when signed in, uploads it shortly after. */
export function persist(key: string, value: string): void {
  try {
    if (localStorage.getItem(key) === value) return;
    localStorage.setItem(key, value);
  } catch {
    return;
  }
  writeMeta({ ...readMeta(), [key]: Date.now() });
  if (!canSync()) return;
  dirty.add(key);
  if (pushTimer) clearTimeout(pushTimer);
  pushTimer = setTimeout(() => void flush(), PUSH_DELAY_MS);
}

function localSnapshot(): SyncSnapshot {
  const meta = readMeta();
  const out: SyncSnapshot = {};
  for (const key of syncedKeys) {
    try {
      const value = localStorage.getItem(key);
      if (value != null) out[key] = { value, ts: meta[key] ?? 0 };
    } catch {
      // ignore
    }
  }
  return out;
}

// ---------- Supabase ----------

function canSync(): boolean {
  return session != null && state.access === 'approved';
}

function getClient(): Promise<SupabaseClient> {
  if (!clientPromise) {
    clientPromise = import('@supabase/supabase-js').then(({ createClient }) =>
      createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
      }),
    );
  }
  return clientPromise;
}

interface Row {
  key: string;
  value: string;
  updated_at: string;
}

async function upload(snap: SyncSnapshot) {
  const keys = Object.keys(snap);
  if (!session || keys.length === 0) return;
  const client = await getClient();
  const rows = keys.map((key) => ({
    user_id: session!.user.id,
    key,
    value: snap[key].value,
    updated_at: new Date(snap[key].ts || Date.now()).toISOString(),
  }));
  const { error } = await client.from(TABLE).upsert(rows, { onConflict: 'user_id,key' });
  if (error) throw new Error(error.message);
}

async function flush() {
  pushTimer = null;
  if (!canSync() || dirty.size === 0) return;
  const snap = localSnapshot();
  const pending: SyncSnapshot = {};
  for (const key of dirty) if (snap[key]) pending[key] = snap[key];
  dirty.clear();
  setState({ status: 'syncing' });
  try {
    await upload(pending);
    setState({ status: 'synced', error: null });
  } catch (e) {
    for (const key of Object.keys(pending)) dirty.add(key);
    setState({ status: 'error', error: e instanceof Error ? e.message : String(e) });
  }
}

/** Pull the cloud copy, merge it with this browser, upload what is newer here. */
export async function syncNow(): Promise<void> {
  if (!canSync()) return;
  setState({ status: 'syncing' });
  try {
    const client = await getClient();
    const { data, error } = await client.from(TABLE).select('key,value,updated_at');
    if (error) throw new Error(error.message);
    const remote: SyncSnapshot = {};
    for (const row of (data ?? []) as Row[]) {
      if (syncedKeys.includes(row.key))
        remote[row.key] = { value: row.value, ts: Date.parse(row.updated_at) || 0 };
    }
    const plan = planSync(localSnapshot(), remote);
    const localKeys = Object.keys(plan.toLocal);
    if (localKeys.length > 0) {
      const meta = readMeta();
      for (const key of localKeys) {
        localStorage.setItem(key, plan.toLocal[key].value);
        meta[key] = plan.toLocal[key].ts;
      }
      writeMeta(meta);
    }
    await upload(plan.toRemote);
    setState({ status: 'synced', error: null });
    if (localKeys.length > 0) for (const fn of remoteListeners) fn();
  } catch (e) {
    setState({ status: 'error', error: e instanceof Error ? e.message : String(e) });
  }
}

function applySession(next: Session | null) {
  const changedUser = next?.user.id !== session?.user.id;
  session = next;
  if (!next) {
    setState({ status: 'signed-out', email: null, error: null, access: 'unknown', isAdmin: false });
    return;
  }
  if (changedUser) {
    setState({ email: next.user.email ?? null, access: 'unknown', isAdmin: false });
    void refreshAccess();
  } else {
    setState({ email: next.user.email ?? null });
  }
}

interface AccessRow {
  approved: boolean;
  is_admin: boolean;
}

/** Read this user's approval. Approved users then get their data synced. */
export async function refreshAccess(): Promise<void> {
  const current = session;
  if (!current) return;
  try {
    const client = await getClient();
    const { data, error } = await client
      .from('app_users')
      .select('approved,is_admin')
      .eq('user_id', current.user.id)
      .limit(1);
    if (error) throw new Error(error.message);
    if (session?.user.id !== current.user.id) return;
    const row = (data as AccessRow[] | null)?.[0];
    const isAdmin = Boolean(row?.is_admin);
    const access: AccessState = row && (row.approved || isAdmin) ? 'approved' : 'pending';
    const wasApproved = state.access === 'approved';
    setState({ access, isAdmin, error: null });
    if (access === 'approved' && !wasApproved) void syncNow();
  } catch (e) {
    setState({ access: 'pending', isAdmin: false, error: e instanceof Error ? e.message : String(e) });
  }
}

// ---------- admin: approve users ----------

export interface AppUser {
  user_id: string;
  email: string;
  approved: boolean;
  is_admin: boolean;
  created_at: string;
}

/** Every account that has signed in, newest first (admins only; RLS returns just your own row otherwise). */
export async function listAppUsers(): Promise<AppUser[]> {
  const client = await getClient();
  const { data, error } = await client
    .from('app_users')
    .select('user_id,email,approved,is_admin,created_at')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as AppUser[];
}

export async function setUserApproved(userId: string, approved: boolean): Promise<void> {
  const client = await getClient();
  const { error } = await client
    .from('app_users')
    .update({ approved, approved_at: approved ? new Date().toISOString() : null })
    .eq('user_id', userId);
  if (error) throw new Error(error.message);
}

/** Start auth + sync. `keys` are the localStorage keys that follow the user between devices. */
export function initCloudSync(keys: string[]): void {
  syncedKeys = keys;
  if (!CLOUD_ENABLED || typeof window === 'undefined') return;
  void getClient()
    .then(async (client) => {
      client.auth.onAuthStateChange((_event, s) => applySession(s));
      const { data } = await client.auth.getSession();
      applySession(data.session);
      // Drop the one-time `?code=` left by the email link.
      const url = new URL(window.location.href);
      if (url.searchParams.has('code')) {
        url.searchParams.delete('code');
        window.history.replaceState(null, '', url.toString());
      }
    })
    .catch((e: unknown) => {
      // Could not load the SDK or read the session: show the login screen with the reason.
      setState({ status: 'signed-out', error: e instanceof Error ? e.message : String(e) });
    });
  window.addEventListener('focus', () => {
    if (!session) return;
    if (state.access !== 'approved') void refreshAccess();
    else if (!pushTimer) void syncNow();
  });
  window.addEventListener('pagehide', () => {
    if (pushTimer) {
      clearTimeout(pushTimer);
      void flush();
    }
  });
}

/** Email a one-time sign-in link that returns to this page. */
export async function sendSignInLink(email: string): Promise<void> {
  const client = await getClient();
  const { error } = await client.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: window.location.origin + window.location.pathname },
  });
  if (error) throw new Error(error.message);
}

export async function signOut(): Promise<void> {
  if (pushTimer) {
    clearTimeout(pushTimer);
    await flush();
  }
  const client = await getClient();
  await client.auth.signOut();
}
