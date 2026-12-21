// Worker "artui" (ADR-02): the static site (apps/web/dist) plus the remote MCP endpoint at /mcp (S-32, src/mcp.ts).
import { handleMcp, type Env } from './mcp.ts';

/** S-20: visitors from Bangladesh start on the bKash tab. The page stays static; this adds data-country="BD" to <html>.
 *  Validators are dropped both ways, so a browser never revalidates this copy against the plain one (or the reverse). */
async function supportInBangladesh(req: Request, env: Env): Promise<Response> {
  const headers = new Headers(req.headers);
  headers.delete('if-none-match');
  headers.delete('if-modified-since');
  const res = await env.ASSETS.fetch(new Request(req, { headers }));
  if (!res.headers.get('content-type')?.includes('text/html')) return res;
  const out = new HTMLRewriter().on('html', { element: (el) => { el.setAttribute('data-country', 'BD'); } }).transform(res);
  const h = new Headers(out.headers);
  h.delete('etag');
  h.set('cache-control', 'private, no-store');
  return new Response(out.body, { status: out.status, headers: h });
}

/** S-29: the page a visitor gets when the Worker itself fails. /mcp answers its own errors in JSON (S-32). */
async function errorPage(req: Request, env: Env): Promise<Response> {
  const page = await env.ASSETS.fetch(new Request(new URL('/500', req.url))).catch(() => null);
  const ok = page?.ok && page.body;
  return new Response(ok ? page.body : 'Something broke on our side. Try again in a minute.', {
    status: 500,
    headers: { 'content-type': ok ? 'text/html; charset=utf-8' : 'text/plain; charset=utf-8', 'cache-control': 'no-store' },
  });
}

export default {
  async fetch(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const { pathname } = new URL(req.url);
    if (pathname === '/mcp' || pathname.startsWith('/mcp/')) return handleMcp(req, env, ctx);
    try {
      if (pathname === '/support' && req.headers.get('cf-ipcountry') === 'BD') return await supportInBangladesh(req, env);
      return await env.ASSETS.fetch(req);
    } catch (e) {
      console.error('page failed:', pathname, e instanceof Error ? e.message : String(e));
      return errorPage(req, env);
    }
  },
} satisfies ExportedHandler<Env>;
