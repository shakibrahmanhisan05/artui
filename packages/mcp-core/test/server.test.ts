import { readFileSync } from 'node:fs';
import path from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { describe, expect, it } from 'vitest';
import { cacheKey, canonicalJSON, createServer, MCP_RATE_PER_MIN, Registry, TOOL_EXAMPLES, TOOLS, validateArgs, type Out } from '../src/index.ts';
import { fsSource } from '../src/sources.ts';
import { contract, OUT } from './contract.ts';

const meta = JSON.parse(readFileSync(path.join(OUT, 'meta.json'), 'utf8'));
const reg = () => new Registry(meta, fsSource(OUT));

async function connect(opts?: Parameters<typeof createServer>[1]) {
  const [a, b] = InMemoryTransport.createLinkedPair();
  await createServer(reg(), opts).connect(a);
  const client = new Client({ name: 'test', version: '0' });
  await client.connect(b);
  return client;
}

contract('in-memory', () => connect());

describe('mcp-core extras', () => {
  it('cache keys ignore key order and include the registry version', async () => {
    expect(canonicalJSON({ b: 1, a: [2, { d: 3, c: 4 }] })).toBe('{"a":[2,{"c":4,"d":3}],"b":1}');
    const k1 = await cacheKey('search_icons', { query: 'bell', limit: 12 }, 'v1');
    expect(k1).toMatch(/^[0-9a-f]{64}$/);
    expect(await cacheKey('search_icons', { limit: 12, query: 'bell' }, 'v1')).toBe(k1);
    expect(await cacheKey('search_icons', { query: 'bell', limit: 12 }, 'v2')).not.toBe(k1);
  });

  it('serves cached results and counts calls by tool name only', async () => {
    const store = new Map<string, Out>();
    const calls: string[] = [];
    const client = await connect({
      onCall: (t) => calls.push(t),
      cache: { get: async (k) => store.get(k), put: async (k, v) => void store.set(k, v) },
    });
    const a = await client.callTool({ name: 'search_icons', arguments: { query: 'bell' } });
    expect(store.size).toBe(1);
    const [key] = store.keys();
    store.set(key!, { registryVersion: 'cached', results: [] });
    const b = await client.callTool({ name: 'search_icons', arguments: { query: 'bell' } });
    expect((b.structuredContent as Out).registryVersion).toBe('cached');
    expect(a.structuredContent).not.toEqual(b.structuredContent);
    expect(calls).toEqual(['search_icons', 'search_icons']);
  });

  it('every tool has an example call that is valid and answers (templates: once there are any)', async () => {
    expect(Object.keys(TOOL_EXAMPLES)).toEqual(TOOLS.map((t) => t.name)); // same order: the e2e reads names from here
    const reg = new Registry(meta, fsSource(OUT));
    const templates = await reg.templates();
    for (const tool of TOOLS) {
      const args = TOOL_EXAMPLES[tool.name]!;
      expect(validateArgs(tool.inputSchema, args), tool.name).toMatchObject({ ok: true });
      if (tool.name === 'get_template' && !templates.some((t) => t.slug === args.slug)) continue;
      await expect(tool.run(args, reg), tool.name).resolves.toHaveProperty('registryVersion', meta.registryVersion);
    }
  });

  it('the Claude Code skill names every tool, in the S-41 order, with the real rate limit', () => {
    const skill = readFileSync(path.resolve(OUT, '../../../integrations/claude-code/plugins/artui/skills/artui/SKILL.md'), 'utf8');
    expect(skill).toMatch(/^---\nname: artui\ndescription: .{40,1024}\n---\n/);
    const named = new Set([...skill.matchAll(/`([a-z]+_[a-z_]+)`/g)].map((m) => m[1]));
    expect([...named].sort()).toEqual(TOOLS.map((t) => t.name).sort());
    const at = (name: string) => skill.indexOf(`\`${name}\``);
    expect(at('design_rules')).toBeLessThan(at('search_icons'));
    expect(at('search_components')).toBeLessThan(at('get_component'));
    expect(skill).toContain(`${MCP_RATE_PER_MIN} calls a minute`);
  });

  it('Convex mcpStats accepts exactly these tool names (S-39 mcp:{tool}:call)', () => {
    const src = readFileSync(path.resolve(OUT, '../../../convex/mcpStats.ts'), 'utf8');
    const list = src.match(/MCP_TOOLS = \[([\s\S]*?)\]/)![1]!.match(/'([a-z_]+)'/g)!.map((q) => q.slice(1, -1));
    expect(list).toEqual(TOOLS.map((t) => t.name));
  });

  it('rejects path-like names without touching the file system', async () => {
    const r = reg();
    expect(await r.icon('../meta')).toBeNull();
    expect(await r.component('../../package')).toBeNull();
    expect(await r.palette('a/b')).toBeNull();
  });
});
