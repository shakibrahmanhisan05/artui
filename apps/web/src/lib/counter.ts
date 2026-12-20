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
// S-31 `counters.track`. Phase 1 sends each event at once; the queue + 15 s batching + sendBeacon
// (`artui:q`) arrives with the full counters work (Phase 4, AC-S05-4).
export const trackEvent = (key: string, n = 1) =>
  call<{ ok: true }>('mutation', 'counters:track', { sessionKey: sessionKey(), events: [{ key, n }] });
