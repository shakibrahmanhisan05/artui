// S-30/S-31 (Phase 1 subset): counters.track + counters.item, offline with convex-test.
import { convexTest } from 'convex-test';
import rateLimiter from '@convex-dev/rate-limiter/test';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from '../../convex/_generated/api.js';
import schema from '../../convex/schema.ts';

const modules = import.meta.glob('../../convex/**/*.*s');
const setup = () => { const t = convexTest(schema, modules); rateLimiter.register(t); return t; };
const SK = 'test-session-0000000001';

afterEach(() => vi.useRealTimers());

describe('counters', () => {
  it('starts at 0 and counts every tracked event across shards', async () => {
    const t = setup();
    expect(await t.query(api.counters.item, { key: 'icon:bell:copy' })).toBe(0);
    for (let i = 0; i < 12; i++) await t.mutation(api.counters.track, { sessionKey: SK, events: [{ key: 'icon:bell:copy', n: 1 }] });
    await t.mutation(api.counters.track, { sessionKey: SK, events: [{ key: 'icon:bell:copy', n: 5 }, { key: 'icon:menu:copy', n: 2 }] });
    expect(await t.query(api.counters.item, { key: 'icon:bell:copy' })).toBe(17);
    expect(await t.query(api.counters.item, { key: 'icon:menu:copy' })).toBe(2);
    const rows = await t.run((ctx) => ctx.db.query('counterShards').collect());
    expect(rows.every((r) => r.shard >= 0 && r.shard < 16 && /^\d{4}-\d{2}-\d{2}$/.test(r.day))).toBe(true);
  });
  it('rejects bad keys, n, batch sizes and session keys with INVALID', async () => {
    const t = setup();
    const bad = [
      { sessionKey: SK, events: [{ key: 'icon:bell', n: 1 }] },
      { sessionKey: SK, events: [{ key: 'user:x:copy', n: 1 }] },
      { sessionKey: SK, events: [{ key: 'icon:Bell:copy', n: 1 }] },
      { sessionKey: SK, events: [{ key: `icon:${'a'.repeat(65)}:copy`, n: 1 }] },
      { sessionKey: SK, events: [{ key: 'icon:bell:copy', n: 0 }] },
      { sessionKey: SK, events: [{ key: 'icon:bell:copy', n: 21 }] },
      { sessionKey: SK, events: [] },
      { sessionKey: SK, events: Array.from({ length: 21 }, () => ({ key: 'icon:bell:copy', n: 1 })) },
      { sessionKey: 'short', events: [{ key: 'icon:bell:copy', n: 1 }] },
    ];
    for (const args of bad) await expect(t.mutation(api.counters.track, args)).rejects.toThrow(/INVALID|Unknown|Bad|n must|Send/);
  });
  it('AC-S31-2: the 31st call in a minute from one sessionKey is RATE_LIMITED', async () => {
    vi.useFakeTimers({ toFake: ['Date'] }); // windows start at a random offset: a moving clock can cross into the next one
    const t = setup();
    for (let i = 0; i < 30; i++) await t.mutation(api.counters.track, { sessionKey: SK, events: [{ key: 'icon:bell:copy', n: 1 }] });
    await expect(t.mutation(api.counters.track, { sessionKey: SK, events: [{ key: 'icon:bell:copy', n: 1 }] })).rejects.toThrow(/RATE_LIMITED|Too many/);
    await t.mutation(api.counters.track, { sessionKey: 'another-session-000000002', events: [{ key: 'icon:bell:copy', n: 1 }] });
    expect(await t.query(api.counters.item, { key: 'icon:bell:copy' })).toBe(31);
  });
});
