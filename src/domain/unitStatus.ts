/**
 * Choosing-period status model: one status per apartment, derived from the buyer's marks.
 *
 *  - `mine`      : my final pick (at most one per project)
 *  - `taken`     : picked by someone else (marked by hand or by an imported availability sheet)
 *  - `available` : everything else
 *
 * The shortlist (wishlist) is an orthogonal flag, so a shortlisted apartment that becomes taken
 * can be shown as "lost".
 */

export type UnitStatus = 'available' | 'taken' | 'mine';

export interface ChoiceMarks {
  /** Units the user marked taken by hand. */
  takenIds: string[];
  /** Units marked taken by the last imported availability sheet. */
  sheetTakenIds: string[];
  /** My own final pick, if any. */
  mineId: string | null;
}

export type ListView = 'available' | 'all' | 'taken' | 'shortlist';
export const LIST_VIEWS: ListView[] = ['available', 'all', 'shortlist', 'taken'];

export function unitStatus(id: string, marks: ChoiceMarks, takenSet?: Set<string>): UnitStatus {
  if (marks.mineId === id) return 'mine';
  const taken = takenSet ? takenSet.has(id) : marks.takenIds.includes(id) || marks.sheetTakenIds.includes(id);
  return taken ? 'taken' : 'available';
}

/** Marks or un-marks many units as taken in one step. Un-marking also overrides the sheet. */
export function setTaken(marks: ChoiceMarks, ids: string[], taken: boolean): ChoiceMarks {
  const idSet = new Set(ids);
  if (taken) {
    const next = new Set(marks.takenIds);
    for (const id of ids) if (!marks.sheetTakenIds.includes(id)) next.add(id);
    return {
      ...marks,
      takenIds: [...next],
      // My pick cannot also be "taken by someone else"
      mineId: marks.mineId && idSet.has(marks.mineId) ? null : marks.mineId,
    };
  }
  return {
    ...marks,
    takenIds: marks.takenIds.filter((id) => !idSet.has(id)),
    sheetTakenIds: marks.sheetTakenIds.filter((id) => !idSet.has(id)),
  };
}

/** Sets (or clears, when `id` is null or already mine) my final pick. Clears any taken mark on it. */
export function toggleMine(marks: ChoiceMarks, id: string | null): ChoiceMarks {
  if (id == null || marks.mineId === id) return { ...marks, mineId: null };
  return { ...setTaken(marks, [id], false), mineId: id };
}

export function matchesListView(view: ListView, status: UnitStatus, shortlisted: boolean): boolean {
  switch (view) {
    case 'all':
      return true;
    case 'available':
      return status !== 'taken';
    case 'taken':
      return status === 'taken';
    case 'shortlist':
      return shortlisted || status === 'mine';
  }
}

/**
 * Winners ahead of me who have not picked yet. Each taken apartment is one winner ahead of me
 * who already chose. Never negative.
 */
export function picksBeforeMe(lotteryPosition: number, takenCount: number): number {
  return Math.max(0, lotteryPosition - 1 - takenCount);
}

/**
 * Parses a pasted list of apartment ids ("A1-45, C14 13", one per line, Hebrew commas…) into
 * known unit ids. Accepts `A1-45`, `A1 45`, `A1/45`, `a1-45`. Returns matches and unknown tokens.
 */
export function parseUnitIdList(raw: string, validIds: Set<string>): { ids: string[]; unknown: string[] } {
  const ids: string[] = [];
  const unknown: string[] = [];
  const seen = new Set<string>();
  const re = /([A-Za-z])\s*(\d{1,2})\s*[-/\s:·.]\s*(\d{1,3})/g;
  let consumed = raw;
  for (const m of raw.matchAll(re)) {
    const id = `${m[1].toUpperCase()}${parseInt(m[2], 10)}-${parseInt(m[3], 10)}`;
    consumed = consumed.replace(m[0], ' ');
    if (validIds.has(id)) {
      if (!seen.has(id)) {
        seen.add(id);
        ids.push(id);
      }
    } else unknown.push(m[0].trim());
  }
  for (const tok of consumed.split(/[\s,;،\n\t]+/)) {
    if (tok.trim() && /[A-Za-z0-9]/.test(tok)) unknown.push(tok.trim());
  }
  return { ids, unknown };
}

export interface StatusCounts {
  available: number;
  taken: number;
  mine: number;
}

export function countStatuses(ids: string[], marks: ChoiceMarks, takenSet: Set<string>): StatusCounts {
  const out: StatusCounts = { available: 0, taken: 0, mine: 0 };
  for (const id of ids) out[unitStatus(id, marks, takenSet)]++;
  return out;
}

/** Bounded undo stack of previous mark states. */
export const UNDO_LIMIT = 20;
export function pushUndo<T>(stack: T[], prev: T): T[] {
  const next = [...stack, prev];
  return next.length > UNDO_LIMIT ? next.slice(next.length - UNDO_LIMIT) : next;
}
