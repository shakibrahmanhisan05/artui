// S-31 mcpStats.flush (Phase 8): the Worker's tool-call counts → `mcp:{tool}:call` + `all:mcp_call`.
import { convexTest } from 'convex-test';
import rateLimiter from '@convex-dev/rate-limiter/test';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { api, internal } from '../../convex/_generated/api.js';
import schema from '../../convex/schema.ts';

const modules = import.meta.glob('../../convex/**/*.*s');
const setup = () => { const t = convexTest(schema, modules); rateLimiter.register(t); return t; };
const SECRET = 'test-secret-not-real-0001';
const post = (t: ReturnType<typeof setup>, body: unknown, secret?: string) =>
  t.fetch('/mcp-stats', {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...(secret === undefined ? {} : { 'x-mcp-stats-secret': secret }) },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });

afterEach(() => { vi.unstubAllEnvs(); vi.useRealTimers(); });

describe('mcpStats', () => {
  it('adds each tool count and the total; item reads both', async () => {
    const t = setup();
    await t.mutation(internal.mcpStats.flush, { counts: { search_icons: 7, get_icon: 3 } });
    await t.mutation(internal.mcpStats.flush, { counts: { search_icons: 1 } });
    expect(await t.query(api.counters.item, { key: 'mcp:search_icons:call' })).toBe(8);
    expect(await t.query(api.counters.item, { key: 'mcp:get_icon:call' })).toBe(3);
    expect(await t.query(api.counters.item, { key: 'all:mcp_call' })).toBe(11);
  });

  it('rejects unknown tools, bad numbers and empty batches', async () => {
    const t = setup();
    for (const counts of [{}, { drop_tables: 1 }, { search_icons: 0 }, { search_icons: 1.5 }, { search_icons: 2_000_000 }]) {
      await expect(t.mutation(internal.mcpStats.flush, { counts })).rejects.toThrow(/INVALID|Send|Unknown|whole/);
    }
  });

  it('the 11th flush in a minute is RATE_LIMITED', async () => {
    vi.useFakeTimers({ toFake: ['Date'] }); // windows start at a random offset: a moving clock can cross into the next one
    const t = setup();
    for (let i = 0; i < 10; i++) await t.mutation(internal.mcpStats.flush, { counts: { design_rules: 1 } });
    await expect(t.mutation(internal.mcpStats.flush, { counts: { design_rules: 1 } })).rejects.toThrow(/RATE_LIMITED|Too many/);
  });

  it('POST /mcp-stats: 401 without the secret (or when none is set), 204 with it, 400 on bad bodies', async () => {
    const t = setup();
    expect((await post(t, { counts: { get_icon: 1 } }, SECRET)).status).toBe(401); // no secret configured yet
    vi.stubEnv('MCP_STATS_SECRET', SECRET);
    expect((await post(t, { counts: { get_icon: 1 } })).status).toBe(401);
    expect((await post(t, { counts: { get_icon: 1 } }, 'wrong')).status).toBe(401);
    expect((await post(t, { counts: { get_icon: 2 } }, SECRET)).status).toBe(204);
    expect((await post(t, 'not json', SECRET)).status).toBe(400);
    expect((await post(t, { counts: [1] }, SECRET)).status).toBe(400);
    expect((await post(t, { counts: { nope: 1 } }, SECRET)).status).toBe(400);
    expect(await t.query(api.counters.item, { key: 'all:mcp_call' })).toBe(2);
  });
});
