import { describe, expect, it, vi } from 'vitest';
import { createHintStore, sameSnapshotExceptHint } from '../components/hintStore';
import type { EngineSnapshot } from '../types/apartment';

const base = {
  appMode: 'site',
  hint: 'a',
  sunHour: 12,
  layers: { furniture: true, labels: true, grid: false, ceiling: false },
  underlay: { status: 'idle' },
} as unknown as EngineSnapshot;

describe('hint store', () => {
  it('notifies only when the hint text changes', () => {
    const store = createHintStore('a');
    const fn = vi.fn();
    store.subscribe(fn);
    store.set('a');
    expect(fn).not.toHaveBeenCalled();
    store.set('b');
    expect(fn).toHaveBeenCalledTimes(1);
    expect(store.get()).toBe('b');
  });

  it('treats snapshots that differ only in hint (and re-spread nested objects) as equal', () => {
    const next = { ...base, hint: 'b', layers: { ...base.layers }, underlay: { ...base.underlay } };
    expect(sameSnapshotExceptHint(base, next)).toBe(true);
    expect(sameSnapshotExceptHint(base, { ...next, sunHour: 13 })).toBe(false);
    expect(sameSnapshotExceptHint(base, { ...next, layers: { ...base.layers, grid: true } })).toBe(false);
  });
});
