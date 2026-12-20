// Worker "artui" (ADR-02): the static site (apps/web/dist) plus the remote MCP endpoint at /mcp (S-32, src/mcp.ts).
import { handleMcp, type Env } from './mcp.ts';

export default {
  async fetch(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const { pathname } = new URL(req.url);
    if (pathname === '/mcp' || pathname.startsWith('/mcp/')) return handleMcp(req, env, ctx);
    return env.ASSETS.fetch(req);
  },
} satisfies ExportedHandler<Env>;
