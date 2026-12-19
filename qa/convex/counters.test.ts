// S-30/S-31 Phase 1: sharded counter (offline, convex-test). AC: increments are counted, bad keys rejected.
import { convexTest } from 'convex-test';
import { describe, expect, it } from 'vitest';
import { api } from '../../convex/_generated/api.js';
import schema from '../../convex/schema.ts';

const modules = import.meta.glob('../../convex/**/*.*s');

describe('counters', () => {
  it('starts at 0 and counts every increment across shards', async () => {
    const t = convexTest(schema, modules);
    expect(await t.query(api.counters.get, { key: 'icon:bell:copy' })).toBe(0);
    for (let i = 0; i < 25; i++) await t.mutation(api.counters.increment, { key: 'icon:bell:copy' });
    expect(await t.query(api.counters.get, { key: 'icon:bell:copy' })).toBe(25);
    expect(await t.query(api.counters.get, { key: 'icon:menu:copy' })).toBe(0);
    const rows = await t.run((ctx) => ctx.db.query('counterShards').collect());
    expect(rows.every((r) => r.shard >= 0 && r.shard < 16 && /^\d{4}-\d{2}-\d{2}$/.test(r.day))).toBe(true);
    expect(rows.length).toBeLessThanOrEqual(16);
  });
  it('rejects keys outside the S-31 pattern', async () => {
    const t = convexTest(schema, modules);
    for (const key of ['icon:bell', 'user:x:copy', 'icon:Bell:copy', 'icon:bell:delete', `icon:${'a'.repeat(65)}:copy`]) {
      await expect(t.mutation(api.counters.increment, { key })).rejects.toThrow();
    }
  });
});
