// S-31 `mcpStats.flush` (Phase 8): the Worker keeps per-isolate tool-call counts in memory and posts them here
// at most once a minute: `POST /mcp-stats` with the shared `MCP_STATS_SECRET` in the `x-mcp-stats-secret` header.
// Only tool names and numbers arrive: never arguments, prompts or IPs (S-32, ADR-12).
import { ConvexError, v } from 'convex/values';
import { internal } from './_generated/api';
import { httpAction, internalMutation } from './_generated/server';
import { addCount, limiter } from './counters';

/** The ten S-32 tool names (packages/mcp-core TOOLS; a test there keeps both lists equal). */
export const MCP_TOOLS = [
  'search_icons', 'get_icon', 'search_components', 'get_component', 'list_palettes', 'get_palette',
  'list_templates', 'get_template', 'build_theme', 'design_rules',
] as const;
const MAX_PER_TOOL = 1_000_000;
// Convex functions read deployment env vars through process.env (set with `npx convex env set`); this tsconfig has no Node types.
declare const process: { env: Record<string, string | undefined> };

const invalid = (message: string) => new ConvexError({ code: 'INVALID', message });

export const flush = internalMutation({
  args: { counts: v.record(v.string(), v.number()) },
  returns: v.object({ ok: v.literal(true) }),
  handler: async (ctx, { counts }) => {
    const entries = Object.entries(counts);
    if (entries.length < 1 || entries.length > MCP_TOOLS.length) throw invalid('Send 1–10 tool counts.');
    for (const [tool, n] of entries) {
      if (!(MCP_TOOLS as readonly string[]).includes(tool)) throw invalid('Unknown tool.');
      if (!Number.isInteger(n) || n < 1 || n > MAX_PER_TOOL) throw invalid('Counts must be whole numbers above 0.');
    }
    const r = await limiter.limit(ctx, 'mcpStats', {});
    if (!r.ok) throw new ConvexError({ code: 'RATE_LIMITED', message: 'Too many flushes; try again in a minute.', retryAfter: r.retryAfter });
    let total = 0;
    for (const [tool, n] of entries) {
      await addCount(ctx, `mcp:${tool}:call`, n);
      total += n;
    }
    await addCount(ctx, 'all:mcp_call', total);
    return { ok: true as const };
  },
});

const hex = async (s: string) =>
  [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, '0')).join('');

/** Compares digests, not the raw strings, so the time taken says nothing about how much of the secret matched. */
async function sameSecret(given: string, secret: string) {
  const [a, b] = await Promise.all([hex(given), hex(secret)]);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** 204 stored · 400 bad body (the Worker drops it) · 401 wrong or unset secret · 429 rate-limited (the Worker keeps the counts). */
export const flushHttp = httpAction(async (ctx, req) => {
  const secret = process.env.MCP_STATS_SECRET;
  if (!secret || !(await sameSecret(req.headers.get('x-mcp-stats-secret') ?? '', secret))) return new Response(null, { status: 401 });
  let counts: unknown;
  try {
    const text = await req.text();
    if (text.length > 2_000) return new Response(null, { status: 413 });
    counts = (JSON.parse(text) as { counts?: unknown }).counts;
  } catch {
    return new Response(null, { status: 400 });
  }
  if (!counts || typeof counts !== 'object' || Array.isArray(counts)) return new Response(null, { status: 400 });
  try {
    await ctx.runMutation(internal.mcpStats.flush, { counts: counts as Record<string, number> });
    return new Response(null, { status: 204 });
  } catch (e) {
    const code = e instanceof ConvexError ? (e.data as { code?: string }).code : undefined;
    return new Response(null, { status: code === 'RATE_LIMITED' ? 429 : 400 });
  }
});
