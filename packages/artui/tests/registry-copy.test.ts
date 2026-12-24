// Phase 3 T3: dist/registry/r holds one shadcn registry item per component, preset and alias, plus the shared core, module and stylesheet items.
// `pnpm --filter @tarunno/artui build` (or `registry:copy`) writes it. The real install into clean Vite and Next.js apps is qa/registry-install/run.mjs.
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(__dirname, '..');
const dir = path.join(root, 'dist/registry/r');
const have = fs.existsSync(path.join(dir, 'artui-core.json'));
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'registry/manifest.json'), 'utf8')) as { items: { name: string; kind: string }[] };
const slugOf = (name: string) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2').toLowerCase();
const read = (slug: string) => JSON.parse(fs.readFileSync(path.join(dir, `${slug}.json`), 'utf8'));
const BASE = 'https://artui.tarunno.tech/r';
const SCHEMA_TYPES = ['registry:lib', 'registry:block', 'registry:component', 'registry:ui', 'registry:hook', 'registry:theme', 'registry:page', 'registry:file', 'registry:style', 'registry:base', 'registry:item'];

describe('dist/registry/r', () => {
  it('exists (run `pnpm --filter @tarunno/artui build` or `registry:copy` first)', () => expect(have, `${dir} is missing`).toBe(true));
  if (!have) return;
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json'));
  const items = new Map(files.map((f) => [f.replace(/\.json$/, ''), JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))]));

  it('has an item for every component, preset and alias, named by its kebab-case slug', () => {
    const wanted = manifest.items.filter((i) => ['component', 'preset', 'alias'].includes(i.kind));
    expect(wanted.length).toBe(665 + 274);
    expect(wanted.filter((i) => !items.has(slugOf(i.name))).map((i) => i.name)).toEqual([]);
    expect(items.get('date-picker').meta.registryName).toBe('DatePicker');
    expect(items.get('faq-accordion').title).toBe('FAQAccordion');
    // case-insensitive file systems: no two files may differ only by case
    expect(new Set(files.map((f) => f.toLowerCase())).size).toBe(files.length);
  });

  it('writes the shared items: core, one module per components file, one stylesheet per family', () => {
    const modules = fs.readdirSync(path.join(root, 'src/components')).map((f) => `artui-${f.replace(/\.tsx?$/, '')}`);
    for (const m of modules) expect(items.has(m), m).toBe(true);
    for (const f of ['base', 'controls', 'pickers', 'nav', 'surfaces', 'feedback', 'overlays', 'data', 'charts', 'content', 'media', 'domain', 'more', 'marketing', 'press']) expect(items.has(`artui-styles-${f}`), f).toBe(true);
    const core = items.get('artui-core');
    expect(core.type).toBe('registry:lib');
    expect(core.files.map((f: any) => f.target)).toEqual(expect.arrayContaining(['components/artui/react/theme-root.tsx', 'components/artui/react/hooks.ts', 'components/artui/core/theme/palettes.ts', 'components/artui/core/sound/bus.ts']));
  });

  it('uses the shadcn registry-item fields and nothing the schema does not know', () => {
    const allowed = new Set(['$schema', 'name', 'type', 'description', 'title', 'author', 'dependencies', 'devDependencies', 'registryDependencies', 'files', 'tailwind', 'cssVars', 'css', 'envVars', 'meta', 'docs', 'categories', 'extends', 'style', 'iconLibrary', 'baseColor', 'theme', 'font']);
    const bad: string[] = [];
    for (const [slug, it] of items) {
      const extra = Object.keys(it).filter((k) => !allowed.has(k));
      const ok = extra.length === 0 && it.$schema === 'https://ui.shadcn.com/schema/registry-item.json' && it.name === slug && SCHEMA_TYPES.includes(it.type) && typeof it.title === 'string' && typeof it.description === 'string' && it.description.length > 0 &&
        Array.isArray(it.registryDependencies) && Array.isArray(it.files) &&
        it.files.every((f: any) => typeof f.path === 'string' && typeof f.content === 'string' && f.type === 'registry:file' && /^components\/artui\//.test(f.target) && !f.target.includes('..'));
      if (!ok) bad.push(slug);
    }
    expect(bad).toEqual([]);
  });

  it('every registryDependency is an absolute URL of an item in this registry, and nothing depends on itself', () => {
    const bad: string[] = [];
    for (const [slug, it] of items) for (const u of it.registryDependencies as string[]) {
      const dep = u.startsWith(`${BASE}/`) ? u.slice(BASE.length + 1).replace(/\.json$/, '') : '';
      if (!items.has(dep) || dep === slug) bad.push(`${slug} -> ${u}`);
    }
    expect(bad).toEqual([]);
  });

  it('a component item installs a complete tree: every relative import resolves inside what its dependencies copy', () => {
    const bad: string[] = [];
    for (const [slug, it] of items) {
      const have = new Set<string>(); const seen = new Set<string>(); const stack = [slug];
      while (stack.length) { const n = stack.pop()!; if (seen.has(n)) continue; seen.add(n); const x = items.get(n); x.files.forEach((f: any) => have.add(f.target)); x.registryDependencies.forEach((u: string) => stack.push(u.slice(BASE.length + 1).replace(/\.json$/, ''))); }
      for (const f of it.files.filter((x: any) => /\.tsx?$/.test(x.path))) for (const m of f.content.matchAll(/(?:from|import)\s*\(?\s*['"](\.{1,2}\/[^'"]+)['"]/g)) {
        const want = path.posix.normalize(path.posix.join(path.posix.dirname(f.target), m[1]));
        if (![`${want}.ts`, `${want}.tsx`, `${want}/index.ts`, want].some((c) => have.has(c))) bad.push(`${slug}: ${f.target} -> ${m[1]}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('a file that several items install has the same content everywhere (shadcn skips identical files)', () => {
    const seen = new Map<string, string>(); const bad: string[] = [];
    for (const [slug, it] of items) for (const f of it.files) { const prev = seen.get(f.target); if (prev !== undefined && prev !== f.content) bad.push(`${slug}: ${f.target}`); seen.set(f.target, f.content); }
    expect(bad).toEqual([]);
  });

  it('Button: its own source, core, and the stylesheets it needs', () => {
    const b = read('button');
    expect(b.files.map((f: any) => f.target)).toEqual(['components/artui/components/buttons.tsx']);
    expect(b.registryDependencies).toEqual([`${BASE}/artui-core.json`, `${BASE}/artui-styles-base.json`, `${BASE}/artui-styles-controls.json`]);
    expect(b.files[0].content).toContain('export const Button');
    expect(b.files[0].content).not.toContain('\r');
    expect(b.docs).toContain("import './components/artui/styles/controls.css';");
    expect(b.meta).toMatchObject({ registryName: 'Button', kind: 'component', license: 'MIT' });
  });

  it('aliases install their target (and the module that exports the alias)', () => {
    const modal = read('modal');
    expect(modal.meta).toMatchObject({ kind: 'alias', aliasOf: 'Dialog' });
    expect(modal.registryDependencies).toContain(`${BASE}/dialog.json`);
    expect(read('image-gallery').registryDependencies.some((u: string) => u.endsWith('/masonry-gallery.json'))).toBe(true);
    // CardHeader is re-exported from extras.tsx, so that module is installed too
    expect(read('card-header').registryDependencies).toContain(`${BASE}/artui-extras.json`);
  });

  it('keeps each item\'s own files under the 200 KB the MCP source format allows', () => {
    const big = [...items].filter(([, it]) => it.files.reduce((n: number, f: any) => n + f.content.length, 0) > 200 * 1024).map(([s]) => s);
    expect(big).toEqual([]);
  });
});
