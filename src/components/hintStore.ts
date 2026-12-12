import type { EngineSnapshot } from '../types/apartment';

/**
 * Tiny external store for the hover hint. The engine emits a new snapshot every time the
 * pointer crosses a building floor; keeping the hint here lets only <ModeHint> re-render
 * instead of the whole app (including the ~400-row apartments list).
 */
export interface HintStore {
  get: () => string | null;
  set: (text: string | null) => void;
  subscribe: (listener: () => void) => () => void;
}

export function createHintStore(initial: string | null = null): HintStore {
  let value = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => value,
    set: (text) => {
      if (text === value) return;
      value = text;
      listeners.forEach((l) => l());
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

function shallowEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
  const ka = Object.keys(a);
  if (ka.length !== Object.keys(b).length) return false;
  return ka.every((k) => Object.is((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]));
}

/** True when two engine snapshots differ only in `hint` (nested objects compared one level deep). */
export function sameSnapshotExceptHint(a: EngineSnapshot, b: EngineSnapshot): boolean {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]) as Set<keyof EngineSnapshot>;
  for (const k of keys) {
    if (k === 'hint') continue;
    if (!shallowEqual(a[k], b[k])) return false;
  }
  return true;
}
