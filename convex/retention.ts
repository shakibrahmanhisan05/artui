// S-30 retention, daily at 03:00 Asia/Dhaka. The periods live in keep.ts, which /privacy prints too.
import { v } from 'convex/values';
import { components, internal } from './_generated/api';
import type { Id } from './_generated/dataModel';
import { internalMutation } from './_generated/server';
import { DAY_MS, dayOf } from './counters';
import { KEEP_DAYS } from './keep';

const BATCH = 200;
type Deletable = Id<'leads'> | Id<'requests'> | Id<'requestVotes'> | Id<'supporters'> | Id<'abuseLog'> | Id<'counterShards'>;

export const run = internalMutation({
  args: {},
  returns: v.number(),
  handler: async (ctx): Promise<number> => {
    const before = (days: number) => Date.now() - days * DAY_MS;
    let deleted = 0;
    let more = false;
    const drop = async (rows: { _id: Deletable }[]) => {
      for (const r of rows) await ctx.db.delete(r._id);
      deleted += rows.length;
      if (rows.length === BATCH) more = true;
    };

    await drop(await ctx.db.query('leads').withIndex('by_created', (q) => q.lt('createdAt', before(KEEP_DAYS.leads))).take(BATCH));
    await drop(await ctx.db.query('abuseLog').withIndex('by_created', (q) => q.lt('createdAt', before(KEEP_DAYS.abuseLog))).take(BATCH));
    // The rate limiter's own table keeps one row per browser and action. The longest limit is a day, so older rows do nothing.
    await ctx.runMutation(components.rateLimiter.lib.clearAll, { before: before(KEEP_DAYS.rateLimits) });

    // Rejected entries go 30 days after the review, not after they were sent.
    const past = <T extends { createdAt: number; reviewedAt?: number }>(rows: T[]) => rows.filter((r) => (r.reviewedAt ?? r.createdAt) < before(KEEP_DAYS.rejected));
    await drop(past(await ctx.db.query('supporters').withIndex('by_status_created', (q) => q.eq('status', 'rejected').lt('createdAt', before(KEEP_DAYS.rejected))).take(BATCH)));

    // A rejected request goes with its votes; votes first, so a full batch never leaves votes without their request.
    const rejected = past(await ctx.db.query('requests').withIndex('by_status_created', (q) => q.eq('status', 'rejected').lt('createdAt', before(KEEP_DAYS.rejected))).take(BATCH)).slice(0, 20);
    if (rejected.length === 20) more = true;
    for (const r of rejected) {
      const votes = await ctx.db.query('requestVotes').withIndex('by_request_session', (q) => q.eq('requestId', r._id)).take(BATCH);
      await drop(votes);
      if (votes.length < BATCH) await drop([r]);
    }

    // Only shards whose whole count is already in counterTotals.
    const old = await ctx.db.query('counterShards').withIndex('by_day', (q) => q.lt('day', dayOf(before(KEEP_DAYS.counterShards)))).take(BATCH);
    const safe = old.filter((r) => r.clean);
    await drop(safe);
    if (old.length === BATCH && safe.length) more = true;

    if (more) await ctx.scheduler.runAfter(0, internal.retention.run, {});
    return deleted;
  },
});
