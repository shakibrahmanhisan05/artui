// S-32 contract suite, shared by every transport (in-memory here, the Worker's fetch handler in apps/edge, the stdio
// binary in packages/mcp-stdio): AC-S32-1 (10 tools, schemas), AC-S32-2 (30 queries, identical to the shared scorer).
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { afterAll, describe, expect, it } from 'vitest';
import { designRules } from 'registry/design-rules';
import { reactCode } from 'registry/icon-code';
import { searchIcons } from 'registry/search';
import type { IconRecord, PaletteDetail } from 'registry/types';

export const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../registry/out');
const read = <T>(rel: string): T => JSON.parse(readFileSync(path.join(OUT, rel), 'utf8')) as T;
const meta = read<{ registryVersion: string; counts: Record<string, number> }>('meta.json');
const icons = read<IconRecord[]>('icons/index.json');

export const TOOL_NAMES = [
  'search_icons', 'get_icon', 'search_components', 'get_component', 'list_palettes', 'get_palette',
  'list_templates', 'get_template', 'build_theme', 'design_rules',
];
/** AC-S32-2: 30 queries (English, Bangla, multi-word, partial). */
export const QUERIES = [
  'bell', 'home', 'user', 'search', 'settings', 'cart', 'heart', 'star', 'mail', 'calendar',
  'clock', 'camera', 'lock', 'trash', 'download', 'upload', 'arrow right', 'menu', 'close', 'check',
  'plus', 'edit', 'share', 'phone', 'map pin', 'wifi', 'notification', 'ঘণ্টা', 'টাকা', 'বাড়ি',
];

type Sc = Record<string, unknown>;
const sc = (r: unknown) => (r as { structuredContent: Sc }).structuredContent;
const text = (r: unknown) => (r as { content: { text: string }[] }).content[0]!.text;

export interface ContractOptions {
  /** false for the npm package's own snapshot, which leaves the r/ source files out (they come from the site). */
  source?: boolean;
}

export function contract(label: string, connect: () => Promise<Client>, { source = true }: ContractOptions = {}) {
  describe(`S-32 contract: ${label}`, () => {
    let client: Client;
    afterAll(async () => { await client?.close(); });
    const call = async (name: string, args: Record<string, unknown> = {}) => {
      client ??= await connect();
      return client.callTool({ name, arguments: args });
    };

    it('server info: name "artui", version = registryVersion, instructions', async () => {
      client ??= await connect();
      expect(client.getServerVersion()).toMatchObject({ name: 'artui', version: meta.registryVersion });
      expect(client.getInstructions()).toContain('Call design_rules before designing a page');
    });

    it('AC-S32-1: lists the 10 tools, read-only, closed input schemas', async () => {
      client ??= await connect();
      const { tools } = await client.listTools();
      expect(tools.map((t) => t.name)).toEqual(TOOL_NAMES);
      for (const t of tools) {
        expect(t.annotations, t.name).toMatchObject({ readOnlyHint: true, openWorldHint: false });
        expect(t.inputSchema, t.name).toMatchObject({ type: 'object', additionalProperties: false });
        expect(t.outputSchema, t.name).toMatchObject({ type: 'object' });
      }
    });

    it('AC-S32-2: 30 search_icons queries match the shared scorer exactly; "bell" is first for bell', async () => {
      for (const q of QUERIES) {
        const r = sc(await call('search_icons', { query: q }));
        const expected = searchIcons(q, icons, { limit: 12 }).map((h) => [h.record.name, h.score]);
        expect((r.results as { name: string; score: number }[]).map((x) => [x.name, x.score]), q).toEqual(expected);
        expect(r.registryVersion).toBe(meta.registryVersion);
      }
      expect((sc(await call('search_icons', { query: 'bell' })).results as { name: string }[])[0]!.name).toBe('bell');
    });

    it('get_icon: React code equals the site copy; SVG equals the file; aliases resolve; unknown → isError with suggestions', async () => {
      const r = sc(await call('get_icon', { name: 'bell' }));
      expect(r).toMatchObject({ name: 'bell', variant: 'outline', format: 'react', install: 'npm i @tarunno/articon', url: 'https://artui.tarunno.tech/icons/bell' });
      expect(r.code).toBe(reactCode('Bell', 'outline', 32));
      const svg = sc(await call('get_icon', { name: 'bell', variant: 'glass', format: 'svg' }));
      expect(svg.code).toBe(readFileSync(path.join(OUT, 'svg/bell-glass.svg'), 'utf8'));
      const legacy = icons.find((i) => i.aliases.length)!;
      expect(sc(await call('get_icon', { name: legacy.aliases[0]! })).name).toBe(legacy.name);
      const miss = await call('get_icon', { name: 'belll' });
      expect(miss.isError).toBe(true);
      expect(text(miss)).toMatch(/^No icon named "belll"\. Try search_icons with "belll"\. Did you mean: bell/);
    });

    it('search_components / get_component: Button first; import fields; source files; unknown → isError', async () => {
      const s = sc(await call('search_components', { query: 'button' }));
      expect((s.results as { name: string; url: string }[])[0]).toMatchObject({ name: 'Button', url: 'https://artui.tarunno.tech/components/button' });
      const presets = sc(await call('search_components', { query: 'card', kind: 'preset', limit: 50 }));
      for (const x of presets.results as { kind: string }[]) expect(x.kind).toBe('preset');
      const g = sc(await call('get_component', { name: 'button' }));
      expect(g).toMatchObject({ name: 'Button', install: 'npm i @tarunno/artui', import: "import { Button } from '@tarunno/artui';" });
      expect((g.props as unknown[]).length).toBeGreaterThan(0);
      if (source) {
        const src = sc(await call('get_component', { name: 'Button', format: 'source' }));
        expect((src.files as { content: string }[])[0]!.content.length).toBeGreaterThan(100);
        expect(src.dependencies).toContain('artui-core');
      }
      const miss = await call('get_component', { name: 'Buton' });
      expect(miss.isError).toBe(true);
      expect(text(miss)).toContain('Did you mean: Button');
    });

    it('palettes: 68 listed, filters work, get_palette exports are byte-equal to the data', async () => {
      const all = sc(await call('list_palettes'));
      expect((all.palettes as unknown[]).length).toBe(meta.counts.palettes);
      const dark = sc(await call('list_palettes', { mode: 'dark', group: 'bangladesh' }));
      for (const p of dark.palettes as { mode: string; group: string }[]) expect(p).toMatchObject({ mode: 'dark', group: 'bangladesh' });
      const want = read<PaletteDetail>('palettes/cloud-dancer-persimmon.json');
      for (const format of ['css', 'tailwind', 'json'] as const) {
        expect(sc(await call('get_palette', { slug: 'cloud-dancer-persimmon', format })).code).toBe(want.exportText[format]);
      }
      expect((await call('get_palette', { slug: 'nope' })).isError).toBe(true);
    });

    it('templates: list matches the registry; unknown slug → isError', async () => {
      const listed = sc(await call('list_templates')).templates as { slug: string; url: string }[];
      expect(listed.length).toBe(meta.counts.templates);
      const miss = await call('get_template', { slug: 'no-such-template' });
      expect(miss.isError).toBe(true);
      expect(text(miss)).toMatch(/^No template named "no-such-template"\. Try list_templates\./);
      // Listed templates (Hisan approved all 14 on 22 Dec) come back with the S-14 command for the asked framework.
      for (const t of listed) {
        const hit = sc(await call('get_template', { slug: t.slug, target: 'next' }));
        expect(hit).toMatchObject({ slug: t.slug, target: 'next', url: t.url });
        expect(String(hit.command)).toContain(t.slug);
      }
    });

    it('build_theme: ThemeConfig, CSS, Tailwind and a Theme Lab link; unknown palette → isError', async () => {
      const t = sc(await call('build_theme', { palette: 'monsoon-teal-marigold', stylePack: 'editorial', motion: 'calm', mode: 'dark' }));
      expect(t.css).toContain('--aui-');
      expect(t.tailwind).toContain('@theme');
      expect(t.themeConfig).toMatchObject({ style: 'editorial', mode: 'dark' });
      expect(String(t.url)).toMatch(/^https:\/\/artui\.tarunno\.tech\/theme-lab\?t=[A-Za-z0-9_-]+$/);
      expect(Array.isArray(t.contrastWarnings)).toBe(true);
      expect((await call('build_theme', { palette: 'nope' })).isError).toBe(true);
    });

    it('design_rules: all topics, ≤ 30 KB; topic filter', async () => {
      const all = await call('design_rules');
      expect((sc(all).rules as unknown[]).length).toBe(designRules().length);
      expect(new TextEncoder().encode(text(all)).length).toBeLessThanOrEqual(30 * 1024);
      const bn = sc(await call('design_rules', { topic: 'bangla' }));
      for (const r of bn.rules as { id: string }[]) expect(r.id).toMatch(/^bangla-/);
    });

    it('invalid arguments → JSON-RPC -32602 "Invalid arguments: <field> <rule>"', async () => {
      await expect(call('search_icons', { query: '' })).rejects.toMatchObject({ code: -32602, message: expect.stringContaining('Invalid arguments: query must be 1–80 characters') });
      await expect(call('get_icon', { name: 'bell', variant: 'neon' })).rejects.toMatchObject({ code: -32602 });
      await expect(call('list_palettes', { extra: 1 })).rejects.toMatchObject({ message: expect.stringContaining('extra is not allowed') });
    });
  });
}
