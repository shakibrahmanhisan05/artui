// Convex counters over the Functions HTTP API (no client SDK in the bundle). S-31: 5 s timeout, then
// the UI shows common.live.unavailable; no page depends on Convex to render (PX-029).
const CONVEX_URL = import.meta.env.PUBLIC_CONVEX_URL as string | undefined;

async function call<T>(kind: 'query' | 'mutation', path: string, args: Record<string, unknown>, timeoutMs = 5000): Promise<T> {
  if (!CONVEX_URL) throw new Error('convex-not-configured');
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`${CONVEX_URL.replace(/\/$/, '')}/api/${kind}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ path, args, format: 'json' }),
      signal: ctrl.signal,
    });
    const body = (await res.json()) as { status: string; value?: T; errorMessage?: string };
    if (body.status !== 'success') throw new Error(body.errorMessage ?? 'convex-error');
    return body.value as T;
  } finally {
    clearTimeout(timer);
  }
}

// S-30: random per browser, never shown. Falls back to a per-tab key when storage is blocked.
let memoryKey: string | undefined;
export function sessionKey(): string {
  try {
    let k = localStorage.getItem('artui:sk');
    if (!k) { k = crypto.randomUUID(); localStorage.setItem('artui:sk', k); }
    return k;
  } catch {
    return (memoryKey ??= crypto.randomUUID());
  }
}

// AC-S39-2: per-item counts stay hidden below this.
export const MIN_SHOWN_COUNT = 10;

export const getCount = (key: string) => call<number>('query', 'counters:item', { key });
// S-31 client batching: events wait in memory + localStorage `artui:q` (max 200, dropped after 7 days) and leave every
// 15 s, when 20 are waiting, or on pagehide / visibilitychange=hidden through `navigator.sendBeacon` to the Convex HTTP
// action `POST /track` (convex/http.ts). Offline, the queue stays and flushes on the next page or `online`.
const Q_KEY = 'artui:q';
const Q_MAX = 200;
const Q_TTL = 7 * 24 * 3600_000;
const BATCH = 20;
const EVERY_MS = 15_000;
interface QueuedEvent { key: string; t: number }
let memoryQueue: QueuedEvent[] = [];
let timer: ReturnType<typeof setTimeout> | undefined;
let wired = false;
const flushed = new Set<() => void>();

const trackUrl = () => (CONVEX_URL ? `${CONVEX_URL.replace(/\/$/, '').replace(/\.convex\.cloud$/, '.convex.site')}/track` : undefined);
function loadQueue(): QueuedEvent[] {
  let q: QueuedEvent[];
  try { q = JSON.parse(localStorage.getItem(Q_KEY) ?? '[]') as QueuedEvent[]; } catch { q = memoryQueue; }
  const now = Date.now();
  return (Array.isArray(q) ? q : []).filter((e) => e && typeof e.key === 'string' && now - e.t < Q_TTL).slice(-Q_MAX);
}
function saveQueue(q: QueuedEvent[]): void {
  memoryQueue = q.slice(-Q_MAX);
  try { localStorage.setItem(Q_KEY, JSON.stringify(memoryQueue)); } catch { /* memory only */ }
}
function schedule(): void {
  if (timer === undefined) timer = setTimeout(() => void flush(), EVERY_MS);
}
function payload(batch: QueuedEvent[]): string {
  const n = new Map<string, number>();
  for (const e of batch) n.set(e.key, Math.min(20, (n.get(e.key) ?? 0) + 1));
  return JSON.stringify({ sessionKey: sessionKey(), events: [...n].map(([key, count]) => ({ key, n: count })) });
}

/** Send up to 20 queued events. `beacon` for pagehide, where only sendBeacon survives the unload. */
export async function flush(beacon = false): Promise<void> {
  if (timer !== undefined) { clearTimeout(timer); timer = undefined; }
  const url = trackUrl();
  const q = loadQueue();
  if (!url || !q.length) return;
  const batch = q.slice(0, BATCH);
  const body = payload(batch);
  const drop = () => saveQueue(loadQueue().filter((e) => !batch.some((b) => b.key === e.key && b.t === e.t)));
  if (beacon) {
    if (navigator.sendBeacon?.(url, body)) drop();
    return;
  }
  try {
    const res = await fetch(url, { method: 'POST', body, keepalive: true });
    // 400/413 = invalid batch: drop it rather than retry forever. 429 and network errors keep it for later.
    if (res.ok || res.status === 400 || res.status === 413) drop();
  } catch { /* offline: keep */ }
  for (const fn of flushed) fn();
  if (loadQueue().length) schedule();
}

function wire(): void {
  if (wired || typeof window === 'undefined') return;
  wired = true;
  addEventListener('pagehide', () => void flush(true));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') void flush(true); });
  addEventListener('online', () => void flush());
  if (loadQueue().length) schedule();
}

/** Count one event (S-31 key, e.g. `icon:bell:copy`). Never throws; the page never waits for Convex. */
export function track(key: string): void {
  wire();
  const q = loadQueue();
  q.push({ key, t: Date.now() });
  saveQueue(q);
  if (q.length >= BATCH) void flush(); else schedule();
}
/** Back-compat name used by Phase 1/7 islands. */
export const trackEvent = (key: string) => { track(key); return Promise.resolve({ ok: true as const }); };
/** Run `fn` after each flush attempt (e.g. to re-read a shown count). Returns an unsubscribe. */
export function onFlushed(fn: () => void): () => void { flushed.add(fn); return () => flushed.delete(fn); }
