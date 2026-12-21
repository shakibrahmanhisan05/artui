// S-31 counters: `counters.track` (batched events, rate-limited), `counters.item`, `counters.totals` for the home page,
// and the 10-minute `counters.rollup` cron. The `POST /track` beacon action is in http.ts; MCP tool-call counts arrive
// via mcpStats.ts.
import { ConvexError, v } from 'convex/values';
import { internal } from './_generated/api';
import { internalMutation, mutation, query, type MutationCtx, type QueryCtx } from './_generated/server';
import { SESSION_RE } from './helpers';
import { limiter } from './limits';

export const SHARDS = 16;
export const KEY_RE = /^(icon|component|palette|template|install|support|all):[a-z0-9-]{1,64}:(copy|download|install_copy|template_use|palette_copy|support_copy)$/;
/** Server-side keys (S-39 mcp_call): written only by mcpStats.flush, readable by `item`. */
export const MCP_KEY_RE = /^(mcp:[a-z_]{1,40}:call|all:mcp_call)$/;

export const DAY_MS = 24 * 3600_000;
/** UTC day bucket, "2026-12-22". */
export const dayOf = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** Adds n to today's bucket of one counter key, on a random shard. */
export async function addCount(ctx: MutationCtx, key: string, n: number) {
  const day = dayOf(Date.now());
  const shard = Math.floor(Math.random() * SHARDS);
  const row = await ctx.db
    .query('counterShards')
    .withIndex('by_key_day_shard', (q) => q.eq('key', key).eq('day', day).eq('shard', shard))
    .unique();
  if (row) await ctx.db.patch(row._id, { count: row.count + n, clean: undefined });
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

/** Site-wide totals built from the item keys (S-39). `all:mcp_call` is already written as its own key by mcpStats. */
export const AGGREGATES: readonly string[] = ['all:copy', 'all:install_copy', 'all:mcp_call'];
export const ITEM_COPY = /^(icon|component|palette|template):[a-z0-9-]{1,64}:(copy|palette_copy)$/;
const INSTALL_COPY = /^install:[a-z0-9-]{1,64}:install_copy$/;
const aggregateOf = (key: string) => (ITEM_COPY.test(key) ? 'all:copy' : INSTALL_COPY.test(key) ? 'all:install_copy' : undefined);

const readable = (key: string) => key.length <= 120 && (KEY_RE.test(key) || MCP_KEY_RE.test(key) || AGGREGATES.includes(key));
async function rolledTotal(ctx: QueryCtx, key: string) {
  return (await ctx.db.query('counterTotals').withIndex('by_key', (q) => q.eq('key', key)).unique())?.count ?? 0;
}

/** One key, up to date: the rolled-up total plus whatever today's and yesterday's shards hold beyond it. */
export const item = query({
  args: { key: v.string() },
  returns: v.number(),
  handler: async (ctx, { key }) => {
    if (!readable(key)) throw invalid('Unknown counter key.');
    const rows = await ctx.db
      .query('counterShards')
      .withIndex('by_key_day_shard', (q) => q.eq('key', key).gte('day', dayOf(Date.now() - DAY_MS)))
      .collect();
    return rows.reduce((n, r) => n + r.count - (r.rolled ?? 0), await rolledTotal(ctx, key));
  },
});

/** Lifetime totals for up to 10 keys (home page), at most about 10 minutes old. A key nobody has used yet is 0. */
export const totals = query({
  args: { keys: v.array(v.string()) },
  returns: v.record(v.string(), v.number()),
  handler: async (ctx, { keys }) => {
    if (keys.length < 1 || keys.length > 10 || !keys.every(readable)) throw invalid('Send 1–10 known counter keys.');
    return Object.fromEntries(await Promise.all(keys.map(async (k) => [k, await rolledTotal(ctx, k)] as const)));
  },
});

const ROLLUP_BATCH = 400;
/** Cron, every 10 min: moves what each changed shard gained into counterTotals. Safe to run twice; continues itself when a batch is full. */
export const rollup = internalMutation({
  args: {},
  returns: v.number(),
  handler: async (ctx): Promise<number> => {
    const rows = await ctx.db.query('counterShards').withIndex('by_clean', (q) => q.eq('clean', undefined)).take(ROLLUP_BATCH);
    const gained = new Map<string, number>();
    const add = (key: string | undefined, n: number) => { if (key && n) gained.set(key, (gained.get(key) ?? 0) + n); };
    for (const r of rows) {
      const n = r.count - (r.rolled ?? 0);
      add(r.key, n);
      add(aggregateOf(r.key), n);
      await ctx.db.patch(r._id, { rolled: r.count, clean: true });
    }
    for (const [key, n] of gained) {
      const total = await ctx.db.query('counterTotals').withIndex('by_key', (q) => q.eq('key', key)).unique();
      if (total) await ctx.db.patch(total._id, { count: total.count + n, updatedAt: Date.now() });
      else await ctx.db.insert('counterTotals', { key, count: n, updatedAt: Date.now() });
    }
    if (rows.length === ROLLUP_BATCH) await ctx.scheduler.runAfter(0, internal.counters.rollup, {});
    return rows.length;
  },
});
