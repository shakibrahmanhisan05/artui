// S-25 supporters wall. No amounts anywhere; the proof hint is for matching only and is deleted on review.
import { v } from 'convex/values';
import { validateSupporter } from 'validation';
import { internal } from './_generated/api';
import { action, internalMutation, query } from './_generated/server';
import { checkSession, fail, invalidFields, rateLimited, requireHuman } from './helpers';
import { allow } from './limits';
import { supportChannel } from './schema';

export const submit = action({
  args: {
    sessionKey: v.string(), turnstileToken: v.string(), displayName: v.string(), link: v.optional(v.string()),
    message: v.optional(v.string()), channel: v.string(), proofHint: v.optional(v.string()),
  },
  returns: v.object({ ok: v.literal(true) }),
  handler: async (ctx, { sessionKey, turnstileToken, ...input }): Promise<{ ok: true }> => {
    checkSession(sessionKey);
    await requireHuman(turnstileToken);
    const r = validateSupporter(input);
    if (!r.ok) throw invalidFields(r.errors);
    if (!(await ctx.runMutation(internal.supporters.create, { sessionKey, ...r.value }))) throw rateLimited();
    return { ok: true };
  },
});

const DHAKA_MS = 6 * 3600_000;
export const create = internalMutation({
  args: {
    sessionKey: v.string(), displayName: v.string(), link: v.optional(v.string()), message: v.optional(v.string()),
    channel: supportChannel, proofHint: v.optional(v.string()),
  },
  returns: v.boolean(),
  handler: async (ctx, { sessionKey, ...row }) => {
    if (!(await allow(ctx, 'supporterSubmit', sessionKey))) return false;
    const now = Date.now();
    await ctx.db.insert('supporters', { ...row, status: 'pending', month: new Date(now + DHAKA_MS).toISOString().slice(0, 7), createdAt: now });
    return true;
  },
});

const PAGE = 48;
export const list = query({
  args: { cursor: v.optional(v.string()) },
  returns: v.object({
    items: v.array(v.object({ displayName: v.string(), link: v.optional(v.string()), message: v.optional(v.string()), channel: supportChannel, month: v.string() })),
    cursor: v.union(v.string(), v.null()),
  }),
  handler: async (ctx, { cursor }) => {
    const before = cursor === undefined ? undefined : Number(cursor);
    if (before !== undefined && !(before > 0)) throw fail('INVALID', 'Bad cursor.');
    const rows = await ctx.db
      .query('supporters')
      .withIndex('by_status_created', (q) => (before === undefined ? q.eq('status', 'approved') : q.eq('status', 'approved').lt('createdAt', before)))
      .order('desc')
      .take(PAGE + 1);
    const page = rows.slice(0, PAGE);
    return {
      items: page.map(({ displayName, link, message, channel, month }) => ({ displayName, channel, month, ...(link !== undefined && { link }), ...(message !== undefined && { message }) })),
      cursor: rows.length > PAGE ? String(page[PAGE - 1]!.createdAt) : null,
    };
  },
});
