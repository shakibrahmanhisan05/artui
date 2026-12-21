// S-06/F2 opt-in sketches: stored only after the visitor ticks the box and presses "Send sketch".
import { v } from 'convex/values';
import { cleanStrokes } from 'validation';
import { internal } from './_generated/api';
import { action, internalMutation } from './_generated/server';
import { checkSession, fail, rateLimited, requireHuman } from './helpers';
import { allow } from './limits';

const NAME_RE = /^[a-z0-9-]{1,64}$/;
const VERSION_RE = /^[A-Za-z0-9.+-]{1,40}$/;

export const submit = action({
  args: {
    sessionKey: v.string(), turnstileToken: v.string(), strokes: v.string(), topResult: v.optional(v.string()),
    intended: v.optional(v.string()), registryVersion: v.string(),
  },
  returns: v.object({ ok: v.literal(true) }),
  handler: async (ctx, { sessionKey, turnstileToken, strokes, topResult, intended, registryVersion }): Promise<{ ok: true }> => {
    checkSession(sessionKey);
    await requireHuman(turnstileToken);
    const clean = cleanStrokes(strokes);
    const names = [topResult, intended].filter((n): n is string => n !== undefined);
    if (!clean || !VERSION_RE.test(registryVersion) || !names.every((n) => NAME_RE.test(n))) throw fail('INVALID', 'Bad sketch.');
    const ok: boolean = await ctx.runMutation(internal.sketches.create, {
      sessionKey, strokes: clean, registryVersion, ...(topResult && { topResult }), ...(intended && { intended }),
    });
    if (!ok) throw rateLimited();
    return { ok: true };
  },
});

export const create = internalMutation({
  args: { sessionKey: v.string(), strokes: v.string(), topResult: v.optional(v.string()), intended: v.optional(v.string()), registryVersion: v.string() },
  returns: v.boolean(),
  handler: async (ctx, { sessionKey, ...row }) => {
    if (!(await allow(ctx, 'sketchSubmit', sessionKey))) return false;
    await ctx.db.insert('sketches', { ...row, createdAt: Date.now() }); // no sessionKey: a sketch is not tied to a browser
    return true;
  },
});
