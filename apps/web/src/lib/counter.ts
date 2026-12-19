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

export const getCount = (key: string) => call<number>('query', 'counters:get', { key });
export const incrementCount = (key: string) => call<number>('mutation', 'counters:increment', { key });
