// Worker "artui": static assets + remote MCP (S-32). Stateless Streamable HTTP: a fresh server and
// transport per POST, JSON responses, no Mcp-Session-Id. Request bodies are never logged (AC-S32-5).
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { createServer, MCP_RATE_PER_MIN, type RegistryData } from 'mcp-core';
import meta from 'registry/out/meta.json';
import icons from 'registry/out/icons/index.json';

interface Env {
  ASSETS: Fetcher;
  MCP_RATE_LIMITER?: { limit(o: { key: string }): Promise<{ success: boolean }> };
}

const DATA = { meta, icons } as unknown as RegistryData;
const MAX_BODY = 64 * 1024;
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type, mcp-protocol-version, accept',
  'Access-Control-Expose-Headers': 'mcp-protocol-version',
};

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

async function handleMcp(req: Request, env: Env): Promise<Response> {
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
    const server = createServer(DATA);
    await server.connect(transport);
    const res = await transport.handleRequest(new Request(req.url, { method: 'POST', headers: req.headers, body }));
    const headers = new Headers(res.headers);
    for (const [k, v] of Object.entries(CORS)) headers.set(k, v);
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
  } catch {
    return rpcError(500, -32603, 'Internal error; retry later or use the local server.');
  }
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(req.url);
    if (pathname === '/mcp' || pathname.startsWith('/mcp/')) return handleMcp(req, env);
    return env.ASSETS.fetch(req);
  },
} satisfies ExportedHandler<Env>;
