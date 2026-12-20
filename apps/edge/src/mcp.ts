// Remote MCP (S-32) for the "artui" Worker. Stateless Streamable HTTP: a fresh server and
// transport per POST, JSON responses, no Mcp-Session-Id. Request bodies are never logged (AC-S32-5).
// Registry files are read from the site's own static assets (/data/registry/*, /r/*) through the ASSETS binding,
// so the Worker and the site always serve the same registry version (the version-drift rule).
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { createServer, MCP_RATE_PER_MIN, Registry, sitePath, type Out, type ResultCache } from 'mcp-core';
import meta from 'registry/out/meta.json';
import type { RegistryMeta } from 'registry/types';

export interface Env {
  ASSETS: Fetcher;
  MCP_RATE_LIMITER?: { limit(o: { key: string }): Promise<{ success: boolean }> };
  /** Public: the Convex HTTP-actions origin (https://<deployment>.convex.site), from wrangler.jsonc vars. */
  CONVEX_SITE_URL?: string;
  /** Secret (wrangler secret put MCP_STATS_SECRET); the same value is set in Convex. Unset = counts stay in memory. */
  MCP_STATS_SECRET?: string;
}

const MAX_BODY = 64 * 1024;
const CACHE_TTL_S = 3600;
const FLUSH_MS = 60_000;
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type, mcp-protocol-version, accept',
  'Access-Control-Expose-Headers': 'mcp-protocol-version',
};

// ── Registry over static assets (one per isolate; its index files are cached in memory) ──
let registry: Registry | undefined;
function getRegistry(env: Env): Registry {
  return (registry ??= new Registry(meta as unknown as RegistryMeta, {
    async read(rel) {
      const res = await env.ASSETS.fetch(new Request(`https://assets.local${sitePath(rel)}`));
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`asset ${rel}: ${res.status}`);
      return res.text();
    },
  }));
}

// ── S-32 result cache: Cache API, 1 h, keyed by sha256(tool + canonicalJSON(args) + registryVersion) ──
function resultCache(origin: string, ctx: ExecutionContext): ResultCache | undefined {
  if (typeof caches === 'undefined') return undefined;
  const cache = (caches as unknown as { default: Cache }).default;
  const url = (key: string) => `${origin}/mcp/__cache/${key}`;
  return {
    async get(key) {
      const hit = await cache.match(url(key));
      return hit ? ((await hit.json()) as Out) : undefined;
    },
    async put(key, value) {
      const res = new Response(JSON.stringify(value), {
        headers: { 'content-type': 'application/json', 'cache-control': `public, max-age=${CACHE_TTL_S}` },
      });
      ctx.waitUntil(cache.put(url(key), res).catch(() => undefined));
    },
  };
}

// ── S-32 usage: tool-name counts per isolate, flushed to Convex POST /mcp-stats at most once a minute ──
const counts = new Map<string, number>();
let lastFlush = Date.now();
const count = (tool: string, n = 1) => counts.set(tool, (counts.get(tool) ?? 0) + n);

function maybeFlush(env: Env, ctx: ExecutionContext) {
  if (!env.CONVEX_SITE_URL || !env.MCP_STATS_SECRET || counts.size === 0 || Date.now() - lastFlush < FLUSH_MS) return;
  lastFlush = Date.now();
  const batch = Object.fromEntries(counts);
  counts.clear();
  const putBack = () => { for (const [tool, n] of Object.entries(batch)) count(tool, n); };
  ctx.waitUntil(
    fetch(`${env.CONVEX_SITE_URL.replace(/\/$/, '')}/mcp-stats`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-mcp-stats-secret': env.MCP_STATS_SECRET },
      body: JSON.stringify({ counts: batch }),
    })
      // 400/401/413 won't get better on retry: drop. 429 and 5xx: keep the counts for the next flush.
      .then((r) => { if (r.status === 429 || r.status >= 500) putBack(); })
      .catch(putBack),
  );
}

const rpcError = (status: number, code: number, message: string, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify({ jsonrpc: '2.0', error: { code, message }, id: null }), {
    status,
    headers: { 'content-type': 'application/json', ...CORS, ...extra },
  });

// Reads the body up to `max` bytes (counted as bytes, not UTF-16 units) and stops early when a body
// without Content-Length runs past it. null = too large.
async function readCapped(req: Request, max: number): Promise<string | null> {
  if (!req.body) return '';
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > max) { await reader.cancel(); return null; }
    chunks.push(value);
  }
  const buf = new Uint8Array(size);
  let at = 0;
  for (const c of chunks) { buf.set(c, at); at += c.byteLength; }
  return new TextDecoder().decode(buf);
}

export async function handleMcp(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...CORS, 'Access-Control-Max-Age': '86400' } });
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed. The ArtUI MCP server speaks Streamable HTTP over POST.', {
      status: 405,
      headers: { Allow: 'POST', 'content-type': 'text/plain; charset=utf-8', ...CORS },
    });
  }
  const declared = Number(req.headers.get('content-length') ?? 0);
  if (declared > MAX_BODY) return rpcError(413, -32600, 'Request body too large (64 KB max).');

  // Fail closed: a missing binding is a config error, never a reason to serve without a limit.
  if (!env.MCP_RATE_LIMITER) return rpcError(500, -32603, 'Internal error; retry later or use the local server.');
  const ip = req.headers.get('cf-connecting-ip') ?? 'unknown';
  const { success } = await env.MCP_RATE_LIMITER.limit({ key: ip });
  if (!success) {
    return rpcError(429, -32000, `Rate limit reached (${MCP_RATE_PER_MIN} calls/min). Wait a minute, or run the local server: npx -y @tarunno/artui-mcp`, { 'Retry-After': '60' });
  }

  const body = await readCapped(req, MAX_BODY);
  if (body === null) return rpcError(413, -32600, 'Request body too large (64 KB max).');

  try {
    const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
    const server = createServer(getRegistry(env), { onCall: (tool) => count(tool), cache: resultCache(new URL(req.url).origin, ctx) });
    await server.connect(transport);
    const res = await transport.handleRequest(new Request(req.url, { method: 'POST', headers: req.headers, body }));
    const headers = new Headers(res.headers);
    for (const [k, v] of Object.entries(CORS)) headers.set(k, v);
    // Read the body before flushing, so this request's own calls are in the batch.
    const out = new Response(await res.arrayBuffer(), { status: res.status, statusText: res.statusText, headers });
    maybeFlush(env, ctx);
    return out;
  } catch {
    return rpcError(500, -32603, 'Internal error; retry later or use the local server.');
  }
}

/** Test hook: the pending per-isolate counts. */
export const pendingCounts = () => Object.fromEntries(counts);
