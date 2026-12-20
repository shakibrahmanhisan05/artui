// S-31 counters (Phase 1 subset): `counters.track` (batched events, rate-limited) and `counters.item`.
// The `POST /track` beacon action is in http.ts (Phase 4); MCP tool-call counts arrive via mcpStats.ts (Phase 8).
// `counters.totals` + the 10-minute `counters.rollup` cron
// come with the full S-31 phase; until then `item` sums the shards directly.
import { MINUTE, RateLimiter } from '@convex-dev/rate-limiter';
import { ConvexError, v } from 'convex/values';
import { components } from './_generated/api';
import { mutation, query, type MutationCtx } from './_generated/server';

export const SHARDS = 16;
export const KEY_RE = /^(icon|component|palette|template|install|support|all):[a-z0-9-]{1,64}:(copy|download|install_copy|template_use|palette_copy|support_copy)$/;
/** Server-side keys (S-39 mcp_call): written only by mcpStats.flush, readable by `item`. */
export const MCP_KEY_RE = /^(mcp:[a-z_]{1,40}:call|all:mcp_call)$/;
const SESSION_RE = /^[A-Za-z0-9-]{16,64}$/;

// S-31: 30 calls/min per sessionKey; 2,000/min global token bucket.
export const limiter = new RateLimiter(components.rateLimiter, {
  trackSession: { kind: 'fixed window', rate: 30, period: MINUTE },
  trackGlobal: { kind: 'token bucket', rate: 2000, period: MINUTE, shards: 10 },
  // S-31 mcpStats.flush: 10/min (each Worker isolate flushes at most once a minute).
  mcpStats: { kind: 'fixed window', rate: 10, period: MINUTE },
});

/** Adds n to today's bucket of one counter key, on a random shard. */
export async function addCount(ctx: MutationCtx, key: string, n: number) {
  const day = new Date().toISOString().slice(0, 10);
  const shard = Math.floor(Math.random() * SHARDS);
  const row = await ctx.db
    .query('counterShards')
    .withIndex('by_key_day_shard', (q) => q.eq('key', key).eq('day', day).eq('shard', shard))
    .unique();
  if (row) await ctx.db.patch(row._id, { count: row.count + n });
  else await ctx.db.insert('counterShards', { key, day, shard, count: n });
}

const invalid = (message: string) => new ConvexError({ code: 'INVALID', message });

export const track = mutation({
  args: { sessionKey: v.string(), events: v.array(v.object({ key: v.string(), n: v.number() })) },
  returns: v.object({ ok: v.literal(true) }),
  handler: async (ctx, { sessionKey, events }) => {
    if (!SESSION_RE.test(sessionKey)) throw invalid('Bad session key.');
    if (events.length < 1 || events.length > 20) throw invalid('Send 1–20 events.');
    for (const e of events) {
      if (e.key.length > 120 || !KEY_RE.test(e.key)) throw invalid('Unknown counter key.');
      if (!Number.isInteger(e.n) || e.n < 1 || e.n > 20) throw invalid('n must be 1–20.');
    }
    for (const [name, opts] of [['trackSession', { key: sessionKey }], ['trackGlobal', {}]] as const) {
      const r = await limiter.limit(ctx, name, opts);
      if (!r.ok) throw new ConvexError({ code: 'RATE_LIMITED', message: 'Too many events; try again in a minute.', retryAfter: r.retryAfter });
    }
    for (const { key, n } of events) await addCount(ctx, key, n);
    return { ok: true as const };
  },
});

export const item = query({
  args: { key: v.string() },
  returns: v.number(),
  handler: async (ctx, { key }) => {
    if (key.length > 120 || !(KEY_RE.test(key) || MCP_KEY_RE.test(key))) throw invalid('Unknown counter key.');
    const rows = await ctx.db.query('counterShards').withIndex('by_key_day_shard', (q) => q.eq('key', key)).collect();
    return rows.reduce((n, r) => n + r.count, 0);
  },
});
