// S-30 Convex data model. Retention is enforced by the daily cron in retention.ts; /privacy lists every table below.
import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export const requestType = v.union(v.literal('icon'), v.literal('component'), v.literal('template'));
export const requestStatus = v.union(v.literal('pending'), v.literal('approved'), v.literal('planned'), v.literal('done'), v.literal('rejected'));
export const supportChannel = v.union(v.literal('card'), v.literal('crypto'), v.literal('bkash'));
export const supporterStatus = v.union(v.literal('pending'), v.literal('approved'), v.literal('rejected'));
export const leadNeed = v.union(v.literal('site'), v.literal('icons'), v.literal('templates'), v.literal('system'), v.literal('other'));
export const lang = v.union(v.literal('en'), v.literal('bn'));

export default defineSchema({
  // Sharded counters: key = `${kind}:${item}:${event}` e.g. "icon:bell:copy"; 16 shards per key.
  counterShards: defineTable({
    key: v.string(), // ≤ 120 chars
    shard: v.number(), // 0..15
    count: v.number(),
    day: v.string(), // "2026-12-22" (UTC) — daily buckets for "this week"
    // Rollup bookkeeping (counters.rollup): how much of `count` is already in counterTotals, and `clean` once all of it
    // is. Without these a second rollup would count a shard twice, or lose it when old shards are deleted.
    rolled: v.optional(v.number()),
    clean: v.optional(v.literal(true)),
  })
    .index('by_key_day_shard', ['key', 'day', 'shard'])
    .index('by_day', ['day'])
    .index('by_clean', ['clean']),

  // Totals rolled up every 10 minutes by a cron (cheap reads for the home page).
  counterTotals: defineTable({
    key: v.string(), // e.g. "all:copy", "all:install_copy", "all:mcp_call", "icon:bell:copy"
    count: v.number(),
    updatedAt: v.number(),
  }).index('by_key', ['key']),

  requests: defineTable({
    type: requestType,
    title: v.string(), // 3–60
    details: v.optional(v.string()), // ≤ 500
    status: requestStatus,
    votes: v.number(),
    doneUrl: v.optional(v.string()),
    sessionKey: v.string(), // random per browser; never shown
    createdAt: v.number(),
    reviewedAt: v.optional(v.number()),
  })
    .index('by_status_votes', ['status', 'votes'])
    .index('by_status_created', ['status', 'createdAt']),

  requestVotes: defineTable({
    requestId: v.id('requests'),
    sessionKey: v.string(),
    createdAt: v.number(),
  }).index('by_request_session', ['requestId', 'sessionKey']),

  supporters: defineTable({
    displayName: v.string(), // 2–40
    link: v.optional(v.string()), // https URL ≤ 200
    message: v.optional(v.string()), // ≤ 120
    channel: supportChannel,
    proofHint: v.optional(v.string()), // ≤ 12; deleted on approve/reject
    status: supporterStatus,
    month: v.string(), // "2026-12"
    createdAt: v.number(),
    reviewedAt: v.optional(v.number()),
  }).index('by_status_created', ['status', 'createdAt']),

  leads: defineTable({
    name: v.string(),
    email: v.string(),
    company: v.optional(v.string()),
    country: v.optional(v.string()),
    need: leadNeed,
    budget: v.optional(v.string()),
    timeline: v.optional(v.string()),
    message: v.string(),
    lang,
    status: v.union(v.literal('new'), v.literal('replied')),
    createdAt: v.number(), // deleted 12 months after createdAt (PX-028)
    emailed: v.boolean(), // Resend notification sent?
  }).index('by_created', ['createdAt']),

  // Opt-in only (F2).
  sketches: defineTable({
    strokes: v.string(), // JSON of normalised points, ≤ 16 KB
    topResult: v.optional(v.string()),
    intended: v.optional(v.string()), // name the user clicked after drawing, if any
    registryVersion: v.string(),
    createdAt: v.number(),
  }).index('by_created', ['createdAt']),

  // Rate-limit hits for admin Health; deleted after 30 days. `ipHash` stays unset: Convex actions never see the
  // visitor's IP address (ADR-10 "only if obtainable").
  abuseLog: defineTable({
    action: v.string(),
    sessionKey: v.string(),
    ipHash: v.optional(v.string()),
    createdAt: v.number(),
  }).index('by_created', ['createdAt']),
});
