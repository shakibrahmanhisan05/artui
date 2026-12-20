// Builds the MCP server (S-32): name "artui", version = registryVersion, read-only tools.
// Low-level Server so invalid arguments become JSON-RPC -32602 "Invalid arguments: <field> <rule>".
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { CallToolRequestSchema, ErrorCode, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import type { RegistryData } from './data.ts';
import { ANNOTATIONS, TOOLS } from './tools.ts';
import { validateArgs } from './validate.ts';

export const INSTRUCTIONS =
  'Read-only access to ArtUI: Articon icons, ArtUI components, palettes and templates. Call design_rules before designing a page. Every result includes the registry version and a link to the docs page.';

// JSON-RPC error with the exact S-32 message (McpError would prefix "MCP error <code>: ").
const rpcError = (code: number, message: string) => Object.assign(new Error(message), { code });

// No elicitation is used, so the SDK's default (Ajv, code generation — not allowed in Workers) is never needed.
const noopValidator = { getValidator: () => (input: unknown) => ({ valid: true as const, data: input as never, errorMessage: undefined }) };

export function createServer(data: RegistryData, onCall?: (tool: string) => void): Server {
  const server = new Server(
    { name: 'artui', version: data.meta.registryVersion },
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
      const out = tool.run(parsed.value, data);
      onCall?.(tool.name);
      return { content: [{ type: 'text' as const, text: JSON.stringify(out) }], structuredContent: out };
    } catch {
      throw rpcError(ErrorCode.InternalError, 'Internal error; retry later or use the local server.');
    }
  });
  return server;
}
