// AC-S34-2/3 (icons part): counts come from the data; same input → same registryVersion; scorer puts exact names first.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { createIconSearch, searchIcons as articonSearch } from '@tarunno/articon/search';
import { searchIcons } from '../src/search.ts';
import { SEARCH_FIXTURES } from '../../articon/tests/search-fixtures.ts';
import { kebab } from '../src/names.ts';
import type { IconRecord, RegistryMeta } from '../src/types.ts';

const PKG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(PKG, 'out');
const build = () => execFileSync(process.execPath, ['--import', 'tsx', 'src/build.ts'], { cwd: PKG, encoding: 'utf8' });
const meta = () => JSON.parse(readFileSync(path.join(OUT, 'meta.json'), 'utf8')) as RegistryMeta;

describe('registry build', () => {
  it('is deterministic (same input → same registryVersion)', { timeout: 60_000 }, () => {
    build();
    const a = meta().registryVersion;
    build();
    expect(meta().registryVersion).toBe(a);
    expect(a).toMatch(/^\d+\.\d+\.\d+\+[0-9a-f]{8}$/);
  });
  it('meta.json icon count equals the icon files and the Articon manifest', () => {
    const files = readdirSync(path.join(OUT, 'icons')).filter((f) => f.endsWith('.json') && f !== 'index.json' && f !== 'categories.json');
    const manifest = JSON.parse(readFileSync(path.resolve(PKG, '../articon/dist-data/manifest.json'), 'utf8'));
    expect(meta().counts.icons).toBe(files.length);
    expect(meta().counts.icons).toBe(Object.keys(manifest).length);
    expect(readdirSync(path.join(OUT, 'svg')).length).toBe(files.length * 5);
  });
  it('SVG copies are byte-equal to the package files', () => {
    expect(readFileSync(path.join(OUT, 'svg/bell-solid.svg'))).toEqual(readFileSync(path.resolve(PKG, '../articon/svg/solid/bell.svg')));
  });
  it('scorer: "bell" ranks bell first', () => {
    const icons = JSON.parse(readFileSync(path.join(OUT, 'icons/index.json'), 'utf8')) as IconRecord[];
    expect(searchIcons('bell', icons)[0]?.record.name).toBe('bell');
    expect(searchIcons('Bell Ring', icons)[0]?.record.name).toBe('bell-ring');
  });
  it('scorer = Articon searchIcons (S-35.2): every icon name ranks itself first; Bangla and category work', () => {
    const icons = JSON.parse(readFileSync(path.join(OUT, 'icons/index.json'), 'utf8')) as IconRecord[];
    const miss = icons.filter((r) => searchIcons(r.name, icons, { limit: 1 })[0]?.record.name !== r.name).map((r) => r.name);
    expect(miss).toEqual([]);
    expect(searchIcons('ঘণ্টা', icons, { limit: 5 }).map((h) => h.record.name)).toContain('bell');
    const inCat = searchIcons('bell', icons, { category: 'communication', limit: 50 });
    expect(inCat.every((h) => h.record.categories.includes('communication' as IconRecord['categories'][number]))).toBe(true);
    expect(searchIcons('bell', icons, { limit: 99 }).length).toBeLessThanOrEqual(50);
  });
  // Phase 4 T1 / AC-S35-2 (icon part): the shared scorer, Articon's `searchIcons` and the lazily fetched index the
  // site uses (`createIconSearch` over `@tarunno/articon/search-index.json`) agree on the top 5 of all 40 fixtures.
  it('shared scorer = Articon searchIcons = site index on the 40 fixture queries (top 5)', () => {
    const icons = JSON.parse(readFileSync(path.join(OUT, 'icons/index.json'), 'utf8')) as IconRecord[];
    const siteSearch = createIconSearch(JSON.parse(readFileSync(path.resolve(PKG, '../articon/dist-data/search-index.json'), 'utf8')));
    expect(SEARCH_FIXTURES).toHaveLength(40);
    for (const f of SEARCH_FIXTURES) {
      const shared = searchIcons(f.query, icons, { limit: 5 }).map((h) => h.record.name);
      expect(shared, f.query).toEqual(articonSearch(f.query, { limit: 5 }).map((h) => h.name));
      expect(shared, f.query).toEqual(siteSearch(f.query, { limit: 5 }).map((h) => h.name));
      expect(shared, f.query).toContain(f.expect);
    }
  });
});

// ── Phase 7: components and palettes (S-34, AC-S07-1, AC-S08-2, AC-S10-1, AC-S11-1/2) ──
describe('components and palettes', () => {
  const ARTUI_DOCS = path.resolve(PKG, '../artui/dist/docs');
  const read = <T,>(rel: string): T => JSON.parse(readFileSync(path.join(OUT, rel), 'utf8')) as T;
  type C = { name: string; slug: string; kind: string; catalogue?: boolean; categorySlug: string; presetOf?: string };

  it('component counts come from the ArtUI docs index (AC-S07-1, AC-S34-3)', () => {
    const idx = JSON.parse(readFileSync(path.join(ARTUI_DOCS, 'index.json'), 'utf8'));
    const m = meta().counts;
    expect(m.components).toBe(idx.items.length);
    expect(m.presets).toBe(idx.items.filter((i: { kind: string }) => i.kind === 'preset').length);
    expect(m.componentPages).toBe(idx.items.length + idx.implementations.length);
    expect(m.aliases).toBe(Object.keys(JSON.parse(readFileSync(path.join(ARTUI_DOCS, 'aliases.json'), 'utf8'))).length);
    const index = read<C[]>('components/index.json');
    expect(index.length).toBe(m.componentPages);
    expect(index.filter((c) => c.catalogue !== false).length).toBe(m.components);
    const cats = read<{ slug: string; count: number }[]>('components/categories.json');
    expect(cats.reduce((n, c) => n + c.count, 0)).toBe(m.components);
  });

  it('slugs follow PX-059 and are unique across items and aliases', () => {
    const index = read<C[]>('components/index.json');
    const aliases = read<Record<string, string>>('components/aliases.json');
    const slugs = [...index.map((c) => c.slug), ...Object.keys(aliases).map(kebab)];
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(kebab('DatePicker')).toBe('date-picker');
    expect(kebab('CODNotice')).toBe('cod-notice');
    expect(aliases.ImageGallery).toBe('MasonryGallery');
    for (const target of Object.values(aliases)) expect(index.some((c) => c.name === target)).toBe(true);
  });

  it('every component detail carries its docs JSON unchanged and a shadcn item (AC-S08-2)', () => {
    const index = read<C[]>('components/index.json');
    for (const c of index) {
      const d = read<{ docsJson: unknown; install: { shadcn: string } }>(`components/${c.name}.json`);
      const src = readdirSync(ARTUI_DOCS).includes(`${c.name}.json`) ? JSON.parse(readFileSync(path.join(ARTUI_DOCS, `${c.name}.json`), 'utf8')) : null;
      expect(d.docsJson).toEqual(src);
      expect(d.install.shadcn).toBe(`npx shadcn@latest add https://artui.tarunno.tech/r/${c.slug}.json`);
      expect(readdirSync(path.join(OUT, 'r')).includes(`${c.slug}.json`)).toBe(true);
      if (c.kind === 'preset') expect(c.presetOf).toBeTruthy();
    }
  });

  it('68 palettes in groups, exports byte-equal to the palettes package (AC-S10-1, AC-S11-1)', () => {
    const pal = read<{ slug: string; group: string; exports: Record<string, string> }[]>('palettes/index.json');
    const src = JSON.parse(readFileSync(path.resolve(PKG, '../palettes/palettes.json'), 'utf8'));
    expect(pal.length).toBe(src.length);
    expect(meta().counts.palettes).toBe(src.length);
    const groups = read<{ slug: string; count: number }[]>('palettes/groups.json');
    expect(groups.reduce((n, g) => n + g.count, 0)).toBe(src.length);
    for (const p of pal) {
      const d = read<{ exportText: Record<string, string>; similar: string[] }>(`palettes/${p.slug}.json`);
      for (const [k, rel] of Object.entries(p.exports)) expect(d.exportText[k]).toBe(readFileSync(path.resolve(PKG, '../palettes', rel), 'utf8'));
      expect(d.similar.length).toBe(4);
    }
  });

  it('contrast values in the data match a WCAG recomputation within 0.05 (AC-S11-2)', () => {
    const lum = (hex: string) => {
      const n = parseInt(hex.slice(1), 16);
      const ch = [n >> 16, (n >> 8) & 255, n & 255].map((v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
      return 0.2126 * ch[0]! + 0.7152 * ch[1]! + 0.0722 * ch[2]!;
    };
    const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x! + 0.05) / (y! + 0.05); };
    const pal = read<{ slug: string; colors: Record<string, string>; contrast: Record<string, number> }[]>('palettes/index.json');
    const off: string[] = [];
    for (const p of pal) {
      const c = p.colors;
      const want = { text_on_bg: ratio(c.text!, c.bg!), muted_on_bg: ratio(c.muted!, c.bg!), primary_on_bg: ratio(c.primary!, c.bg!), on_primary: ratio(c.on_primary!, c.primary!) };
      for (const [k, v] of Object.entries(want)) if (Math.abs(v - p.contrast[k]!) > 0.05) off.push(`${p.slug}.${k}: data ${p.contrast[k]} vs ${v.toFixed(2)}`);
    }
    expect(off).toEqual([]);
  });
});

// S-13/S-34 (C-09): the registry lists exactly the templates ArtUI marks qa "pass" (Hisan's review on top of the
// checks), each with its starters and screenshots, and nothing for the rest. With none approved (the state until the
// review), the list is empty, the count is 0 and no starter or template search entry is written.
describe('templates', () => {
  const ARTUI_TPL = path.resolve(PKG, '../artui/dist/templates');
  const read = <T,>(rel: string): T => JSON.parse(readFileSync(path.join(OUT, rel), 'utf8')) as T;
  type T = { slug: string; qa: string; targets: string[]; screenshots: { desktop: string; phone: string } };
  const src = JSON.parse(readFileSync(path.join(ARTUI_TPL, 'index.json'), 'utf8')) as T[];
  const passed = src.filter((t) => t.qa === 'pass').map((t) => t.slug);

  it('lists only templates with qa "pass", and the count matches', () => {
    const list = read<T[]>('templates/index.json');
    expect(list.map((t) => t.slug)).toEqual(passed);
    expect(meta().counts.templates).toBe(passed.length);
  });

  it('writes starters and screenshots for listed templates only, equal to ArtUI\'s', () => {
    const list = read<T[]>('templates/index.json');
    const dirs = readdirSync(path.join(OUT, 'templates'), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
    expect(dirs.sort()).toEqual([...passed].sort());
    for (const t of list) {
      for (const target of t.targets) {
        expect(read(`templates/${t.slug}/${target}.json`)).toEqual(JSON.parse(readFileSync(path.join(ARTUI_TPL, t.slug, `${target}.json`), 'utf8')));
      }
      for (const k of ['desktop', 'phone'] as const) expect(t.screenshots[k]).toBe(`shots/${t.slug}-${k}.png`);
    }
    const shots = (existsSync(path.join(OUT, 'shots')) ? readdirSync(path.join(OUT, 'shots')) : []).filter((f) => /-(desktop|phone)\.png$/.test(f));
    expect(shots.sort()).toEqual(passed.flatMap((s) => [`${s}-desktop.png`, `${s}-phone.png`]).sort());
  });

  it('search has a template entry for each listed template and no other', () => {
    const { docs } = read<{ docs: { t: string; id: string }[] }>('search/all.json');
    expect(docs.filter((d) => d.t === 't').map((d) => d.id).sort()).toEqual([...passed].sort());
  });
});
