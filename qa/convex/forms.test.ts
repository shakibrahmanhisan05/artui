// S-31 form actions, S-28 admin, offline with convex-test. Cloudflare's siteverify is stubbed; no real key is used.
import { convexTest } from 'convex-test';
import rateLimiter from '@convex-dev/rate-limiter/test';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { api, components, internal } from '../../convex/_generated/api.js';
import schema from '../../convex/schema.ts';
import { validateLead } from 'validation';

const modules = import.meta.glob('../../convex/**/*.*s');
const setup = () => { const t = convexTest(schema, modules); rateLimiter.register(t); return t; };
const SK = 'test-session-0000000001';
const ADMIN = 'test-admin-not-real-0001';
const human = { sessionKey: SK, turnstileToken: 'good' };
const calls: { url: string; body: string }[] = [];
let hostname = 'artui.tarunno.tech';

beforeEach(() => {
  calls.length = 0;
  hostname = 'artui.tarunno.tech';
  vi.stubEnv('TURNSTILE_SECRET', 'test-turnstile-not-real');
  vi.stubEnv('ADMIN_TOKEN', ADMIN);
  vi.stubGlobal('fetch', async (url: string, init: { body: string }) => {
    calls.push({ url: String(url), body: init.body });
    if (String(url).includes('siteverify')) return Response.json({ success: new URLSearchParams(init.body).get('response') === 'good', hostname });
    return Response.json({ id: 'sent' });
  });
});
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.useRealTimers(); });

/** The `data` of the ConvexError a call throws (what the site's HTTP client gets as `errorData`). */
async function errorOf(p: Promise<unknown>): Promise<{ code: string; errors?: Record<string, string> }> {
  try { await p; } catch (e) {
    const data = (e as { data?: unknown }).data;
    return typeof data === 'string' ? JSON.parse(data) : (data as { code: string });
  }
  throw new Error('expected an error');
}
const lead = { name: 'Rahim', email: 'rahim@example.com', need: 'site', message: 'We need a small shop site please.', consent: true, lang: 'en' as const };
const request = { type: 'icon', title: 'Rickshaw with a hood' };
const supporter = { displayName: 'Rahim', channel: 'bkash', proofHint: 'A1B2', link: 'https://example.com', message: 'Thanks' };
const sketch = { strokes: '[[[0,0],[1,1]]]', registryVersion: '1.0.0+abc' };

describe('AC-S31-1: every form action needs a Turnstile pass', () => {
  it('rejects a missing token, a failed token, a wrong host and an unset secret with TURNSTILE', async () => {
    const t = setup();
    const id = await t.run((ctx) => ctx.db.insert('requests', { type: 'icon', title: 'Van', status: 'approved', votes: 0, sessionKey: SK, createdAt: 1 }));
    const all = (turnstileToken: string) => {
      const h = { sessionKey: SK, turnstileToken };
      return [
        t.action(api.requests.submit, { ...h, ...request }), t.action(api.requests.vote, { ...h, requestId: id }), t.action(api.supporters.submit, { ...h, ...supporter }),
        t.action(api.leads.submit, { ...h, ...lead }), t.action(api.sketches.submit, { ...h, ...sketch }),
      ];
    };
    for (const token of ['', 'bad', 'x'.repeat(3000)]) for (const p of all(token)) expect((await errorOf(p)).code).toBe('TURNSTILE');
    hostname = 'evil.example';
    for (const p of all('good')) expect((await errorOf(p)).code).toBe('TURNSTILE');
    hostname = 'artui.tarunno.tech';
    vi.stubEnv('TURNSTILE_SECRET', '');
    for (const p of all('good')) expect((await errorOf(p)).code).toBe('TURNSTILE');
    expect(await t.run(async (ctx) => (await ctx.db.query('leads').collect()).length + (await ctx.db.query('supporters').collect()).length + (await ctx.db.query('requestVotes').collect()).length)).toBe(0);
  });
  it('accepts a host listed in TURNSTILE_HOSTS', async () => {
    const t = setup();
    hostname = 'artui.preview.example';
    expect((await errorOf(t.action(api.requests.submit, { ...human, ...request }))).code).toBe('TURNSTILE');
    vi.stubEnv('TURNSTILE_HOSTS', 'other.example, artui.preview.example');
    expect(await t.action(api.requests.submit, { ...human, ...request })).toEqual({ ok: true });
  });
});

describe('leads (S-23)', () => {
  it('AC-S23-1: a valid lead stores one row; without Resend nothing is e-mailed', async () => {
    vi.useFakeTimers();
    const t = setup();
    expect(await t.action(api.leads.submit, { ...human, ...lead, company: ' Acme ', country: 'BD', budget: 'bdt2' })).toEqual({ ok: true });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    const rows = await t.run((ctx) => ctx.db.query('leads').collect());
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ name: 'Rahim', company: 'Acme', country: 'BD', budget: 'bdt2', lang: 'en', status: 'new', emailed: false });
    expect(JSON.stringify(rows)).not.toContain(SK);
    expect(calls.every((c) => c.url.includes('siteverify'))).toBe(true);
  });
  it('e-mails once when RESEND_API_KEY and LEAD_EMAIL are set, and marks the row', async () => {
    vi.useFakeTimers();
    vi.stubEnv('RESEND_API_KEY', 'test-resend-not-real');
    vi.stubEnv('LEAD_EMAIL', 'owner@example.com');
    const t = setup();
    await t.action(api.leads.submit, { ...human, ...lead });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    const mail = calls.filter((c) => c.url.includes('resend.com'));
    expect(mail).toHaveLength(1);
    expect(JSON.parse(mail[0]!.body)).toMatchObject({ to: ['owner@example.com'], reply_to: 'rahim@example.com' });
    expect((await t.run((ctx) => ctx.db.query('leads').collect()))[0]!.emailed).toBe(true);
  });
  it('AC-S37-1: the server returns the same S-37 keys the browser module returns', async () => {
    const t = setup();
    const bad = { ...lead, name: 'R', email: 'nope', message: 'short', consent: false, need: 'x' };
    const e = await errorOf(t.action(api.leads.submit, { ...human, ...bad }));
    const local = validateLead(bad);
    expect(e).toMatchObject({ code: 'INVALID', errors: local.ok ? {} : local.errors });
    expect(e.errors).toEqual({ name: 'val.name.length', email: 'val.email', message: 'val.message.short', consent: 'val.consent', need: 'val.choice' });
  });
  it('the 6th lead in a day is RATE_LIMITED and logged', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const t = setup();
    for (let i = 0; i < 5; i++) await t.action(api.leads.submit, { ...human, ...lead });
    expect((await errorOf(t.action(api.leads.submit, { ...human, ...lead }))).code).toBe('RATE_LIMITED');
    const log = await t.run((ctx) => ctx.db.query('abuseLog').collect());
    expect(log).toHaveLength(1);
    expect(log[0]).toMatchObject({ action: 'leadSubmit', sessionKey: SK });
    expect(log[0]!.ipHash).toBeUndefined();
  });
});

describe('requests (S-24)', () => {
  it('AC-S24-1 + AC-S31-5: pending is never listed; approved is, without a sessionKey', async () => {
    const t = setup();
    await t.action(api.requests.submit, { ...human, ...request, details: 'With <b>bells</b>' });
    for (const tab of ['top', 'new', 'done'] as const) expect((await t.query(api.requests.list, { tab })).items).toEqual([]);
    const { requests: [r] } = await t.query(api.admin.listPending, { adminToken: ADMIN });
    await t.mutation(api.admin.reviewRequest, { adminToken: ADMIN, requestId: r!.id, status: 'approved' });
    const top = await t.query(api.requests.list, { tab: 'top' });
    expect(top.items).toHaveLength(1);
    expect(top.items[0]).toMatchObject({ title: request.title, details: 'With <b>bells</b>', status: 'approved', votes: 0 });
    expect(JSON.stringify(top)).not.toContain(SK);
    expect((await t.query(api.requests.list, { tab: 'done' })).items).toEqual([]);
    await t.mutation(api.admin.reviewRequest, { adminToken: ADMIN, requestId: r!.id, status: 'done', doneUrl: '/icons/rickshaw' });
    expect((await t.query(api.requests.list, { tab: 'done' })).items[0]).toMatchObject({ status: 'done', doneUrl: '/icons/rickshaw' });
    expect((await t.query(api.requests.list, { tab: 'top' })).items).toEqual([]);
  });
  it('AC-S24-2: a vote toggles; two browsers count separately; closed requests are NOT_FOUND', async () => {
    const t = setup();
    const add = (status: 'approved' | 'pending' | 'done') => t.run((ctx) => ctx.db.insert('requests', { type: 'icon', title: 'Van', status, votes: 0, sessionKey: SK, createdAt: 1 }));
    const open = await add('approved');
    expect(await t.action(api.requests.vote, { ...human, requestId: open })).toEqual({ voted: true, votes: 1 });
    expect(await t.action(api.requests.vote, { ...human, sessionKey: 'other-session-000000002', requestId: open })).toEqual({ voted: true, votes: 2 });
    expect(await t.action(api.requests.vote, { ...human, requestId: open })).toEqual({ voted: false, votes: 1 });
    expect((await t.query(api.requests.list, { tab: 'top' })).items[0]!.votes).toBe(1);
    for (const s of ['pending', 'done'] as const) expect((await errorOf(t.action(api.requests.vote, { ...human, requestId: await add(s) }))).code).toBe('NOT_FOUND');
  });
  it('AC-S24-3: the 11th request in an hour from one session is RATE_LIMITED', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const t = setup();
    for (let i = 0; i < 10; i++) await t.action(api.requests.submit, { ...human, ...request });
    expect((await errorOf(t.action(api.requests.submit, { ...human, ...request }))).code).toBe('RATE_LIMITED');
    expect(await t.run(async (ctx) => (await ctx.db.query('requests').collect()).length)).toBe(10);
  });
  it('pages through 45 requests in vote order, 20 at a time, across both open statuses', async () => {
    const t = setup();
    await t.run(async (ctx) => { for (let i = 0; i < 45; i++) await ctx.db.insert('requests', { type: 'icon', title: `R${i}`, status: i % 2 ? 'approved' : 'planned', votes: i, sessionKey: SK, createdAt: i }); });
    const seen: number[] = [];
    let cursor: string | undefined;
    for (;;) {
      const page: { items: { votes: number }[]; cursor: string | null } = await t.query(api.requests.list, { tab: 'top', ...(cursor && { cursor }) });
      seen.push(...page.items.map((r) => r.votes));
      if (!page.cursor) break;
      cursor = page.cursor;
    }
    expect(seen).toEqual(Array.from({ length: 45 }, (_, i) => 44 - i));
    expect((await errorOf(t.query(api.requests.list, { tab: 'top', cursor: '-1' }))).code).toBe('INVALID');
  });
});

describe('supporters (S-25)', () => {
  it('waits for review, lists only public fields, and drops the proof hint on review', async () => {
    const t = setup();
    await t.action(api.supporters.submit, { ...human, ...supporter });
    expect((await t.query(api.supporters.list, {})).items).toEqual([]);
    const { supporters: [s] } = await t.query(api.admin.listPending, { adminToken: ADMIN });
    expect(s!.proofHint).toBe('A1B2');
    await t.mutation(api.admin.reviewSupporter, { adminToken: ADMIN, supporterId: s!.id, status: 'approved' });
    const { items } = await t.query(api.supporters.list, {});
    expect(Object.keys(items[0]!).sort()).toEqual(['channel', 'displayName', 'link', 'message', 'month']);
    expect(items[0]!.month).toMatch(/^\d{4}-\d{2}$/);
    expect((await t.run((ctx) => ctx.db.query('supporters').collect()))[0]!.proofHint).toBeUndefined();
    // Anyone can ask to be taken down again: the approved entry stays in the admin list.
    expect((await t.query(api.admin.listPending, { adminToken: ADMIN })).supporters).toMatchObject([{ id: s!.id, status: 'approved' }]);
  });
  it('AC-S25-3: refuses a proof hint over 12 characters; the 4th in a day is RATE_LIMITED', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const t = setup();
    expect((await errorOf(t.action(api.supporters.submit, { ...human, ...supporter, proofHint: 'ABCDEFGHIJKLM' }))).errors).toEqual({ proofHint: 'val.proof.long' });
    for (let i = 0; i < 3; i++) await t.action(api.supporters.submit, { ...human, ...supporter });
    expect((await errorOf(t.action(api.supporters.submit, { ...human, ...supporter }))).code).toBe('RATE_LIMITED');
  });
});

describe('sketches (S-06 opt-in)', () => {
  it('stores clean strokes without the session key and refuses anything else', async () => {
    const t = setup();
    await t.action(api.sketches.submit, { ...human, ...sketch, topResult: 'bell' });
    const [row] = await t.run((ctx) => ctx.db.query('sketches').collect());
    expect(row).toMatchObject({ strokes: '[[[0,0],[1,1]]]', topResult: 'bell' });
    expect(JSON.stringify(row)).not.toContain(SK);
    for (const bad of [{ strokes: '[[[5,5]]]' }, { topResult: '<script>' }, { registryVersion: '' }]) expect((await errorOf(t.action(api.sketches.submit, { ...human, ...sketch, ...bad }))).code).toBe('INVALID');
  });
});

describe('AC-S28-2 / AC-S31-3: admin', () => {
  it('every admin function answers UNAUTHORIZED without the right token, and with no token configured', async () => {
    const t = setup();
    const { leadId, requestId, supporterId } = await t.run(async (ctx) => ({
      leadId: await ctx.db.insert('leads', { name: 'A', email: 'a@b.co', need: 'site', message: 'm', lang: 'en', status: 'new', createdAt: 1, emailed: false }),
      requestId: await ctx.db.insert('requests', { type: 'icon', title: 'Van', status: 'pending', votes: 0, sessionKey: SK, createdAt: 1 }),
      supporterId: await ctx.db.insert('supporters', { displayName: 'A', channel: 'card', status: 'pending', month: '2026-12', createdAt: 1 }),
    }));
    const all = (adminToken: string) => [
      t.query(api.admin.listPending, { adminToken }), t.query(api.admin.listLeads, { adminToken }), t.query(api.admin.topCounters, { adminToken }), t.query(api.admin.health, { adminToken }),
      t.mutation(api.admin.reviewRequest, { adminToken, requestId, status: 'approved' }), t.mutation(api.admin.reviewSupporter, { adminToken, supporterId, status: 'approved' }),
      t.mutation(api.admin.markLead, { adminToken, leadId }), t.mutation(api.admin.deleteLead, { adminToken, leadId }), t.mutation(api.admin.deleteSketches, { adminToken }),
    ];
    for (const p of [...all(''), ...all('wrong')]) expect((await errorOf(p)).code).toBe('UNAUTHORIZED');
    vi.stubEnv('ADMIN_TOKEN', '');
    for (const p of [...all(''), ...all(ADMIN)]) expect((await errorOf(p)).code).toBe('UNAUTHORIZED');
    expect(await t.run((ctx) => ctx.db.get(leadId))).toMatchObject({ status: 'new' });
  });
  it('marks, deletes and links; a done link must be a page on this site', async () => {
    vi.useFakeTimers();
    const t = setup();
    await t.action(api.leads.submit, { ...human, ...lead });
    await t.action(api.sketches.submit, { ...human, ...sketch });
    const [l] = await t.query(api.admin.listLeads, { adminToken: ADMIN });
    await t.mutation(api.admin.markLead, { adminToken: ADMIN, leadId: l!.id });
    expect((await t.query(api.admin.listLeads, { adminToken: ADMIN }))[0]!.status).toBe('replied');
    await t.mutation(api.admin.deleteLead, { adminToken: ADMIN, leadId: l!.id });
    expect(await t.query(api.admin.listLeads, { adminToken: ADMIN })).toEqual([]);
    expect((await t.query(api.admin.health, { adminToken: ADMIN })).sketches).toBe(1);
    await t.mutation(api.admin.deleteSketches, { adminToken: ADMIN });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect((await t.query(api.admin.health, { adminToken: ADMIN })).sketches).toBe(0);
    const requestId = await t.run((ctx) => ctx.db.insert('requests', { type: 'icon', title: 'Van', status: 'approved', votes: 0, sessionKey: SK, createdAt: 1 }));
    for (const doneUrl of ['https://evil.example', '//evil.example', 'javascript:alert(1)', '/icons/../x'])
      expect((await errorOf(t.mutation(api.admin.reviewRequest, { adminToken: ADMIN, requestId, status: 'done', doneUrl }))).code).toBe('INVALID');
  });
});

describe('rollup and retention (S-30)', () => {
  it('rolls shards into item keys and site totals once, and never twice', async () => {
    const t = setup();
    const track = (key: string, n: number) => t.mutation(api.counters.track, { sessionKey: SK, events: [{ key, n }] });
    await track('icon:bell:copy', 3); await track('palette:plum-noir-wasabi:palette_copy', 2); await track('install:cursor:install_copy', 4); await track('icon:bell:download', 5);
    await t.mutation(internal.mcpStats.flush, { counts: { get_icon: 6 } });
    const KEYS = ['all:copy', 'all:install_copy', 'all:mcp_call', 'icon:bell:copy'];
    expect(await t.query(api.counters.totals, { keys: KEYS })).toEqual({ 'all:copy': 0, 'all:install_copy': 0, 'all:mcp_call': 0, 'icon:bell:copy': 0 });
    await t.mutation(internal.counters.rollup, {});
    await t.mutation(internal.counters.rollup, {});
    expect(await t.query(api.counters.totals, { keys: KEYS })).toEqual({ 'all:copy': 5, 'all:install_copy': 4, 'all:mcp_call': 6, 'icon:bell:copy': 3 });
    await track('icon:bell:copy', 1);
    expect(await t.query(api.counters.item, { key: 'icon:bell:copy' })).toBe(4); // live, before the next rollup
    await t.mutation(internal.counters.rollup, {});
    expect(await t.query(api.counters.item, { key: 'icon:bell:copy' })).toBe(4);
    expect((await t.query(api.counters.totals, { keys: ['all:copy'] }))['all:copy']).toBe(6);
    await expect(t.query(api.counters.totals, { keys: ['nope'] })).rejects.toThrow(/INVALID|known/);
  });
  it('AC-S27-1: forgets the rate limiter’s row of a browser two days after its first action', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const t = setup();
    const left = () => t.run((ctx) => ctx.runQuery(components.rateLimiter.lib.getValue, { name: 'leadSubmit', key: SK, config: { kind: 'fixed window', rate: 5, period: 24 * 3600_000 } })).then((r) => r.value);
    await t.action(api.leads.submit, { ...human, ...lead });
    expect(await left()).toBe(4);
    vi.setSystemTime(Date.now() + 1.5 * 24 * 3600_000);
    await t.mutation(internal.retention.run, {});
    expect(await left()).toBe(4);
    vi.setSystemTime(Date.now() + 24 * 3600_000);
    await t.mutation(internal.retention.run, {});
    expect(await left()).toBe(5); // no row: the full allowance
  });
  it('AC-S30-2: deletes what is past its period, keeps what is not, and keeps lifetime totals', async () => {
    const t = setup();
    const DAY = 24 * 3600_000;
    const ago = (d: number) => Date.now() - d * DAY;
    const leadRow = { name: 'A', email: 'a@b.co', need: 'site', message: 'm', lang: 'en', status: 'new', emailed: false } as const;
    await t.run(async (ctx) => {
      for (const d of [364, 366]) await ctx.db.insert('leads', { ...leadRow, name: `d${d}`, createdAt: ago(d) });
      for (const d of [29, 31]) await ctx.db.insert('abuseLog', { action: `d${d}`, sessionKey: SK, createdAt: ago(d) });
      for (const [status, d] of [['rejected', 31], ['rejected', 29], ['pending', 90], ['done', 90]] as const) {
        const requestId = await ctx.db.insert('requests', { type: 'icon', title: `${status} ${d}`, status, votes: 1, sessionKey: SK, createdAt: ago(d) });
        await ctx.db.insert('requestVotes', { requestId, sessionKey: SK, createdAt: ago(d) });
      }
      await ctx.db.insert('supporters', { displayName: 'Old', channel: 'card', status: 'rejected', month: '2026-01', createdAt: ago(31) });
      await ctx.db.insert('supporters', { displayName: 'Rejected yesterday', channel: 'card', status: 'rejected', month: '2026-01', createdAt: ago(90), reviewedAt: ago(1) });
      await ctx.db.insert('supporters', { displayName: 'Kept', channel: 'card', status: 'approved', month: '2025-01', createdAt: ago(700) });
      await ctx.db.insert('sketches', { strokes: '[]', registryVersion: '1', createdAt: ago(700) });
      await ctx.db.insert('counterShards', { key: 'icon:bell:copy', shard: 0, count: 9, day: new Date(ago(61)).toISOString().slice(0, 10) });
    });
    await t.mutation(internal.retention.run, {}); // the 61-day shard is not rolled up yet: it must survive
    expect(await t.run(async (ctx) => (await ctx.db.query('counterShards').collect()).length)).toBe(1);
    await t.mutation(internal.counters.rollup, {});
    await t.mutation(internal.retention.run, {});
    const left = await t.run(async (ctx) => ({
      leads: (await ctx.db.query('leads').collect()).map((r) => r.name), abuse: (await ctx.db.query('abuseLog').collect()).map((r) => r.action),
      requests: (await ctx.db.query('requests').collect()).map((r) => r.title).sort(), votes: (await ctx.db.query('requestVotes').collect()).length,
      supporters: (await ctx.db.query('supporters').collect()).map((r) => r.displayName), sketches: (await ctx.db.query('sketches').collect()).length,
      shards: (await ctx.db.query('counterShards').collect()).length,
    }));
    expect(left).toEqual({ leads: ['d364'], abuse: ['d29'], requests: ['done 90', 'pending 90', 'rejected 29'], votes: 3, supporters: ['Rejected yesterday', 'Kept'], sketches: 1, shards: 0 });
    expect(await t.query(api.counters.item, { key: 'icon:bell:copy' })).toBe(9);
  });
});
