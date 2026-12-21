// Convex over the Functions HTTP API (no client SDK in the bundle, ADR-09). Every call times out, and no page depends on
// Convex to render (PX-029).
import type { FieldErrors } from 'validation';

export const CONVEX_URL = import.meta.env.PUBLIC_CONVEX_URL as string | undefined;

/** ConvexError data thrown by the S-31 functions (convex/helpers.ts). */
export interface FailData { code: 'INVALID' | 'TURNSTILE' | 'RATE_LIMITED' | 'NOT_FOUND' | 'UNAUTHORIZED'; message: string; errors?: FieldErrors }
export class ConvexCallError extends Error {
  readonly data?: FailData;
  constructor(message: string, data?: FailData) { super(message); this.name = 'ConvexCallError'; this.data = data; }
}

export async function callConvex<T>(kind: 'query' | 'mutation' | 'action', path: string, args: Record<string, unknown>, timeoutMs = 5000): Promise<T> {
  if (!CONVEX_URL) throw new ConvexCallError('convex-not-configured');
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`${CONVEX_URL.replace(/\/$/, '')}/api/${kind}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ path, args, format: 'json' }),
      signal: ctrl.signal,
    });
    const body = (await res.json()) as { status: string; value?: T; errorMessage?: string; errorData?: FailData };
    if (body.status !== 'success') throw new ConvexCallError(body.errorMessage ?? 'convex-error', body.errorData);
    return body.value as T;
  } finally {
    clearTimeout(timer);
  }
}

/** Offline by the browser's own account, or a request that never reached a server (S-00 offline state). */
export const isOffline = (e?: unknown) => (typeof navigator !== 'undefined' && navigator.onLine === false) || e instanceof TypeError;
