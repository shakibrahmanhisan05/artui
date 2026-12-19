// S-30 Convex data model. Phase 1 builds only `counterShards` (the rest of S-30 lands with its phases).
import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export default defineSchema({
  // Sharded counters: key = `${kind}:${item}:${event}` e.g. "icon:bell:copy"; 16 shards per key.
  counterShards: defineTable({
    key: v.string(), // ≤ 120 chars
    shard: v.number(), // 0..15
    count: v.number(),
    day: v.string(), // "2026-12-22" (UTC) — daily buckets for "this week"
  })
    .index('by_key_day_shard', ['key', 'day', 'shard'])
    .index('by_day', ['day']),
});
