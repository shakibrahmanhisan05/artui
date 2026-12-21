// S-24 requests board. Public text comes in through actions (Turnstile first), waits as `pending`, and is listed only
// after review in /admin. `requests.list` never returns a sessionKey (AC-S31-5).
import { v } from 'convex/values';
import { validateRequest } from 'validation';
import { internal } from './_generated/api';
import type { Doc } from './_generated/dataModel';
import { action, internalMutation, query } from './_generated/server';
import { checkSession, fail, invalidFields, rateLimited, requireHuman } from './helpers';
import { allow } from './limits';
import { requestStatus, requestType } from './schema';

export const submit = action({
  args: { sessionKey: v.string(), turnstileToken: v.string(), type: v.string(), title: v.string(), details: v.optional(v.string()) },
  returns: v.object({ ok: v.literal(true) }),
  handler: async (ctx, { sessionKey, turnstileToken, ...input }): Promise<{ ok: true }> => {
    checkSession(sessionKey);
    await requireHuman(turnstileToken);
    const r = validateRequest(input);
    if (!r.ok) throw invalidFields(r.errors);
    if (!(await ctx.runMutation(internal.requests.create, { sessionKey, ...r.value }))) throw rateLimited();
    return { ok: true };
  },
});

export const create = internalMutation({
  args: { sessionKey: v.string(), type: requestType, title: v.string(), details: v.optional(v.string()) },
  returns: v.boolean(),
  handler: async (ctx, args) => {
    if (!(await allow(ctx, 'requestSubmit', args.sessionKey))) return false;
    await ctx.db.insert('requests', { ...args, status: 'pending', votes: 0, createdAt: Date.now() });
    return true;
  },
});

export const vote = action({
  args: { sessionKey: v.string(), turnstileToken: v.string(), requestId: v.id('requests') },
  returns: v.object({ voted: v.boolean(), votes: v.number() }),
  handler: async (ctx, { sessionKey, turnstileToken, requestId }): Promise<{ voted: boolean; votes: number }> => {
    checkSession(sessionKey);
    await requireHuman(turnstileToken);
    const r: 'limited' | 'missing' | { voted: boolean; votes: number } = await ctx.runMutation(internal.requests.toggleVote, { sessionKey, requestId });
    if (r === 'limited') throw rateLimited();
    if (r === 'missing') throw fail('NOT_FOUND', 'That request is not open for votes.');
    return r;
  },
});

export const toggleVote = internalMutation({
  args: { sessionKey: v.string(), requestId: v.id('requests') },
  returns: v.union(v.literal('limited'), v.literal('missing'), v.object({ voted: v.boolean(), votes: v.number() })),
  handler: async (ctx, { sessionKey, requestId }) => {
    if (!(await allow(ctx, 'requestVote', sessionKey))) return 'limited' as const;
    const request = await ctx.db.get(requestId);
    if (!request || (request.status !== 'approved' && request.status !== 'planned')) return 'missing' as const;
    const mine = await ctx.db
      .query('requestVotes')
      .withIndex('by_request_session', (q) => q.eq('requestId', requestId).eq('sessionKey', sessionKey))
      .unique();
    if (mine) await ctx.db.delete(mine._id);
    else await ctx.db.insert('requestVotes', { requestId, sessionKey, createdAt: Date.now() });
    const votes = Math.max(0, request.votes + (mine ? -1 : 1));
    await ctx.db.patch(requestId, { votes });
    return { voted: !mine, votes };
  },
});

const PAGE = 20;
const MAX_OFFSET = 1000;
const publicRequest = v.object({
  id: v.id('requests'), type: requestType, title: v.string(), details: v.optional(v.string()), status: requestStatus,
  votes: v.number(), doneUrl: v.optional(v.string()), createdAt: v.number(),
});
const toPublic = (r: Doc<'requests'>) => ({
  id: r._id, type: r.type, title: r.title, status: r.status, votes: r.votes, createdAt: r.createdAt,
  ...(r.details !== undefined && { details: r.details }), ...(r.doneUrl !== undefined && { doneUrl: r.doneUrl }),
});

/** Top (votes) and New (date) list approved + planned; Done lists finished ones. `cursor` is the next offset. */
export const list = query({
  args: { tab: v.union(v.literal('top'), v.literal('new'), v.literal('done')), cursor: v.optional(v.string()) },
  returns: v.object({ items: v.array(publicRequest), cursor: v.union(v.string(), v.null()) }),
  handler: async (ctx, { tab, cursor }) => {
    const from = Number(cursor ?? 0);
    if (!Number.isInteger(from) || from < 0 || from > MAX_OFFSET) throw fail('INVALID', 'Bad cursor.');
    const statuses: readonly ('approved' | 'planned' | 'done')[] = tab === 'done' ? ['done'] : ['approved', 'planned'];
    const need = from + PAGE + 1;
    const rows = (
      await Promise.all(
        statuses.map((s) =>
          tab === 'top'
            ? ctx.db.query('requests').withIndex('by_status_votes', (q) => q.eq('status', s)).order('desc').take(need)
            : ctx.db.query('requests').withIndex('by_status_created', (q) => q.eq('status', s)).order('desc').take(need),
        ),
      )
    ).flat();
    rows.sort((a, b) => (tab === 'top' ? b.votes - a.votes : 0) || b.createdAt - a.createdAt);
    return { items: rows.slice(from, from + PAGE).map(toPublic), cursor: rows.length > from + PAGE ? String(from + PAGE) : null };
  },
});
