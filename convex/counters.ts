// S-31 (Phase 1 subset): counters.increment / counters.get with 16 shards per key per UTC day.
// `increment` touches one random shard only, so concurrent copies don't conflict; `get` sums all shards.
// The batched `counters.track` (+ rate limiter, POST /track) replaces `increment` in the S-31 phase.
import { ConvexError, v } from 'convex/values';
import { mutation, query } from './_generated/server';

export const SHARDS = 16;
const KEY_RE = /^(icon|component|palette|template|install|support|all):[a-z0-9-]{1,64}:(copy|download|install_copy|template_use|palette_copy|support_copy)$/;

function checkKey(key: string) {
  if (key.length > 120 || !KEY_RE.test(key)) throw new ConvexError({ code: 'INVALID', message: 'Unknown counter key.' });
}

export const increment = mutation({
  args: { key: v.string() },
  returns: v.null(),
  handler: async (ctx, { key }) => {
    checkKey(key);
    const day = new Date().toISOString().slice(0, 10);
    const shard = Math.floor(Math.random() * SHARDS);
    const row = await ctx.db
      .query('counterShards')
      .withIndex('by_key_day_shard', (q) => q.eq('key', key).eq('day', day).eq('shard', shard))
      .unique();
    if (row) await ctx.db.patch(row._id, { count: row.count + 1 });
    else await ctx.db.insert('counterShards', { key, day, shard, count: 1 });
    return null;
  },
});

export const get = query({
  args: { key: v.string() },
  returns: v.number(),
  handler: async (ctx, { key }) => {
    checkKey(key);
    const rows = await ctx.db.query('counterShards').withIndex('by_key_day_shard', (q) => q.eq('key', key)).collect();
    return rows.reduce((n, r) => n + r.count, 0);
  },
});
