// S-31 `POST /track`: the beacon endpoint for the client counter queue. `navigator.sendBeacon` posts a text/plain
// JSON body (a CORS "simple" request, no preflight); this wraps `counters.track` so limits and validation stay in one
// place. 204 on success, 400 for bad input (the client drops that batch), 429 when rate-limited (the client keeps it).
import { httpRouter } from 'convex/server';
import { ConvexError } from 'convex/values';
import { api } from './_generated/api';
import { httpAction } from './_generated/server';
import { flushHttp } from './mcpStats';

const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-allow-headers': 'content-type' };

export const trackBeacon = httpAction(async (ctx, req) => {
  let body: { sessionKey?: unknown; events?: unknown };
  try {
    const text = await req.text();
    if (text.length > 8_000) return new Response(null, { status: 413, headers: CORS });
    body = JSON.parse(text);
  } catch {
    return new Response(null, { status: 400, headers: CORS });
  }
  if (typeof body.sessionKey !== 'string' || !Array.isArray(body.events)) return new Response(null, { status: 400, headers: CORS });
  try {
    await ctx.runMutation(api.counters.track, { sessionKey: body.sessionKey, events: body.events as { key: string; n: number }[] });
    return new Response(null, { status: 204, headers: CORS });
  } catch (e) {
    const code = e instanceof ConvexError ? (e.data as { code?: string }).code : undefined;
    return new Response(null, { status: code === 'RATE_LIMITED' ? 429 : 400, headers: CORS });
  }
});

const http = httpRouter();
http.route({ path: '/track', method: 'POST', handler: trackBeacon });
http.route({ path: '/track', method: 'OPTIONS', handler: httpAction(async () => new Response(null, { status: 204, headers: CORS })) });
// S-31 mcpStats.flush: server-to-server from the Worker (no CORS).
http.route({ path: '/mcp-stats', method: 'POST', handler: flushHttp });
export default http;
