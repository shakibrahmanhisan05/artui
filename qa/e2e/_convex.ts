// A stand-in for Convex and Turnstile, so form tests never reach the real deployment or Cloudflare. The site build under
// test points at https://convex-mock.invalid (ci.yml); every call is answered here.
import type { Page } from '@playwright/test';

export interface Call { kind: string; path: string; args: Record<string, unknown> }
type Reply = { value: unknown } | { errorData: { code: string; message?: string; errors?: Record<string, string> } } | 'abort';
export type Handlers = Record<string, (args: Record<string, unknown>) => Reply | Promise<Reply>>;

const DAY = 86_400_000;
const NOW = Date.UTC(2026, 11, 20, 6);
export const REQUESTS = [
  { id: 'r1', type: 'icon', title: 'Rickshaw bell', details: 'A small bell that rings on hover.', status: 'approved', votes: 12, createdAt: NOW - 2 * DAY },
  { id: 'r2', type: 'component', title: 'Seat map', status: 'planned', votes: 7, createdAt: NOW - 5 * DAY },
  { id: 'r3', type: 'template', title: 'Pharmacy storefront', details: 'Delivery by area, prescription upload and a refill reminder.', status: 'approved', votes: 0, createdAt: NOW - DAY },
];
export const DONE = [{ id: 'r9', type: 'icon', title: 'Bell', status: 'done', votes: 4, doneUrl: '/icons/bell', createdAt: NOW - 9 * DAY }];
// Plainly test names: this data must never be mistaken for real supporters.
export const SUPPORTERS = [
  { displayName: 'Test Supporter One', link: 'https://www.example.com/about', message: 'A test message for the wall.', channel: 'bkash', month: '2026-12' },
  { displayName: 'পরীক্ষামূলক নাম', channel: 'crypto', month: '2026-12' },
  { displayName: 'Test Supporter Three', message: 'Another test message.', channel: 'card', month: '2026-11' },
];
const defaults: Handlers = {
  'counters:item': () => ({ value: 0 }),
  'counters:totals': () => ({ value: null }),
  'requests:list': ({ tab }) => ({ value: { items: tab === 'done' ? DONE : tab === 'new' ? [...REQUESTS].sort((a, b) => b.createdAt - a.createdAt) : REQUESTS, cursor: null } }),
  'supporters:list': () => ({ value: { items: SUPPORTERS, cursor: null } }),
  'leads:submit': () => ({ value: { ok: true } }),
  'requests:submit': () => ({ value: { ok: true } }),
  'supporters:submit': () => ({ value: { ok: true } }),
};

const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };

/** Answers every Convex call; returns the log. Override a function by its `module:name` path. */
export async function mockConvex(page: Page, handlers: Handlers = {}): Promise<Call[]> {
  const calls: Call[] = [];
  const all = { ...defaults, ...handlers };
  await page.route(/convex-mock\.invalid\/track/, (r) => r.fulfill({ status: 200, headers: cors, body: '{}' }));
  await page.route(/convex-mock\.invalid\/api\/(query|mutation|action)/, async (route) => {
    const req = route.request();
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    const kind = new URL(req.url()).pathname.split('/').pop()!;
    const { path, args } = req.postDataJSON() as { path: string; args: Record<string, unknown> };
    calls.push({ kind, path, args });
    const reply = all[path] ? await all[path](args) : { errorData: { code: 'NOT_FOUND', message: `no mock for ${path}` } };
    if (reply === 'abort') return route.abort('internetdisconnected');
    const body = 'value' in reply ? { status: 'success', value: reply.value } : { status: 'error', errorMessage: 'Uncaught ConvexError', errorData: reply.errorData };
    return route.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify(body) });
  });
  return calls;
}

/** Turnstile that passes at once with a new token each time (`tok-1`, `tok-2`, …), or always fails. */
export async function mockTurnstile(page: Page, mode: 'pass' | 'fail' | 'blocked' = 'pass') {
  await page.route(/challenges\.cloudflare\.com/, (route) => {
    if (mode === 'blocked') return route.abort();
    return route.fulfill({
      contentType: 'text/javascript',
      body: `(() => {
        let n = 0; const all = {};
        const go = (o) => setTimeout(() => ${mode === 'pass' ? "o.callback('tok-' + ++n)" : "o['error-callback']('300010')"}, 10);
        window.turnstile = {
          render(el, o) { const id = 'w' + Object.keys(all).length; all[id] = o; el.dataset.widget = id; go(o); return id; },
          reset(id) { if (all[id]) go(all[id]); },
          remove(id) { delete all[id]; },
        };
      })();`,
    });
  });
}
