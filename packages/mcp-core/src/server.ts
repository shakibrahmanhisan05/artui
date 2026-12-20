// Builds the MCP server (S-32): name "artui", version = registryVersion, ten read-only tools.
// Low-level Server so invalid arguments become JSON-RPC -32602 "Invalid arguments: <field> <rule>".
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { CallToolRequestSchema, ErrorCode, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import type { Registry } from './data.ts';
import { ANNOTATIONS, TOOLS, ToolError, type Out } from './tools.ts';
import { validateArgs } from './validate.ts';

export const INSTRUCTIONS =
  'Read-only access to ArtUI: Articon icons, ArtUI components, palettes and templates. Call design_rules before designing a page. Every result includes the registry version and a link to the docs page.';

// JSON-RPC error with the exact S-32 message (McpError would prefix "MCP error <code>: ").
const rpcError = (code: number, message: string) => Object.assign(new Error(message), { code });

// No elicitation is used, so the SDK's default (Ajv, code generation — not allowed in Workers) is never needed.
const noopValidator = { getValidator: () => (input: unknown) => ({ valid: true as const, data: input as never, errorMessage: undefined }) };

/** Optional result cache (the Worker uses the Cache API, 1 h; S-32). Keys already include the registry version. */
export interface ResultCache {
  get(key: string): Promise<Out | undefined>;
  put(key: string, value: Out): Promise<void>;
}
export interface ServerOptions {
  /** Called once per successful tool call with the tool name only (S-32 usage counts: never arguments). */
  onCall?: (tool: string) => void;
  cache?: ResultCache;
}

/** Keys with sorted object keys, so {a,b} and {b,a} hit the same cache entry. */
export function canonicalJSON(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(canonicalJSON).join(',')}]`;
  if (v && typeof v === 'object') return `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canonicalJSON((v as Record<string, unknown>)[k])}`).join(',')}}`;
  return JSON.stringify(v);
}
/** sha256(tool + canonicalJSON(args) + registryVersion), hex (S-32 cache key). */
export async function cacheKey(tool: string, args: Record<string, unknown>, version: string): Promise<string> {
  const bytes = new TextEncoder().encode(tool + canonicalJSON(args) + version);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function createServer(reg: Registry, opts: ServerOptions = {}): Server {
  const server = new Server(
    { name: 'artui', version: reg.version },
    { capabilities: { tools: {} }, instructions: INSTRUCTIONS, jsonSchemaValidator: noopValidator },
  );
  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: TOOLS.map((t) => ({
      name: t.name, title: t.title, description: t.description,
      inputSchema: t.inputSchema, outputSchema: t.outputSchema, annotations: { title: t.title, ...ANNOTATIONS },
    })),
  }));
  server.setRequestHandler(CallToolRequestSchema, async (req) => {
    const tool = TOOLS.find((t) => t.name === req.params.name);
    if (!tool) throw rpcError(ErrorCode.InvalidParams, `Unknown tool: ${req.params.name}`);
    const parsed = validateArgs(tool.inputSchema, req.params.arguments);
    if (!parsed.ok) throw rpcError(ErrorCode.InvalidParams, `Invalid arguments: ${parsed.error}`);
    try {
      const key = opts.cache ? await cacheKey(tool.name, parsed.value, reg.version) : '';
      let out = opts.cache ? await opts.cache.get(key) : undefined;
      if (!out) {
        out = await tool.run(parsed.value, reg);
        if (opts.cache) await opts.cache.put(key, out);
      }
      opts.onCall?.(tool.name);
      return { content: [{ type: 'text' as const, text: JSON.stringify(out) }], structuredContent: out };
    } catch (e) {
      if (e instanceof ToolError) return { content: [{ type: 'text' as const, text: e.message }], isError: true };
      throw rpcError(ErrorCode.InternalError, 'Internal error; retry later or use the local server.');
    }
  });
  return server;
}
