/**
 * Pure merge logic for syncing personal localStorage state with the signed-in user's cloud copy.
 * No Supabase or DOM here so it can be unit-tested.
 *
 * Every synced key carries a "last changed" time. On each sync the newer side wins per key:
 * - only local has it, or local is newer → upload it;
 * - only the cloud has it, or the cloud is newer → write it to this browser.
 * Data saved before sync existed has time 0, so an account that already holds data wins over it,
 * and an empty account adopts it.
 */

export interface SyncEntry {
  value: string;
  /** Milliseconds since epoch of the last change; 0 when unknown (saved before sync existed). */
  ts: number;
}

export type SyncSnapshot = Record<string, SyncEntry>;

export interface SyncPlan {
  /** Keys whose cloud copy should overwrite this browser. */
  toLocal: SyncSnapshot;
  /** Keys whose local copy should be uploaded. */
  toRemote: SyncSnapshot;
}

export function planSync(local: SyncSnapshot, remote: SyncSnapshot): SyncPlan {
  const toLocal: SyncSnapshot = {};
  const toRemote: SyncSnapshot = {};
  const keys = new Set([...Object.keys(local), ...Object.keys(remote)]);
  for (const key of keys) {
    const l = local[key];
    const r = remote[key];
    if (l && !r) toRemote[key] = l;
    else if (r && !l) toLocal[key] = r;
    else if (l && r && l.value !== r.value) {
      if (r.ts >= l.ts) toLocal[key] = r;
      else toRemote[key] = l;
    }
  }
  return { toLocal, toRemote };
}
