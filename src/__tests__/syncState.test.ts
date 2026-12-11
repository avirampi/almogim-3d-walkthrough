import { describe, expect, it } from 'vitest';
import { planSync } from '../domain/syncState';

describe('planSync', () => {
  it('uploads keys only this browser has', () => {
    const plan = planSync({ a: { value: '1', ts: 0 } }, {});
    expect(plan.toRemote).toEqual({ a: { value: '1', ts: 0 } });
    expect(plan.toLocal).toEqual({});
  });

  it('downloads keys only the cloud has', () => {
    const plan = planSync({}, { a: { value: '1', ts: 5 } });
    expect(plan.toLocal).toEqual({ a: { value: '1', ts: 5 } });
    expect(plan.toRemote).toEqual({});
  });

  it('lets the newer side win and skips identical values', () => {
    const plan = planSync(
      { old: { value: 'L', ts: 10 }, fresh: { value: 'L', ts: 30 }, same: { value: 'x', ts: 1 } },
      { old: { value: 'R', ts: 20 }, fresh: { value: 'R', ts: 25 }, same: { value: 'x', ts: 99 } },
    );
    expect(plan.toLocal).toEqual({ old: { value: 'R', ts: 20 } });
    expect(plan.toRemote).toEqual({ fresh: { value: 'L', ts: 30 } });
  });

  it('prefers an existing account over data saved before sync existed', () => {
    const plan = planSync({ a: { value: 'L', ts: 0 } }, { a: { value: 'R', ts: 0 } });
    expect(plan.toLocal).toEqual({ a: { value: 'R', ts: 0 } });
  });
});
