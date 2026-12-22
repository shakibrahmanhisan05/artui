// The S-32 contract over the Worker's real fetch handler (Streamable HTTP), with ASSETS served from
// packages/registry/out the way the site serves it (/data/registry/*, /r/*). Plus the edge-only rules.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { contract, OUT } from 'mcp-core/contract';
import { afterEach, describe, expect, it, vi } from 'vitest';
import worker from '../src/index.ts';
import { pendingCounts, type Env } from '../src/mcp.ts';
import { MCP_RATE_PER_MIN, RATE_LIMIT_MESSAGE } from 'registry/install';

const assets = {
  async fetch(input: RequestInfo) {
    const { pathname } = new URL(typeof input === 'string' ? input : input.url);
    const rel = pathname.startsWith('/data/registry/') ? pathname.slice('/data/registry/'.length) : pathname.startsWith('/r/') ? pathname.slice(1) : null;
    if (!rel || rel.includes('..')) return new Response('not found', { status: 404 });
    try {
      return new Response(await readFile(path.join(OUT, ...rel.split('/'))), { headers: { 'content-type': 'application/json' } });
    } catch {
      return new Response('not found', { status: 404 });
    }
  },
} as unknown as Fetcher;

let allow = true;
const makeEnv = (extra: Partial<Env> = {}): Env => ({ ASSETS: assets, MCP_RATE_LIMITER: { limit: async () => ({ success: allow }) }, ...extra });
const waits: Promise<unknown>[] = [];
const ctx = { waitUntil: (p: Promise<unknown>) => void waits.push(p), passThroughOnException() {}, props: {} } as unknown as ExecutionContext;
const call = (env: Env, init: RequestInit & { url?: string } = {}) =>
  worker.fetch(new Request(init.url ?? 'https://artui.test/mcp', init) as Request<unknown, IncomingRequestCfProperties>, env, ctx);

async function connect(env = makeEnv()) {
  const transport = new StreamableHTTPClientTransport(new URL('https://artui.test/mcp'), {
    fetch: (url, init) => worker.fetch(new Request(url, init) as Request<unknown, IncomingRequestCfProperties>, env, ctx),
  });
  const client = new Client({ name: 'test', version: '0' });
  await client.connect(transport);
  return client;
}

contract('Worker (Streamable HTTP)', () => connect());

describe('edge rules', () => {
  afterEach(() => { allow = true; vi.restoreAllMocks(); });

  it('OPTIONS 204 with CORS; GET 405 with Allow: POST', async () => {
    const pre = await call(makeEnv(), { method: 'OPTIONS' });
    expect(pre.status).toBe(204);
    expect(pre.headers.get('access-control-allow-origin')).toBe('*');
    const get = await call(makeEnv(), { method: 'GET' });
    expect(get.status).toBe(405);
    expect(get.headers.get('allow')).toBe('POST');
  });

  it('S-38: MCP responses carry nosniff, Referrer-Policy and Permissions-Policy (pages get them from dist/_headers)', async () => {
    for (const res of [await call(makeEnv(), { method: 'OPTIONS' }), await call(makeEnv(), { method: 'GET' }), await call(makeEnv(), { method: 'POST', body: '{}' })]) {
      expect(res.headers.get('x-content-type-options')).toBe('nosniff');
      expect(res.headers.get('referrer-policy')).toBe('strict-origin-when-cross-origin');
      expect(res.headers.get('permissions-policy')).toBe('camera=(), microphone=(), geolocation=()');
    }
  });

  it('429 -32000 with Retry-After when the limiter says no; 500 when the binding is missing (fail closed)', async () => {
    allow = false;
    const r = await call(makeEnv(), { method: 'POST', body: '{}', headers: { 'content-type': 'application/json' } });
    expect(r.status).toBe(429);
    expect(r.headers.get('retry-after')).toBe('60');
    expect(((await r.json()) as { error: { code: number; message: string } }).error).toMatchObject({ code: -32000, message: RATE_LIMIT_MESSAGE });
    const none = await call({ ASSETS: assets }, { method: 'POST', body: '{}' });
    expect(none.status).toBe(500);
  });

  it('the limiter binding in wrangler.jsonc allows MCP_RATE_PER_MIN calls a minute (the number /agents and the docs show)', async () => {
    const jsonc = await readFile(new URL('../wrangler.jsonc', import.meta.url), 'utf8');
    const config = JSON.parse(jsonc.replace(/^\s*\/\/.*$/gm, '')) as { ratelimits: { name: string; simple: { limit: number; period: number } }[] };
    const limiter = config.ratelimits.find((r) => r.name === 'MCP_RATE_LIMITER');
    expect(limiter?.simple).toEqual({ limit: MCP_RATE_PER_MIN, period: 60 });
  });

  it('413 for bodies over 64 KB', async () => {
    const r = await call(makeEnv(), { method: 'POST', body: 'x'.repeat(64 * 1024 + 1), headers: { 'content-type': 'application/json' } });
    expect(r.status).toBe(413);
  });

  it('counts calls by tool name and flushes them to Convex at most once a minute, with the secret header', async () => {
    const env = makeEnv({ CONVEX_SITE_URL: 'https://cx.example/', MCP_STATS_SECRET: 'test-secret' });
    const sent: { url: string; init: RequestInit }[] = [];
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (url, init) => { sent.push({ url: String(url), init: init! }); return new Response(null, { status: 204 }); });
    const client = await connect(env);
    const before = pendingCounts().get_palette ?? 0; // the per-isolate counts already hold the contract suite's calls
    await client.callTool({ name: 'design_rules', arguments: { topic: 'color' } });
    expect(pendingCounts().design_rules).toBeGreaterThanOrEqual(1);
    const now = Date.now();
    vi.spyOn(Date, 'now').mockReturnValue(now + 61_000);
    await client.callTool({ name: 'get_palette', arguments: { slug: 'cloud-dancer-persimmon' } });
    await Promise.all(waits);
    expect(sent).toHaveLength(1);
    expect(sent[0]!.url).toBe('https://cx.example/mcp-stats');
    expect((sent[0]!.init.headers as Record<string, string>)['x-mcp-stats-secret']).toBe('test-secret');
    const body = JSON.parse(String(sent[0]!.init.body)) as { counts: Record<string, number> };
    expect(body.counts.get_palette).toBe(before + 1);
    expect(Object.keys(body.counts).every((k) => /^[a-z_]+$/.test(k))).toBe(true);
    expect(JSON.stringify(body)).not.toContain('cloud-dancer');
    expect(pendingCounts()).toEqual({});
  });
});
