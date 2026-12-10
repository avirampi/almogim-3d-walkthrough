export type WishlistTier = 'A' | 'B' | 'C';

export interface WishlistEntry {
  id: string;
  tier: WishlistTier;
  note: string;
}

export interface WinnerPlanExport {
  version: 1;
  lotteryPosition: number;
  takenIds: string[];
  wishlist: WishlistEntry[];
}

export const MAX_WISHLIST_ITEMS = 80;
export const DEFAULT_LOTTERY_POSITION = 249;
export const TOTAL_LOTTERY_WINNERS = 325;

export function addToWishlist(
  list: WishlistEntry[],
  unitId: string,
  tier: WishlistTier = 'A',
): WishlistEntry[] {
  if (list.some((x) => x.id === unitId)) return list;
  if (list.length >= MAX_WISHLIST_ITEMS) return list;
  return [...list, { id: unitId, tier, note: '' }];
}

export function removeFromWishlist(list: WishlistEntry[], unitId: string): WishlistEntry[] {
  return list.filter((x) => x.id !== unitId);
}

export function updateWishlistEntry(
  list: WishlistEntry[],
  unitId: string,
  patch: Partial<Pick<WishlistEntry, 'tier' | 'note'>>,
): WishlistEntry[] {
  return list.map((x) => (x.id === unitId ? { ...x, ...patch } : x));
}

export function moveWishlistEntry(list: WishlistEntry[], unitId: string, delta: -1 | 1): WishlistEntry[] {
  const idx = list.findIndex((x) => x.id === unitId);
  if (idx < 0) return list;
  const nextIdx = idx + delta;
  if (nextIdx < 0 || nextIdx >= list.length) return list;
  const copy = list.slice();
  const [item] = copy.splice(idx, 1);
  copy.splice(nextIdx, 0, item);
  return copy;
}

export function toggleTakenId(taken: string[], unitId: string): string[] {
  return taken.includes(unitId) ? taken.filter((id) => id !== unitId) : [...taken, unitId];
}

export function serializeWinnerPlan(plan: WinnerPlanExport): string {
  return JSON.stringify(plan, null, 2);
}

export function parseWinnerPlan(raw: string, validUnitIds: Set<string>): WinnerPlanExport | null {
  try {
    const obj = JSON.parse(raw) as Partial<WinnerPlanExport>;
    if (!obj || typeof obj !== 'object') return null;
    const lotteryPosition =
      typeof obj.lotteryPosition === 'number' && obj.lotteryPosition >= 1 && obj.lotteryPosition <= 500
        ? Math.round(obj.lotteryPosition)
        : DEFAULT_LOTTERY_POSITION;
    const takenIds = Array.isArray(obj.takenIds)
      ? [
          ...new Set(
            obj.takenIds.filter((id): id is string => typeof id === 'string' && validUnitIds.has(id)),
          ),
        ]
      : [];
    const wishlist: WishlistEntry[] = Array.isArray(obj.wishlist)
      ? obj.wishlist
          .filter(
            (e): e is WishlistEntry =>
              Boolean(e) &&
              typeof e.id === 'string' &&
              validUnitIds.has(e.id) &&
              (e.tier === 'A' || e.tier === 'B' || e.tier === 'C'),
          )
          .slice(0, MAX_WISHLIST_ITEMS)
          .map((e) => ({
            id: e.id,
            tier: e.tier,
            note: typeof e.note === 'string' ? e.note.slice(0, 200) : '',
          }))
      : [];
    return { version: 1, lotteryPosition, takenIds, wishlist };
  } catch {
    return null;
  }
}
