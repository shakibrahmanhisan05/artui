// S-30 retention, daily at 03:00 Asia/Dhaka. /privacy states these periods: change both together.
import { v } from 'convex/values';
import { internal } from './_generated/api';
import type { Id } from './_generated/dataModel';
import { internalMutation } from './_generated/server';
import { DAY_MS, dayOf } from './counters';

export const KEEP_DAYS = { leads: 365, rejected: 30, abuseLog: 30, counterShards: 60 } as const;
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
    await drop(await ctx.db.query('supporters').withIndex('by_status_created', (q) => q.eq('status', 'rejected').lt('createdAt', before(KEEP_DAYS.rejected))).take(BATCH));

    // A rejected request goes with its votes; votes first, so a full batch never leaves votes without their request.
    const rejected = await ctx.db.query('requests').withIndex('by_status_created', (q) => q.eq('status', 'rejected').lt('createdAt', before(KEEP_DAYS.rejected))).take(20);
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
