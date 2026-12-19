import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { createServer, type RegistryData } from '../src/index.ts';

const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../registry/out');
const data: RegistryData = {
  meta: JSON.parse(readFileSync(path.join(out, 'meta.json'), 'utf8')),
  icons: JSON.parse(readFileSync(path.join(out, 'icons/index.json'), 'utf8')),
};

let client: Client;
beforeAll(async () => {
  const [a, b] = InMemoryTransport.createLinkedPair();
  await createServer(data).connect(a);
  client = new Client({ name: 'test', version: '0' });
  await client.connect(b);
});

describe('mcp-core', () => {
  it('reports server info and lists search_icons with read-only annotations', async () => {
    expect(client.getServerVersion()).toMatchObject({ name: 'artui', version: data.meta.registryVersion });
    const { tools } = await client.listTools();
    const t = tools.find((x) => x.name === 'search_icons');
    expect(t?.annotations).toMatchObject({ readOnlyHint: true, openWorldHint: false });
    expect(t?.inputSchema).toMatchObject({ additionalProperties: false, required: ['query'] });
  });
  it('search_icons "bell" returns bell first, with url and registryVersion', async () => {
    const r = await client.callTool({ name: 'search_icons', arguments: { query: 'bell' } });
    const sc = r.structuredContent as { registryVersion: string; results: { name: string; url: string }[] };
    expect(sc.registryVersion).toBe(data.meta.registryVersion);
    expect(sc.results[0]).toMatchObject({ name: 'bell', url: 'https://artui.tarunno.tech/icons/bell' });
    expect(sc.results.length).toBeLessThanOrEqual(12);
    expect(JSON.parse((r.content as { text: string }[])[0]!.text)).toEqual(sc);
  });
  it('invalid arguments → JSON-RPC -32602 "Invalid arguments: <field> <rule>"', async () => {
    await expect(client.callTool({ name: 'search_icons', arguments: { query: '' } })).rejects.toMatchObject({ code: -32602, message: expect.stringContaining('Invalid arguments: query must be 1–80 characters') });
    await expect(client.callTool({ name: 'search_icons', arguments: { query: 'x', limit: 99 } })).rejects.toMatchObject({ code: -32602 });
    await expect(client.callTool({ name: 'search_icons', arguments: { query: 'x', extra: 1 } })).rejects.toMatchObject({ message: expect.stringContaining('extra is not allowed') });
  });
  it('respects limit and category', async () => {
    const r = await client.callTool({ name: 'search_icons', arguments: { query: 'arrow', limit: 3 } });
    expect((r.structuredContent as { results: unknown[] }).results).toHaveLength(3);
    const c = await client.callTool({ name: 'search_icons', arguments: { query: 'bell', category: 'communication' } });
    for (const x of (c.structuredContent as { results: { categories: string[] }[] }).results) expect(x.categories).toContain('communication');
  });
});
