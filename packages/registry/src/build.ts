// pnpm registry:build → packages/registry/out/ (S-34): icons, components, palettes, templates, search and draw data.
// Reads Articon's dist-data, ArtUI's dist/docs + dist/registry + dist/templates, and the palettes package. Counts are computed, never typed.
// registryVersion = siteSemver + "+" + first8(sha256 of every out/ file except meta.json, sorted by path).
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { categorySlugFromNumber } from './categories.ts';
import { PKG as PACKAGES, cliAdd, npmInstall, shadcnAdd } from './install.ts';
import { buildDraw } from './draw-build.ts';
import { kebab } from './names.ts';
import { buildSearchDocs, type SearchAll } from './search-all.ts';
import {
  ICON_VARIANTS, PALETTE_EXPORTS, PALETTE_ROLES,
  type ComponentCategory, type ComponentDetail, type ComponentRecord, type ComponentStatus, type IconCategory, type IconDetail,
  type IconRecord, type PaletteDetail, type PaletteGroup, type PaletteRecord, type RegistryMeta, type TemplateRecord,
} from './types.ts';

const here = path.dirname(fileURLToPath(import.meta.url));
const PKG = path.resolve(here, '..');
const ROOT = path.resolve(PKG, '../..');
const OUT = path.join(PKG, 'out');
const ARTICON = path.join(ROOT, 'packages/articon');
const ARTUI = path.join(ROOT, 'packages/artui');
const PALETTES = path.join(ROOT, 'packages/palettes');

const readJson = <T>(p: string): T => JSON.parse(readFileSync(p, 'utf8')) as T;
const writeJson = (rel: string, data: unknown) => {
  const p = path.join(OUT, rel);
  mkdirSync(path.dirname(p), { recursive: true });
  writeFileSync(p, JSON.stringify(data) + '\n');
};

interface ArticonManifestEntry {
  name: string; displayName: string; component: string; categories: number[]; aliases: string[];
  family: string; tags: string[]; variants: string[]; defaultTrigger: string; durationMs: number;
  animatedParts: string[]; soundVoices: string[]; a11y: { decorativeByDefault: boolean; suggestedLabel: string };
  motion?: { concept?: string }; keywordsBn?: string[]; description?: string;
}

function buildIcons(templates: TemplateRecord[]) {
  const manifest = readJson<Record<string, ArticonManifestEntry>>(path.join(ARTICON, 'dist-data/manifest.json'));
  const articonRegistry = readJson<{ categories: { n: number; title: string }[] }>(path.join(ARTICON, 'dist-data/registry.json'));
  const names = Object.keys(manifest).sort();
  const index: IconRecord[] = [];
  for (const name of names) {
    const m = manifest[name]!;
    const rec: IconRecord = {
      name: m.name,
      displayName: m.displayName,
      component: m.component,
      categories: [...m.categories].sort((a, b) => a - b).map(categorySlugFromNumber),
      aliases: [...(m.aliases ?? [])].sort(),
      family: m.family ?? '',
      tags: [...(m.tags ?? [])],
      keywordsBn: [...(m.keywordsBn ?? [])],
      description: m.description ?? '',
      motionSummary: m.motion?.concept ?? '',
      variants: ICON_VARIANTS.filter((v) => m.variants.includes(v)),
      defaultTrigger: m.defaultTrigger,
      durationMs: m.durationMs,
      animatedParts: [...(m.animatedParts ?? [])],
      soundVoices: [...(m.soundVoices ?? [])],
      a11y: { decorativeByDefault: m.a11y.decorativeByDefault, suggestedLabel: m.a11y.suggestedLabel },
      usedInTemplates: templates.filter((t) => t.iconsUsed.includes(m.name)).map((t) => t.slug),
    };
    index.push(rec);
    const svg = {} as IconDetail['svg'];
    for (const v of rec.variants) {
      const src = readFileSync(path.join(ARTICON, 'svg', v, `${name}.svg`), 'utf8');
      svg[v] = src;
      mkdirSync(path.join(OUT, 'svg'), { recursive: true });
      writeFileSync(path.join(OUT, 'svg', `${name}-${v}.svg`), src); // byte-equal copy (AC-S05-2)
    }
    writeJson(`icons/${name}.json`, { ...rec, svg } satisfies IconDetail);
  }
  writeJson('icons/index.json', index);

  const categories: IconCategory[] = articonRegistry.categories
    .map((c) => ({ slug: categorySlugFromNumber(c.n), n: c.n, title: c.title, count: index.filter((r) => r.categories.includes(categorySlugFromNumber(c.n))).length }))
    .sort((a, b) => a.n - b.n);
  writeJson('icons/categories.json', categories);
  return { icons: index.length, iconCategories: categories.length };
}

// ── Components ───────────────────────────────────────────────────────────────

interface DocsIndexItem { name: string; slug: string; kind: string; category: string; categorySlug: string; family: string; status: string; description: string; file: string; styleFamily: string }
interface ManifestItem { name: string; kind: string; status: string; of?: string; states?: string[]; checks?: { behaviour?: string; demo?: string } }
const need = (p: string, hint: string) => { if (!existsSync(p)) throw new Error(`registry: ${path.relative(ROOT, p)} is missing. ${hint}`); return p; };

function buildComponents() {
  const docsDir = need(path.join(ARTUI, 'dist/docs'), 'Run `pnpm --filter @tarunno/artui build` first.');
  const index = readJson<{ categories: { name: string; slug: string; count: number }[]; items: DocsIndexItem[]; implementations: DocsIndexItem[] }>(path.join(docsDir, 'index.json'));
  const aliases = readJson<Record<string, string>>(path.join(docsDir, 'aliases.json'));
  const manifest = new Map(readJson<{ items: ManifestItem[] }>(path.join(ARTUI, 'dist/registry/manifest.json')).items.map((m) => [m.name, m]));

  // Catalogue items first (index order = catalogue order), then the 17 implementation pages that alias targets need.
  const entries = [...index.items.map((i) => ({ i, catalogue: true })), ...index.implementations.map((i) => ({ i, catalogue: false }))];
  const slugOwner = new Map<string, string>();
  const claim = (slug: string, name: string) => {
    const prev = slugOwner.get(slug);
    if (prev && prev !== name) throw new Error(`registry: "${name}" and "${prev}" both map to /components/${slug} (PX-059)`);
    slugOwner.set(slug, name);
  };
  const records: (ComponentRecord & { catalogue: boolean })[] = [];
  const docsByName = new Map<string, Record<string, unknown>>();
  for (const { i, catalogue } of entries) {
    const d = readJson<Record<string, unknown> & { props?: unknown[]; presetOf?: string; states?: string[] }>(path.join(docsDir, i.file));
    const m = manifest.get(i.name);
    const slug = kebab(i.name);
    if (slug !== i.slug) throw new Error(`registry: ${i.name} slug "${i.slug}" in ArtUI docs ≠ PX-059 "${slug}"`);
    claim(slug, i.name);
    const kind = i.kind === 'preset' ? 'preset' : 'component';
    records.push({
      name: i.name, slug, kind, category: i.category, categorySlug: i.categorySlug, family: i.family,
      status: i.status as ComponentStatus, description: i.description,
      states: [...(m?.states ?? d.states ?? [])],
      ...(kind === 'preset' ? { presetOf: d.presetOf ?? m?.of } : {}),
      docs: Array.isArray(d.props) && d.props.length > 0,
      behaviour: m?.checks?.behaviour ?? 'none',
      demo: m?.checks?.demo ?? null,
      styleFamily: i.styleFamily,
      catalogue,
    });
    docsByName.set(i.name, d);
  }
  const byName = new Map(records.map((r) => [r.name, r]));
  for (const [alias, target] of Object.entries(aliases)) {
    if (!byName.has(target)) throw new Error(`registry: alias ${alias} → ${target}, which has no docs page`);
    claim(kebab(alias), alias);
  }

  const catalogue = records.filter((r) => r.catalogue);
  for (const r of records) {
    const d = docsByName.get(r.name)!;
    const inst = (d.install ?? {}) as { import?: string; styles?: string[] };
    const related = catalogue.filter((o) => o.family === r.family && o.name !== r.name).slice(0, 8).map((o) => o.name);
    const { catalogue: _c, ...rec } = r;
    const detail: ComponentDetail = {
      ...rec,
      docsJson: d,
      install: {
        package: npmInstall(PACKAGES.artui),
        import: inst.import ?? `import { ${r.name} } from '@tarunno/artui';`,
        css: inst.styles ?? [],
        shadcn: shadcnAdd(r.slug),
        cli: cliAdd(r.slug),
      },
      related,
    };
    writeJson(`components/${r.name}.json`, detail);
  }
  writeJson('components/index.json', records.map(({ catalogue: c, ...rec }) => ({ ...rec, ...(c ? {} : { catalogue: false }) })));
  writeJson('components/aliases.json', Object.fromEntries(Object.entries(aliases).sort(([a], [b]) => a.localeCompare(b))));
  const categories: ComponentCategory[] = index.categories.map((c) => ({ slug: c.slug, title: c.name, count: catalogue.filter((r) => r.categorySlug === c.slug).length }));
  for (const c of index.categories) if (categories.find((x) => x.slug === c.slug)!.count !== c.count) throw new Error(`registry: category ${c.slug} count differs from ArtUI docs`);
  writeJson('components/categories.json', categories);

  // shadcn registry items (S-34 r/{name}.json), byte-equal copies of ArtUI's dist/registry/r.
  const rDir = need(path.join(ARTUI, 'dist/registry/r'), 'Run `pnpm --filter @tarunno/artui registry:copy` first.');
  cpSync(rDir, path.join(OUT, 'r'), { recursive: true });
  for (const r of records) if (!existsSync(path.join(OUT, 'r', `${r.slug}.json`))) throw new Error(`registry: r/${r.slug}.json missing for ${r.name}`);

  return {
    components: catalogue.length,
    presets: catalogue.filter((r) => r.kind === 'preset').length,
    componentPages: records.length,
    aliases: Object.keys(aliases).length,
    componentCategories: categories.length,
    shadcnItems: readdirSync(path.join(OUT, 'r')).length,
  };
}

// ── Palettes ─────────────────────────────────────────────────────────────────
const groupSlug = (category: string) => category.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
function hue(hex: string) {
  const n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  if (d === 0) return 0;
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return (h * 60 + 360) % 360;
}
const hueGap = (a: number, b: number) => { const x = Math.abs(a - b) % 360; return x > 180 ? 360 - x : x; };

function buildPalettes() {
  type Src = Omit<PaletteRecord, 'group' | 'exports'>;
  const src = readJson<Src[]>(path.join(PALETTES, 'palettes.json'));
  const exportsMap = readJson<Record<string, Record<string, string>>>(need(path.join(PALETTES, 'dist/exports.json'), 'Run `pnpm --filter @tarunno/artui-palettes build` first.'));
  const records: PaletteRecord[] = src.map((p) => {
    for (const role of PALETTE_ROLES) if (!/^#[0-9A-Fa-f]{6}$/.test(p.colors[role] ?? '')) throw new Error(`registry: palette ${p.slug} has no ${role} colour`);
    const ex = exportsMap[p.slug];
    if (!ex) throw new Error(`registry: palette ${p.slug} has no generated exports`);
    return { ...p, group: groupSlug(p.category), exports: Object.fromEntries(PALETTE_EXPORTS.map((k) => [k, ex[k]!])) as PaletteRecord['exports'] };
  });
  for (const p of records) {
    const similar = records
      .filter((o) => o.slug !== p.slug && o.mode === p.mode)
      .map((o) => ({ o, d: hueGap(hue(o.colors.primary), hue(p.colors.primary)) + hueGap(hue(o.colors.accent), hue(p.colors.accent)) }))
      .sort((a, b) => a.d - b.d || a.o.rank - b.o.rank)
      .slice(0, 4)
      .map(({ o }) => o.slug);
    const raw = src.find((s) => s.slug === p.slug)!;
    const detail: PaletteDetail = {
      ...p,
      exportText: {
        ...(Object.fromEntries(PALETTE_EXPORTS.map((k) => [k, readFileSync(path.join(PALETTES, p.exports[k]), 'utf8')])) as Record<(typeof PALETTE_EXPORTS)[number], string>),
        json: JSON.stringify(raw, null, 2) + '\n',
      },
      similar,
    };
    writeJson(`palettes/${p.slug}.json`, detail);
  }
  writeJson('palettes/index.json', records);
  const groups: PaletteGroup[] = [];
  for (const p of records) {
    const g = groups.find((x) => x.slug === p.group);
    if (g) g.count++; else groups.push({ slug: p.group, title: p.category, count: 1 });
  }
  writeJson('palettes/groups.json', groups);
  return { palettes: records.length, paletteGroups: groups.length };
}

function listFiles(dir: string, base = dir): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = path.join(dir, f);
    return statSync(p).isDirectory() ? listFiles(p, base) : [path.relative(base, p).split(path.sep).join('/')];
  });
}

// S-34 templates/index.json (C-09): only templates marked `qa: "pass"`, which needs Hisan's review as well as the checks
// (packages/artui/templates/review.json). Each one brings its starter per framework, templates/{slug}/{target}.json, which
// `artui create` and the MCP get_template tool read, and its two screenshots (shots/, AC-S13-1).
function buildTemplates(): TemplateRecord[] {
  const src = path.join(ARTUI, 'dist/templates');
  const list = readJson<TemplateRecord[]>(path.join(src, 'index.json')).filter((t) => t.qa === 'pass').map((t): TemplateRecord => {
    for (const target of t.targets) writeJson(`templates/${t.slug}/${target}.json`, readJson(path.join(src, t.slug, `${target}.json`)));
    const shots = { desktop: `shots/${t.slug}-desktop.png`, phone: `shots/${t.slug}-phone.png` };
    mkdirSync(path.join(OUT, 'shots'), { recursive: true });
    for (const k of ['desktop', 'phone'] as const) cpSync(path.join(ARTUI, t.screenshots[k]), path.join(OUT, shots[k]));
    return { ...t, screenshots: shots };
  });
  writeJson('templates/index.json', list);
  return list;
}

// S-34/S-35.2: search/all.json (the site adds its pages when it serves the file) and Articon's own icon index.
function buildSearch() {
  const out = <T>(rel: string) => readJson<T>(path.join(OUT, rel));
  const docs = buildSearchDocs({
    icons: out('icons/index.json'), components: out('components/index.json'), componentAliases: out('components/aliases.json'),
    palettes: out('palettes/index.json'), templates: out('templates/index.json'),
  });
  writeJson('search/all.json', { v: 1, docs } satisfies SearchAll);
  cpSync(path.join(ARTICON, 'dist-data/search-index.json'), path.join(OUT, 'search/icons.json'));
}

/** S-36 sitemaps: an item's lastmod is the day its record last changed, not the build time. `lastmod.json` (committed)
 *  keeps a hash and a date per item; an unchanged hash keeps its date, a new one takes today's (or, in CI, the commit's)
 *  date. Run `pnpm registry:build` and commit `packages/registry/lastmod.json` to keep the dates honest. */
type Lastmod = Record<string, { h: string; d: string }>;
function buildLastmod(): Lastmod {
  const ledger = path.join(PKG, 'lastmod.json');
  const old: Lastmod = existsSync(ledger) ? readJson<Lastmod>(ledger) : {};
  let today = new Date().toLocaleDateString('en-CA');
  if (process.env.CI) {
    try { today = execFileSync('git', ['log', '-1', '--format=%cs'], { cwd: ROOT, encoding: 'utf8' }).trim() || today; } catch { /* no git: keep today */ }
  }
  const items: [string, string[]][] = [];
  for (const f of readdirSync(path.join(OUT, 'icons'))) if (f.endsWith('.json') && f !== 'index.json' && f !== 'categories.json') items.push([`icon:${f.slice(0, -5)}`, [`icons/${f}`]]);
  for (const f of readdirSync(path.join(OUT, 'components'))) if (f.endsWith('.json') && !['index.json', 'aliases.json', 'categories.json'].includes(f)) items.push([`component:${f.slice(0, -5)}`, [`components/${f}`]]);
  for (const f of readdirSync(path.join(OUT, 'palettes'))) if (f.endsWith('.json') && f !== 'index.json' && f !== 'groups.json') items.push([`palette:${f.slice(0, -5)}`, [`palettes/${f}`]]);
  for (const t of readJson<TemplateRecord[]>(path.join(OUT, 'templates/index.json'))) {
    items.push([`template:${t.slug}`, [...readdirSync(path.join(OUT, 'templates', t.slug)).sort().map((f) => `templates/${t.slug}/${f}`)]]);
  }
  const next: Lastmod = {};
  for (const [key, files] of items.sort(([a], [b]) => a.localeCompare(b))) {
    const h = createHash('sha256');
    for (const rel of files) h.update(rel).update('\0').update(readFileSync(path.join(OUT, rel)));
    const hash = h.digest('hex').slice(0, 16);
    next[key] = { h: hash, d: old[key]?.h === hash ? old[key].d : today };
  }
  writeFileSync(ledger, JSON.stringify(next, null, 0).replace(/\},"/g, '},\n"') + '\n');
  return next;
}

function main() {
  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(OUT, { recursive: true });
  const templates = buildTemplates();
  const counts = { ...buildIcons(templates), ...buildComponents(), ...buildPalettes(), templates: templates.length };
  buildSearch();

  const hash = createHash('sha256');
  for (const rel of listFiles(OUT).sort()) {
    hash.update(rel).update('\0').update(readFileSync(path.join(OUT, rel))).update('\0');
  }
  const siteSemver = readJson<{ version: string }>(path.join(ROOT, 'apps/web/package.json')).version;
  const pkgVersion = (rel: string) => readJson<{ version: string }>(path.join(ROOT, rel, 'package.json')).version;
  const meta: RegistryMeta = {
    registryVersion: `${siteSemver}+${hash.digest('hex').slice(0, 8)}`,
    generatedAt: new Date().toISOString(),
    packages: {
      '@tarunno/articon': pkgVersion('packages/articon'),
      '@tarunno/artui': pkgVersion('packages/artui'),
      '@tarunno/artui-palettes': pkgVersion('packages/palettes'),
      '@tarunno/artui-cli': pkgVersion('packages/cli'),
      '@tarunno/artui-mcp': pkgVersion('packages/mcp-stdio'),
    },
    counts,
    files: {
      icons: 'icons/index.json', iconCategories: 'icons/categories.json',
      components: 'components/index.json', componentCategories: 'components/categories.json', aliases: 'components/aliases.json',
      palettes: 'palettes/index.json', paletteGroups: 'palettes/groups.json',
      templates: 'templates/index.json', search: 'search/all.json', draw: 'draw/features.bin', drawNames: 'draw/names.json',
    },
  };
  writeJson('meta.json', meta);
  // After the registryVersion hash: dates must not change the version.
  writeJson('lastmod.json', Object.fromEntries(Object.entries(buildLastmod()).map(([k, v]) => [k, v.d])));
  buildDraw(); // S-35.3: out/draw from out/svg (not part of the registryVersion hash: it is derived from files that are)
  console.log(`registry: ${counts.icons} icons (${counts.iconCategories} categories), ${counts.components} components incl. ${counts.presets} presets (${counts.componentPages} pages, ${counts.aliases} aliases, ${counts.componentCategories} categories), ${counts.palettes} palettes (${counts.paletteGroups} groups), ${counts.templates} templates → ${meta.registryVersion}`);
}

main();
