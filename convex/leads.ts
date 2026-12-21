// S-23 hire form. A lead is stored, then (only when RESEND_API_KEY and LEAD_EMAIL are both set, ADR-18) e-mailed.
import { v } from 'convex/values';
import { validateLead } from 'validation';
import { internal } from './_generated/api';
import type { Doc, Id } from './_generated/dataModel';
import { action, internalAction, internalMutation, internalQuery } from './_generated/server';
import { checkSession, env, invalidFields, rateLimited, requireHuman } from './helpers';
import { allow } from './limits';
import { lang, leadNeed } from './schema';

export const submit = action({
  args: {
    sessionKey: v.string(), turnstileToken: v.string(), name: v.string(), email: v.string(), company: v.optional(v.string()),
    country: v.optional(v.string()), need: v.string(), budget: v.optional(v.string()), timeline: v.optional(v.string()),
    message: v.string(), consent: v.boolean(), lang,
  },
  returns: v.object({ ok: v.literal(true) }),
  handler: async (ctx, { sessionKey, turnstileToken, lang: language, ...input }): Promise<{ ok: true }> => {
    checkSession(sessionKey);
    await requireHuman(turnstileToken);
    const r = validateLead(input);
    if (!r.ok) throw invalidFields(r.errors);
    const { consent: _agreed, ...lead } = r.value; // consent is a condition for storing, not a stored field (S-30)
    const leadId: Id<'leads'> | null = await ctx.runMutation(internal.leads.create, { sessionKey, lang: language, ...lead });
    if (!leadId) throw rateLimited();
    return { ok: true };
  },
});

export const create = internalMutation({
  args: {
    sessionKey: v.string(), name: v.string(), email: v.string(), company: v.optional(v.string()), country: v.optional(v.string()),
    need: leadNeed, budget: v.optional(v.string()), timeline: v.optional(v.string()), message: v.string(), lang,
  },
  returns: v.union(v.id('leads'), v.null()),
  handler: async (ctx, { sessionKey, ...lead }): Promise<Id<'leads'> | null> => {
    if (!(await allow(ctx, 'leadSubmit', sessionKey))) return null;
    const id = await ctx.db.insert('leads', { ...lead, status: 'new', createdAt: Date.now(), emailed: false });
    await ctx.scheduler.runAfter(0, internal.leads.notify, { leadId: id });
    return id;
  },
});

export const get = internalQuery({ args: { leadId: v.id('leads') }, handler: (ctx, { leadId }): Promise<Doc<'leads'> | null> => ctx.db.get(leadId) });
export const markEmailed = internalMutation({
  args: { leadId: v.id('leads') },
  returns: v.null(),
  handler: async (ctx, { leadId }) => {
    if (await ctx.db.get(leadId)) await ctx.db.patch(leadId, { emailed: true });
    return null;
  },
});

const FROM = 'ArtUI <leads@send.artui.tarunno.tech>'; // ADR-18: the Resend subdomain, never the apex (Titan's SPF)
export const notify = internalAction({
  args: { leadId: v.id('leads') },
  returns: v.null(),
  handler: async (ctx, { leadId }): Promise<null> => {
    const key = env('RESEND_API_KEY');
    const to = env('LEAD_EMAIL');
    if (!key || !to) return null; // the lead is in the database and in /admin either way
    const lead: Doc<'leads'> | null = await ctx.runQuery(internal.leads.get, { leadId });
    if (!lead || lead.emailed) return null;
    const line = (label: string, value?: string) => (value ? `${label}: ${value}\n` : '');
    const text = [
      line('Name', lead.name), line('Email', lead.email), line('Company', lead.company), line('Country', lead.country), line('Need', lead.need),
      line('Budget', lead.budget), line('Timeline', lead.timeline), line('Language', lead.lang), `\n${lead.message}\n`,
    ].join('');
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
        body: JSON.stringify({ from: FROM, to: [to], reply_to: lead.email, subject: `ArtUI lead: ${lead.name} (${lead.need})`, text }),
      });
      if (res.ok) await ctx.runMutation(internal.leads.markEmailed, { leadId });
      else console.error(`leads.notify: Resend answered ${res.status}`); // status only: never the lead or the key
    } catch {
      console.error('leads.notify: Resend could not be reached');
    }
    return null;
  },
});
