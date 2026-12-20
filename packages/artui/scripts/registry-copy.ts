/**
 * `pnpm --filter @tarunno/artui registry:copy`  (ENHANCE-ARTUI §2.5, S-34, S-35.1)
 *
 * Copy-paste source for people who do not want a dependency. Writes shadcn registry items to dist/registry/r/<slug>.json so that
 *
 *     npx shadcn@latest add https://artui.tarunno.tech/r/button.json
 *
 * copies the component's source, the stylesheets it needs and its import graph into the project (components/artui/…, or
 * src/components/artui/… when the project has a src folder). Run after `build:lib` and `docs:json` (it reads dist/docs).
 *
 * Items
 *   <slug>.json                 one per component, preset and alias target. Carries the component's own module file (so a single
 *                               fetch gives an agent the source, S-26 get_component format=source) and depends on the shared items
 *   artui-core.json             src/core/** and src/react/** (theme engine, ThemeRoot, hooks, sound bus, glyphs)
 *   artui-<module>.json         one per src/components/<module>.tsx, depended on by the modules that import it
 *   artui-styles-<family>.json  one per src/styles/<family>.css
 *   <alias-slug>.json           aliases install their target (plus the module that exports the alias name)
 *
 * File names are kebab-case slugs (PX-059; a PascalCase and a kebab-case file would collide on case-insensitive file systems).
 * The item `name` is the slug; `title` and `meta.registryName` carry the PascalCase registry name.
 *
 * Format reference: https://ui.shadcn.com/schema/registry-item.json (checked 20 Dec 2026, no version field) and the shadcn CLI
 * 4.24.1 (qa/registry-install/ pins it). qa/registry-install/ installs items into clean Vite and Next.js apps.
 *
 *   --base <url>   origin of registryDependencies URLs (default https://artui.tarunno.tech/r; CI uses a local server)
 *   --out <dir>    output directory (default dist/registry/r)
 *
 * Output is deterministic: no timestamps, LF line endings, sorted names.
 */
import fs from 'node:fs';
import path from 'node:path';
import { Analyzer, CSS_FILES, root, srcDir, relSrc, readManifest } from './lib/analysis';
import { slugOf } from './lib/names';

const SHADCN_SCHEMA = 'https://ui.shadcn.com/schema/registry-item.json';
const SITE = 'https://artui.tarunno.tech';

const arg = (flag: string, fallback: string) => { const i = process.argv.indexOf(flag); return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback; };
const base = arg('--base', `${SITE}/r`).replace(/\/+$/, '');
const outDir = path.resolve(root, arg('--out', 'dist/registry/r'));
const docsDir = path.join(root, 'dist/docs');
const problems: string[] = [];
const problem = (m: string) => { problems.push(m); };

if (!fs.existsSync(path.join(docsDir, 'index.json'))) { console.error('registry:copy: dist/docs is missing. Run `pnpm --filter @tarunno/artui docs:json` first.'); process.exit(1); }
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')) as { version: string; peerDependencies: Record<string, string> };
const readJson = <T>(f: string): T => JSON.parse(fs.readFileSync(path.join(docsDir, f), 'utf8'));
const index = readJson<{ items: { name: string; file: string }[]; implementations: { name: string; file: string }[] }>('index.json');
const aliases = readJson<Record<string, string>>('aliases.json');
const manifest = readManifest();

// ── registry item shape (the subset ArtUI writes) ──
type FileType = 'registry:file';
interface RegistryFile { path: string; type: FileType; target: string; content: string }
interface RegistryItem {
  $schema: string; name: string; type: 'registry:component' | 'registry:lib' | 'registry:file'; title: string; description: string; categories?: string[];
  registryDependencies: string[]; files: RegistryFile[]; meta: Record<string, unknown>; docs?: string;
}
const itemUrl = (slug: string) => `${base}/${slug}.json`;
/** Destination relative to the project's source folder; shadcn adds `src/` when the project uses one. */
const TARGET_ROOT = 'components/artui';
const text = (abs: string) => fs.readFileSync(abs, 'utf8').replace(/\r\n/g, '\n');
const fileEntry = (rel: string): RegistryFile => ({ path: `artui/${rel}`, type: 'registry:file', target: `${TARGET_ROOT}/${rel}`, content: text(path.join(srcDir, rel)) });

// ── analysis (2 s): which module declares each alias, and the import edges between modules ──
const a = new Analyzer();
const moduleOf = (abs: string) => relSrc(abs);
const isCore = (rel: string) => rel.startsWith('core/') || rel.startsWith('react/');
const walk = (d: string): string[] => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const coreFiles = [...walk(path.join(srcDir, 'core')), ...walk(path.join(srcDir, 'react'))].map((f) => relSrc(f)).sort();
const moduleFiles = fs.readdirSync(path.join(srcDir, 'components')).filter((f) => /\.tsx?$/.test(f)).sort().map((f) => `components/${f}`);
const modSlug = (rel: string) => `artui-${path.basename(rel).replace(/\.tsx?$/, '')}`;
const styleSlug = (family: string) => `artui-styles-${family}`;

/** Direct dependencies of a module file as shared item slugs. */
function moduleDeps(rel: string): string[] {
  const e = a.moduleEdges(path.join(srcDir, rel)); const out = new Set<string>();
  for (const l of e.local) { const r = moduleOf(l); if (r === rel) continue; out.add(isCore(r) ? 'artui-core' : modSlug(r)); }
  for (const x of e.external) if (!['react', 'react-dom'].includes(x)) problem(`${rel} imports ${x}, which the registry items do not declare (add it to dependencies)`);
  return [...out].sort();
}

const items = new Map<string, RegistryItem>();
const add = (it: RegistryItem) => { if (items.has(it.name)) problem(`duplicate item name "${it.name}"`); items.set(it.name, it); };
const meta = (extra: Record<string, unknown>) => ({ package: '@tarunno/artui', packageVersion: pkg.version, license: 'MIT', peerDependencies: { react: pkg.peerDependencies.react, 'react-dom': pkg.peerDependencies['react-dom'] }, ...extra });

// ── shared items ──
add({ $schema: SHADCN_SCHEMA, name: 'artui-core', type: 'registry:lib', title: 'ArtUI core', description: 'ArtUI theme engine (ThemeRoot, 68 palettes, style packs, tokens), React hooks, sound bus and glyphs. Every ArtUI component depends on it.',
  registryDependencies: [], files: coreFiles.map(fileEntry), meta: meta({ shared: true }),
  docs: 'ArtUI core copied to components/artui/{core,react}. Wrap your app in ThemeRoot (react/theme-root) with a theme from withPalette (core/theme/palettes).' });
for (const rel of moduleFiles) {
  const s = modSlug(rel);
  add({ $schema: SHADCN_SCHEMA, name: s, type: 'registry:component', title: `ArtUI ${path.basename(rel, path.extname(rel))} module`, description: `Source module ${rel} (shared by the components it contains).`,
    registryDependencies: moduleDeps(rel).map(itemUrl), files: [fileEntry(rel)], meta: meta({ shared: true, source: rel }) });
}
for (const f of CSS_FILES) {
  add({ $schema: SHADCN_SCHEMA, name: styleSlug(f), type: 'registry:file', title: `ArtUI ${f} styles`, description: `Stylesheet styles/${f}.css (cascade layers artui.base, artui.components, artui.recipes; values come from --aui-* tokens).`,
    registryDependencies: [], files: [fileEntry(`styles/${f}.css`)], meta: meta({ shared: true, source: `styles/${f}.css` }) });
}
const shared = new Set(items.keys());

// ── component items ──
interface Doc { name: string; slug: string; kind: 'component' | 'preset'; catalogue: boolean; exportName?: string; category: string; subcategory?: string; family: string; status: string; description: string; source: { file: string }; presetOf?: string; aliases?: string[];
  install: { styles: string[] }; dependencies: { styles: string[] }; props: unknown[] }
const docNames = [...index.items, ...index.implementations].map((i) => i.name);
const docOf = new Map<string, Doc>(); for (const n of docNames) docOf.set(n, readJson<Doc>(`${n}.json`));
const oneLine = (s: string) => s.replace(/\s+/g, ' ').trim();

for (const [name, d] of docOf) {
  const slug = slugOf(name);
  const modRel = d.source.file;
  if (!moduleFiles.includes(modRel)) { problem(`${name}: source ${modRel} is not a components module`); continue; }
  const exportName = d.exportName ?? name;
  const styles = d.dependencies.styles.map((s) => styleSlug(s));
  for (const s of styles) if (!shared.has(s)) problem(`${name}: unknown stylesheet ${s}`);
  const own = moduleDeps(modRel); // artui-core first, then other modules, then stylesheets
  const deps = [...new Set([...own.filter((x) => x === 'artui-core'), ...own.filter((x) => x !== 'artui-core'), ...[...styles].sort()])];
  const importLines = d.dependencies.styles.map((s) => `  import './${TARGET_ROOT}/styles/${s}.css';`).join('\n');
  add({
    $schema: SHADCN_SCHEMA, name: slug, type: 'registry:component', title: name, description: oneLine(d.description), categories: [d.category],
    registryDependencies: deps.map(itemUrl), files: [fileEntry(modRel)],
    meta: meta({ registryName: name, kind: d.kind, catalogue: d.catalogue, category: d.category, ...(d.subcategory ? { subcategory: d.subcategory } : {}), family: d.family, status: d.status, ...(d.presetOf ? { presetOf: d.presetOf } : {}), ...(d.aliases?.length ? { aliases: d.aliases } : {}), source: modRel, ...(d.catalogue ? { docs: `${SITE}/components/${slug}` } : {}) }),
    docs: [
      `${name} is in ${TARGET_ROOT}/${modRel} (inside your source folder). Import the stylesheets once, in this order:`,
      importLines,
      `Then: import { ${exportName} } from './${TARGET_ROOT}/${modRel.replace(/\.tsx?$/, '')}';`,
      `Wrap the app in ThemeRoot: import { ThemeRoot } from './${TARGET_ROOT}/react/theme-root'; import { withPalette } from './${TARGET_ROOT}/core/theme/palettes'; <ThemeRoot theme={withPalette({}, 'cloud-dancer-persimmon')}>. Needs react ${pkg.peerDependencies.react}.`,
    ].join('\n'),
  });
}

// ── alias items: install the target, plus the module that exports the alias name ──
for (const item of manifest.items.filter((i) => i.kind === 'alias')) {
  const target = aliases[item.name]; const slug = slugOf(item.name);
  const t = target ? docOf.get(target) : undefined;
  if (!t) { problem(`alias ${item.name}: target ${target} has no docs`); continue; }
  const sym = a.exportsByName.get(item.name);
  const decl = sym?.declarations?.[0]; const declFile = decl ? relSrc(decl.getSourceFile().fileName) : undefined;
  if (!declFile || !moduleFiles.includes(declFile)) { problem(`alias ${item.name}: cannot find the module that exports it`); continue; }
  const deps = new Set<string>([slugOf(target)]); if (declFile !== t.source.file) deps.add(modSlug(declFile));
  add({
    $schema: SHADCN_SCHEMA, name: slug, type: 'registry:component', title: item.name, description: `${item.name} is another name for ${target}. Installing it installs ${target}.`, categories: [item.category],
    registryDependencies: [...deps].sort().map(itemUrl), files: [],
    meta: meta({ registryName: item.name, kind: 'alias', aliasOf: target, category: item.category, ...(item.subcategory ? { subcategory: item.subcategory } : {}), source: declFile, docs: `${SITE}/components/${slugOf(target)}` }),
    docs: `${item.name} is exported from ./${TARGET_ROOT}/${declFile.replace(/\.tsx?$/, '')} (an alias of ${target}).`,
  });
}

// ── checks ──
{
  const lower = new Map<string, string>();
  for (const n of items.keys()) { if (lower.has(n.toLowerCase())) problem(`names differ only by case: ${lower.get(n.toLowerCase())} / ${n}`); lower.set(n.toLowerCase(), n); if (!/^[a-z0-9][a-z0-9-]*$/.test(n)) problem(`item name "${n}" is not a kebab-case slug`); }
  for (const n of ['index', 'registry']) if (items.has(n)) problem(`an item is named "${n}", which collides with a reserved file name`);
  for (const i of manifest.items.filter((x) => x.kind === 'component' || x.kind === 'preset' || x.kind === 'alias')) if (!items.has(slugOf(i.name))) problem(`${i.name}: no registry item`);
  const urlSlug = (u: string) => u.slice(base.length + 1).replace(/\.json$/, '');
  for (const it of items.values()) {
    for (const u of it.registryDependencies) if (!u.startsWith(`${base}/`) || !items.has(urlSlug(u))) problem(`${it.name}: registryDependency ${u} is not an item`);
    // A component's own source file must be present with its relative imports resolvable inside the copied tree.
    const own = new Set<string>(); const stack = [...it.registryDependencies.map(urlSlug), it.name]; const seen = new Set<string>();
    while (stack.length) { const n = stack.pop()!; if (seen.has(n)) continue; seen.add(n); const x = items.get(n); if (!x) continue; x.files.forEach((f) => own.add(f.target)); x.registryDependencies.forEach((u) => stack.push(urlSlug(u))); }
    for (const f of it.files.filter((x) => /\.tsx?$/.test(x.path))) {
      for (const m of f.content.matchAll(/(?:from|import)\s*\(?\s*['"](\.{1,2}\/[^'"]+)['"]/g)) {
        const want = path.posix.normalize(path.posix.join(path.posix.dirname(f.target), m[1]));
        if (![want + '.ts', want + '.tsx', want + '/index.ts', want + '/index.tsx', want].some((c) => own.has(c))) problem(`${it.name}: ${f.target} imports ${m[1]}, which is not installed by its dependencies`);
      }
    }
    validate(it);
  }
}

/** Structural check of the fields ArtUI writes against the published schema (https://ui.shadcn.com/schema/registry-item.json). */
function validate(it: RegistryItem) {
  const types = ['registry:lib', 'registry:block', 'registry:component', 'registry:ui', 'registry:hook', 'registry:theme', 'registry:page', 'registry:file', 'registry:style', 'registry:base', 'registry:item'];
  const bad = (m: string) => problem(`${it.name}: ${m}`);
  if (!it.name || typeof it.name !== 'string') bad('name is required');
  if (!types.includes(it.type)) bad(`type ${it.type} is not in the schema`);
  if (typeof it.title !== 'string' || !it.title) bad('title is empty');
  if (typeof it.description !== 'string' || !it.description) bad('description is empty');
  if (!Array.isArray(it.registryDependencies) || it.registryDependencies.some((x) => typeof x !== 'string')) bad('registryDependencies must be strings');
  if (!Array.isArray(it.files)) bad('files must be an array');
  for (const f of it.files) {
    if (typeof f.path !== 'string' || !f.path) bad('file.path is required');
    if (typeof f.content !== 'string') bad(`${f.path}: content must be a string`);
    if (!types.includes(f.type)) bad(`${f.path}: file type ${f.type} is not in the schema`);
    if (f.type === 'registry:file' && !f.target) bad(`${f.path}: registry:file needs a target`);
    if (f.target && (f.target.startsWith('/') || f.target.includes('..'))) bad(`${f.path}: target must stay inside the project`);
  }
  if (it.categories && it.categories.some((x) => typeof x !== 'string')) bad('categories must be strings');
}

if (problems.length) { console.error(`registry:copy: ${problems.length} problem(s)\n  - ${problems.slice(0, 40).join('\n  - ')}${problems.length > 40 ? `\n  … and ${problems.length - 40} more` : ''}`); process.exit(1); }

// ── write ──
fs.rmSync(outDir, { recursive: true, force: true }); fs.mkdirSync(outDir, { recursive: true });
let bytes = 0; let biggest = { name: '', size: 0 };
for (const name of [...items.keys()].sort()) {
  const json = JSON.stringify(items.get(name), null, 2) + '\n';
  fs.writeFileSync(path.join(outDir, `${name}.json`), json);
  bytes += json.length; if (json.length > biggest.size) biggest = { name, size: json.length };
}
const kinds = { shared: shared.size, components: [...items.values()].filter((i) => i.meta.kind === 'component').length, presets: [...items.values()].filter((i) => i.meta.kind === 'preset').length, aliases: [...items.values()].filter((i) => i.meta.kind === 'alias').length };
console.log(`registry:copy: wrote ${items.size} items to ${path.relative(root, outDir)} (${kinds.components} components, ${kinds.presets} presets, ${kinds.aliases} aliases, ${kinds.shared} shared; ${(bytes / 1048576).toFixed(1)} MB, largest ${biggest.name} ${(biggest.size / 1024).toFixed(0)} KB; base ${base})`);
