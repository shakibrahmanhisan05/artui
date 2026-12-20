/**
 * `pnpm --filter @tarunno/artui docs:json`  (ENHANCE-ARTUI §2.4, S-35.1)
 *
 * Writes machine-readable docs for the website, the MCP server and the CLI:
 *   dist/docs/<Name>.json   one per component and preset (props from the TypeScript types, defaults, descriptions,
 *                           anatomy, states, keyboard, ARIA, motion, sound, examples, dependencies)
 *   dist/docs/aliases.json  { alias: target }, derived from `export const Alias = Target` in src/
 *   dist/docs/index.json    one-fetch summary of every item
 *
 * Output is deterministic (no timestamps), so the registry version hash stays stable.
 * Fails (exit 1) if an alias has no target, a manifest item has no docs, two names collide, or an example does not type-check.
 *
 *   --no-verify   skip type-checking the generated examples (fast local iteration only)
 */
import fs from 'node:fs';
import path from 'node:path';
import { Analyzer, CSS_FILES, cssFilesFor, readManifest, root, type ComponentFacts, type ManifestItem, type PropDoc } from './lib/analysis';
import { ExampleBuilder, OVERRIDES, verifyExamples, type Example } from './lib/examples';
import { slugOf, slugify } from './lib/names';

const noVerify = process.argv.includes('--no-verify');
const t0 = Date.now();
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const manifest = readManifest();
const docItems = manifest.items.filter((i) => i.kind === 'component' || i.kind === 'preset');
const aliasItems = manifest.items.filter((i) => i.kind === 'alias');
const byName = new Map(manifest.items.map((i) => [i.name, i]));
const problems: string[] = [];
const problem = (m: string) => { problems.push(m); };

// ── names must be unique, URL-safe and not collide on case-insensitive file systems ──
{
  const lower = new Map<string, string>(); const slugs = new Map<string, string>();
  for (const i of manifest.items) {
    if (lower.has(i.name.toLowerCase())) problem(`names differ only by case: ${lower.get(i.name.toLowerCase())} / ${i.name}`);
    lower.set(i.name.toLowerCase(), i.name);
    const s = slugOf(i.name); if (slugs.has(s)) problem(`slug collision "${s}": ${slugs.get(s)} / ${i.name}`);
    slugs.set(s, i.name);
  }
  for (const reserved of ['index', 'aliases']) if (lower.has(reserved)) problem(`a component is named "${lower.get(reserved)}", which collides with ${reserved}.json`);
}

const a = new Analyzer();
console.log(`docs:json: program ready in ${Date.now() - t0} ms (${a.exportsByName.size} exports, ${docItems.length} components and presets, ${aliasItems.length} aliases)`);

// ── aliases: group names by the symbol that implements them ──
// A catalogue name is an alias when it re-exports another name. Its target is the best name for the implementation:
// a catalogue component or preset, else another exported (non-alias) name, else the declaration's own name.
// The 30 aliases whose implementation is not a catalogue item (Dialog, Badge, Toolbar, NoticeBar…) therefore get an
// "implementation" docs file, so that every alias redirect lands on a page that exists.
const aliasNames = new Set(aliasItems.map((i) => i.name));
const namesBySymbol = new Map<import('typescript5').Symbol, string[]>();
const implOf = new Map<string, import('typescript5').Symbol>();
for (const name of a.exportsByName.keys()) {
  const sym = a.implSymbol(name); if (!sym) continue;
  implOf.set(name, sym);
  if (!namesBySymbol.has(sym)) namesBySymbol.set(sym, []);
  namesBySymbol.get(sym)!.push(name);
}
const docNameOf = (sym: import('typescript5').Symbol): string => {
  const names = namesBySymbol.get(sym) ?? [];
  const order = new Map(manifest.items.map((i, n) => [i.name, n]));
  const sorted = [...names].sort((x, y) => (order.get(x) ?? 1e9) - (order.get(y) ?? 1e9));
  return sorted.find((n) => docNames.has(n)) ?? sorted.find((n) => !aliasNames.has(n)) ?? sym.name;
};
const docNames = new Set(docItems.map((i) => i.name));
const aliases: Record<string, string> = {};
interface Extra { name: string; sym: import('typescript5').Symbol; exportName: string; from: ManifestItem; aliasNames: string[] }
const extras = new Map<string, Extra>();
for (const it of aliasItems) {
  const sym = implOf.get(it.name);
  if (!sym) { problem(`alias ${it.name} has no target (expected \`export const ${it.name} = Target\` in src/)`); continue; }
  const target = docNameOf(sym);
  if (target === it.name) { problem(`alias ${it.name} resolves to itself`); continue; }
  aliases[it.name] = target;
  if (!docNames.has(target)) {
    const e = extras.get(target) ?? { name: target, sym, exportName: [...(namesBySymbol.get(sym) ?? [])].find((n) => n === target) ?? it.name, from: it, aliasNames: [] };
    e.aliasNames.push(it.name); extras.set(target, e);
  }
}
// presets: the base they point at must have docs too, unless it is an internal helper that no export reaches (Recorder)
const presetBase = new Map<string, { name: string; internal: boolean }>();
for (const it of docItems) if (it.kind === 'preset') {
  const sym = it.of ? (a.localSymbol(it.of, it.file ?? '') ?? a.implSymbol(it.of)) : undefined;
  if (!sym) { problem(`${it.name}: preset base ${it.of} not found`); continue; }
  const exported = (namesBySymbol.get(sym) ?? []).length > 0;
  const name = exported ? docNameOf(sym) : it.of!;
  presetBase.set(it.name, { name, internal: !exported });
  if (exported && !docNames.has(name) && !extras.has(name)) extras.set(name, { name, sym, exportName: name, from: it, aliasNames: [] });
}
const sortedAliases = Object.fromEntries(Object.keys(aliases).sort().map((k) => [k, aliases[k]]));

interface Entry { name: string; item: ManifestItem; catalogue: boolean; sym?: import('typescript5').Symbol; exportName: string; aliasNames: string[] }
const aliasesOf = new Map<string, string[]>();
for (const [al, t] of Object.entries(aliases)) { if (!aliasesOf.has(t)) aliasesOf.set(t, []); aliasesOf.get(t)!.push(al); }
const entries: Entry[] = [
  ...docItems.map((item) => ({ name: item.name, item, catalogue: true, exportName: item.name, aliasNames: (aliasesOf.get(item.name) ?? []).sort() })),
  ...[...extras.values()].map((e) => ({ name: e.name, item: e.from, catalogue: false, sym: e.sym, exportName: a.exportsByName.has(e.name) ? e.name : e.aliasNames[0] ?? e.exportName, aliasNames: [...(aliasesOf.get(e.name) ?? [])].sort() })),
];

// ── per component ──
const facts = new Map<string, ComponentFacts>();
for (const e of entries) {
  const f = a.facts(e.name, e.sym);
  if (!f) { problem(`${e.name}: not exported from src/index.ts`); continue; }
  facts.set(e.name, f);
}

const cssOrder = (xs: Iterable<string>) => [...new Set(xs)].sort((x, y) => CSS_FILES.indexOf(x as never) - CSS_FILES.indexOf(y as never));
const splitList = (s?: string) => (s ?? '').split(/;\s+/).map((x) => x.trim()).filter(Boolean);
const declName = (d: import('typescript5').Node) => ((d as import('typescript5').NamedDeclaration).name as import('typescript5').Identifier | undefined)?.text;

function mergePresetProps(it: ManifestItem, f: ComponentFacts): PropDoc[] {
  const base = it.kind === 'preset' ? facts.get(presetBase.get(it.name)?.name ?? '') : undefined;
  return f.props.map((p) => {
    const fixed = f.fixed[p.name];
    const baseDefault = base?.props.find((x) => x.name === p.name)?.default;
    if (fixed !== undefined) return { ...p, default: fixed, fixedByPreset: true };
    if (p.default === undefined && baseDefault !== undefined) return { ...p, default: baseDefault };
    return p;
  });
}

const models = new Map<string, Record<string, unknown>>();
const exampleBuilder = new ExampleBuilder(a);
const examples = new Map<string, Example[]>();
let jsdoc = 0;
for (const e of entries) {
  const it = e.item; const f = facts.get(e.name); if (!f) continue;
  const decls = a.closure(f.node);
  const own = a.declFacts(f.node);
  const classes = new Set<string>(); const cues = new Set<string>(); const used = new Set<string>();
  for (const d of decls) {
    const df = a.declFacts(d); df.classes.forEach((c) => classes.add(c)); df.cues.forEach((c) => cues.add(c));
    const n = declName(d);
    if (d !== f.node && n && n !== e.name) { const m = byName.get(n); const target = m ? (m.kind === 'alias' ? aliases[n] : n) : extras.has(n) ? n : undefined; if (target && target !== e.name) used.add(target); }
  }
  const css = new Set<string>(['base']);
  for (const c of classes) cssFilesFor(c, a.cssIndex).forEach((x) => css.add(x));
  const hits = new Map<string, number>();
  for (const c of own.classes) for (const x of cssFilesFor(c, a.cssIndex)) if (x !== 'base') hits.set(x, (hits.get(x) ?? 0) + 1);
  const styleFamily = [...hits].sort((x, y) => y[1] - x[1] || CSS_FILES.indexOf(x[0] as never) - CSS_FILES.indexOf(y[0] as never))[0]?.[0]
    ?? cssOrder(css).find((x) => x !== 'base') ?? 'base';
  const mods = a.moduleClosure(path.join(root, 'src', f.file));
  const preset = e.catalogue ? it.kind === 'preset' : false;
  const pb = preset ? presetBase.get(e.name) : undefined;
  const base = pb?.name ?? (preset ? (it.of ?? f.presetBase) : undefined);
  const description = f.description || (preset
    ? `${e.name} is a preset of ${base}${Object.keys(f.fixed).length ? ` with ${Object.entries(f.fixed).map(([k, v]) => `${k} = ${v}`).join(', ')}` : ''}.`
    : `${e.name} is a component in the ${it.category} category${it.subcategory ? ` (${it.subcategory})` : ''}.`);
  if (f.description) jsdoc++;
  const props = mergePresetProps(e.catalogue ? it : { ...it, kind: 'component' }, f);
  models.set(e.name, {
    schema: 1,
    name: e.name, slug: slugOf(e.name), kind: preset ? 'preset' : 'component', catalogue: e.catalogue,
    ...(e.exportName !== e.name ? { exportName: e.exportName } : {}),
    category: it.category, categorySlug: slugify(it.category), ...(it.subcategory ? { subcategory: it.subcategory } : {}),
    family: it.family, status: it.status,
    description, descriptionSource: f.description ? 'jsdoc' : preset ? 'preset' : 'catalogue',
    source: { file: `components/${path.basename(f.file)}` },
    ...(preset ? { presetOf: base, ...(pb?.internal ? { presetOfInternal: true } : {}), fixedProps: f.fixed } : {}),
    ...(e.aliasNames.length ? { aliases: e.aliasNames } : {}),
    props, ...(f.propsTypeName ? { propsType: f.propsTypeName } : {}),
    inherits: f.inherits, acceptsRef: f.acceptsRef,
    ...(f.parts.length ? { parts: f.parts } : {}),
    anatomy: it.anatomy ?? [], states: it.states ?? [],
    keyboard: splitList(it.keyboard), aria: it.pattern ?? '',
    motion: { concept: it.motion ?? '', reducedMotion: it.reduced ?? '' },
    sound: { policy: it.sound ?? '', cues: [...cues].sort(), defaultOff: true },
    examples: [] as Example[],
    install: { import: `import { ${e.exportName} } from '@tarunno/artui';`, styleFamily, styles: cssOrder(css).map((x) => `@tarunno/artui/styles/${x}.css`) },
    dependencies: { components: [...used].sort(), modules: mods.files, styles: cssOrder(css), peer: mods.external },
    quality: { behaviourTests: it.checks?.behaviour ?? 'none', ssr: it.checks?.ssr ?? 'none', axe: it.checks?.axe ?? 'not run' },
  });
  const baseFacts = pb && !pb.internal ? facts.get(pb.name) : undefined;
  examples.set(e.name, OVERRIDES[e.name] ?? exampleBuilder.all({ ...f, name: e.exportName, props, usesChildren: f.usesChildren || !!baseFacts?.usesChildren }));
}
console.log(`docs:json: analysed ${models.size} items in ${((Date.now() - t0) / 1000).toFixed(1)} s (${jsdoc} with a JSDoc description; ${extras.size} implementation-only docs for alias targets)`);

// ── examples: keep only the ones that type-check ──
let finalExamples = examples;
if (!noVerify) {
  const { ok, failures } = verifyExamples(examples);
  finalExamples = ok;
  const names = new Set(failures.map((x) => x.name));
  console.log(`docs:json: examples type-checked: ${[...examples.values()].flat().length - failures.length} ok, ${failures.length} dropped (${names.size} items)`);
  if (process.env.DOCS_SHOW_FAILURES) for (const x of failures) { console.log(`  ✗ ${x.name} [${x.title}] ${x.message}`); if (process.env.DOCS_SHOW_CODE) console.log((examples.get(x.name) ?? []).find((e) => e.title === x.title)?.code); }
  for (const e of entries) if (!(finalExamples.get(e.name) ?? []).length) problem(`${e.name}: no usage example type-checks`);
}
for (const [name, m] of models) m.examples = finalExamples.get(name) ?? [];

// ── write ──
const outDir = path.join(root, 'dist/docs');
fs.rmSync(outDir, { recursive: true, force: true }); fs.mkdirSync(outDir, { recursive: true });
const write = (file: string, data: unknown) => fs.writeFileSync(path.join(outDir, file), JSON.stringify(data, null, 2) + '\n');
for (const [name, m] of models) write(`${name}.json`, m);
write('aliases.json', sortedAliases);
const categories = new Map<string, { name: string; slug: string; count: number }>();
for (const it of docItems) { const c = categories.get(it.category) ?? { name: it.category, slug: slugify(it.category), count: 0 }; c.count++; categories.set(it.category, c); }
const row = (e: Entry) => {
  const m = models.get(e.name)!;
  return { name: e.name, slug: m.slug, kind: m.kind, category: e.item.category, categorySlug: m.categorySlug, ...(e.item.subcategory ? { subcategory: e.item.subcategory } : {}), family: e.item.family, status: e.item.status, description: m.description, ...(m.presetOf ? { presetOf: m.presetOf } : {}), file: `${e.name}.json`, styleFamily: (m.install as { styleFamily: string }).styleFamily };
};
write('index.json', {
  schema: 1, package: '@tarunno/artui', version: pkg.version,
  counts: { components: docItems.filter((i) => i.kind === 'component').length, presets: docItems.filter((i) => i.kind === 'preset').length, aliases: aliasItems.length, docs: docItems.filter((i) => models.has(i.name)).length, implementations: extras.size },
  aliases: 'aliases.json',
  categories: [...categories.values()],
  /** The catalogue: every component and preset the catalogue names (one page each). */
  items: entries.filter((e) => e.catalogue && models.has(e.name)).map(row),
  /** Implementations that alias targets and preset bases point at but the catalogue does not list (Dialog, Badge, Toolbar…). */
  implementations: entries.filter((e) => !e.catalogue && models.has(e.name)).map((e) => ({ ...row(e), exportName: e.exportName, aliases: e.aliasNames })),
});

// ── checks ──
for (const it of docItems) if (!fs.existsSync(path.join(outDir, `${it.name}.json`))) problem(`${it.name}: manifest item has no docs file`);
for (const it of aliasItems) { const t = sortedAliases[it.name]; if (!t) problem(`${it.name}: alias has no target in aliases.json`); else if (!fs.existsSync(path.join(outDir, `${t}.json`))) problem(`${it.name}: alias target ${t} has no docs file`); }
if (Object.keys(sortedAliases).length !== aliasItems.length) problem(`aliases.json has ${Object.keys(sortedAliases).length} entries, manifest has ${aliasItems.length}`);
for (const it of docItems) { const pb = presetBase.get(it.name); if (it.kind === 'preset' && pb && !pb.internal && !fs.existsSync(path.join(outDir, `${pb.name}.json`))) problem(`${it.name}: preset base ${pb.name} has no docs file`); }
if (problems.length) { console.error(`docs:json: ${problems.length} problem(s)\n  - ${problems.join('\n  - ')}`); process.exit(1); }
console.log(`docs:json: wrote ${models.size} docs files (${docItems.length} catalogue + ${extras.size} implementation) + aliases.json (${Object.keys(sortedAliases).length}) + index.json in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
