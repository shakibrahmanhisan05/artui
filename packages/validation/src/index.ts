// S-37 validation catalogue. The site forms and the Convex functions import this one module, so a value the browser
// accepts is a value the server accepts, with the same message (AC-S37-1). Messages come from the S-37 table through
// `pnpm copy:gen` (messages.gen.ts). No dependencies: it runs in the browser, in Convex and in Node.
import { messages, type ValKey } from './messages.gen.ts';

export { messages, type ValKey };
export type Lang = 'en' | 'bn';
export type FieldErrors<F extends string = string> = Partial<Record<F, ValKey>>;
export type Result<T, F extends string = string> = { ok: true; value: T } | { ok: false; errors: FieldErrors<F> };

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
export function message(key: ValKey, lang: Lang = 'en', vars: Record<string, string | number> = {}): string {
  return messages[lang][key].replace(/\{(\w+)\}/g, (m, k: string) => {
    if (!(k in vars)) return m;
    const s = String(vars[k]);
    return lang === 'bn' ? s.replace(/\d/g, (d) => BN_DIGITS[Number(d)]!) : s;
  });
}

// ---- Text rules (S-37 "Rules for all text") -----------------------------------------------------------------------

/** Control characters except tab/newline, plus the bidi overrides that can disguise a name or a link. */
const CONTROL = /[\u0000-\u0008\u000B-\u001F\u007F-\u009F\u202A-\u202E\u2066-\u2069]/g;
/** One line: trimmed, controls removed, any run of white space becomes one space. ZWJ/ZWNJ stay (Bangla needs them). */
export const cleanLine = (s: unknown): string => (typeof s === 'string' ? s.replace(CONTROL, '').replace(/\s+/g, ' ').trim() : '');
/** Several lines: trimmed, controls removed, line breaks kept (CRLF → LF). */
export const cleanText = (s: unknown): string => (typeof s === 'string' ? s.replace(/\r\n?/g, '\n').replace(CONTROL, '').trim() : '');
/** Length in characters people see as letters and signs (code points), not UTF-16 units. */
export const len = (s: string): number => [...s].length;

const URLS = /(?:https?:\/\/|www\.)\S+/gi;
export const countUrls = (s: string): number => (s.match(URLS) ?? []).length;
/** A link in a name: a scheme, `www.`, or a bare domain with a common ending. "Md.Hasan" is a name, not a link. */
const URL_IN_NAME = /https?:\/\/|www\.|[a-z0-9-]+\.(?:com|net|org|io|dev|app|xyz|info|biz|shop|store|online|site|tech|top|link|bd|in|ru|cn)(?=$|[/?#\s,;:!)])/i;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const between = (s: string, min: number, max: number) => len(s) >= min && len(s) <= max;

/** `https://` only, ≤ 200, a host with a dot, no `user:pass@` (it can hide the real host). */
export function isHttpsUrl(s: string): boolean {
  if (len(s) > 200 || !/^https:\/\//i.test(s) || /\s/.test(s)) return false;
  try {
    const u = new URL(s);
    return u.protocol === 'https:' && /[^.]\.[^.]/.test(u.hostname) && !u.username && !u.password;
  } catch {
    return false;
  }
}

/** Every S-37 rule as `(cleaned value) → key of the broken rule, or null`. `val.summary` is a heading, not a rule. */
export const rules = {
  required: (s: string): ValKey | null => (s ? null : 'val.required'),
  hireName: (s: string): ValKey | null => (between(s, 2, 80) ? null : 'val.name.length'),
  email: (s: string): ValKey | null => (len(s) <= 254 && EMAIL.test(s) ? null : 'val.email'),
  messageShort: (s: string): ValKey | null => (len(s) >= 20 ? null : 'val.message.short'),
  messageLong: (s: string): ValKey | null => (len(s) <= 2000 ? null : 'val.message.long'),
  consent: (v: unknown): ValKey | null => (v === true ? null : 'val.consent'),
  choice: (v: unknown, options: readonly string[]): ValKey | null => (typeof v === 'string' && options.includes(v) ? null : 'val.choice'),
  requestTitle: (s: string): ValKey | null => (between(s, 3, 60) ? null : 'val.req.title'),
  requestDetails: (s: string): ValKey | null => (len(s) <= 500 ? null : 'val.req.details'),
  supporterName: (s: string): ValKey | null => (between(s, 2, 40) && !URL_IN_NAME.test(s) ? null : 'val.sup.name'),
  url: (s: string): ValKey | null => (isHttpsUrl(s) ? null : 'val.url'),
  /** Also used for the lead's company field: S-23 gives it the same ≤ 120 limit and this is the matching message. */
  max120: (s: string): ValKey | null => (len(s) <= 120 ? null : 'val.sup.message'),
  proof: (s: string): ValKey | null => (len(s) <= 12 ? null : 'val.proof.long'),
  links: (s: string): ValKey | null => (countUrls(s) <= 2 ? null : 'val.links.max'),
} as const;

/** The first broken rule wins, so a field shows one message at a time. */
const first = (...keys: (ValKey | null)[]): ValKey | undefined => keys.find((k): k is ValKey => k !== null);

function finish<T, F extends string>(value: T, found: Partial<Record<F, ValKey | undefined>>): Result<T, F> {
  const errors = Object.fromEntries(Object.entries(found).filter(([, k]) => k)) as FieldErrors<F>;
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value };
}

// ---- S-23 leads ---------------------------------------------------------------------------------------------------

export const LEAD_NEEDS = ['site', 'icons', 'templates', 'system', 'other'] as const;
export const LEAD_BUDGETS = ['usd1', 'usd2', 'usd3', 'usd4', 'bdt1', 'bdt2', 'bdt3', 'unsure'] as const;
export const LEAD_TIMELINES = ['asap', '1to3', 'later', 'unsure'] as const;
export type LeadNeed = (typeof LEAD_NEEDS)[number];
export type LeadField = 'name' | 'email' | 'company' | 'country' | 'need' | 'budget' | 'timeline' | 'message' | 'consent';
/** Field order on the page; the error summary lists them in this order. */
export const LEAD_FIELDS: readonly LeadField[] = ['name', 'email', 'company', 'country', 'need', 'budget', 'timeline', 'message', 'consent'];
export interface Lead { name: string; email: string; company?: string; country?: string; need: LeadNeed; budget?: string; timeline?: string; message: string; consent: true }

export function validateLead(input: Partial<Record<LeadField, unknown>>): Result<Lead, LeadField> {
  const name = cleanLine(input.name);
  const email = cleanLine(input.email);
  const company = cleanLine(input.company);
  const country = cleanLine(input.country);
  const budget = cleanLine(input.budget);
  const timeline = cleanLine(input.timeline);
  const text = cleanText(input.message);
  return finish<Lead, LeadField>(
    {
      name, email, need: input.need as LeadNeed, message: text, consent: true,
      ...(company && { company }), ...(country && { country }), ...(budget && { budget }), ...(timeline && { timeline }),
    },
    {
      name: first(rules.required(name), rules.hireName(name), rules.links(name)),
      email: first(rules.required(email), rules.email(email)),
      company: first(rules.max120(company), rules.links(company)),
      country: country && !/^[A-Z]{2}$/.test(country) ? 'val.choice' : undefined,
      need: first(rules.choice(input.need, LEAD_NEEDS)),
      budget: budget ? first(rules.choice(budget, LEAD_BUDGETS)) : undefined,
      timeline: timeline ? first(rules.choice(timeline, LEAD_TIMELINES)) : undefined,
      message: first(rules.required(text), rules.messageShort(text), rules.messageLong(text), rules.links(text)),
      consent: first(rules.consent(input.consent)),
    },
  );
}

// ---- S-24 requests ------------------------------------------------------------------------------------------------

export const REQUEST_TYPES = ['icon', 'component', 'template'] as const;
export type RequestType = (typeof REQUEST_TYPES)[number];
export type RequestField = 'type' | 'title' | 'details';
export const REQUEST_FIELDS: readonly RequestField[] = ['type', 'title', 'details'];
export interface RequestInput { type: RequestType; title: string; details?: string }

export function validateRequest(input: Partial<Record<RequestField, unknown>>): Result<RequestInput, RequestField> {
  const title = cleanLine(input.title);
  const details = cleanText(input.details);
  return finish<RequestInput, RequestField>(
    { type: input.type as RequestType, title, ...(details && { details }) },
    {
      type: first(rules.choice(input.type, REQUEST_TYPES)),
      title: first(rules.required(title), rules.requestTitle(title), rules.links(title)),
      details: first(rules.requestDetails(details), rules.links(details)),
    },
  );
}

// ---- S-25 supporters ----------------------------------------------------------------------------------------------

export const SUPPORT_CHANNELS = ['card', 'crypto', 'bkash'] as const;
export type SupportChannel = (typeof SUPPORT_CHANNELS)[number];
export type SupporterField = 'displayName' | 'link' | 'message' | 'channel' | 'proofHint';
export const SUPPORTER_FIELDS: readonly SupporterField[] = ['displayName', 'link', 'message', 'channel', 'proofHint'];
export interface SupporterInput { displayName: string; link?: string; message?: string; channel: SupportChannel; proofHint?: string }

export function validateSupporter(input: Partial<Record<SupporterField, unknown>>): Result<SupporterInput, SupporterField> {
  const displayName = cleanLine(input.displayName);
  const link = cleanLine(input.link);
  const text = cleanLine(input.message);
  const proofHint = cleanLine(input.proofHint);
  return finish<SupporterInput, SupporterField>(
    { displayName, channel: input.channel as SupportChannel, ...(link && { link }), ...(text && { message: text }), ...(proofHint && { proofHint }) },
    {
      displayName: first(rules.required(displayName), rules.supporterName(displayName)),
      link: link ? first(rules.url(link)) : undefined,
      message: first(rules.max120(text), rules.links(text)),
      channel: first(rules.choice(input.channel, SUPPORT_CHANNELS)),
      proofHint: first(rules.proof(proofHint)),
    },
  );
}

// ---- S-06 opt-in sketches (no visible message: the canvas cannot produce a bad one, so a failure is a bad caller) --

export const SKETCH_MAX_BYTES = 16 * 1024;
/** Strokes as JSON: 1–64 strokes of [x, y] points, each 0–1, ≤ 16 KB. Returns the re-serialised JSON or null. */
export function cleanStrokes(json: unknown): string | null {
  if (typeof json !== 'string' || json.length > SKETCH_MAX_BYTES) return null;
  let data: unknown;
  try { data = JSON.parse(json); } catch { return null; }
  if (!Array.isArray(data) || data.length < 1 || data.length > 64) return null;
  for (const stroke of data) {
    if (!Array.isArray(stroke) || stroke.length < 1) return null;
    for (const p of stroke) {
      if (!Array.isArray(p) || p.length !== 2 || !p.every((n) => typeof n === 'number' && n >= 0 && n <= 1)) return null;
    }
  }
  return JSON.stringify(data);
}
