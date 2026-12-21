// S-28 admin functions. Every one takes `adminToken` and checks it first; with ADMIN_TOKEN unset nothing gets through.
import { v } from 'convex/values';
import { internal } from './_generated/api';
import type { Doc, Id } from './_generated/dataModel';
import { internalMutation, mutation, query } from './_generated/server';
import { DAY_MS, dayOf, ITEM_COPY } from './counters';
import { env, fail, sameSecret } from './helpers';
import { requestStatus, requestType, supportChannel, supporterStatus } from './schema';

async function requireAdmin(token: string) {
  const secret = env('ADMIN_TOKEN');
  if (!secret || !token || !(await sameSecret(token, secret))) throw fail('UNAUTHORIZED', 'That token did not work.');
}
const token = { adminToken: v.string() };
const done = v.object({ ok: v.literal(true) });
const OK = { ok: true } as const;

/** Everything the public pages show or are waiting to show, so that all of it can be taken down again: pending first. */
export const listPending = query({
  args: token,
  returns: v.object({
    requests: v.array(v.object({
      id: v.id('requests'), type: requestType, title: v.string(), details: v.optional(v.string()), status: requestStatus, votes: v.number(), createdAt: v.number(),
    })),
    supporters: v.array(v.object({
      id: v.id('supporters'), displayName: v.string(), link: v.optional(v.string()), message: v.optional(v.string()), channel: supportChannel,
      proofHint: v.optional(v.string()), status: supporterStatus, month: v.string(), createdAt: v.number(),
    })),
  }),
  handler: async (ctx, { adminToken }) => {
    await requireAdmin(adminToken);
    const by = (s: Doc<'requests'>['status']) => ctx.db.query('requests').withIndex('by_status_created', (q) => q.eq('status', s)).order('desc').take(100);
    const requests = [...(await by('pending')), ...(await by('approved')), ...(await by('planned')), ...(await by('done'))];
    const wall = (s: Doc<'supporters'>['status'], n: number) => ctx.db.query('supporters').withIndex('by_status_created', (q) => q.eq('status', s)).order('desc').take(n);
    const supporters = [...(await wall('pending', 100)), ...(await wall('approved', 300))];
    return {
      requests: requests.map(({ _id, type, title, details, status, votes, createdAt }) => ({ id: _id, type, title, status, votes, createdAt, ...(details !== undefined && { details }) })),
      supporters: supporters.map(({ _id, _creationTime, reviewedAt: _r, ...s }) => ({ id: _id, ...s })),
    };
  },
});

/** A done request links to a page of this site, so only a site path is accepted. */
const SITE_PATH = /^\/(?:[a-z0-9][a-z0-9-]*\/?)+$/;
export const reviewRequest = mutation({
  args: {
    ...token, requestId: v.id('requests'), doneUrl: v.optional(v.string()),
    status: v.union(v.literal('approved'), v.literal('planned'), v.literal('done'), v.literal('rejected')),
  },
  returns: done,
  handler: async (ctx, { adminToken, requestId, status, doneUrl }) => {
    await requireAdmin(adminToken);
    if (!(await ctx.db.get(requestId))) throw fail('NOT_FOUND', 'No such request.');
    if (doneUrl && (status !== 'done' || doneUrl.length > 200 || !SITE_PATH.test(doneUrl))) throw fail('INVALID', 'The link must be a page on this site, like /icons/bell.');
    await ctx.db.patch(requestId, { status, reviewedAt: Date.now(), ...(status === 'done' && { doneUrl: doneUrl || undefined }) });
    return OK;
  },
});

export const reviewSupporter = mutation({
  args: { ...token, supporterId: v.id('supporters'), status: v.union(v.literal('approved'), v.literal('rejected')) },
  returns: done,
  handler: async (ctx, { adminToken, supporterId, status }) => {
    await requireAdmin(adminToken);
    if (!(await ctx.db.get(supporterId))) throw fail('NOT_FOUND', 'No such supporter.');
    await ctx.db.patch(supporterId, { status, proofHint: undefined, reviewedAt: Date.now() }); // S-30: the proof hint goes on review, either way
    return OK;
  },
});

type AdminLead = Omit<Doc<'leads'>, '_id' | '_creationTime'> & { id: Id<'leads'> };
export const listLeads = query({
  args: token,
  handler: async (ctx, { adminToken }): Promise<AdminLead[]> => {
    await requireAdmin(adminToken);
    const rows = await ctx.db.query('leads').withIndex('by_created').order('desc').take(200);
    return rows.map(({ _id, _creationTime, ...lead }) => ({ id: _id, ...lead }));
  },
});

export const markLead = mutation({
  args: { ...token, leadId: v.id('leads') },
  returns: done,
  handler: async (ctx, { adminToken, leadId }) => {
    await requireAdmin(adminToken);
    if (!(await ctx.db.get(leadId))) throw fail('NOT_FOUND', 'No such lead.');
    await ctx.db.patch(leadId, { status: 'replied' });
    return OK;
  },
});

export const deleteLead = mutation({
  args: { ...token, leadId: v.id('leads') },
  returns: done,
  handler: async (ctx, { adminToken, leadId }) => {
    await requireAdmin(adminToken);
    if (await ctx.db.get(leadId)) await ctx.db.delete(leadId);
    return OK;
  },
});

const SKETCH_BATCH = 200;
/** Deletes every sketch stored up to now, in batches in the background. */
export const deleteSketches = mutation({
  args: token,
  returns: done,
  handler: async (ctx, { adminToken }) => {
    await requireAdmin(adminToken);
    await ctx.scheduler.runAfter(0, internal.admin.dropSketches, { before: Date.now() });
    return OK;
  },
});
export const dropSketches = internalMutation({
  args: { before: v.number() },
  returns: v.null(),
  handler: async (ctx, { before }): Promise<null> => {
    const rows = await ctx.db.query('sketches').withIndex('by_created', (q) => q.lte('createdAt', before)).take(SKETCH_BATCH);
    for (const r of rows) await ctx.db.delete(r._id);
    if (rows.length === SKETCH_BATCH) await ctx.scheduler.runAfter(0, internal.admin.dropSketches, { before });
    return null;
  },
});

const MAX_ROWS_PER_DAY = 3000;
/** Top 20 items by copies over the last 7 days. `partial` when a day had more rows than one query should read. */
export const topCounters = query({
  args: token,
  returns: v.object({ items: v.array(v.object({ key: v.string(), count: v.number() })), partial: v.boolean() }),
  handler: async (ctx, { adminToken }) => {
    await requireAdmin(adminToken);
    const sums = new Map<string, number>();
    let partial = false;
    for (let i = 0; i < 7; i++) {
      const day = dayOf(Date.now() - i * DAY_MS);
      const rows = await ctx.db.query('counterShards').withIndex('by_day', (q) => q.eq('day', day)).take(MAX_ROWS_PER_DAY);
      if (rows.length === MAX_ROWS_PER_DAY) partial = true;
      for (const r of rows) if (ITEM_COPY.test(r.key)) sums.set(r.key, (sums.get(r.key) ?? 0) + r.count);
    }
    const items = [...sums].map(([key, count]) => ({ key, count }));
    items.sort((a, b) => b.count - a.count || a.key.localeCompare(b.key));
    return { items: items.slice(0, 20), partial };
  },
});

const SHOWN_SKETCHES = 500;
/** What the Health and Sketches tabs show. Getting an answer at all is the "Convex reachable" check. */
export const health = query({
  args: token,
  returns: v.object({
    now: v.number(), sketches: v.number(), sketchesMore: v.boolean(), refused24h: v.record(v.string(), v.number()),
    email: v.boolean(), turnstile: v.boolean(), mcpStats: v.boolean(),
  }),
  handler: async (ctx, { adminToken }) => {
    await requireAdmin(adminToken);
    const sketches = await ctx.db.query('sketches').withIndex('by_created').take(SHOWN_SKETCHES + 1);
    const recent = await ctx.db.query('abuseLog').withIndex('by_created', (q) => q.gte('createdAt', Date.now() - DAY_MS)).take(1000);
    const refused24h: Record<string, number> = {};
    for (const r of recent) refused24h[r.action] = (refused24h[r.action] ?? 0) + 1;
    return {
      now: Date.now(), sketches: Math.min(sketches.length, SHOWN_SKETCHES), sketchesMore: sketches.length > SHOWN_SKETCHES, refused24h,
      // Whether each optional setting exists, never its value.
      email: Boolean(env('RESEND_API_KEY') && env('LEAD_EMAIL')), turnstile: Boolean(env('TURNSTILE_SECRET')), mcpStats: Boolean(env('MCP_STATS_SECRET')),
    };
  },
});
