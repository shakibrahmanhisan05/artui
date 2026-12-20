/**
 * Build: compile authored icons → generated TS modules, registry, aliases, manifest, static SVGs,
 * catalogue checklist. Run: npx tsx scripts/build.ts
 */
import fs from 'node:fs';
import path from 'node:path';
import '../src/defs/index';
import { registry } from '../src/author/kit';
import { compileIcon } from '../src/author/compile';
import { renderSVG } from '../src/core/render';
import { VARIANTS, type IconDef, type Seg } from '../src/core/types';
import { EASE_CSS } from '../src/core/motion';
import { CATEGORY_SLUGS } from '../src/search/categories';
import { loadAll, validateFiles, nfkc, type KeywordEntry } from './lib/keywords';
import zlib from 'node:zlib';

const ROOT = path.resolve(import.meta.dirname, '..');
const rel = (...p: string[]) => path.join(ROOT, ...p);
const write = (p: string, s: string) => {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, s);
};
const rm = (p: string) => fs.rmSync(p, { recursive: true, force: true });

// ── catalogue + name decisions ───────────────────────────────────────────────
const cat = JSON.parse(fs.readFileSync(rel('catalogue/parsed.json'), 'utf8')) as {
  lucideVersion: string;
  categories: { n: number; title: string }[];
  rows: { name: string; categories: number[]; occurrences: number; lucide: 'canonical' | 'alias' | 'missing'; lucideCanonical: string | null }[];
};
interface Decision { to?: string; variant?: 'solid'; why: string; exception?: boolean; extension?: boolean }
const DECISIONS: Record<string, Decision> = {
  'circle-info': { to: 'info', why: 'Not a Lucide name; Lucide `info` is the circled "i".' },
  'store-icon': { to: 'store', why: 'Component-suffix duplicate of `store`.' },
  'star-filled': { to: 'star', variant: 'solid', why: 'A filled star is `star` in the solid variant (alias carries variant preset).' },
  blockquote: { to: 'text-quote', why: 'Lucide `text-quote` depicts a block quote.' },
  'building-3': { to: 'building', why: 'Numbered name with no Lucide meaning; mapped to nearest canonical building.' },
  'building-4': { to: 'building-complex', why: 'Numbered name with no Lucide meaning; mapped to nearest canonical building.' },
  bathroom: { to: 'shower-head', why: 'Nearest Lucide bathroom fixture distinct from `bath` (already in the catalogue).' },
  'trees-icon': { to: 'trees', why: 'Component-suffix duplicate of `trees`.' },
  hashtag: { to: 'hash', why: 'Lucide name for the hash/hashtag symbol is `hash`.' },
  github: { to: 'folder-git', why: 'Brand logo not drawn (third-party trademark; Lucide has deprecated brand icons). Mapped to a neutral repository icon.', exception: true },
  gitlab: { to: 'folder-git', why: 'Brand logo not drawn (third-party trademark; Lucide has deprecated brand icons). Mapped to a neutral repository icon.', exception: true },
  'video-call': { to: 'video', why: 'Lucide expresses video calls with `video`.' },
  'image-crop': { to: 'crop', why: 'Lucide expresses cropping with `crop`.' },
  nodes: { to: 'chart-network', why: 'Lucide `chart-network` is a node graph.' },
  vpn: { to: 'globe-lock', why: 'Lucide `globe-lock` (secure network) is the nearest VPN metaphor.' },
  donate: { to: 'hand-coins', why: 'Lucide `hand-coins` (giving money) is the nearest donate metaphor.' },
  'monitor-sun': { extension: true, why: 'No Lucide equivalent (display brightness / light theme); drawn as an original extension.' },
  'map-pins': { extension: true, why: 'No Lucide equivalent (multiple locations); drawn as an original extension.' },
  'clipboard-pulse': { extension: true, why: 'No Lucide equivalent (vitals chart); drawn as an original extension.' },
  passport: { extension: true, why: 'No Lucide equivalent; drawn as an original extension.' },
  'network-off': { extension: true, why: 'No Lucide equivalent (offline network); drawn as an original extension.' },
  api: { extension: true, why: 'No Lucide equivalent; drawn as an original extension (connector halves).' },
};

const pascal = (s: string) => s.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join('');
const display = (s: string) => s.split('-').map((w) => (/^\d/.test(w) ? w : w[0].toUpperCase() + w.slice(1))).join(' ');

// ── compile ──────────────────────────────────────────────────────────────────
const authored = [...registry().values()];
const defs = new Map<string, IconDef>();
const meta = new Map<string, { family?: string }>();
for (const a of authored) {
  defs.set(a.name, compileIcon(a));
  // Search tags live in src/data/keywords (ENHANCE-ARTICON §2); the authored `tags` hint is not shipped.
  meta.set(a.name, { family: a.family });
}

// ── resolve every catalogue name ─────────────────────────────────────────────
interface Row { name: string; categories: number[]; canonical: string; kind: 'canonical' | 'lucide-alias' | 'mapped' | 'extension'; lucide: string; note?: string; variant?: string; exception?: boolean }
const rows: Row[] = [];
const aliases: Record<string, { to: string; variant?: string; reason: string }> = {};
const catsOf = new Map<string, Set<number>>();
const aliasesOf = new Map<string, Set<string>>();
for (const r of cat.rows) {
  let canonical: string, kind: Row['kind'], note: string | undefined, variant: string | undefined, exception = false;
  const d = DECISIONS[r.name];
  if (r.lucide === 'canonical') { canonical = r.name; kind = 'canonical'; }
  else if (r.lucide === 'alias') { canonical = r.lucideCanonical!; kind = 'lucide-alias'; note = `Lucide ${cat.lucideVersion} alias of \`${canonical}\``; }
  else if (d?.extension) { canonical = r.name; kind = 'extension'; note = d.why; }
  else if (d?.to) { canonical = d.to; kind = 'mapped'; note = d.why; variant = d.variant; exception = !!d.exception; }
  else throw new Error('No decision for missing name ' + r.name);
  if (!defs.has(canonical)) throw new Error(`Catalogue name ${r.name} → ${canonical} has no drawing`);
  rows.push({ name: r.name, categories: r.categories, canonical, kind, lucide: r.lucide, note, variant, exception });
  if (canonical !== r.name) {
    aliases[r.name] = { to: canonical, ...(variant ? { variant } : {}), reason: note! };
    if (!aliasesOf.has(canonical)) aliasesOf.set(canonical, new Set());
    aliasesOf.get(canonical)!.add(r.name);
  }
  if (!catsOf.has(canonical)) catsOf.set(canonical, new Set());
  r.categories.forEach((c) => catsOf.get(canonical)!.add(c));
}
const unreached = [...defs.keys()].filter((n) => !catsOf.has(n));
if (unreached.length) throw new Error('Drawn but not in catalogue: ' + unreached.join(', '));
const extensionNames = new Set(rows.filter((r) => r.kind === 'extension').map((r) => r.name));

// ── search keywords (tags, Bangla keywords, description) ─────────────────────────────────────────────
const kwErrors: string[] = [];
const kwFiles = loadAll(kwErrors);
const kwCheck = validateFiles(
  kwFiles,
  [...defs.keys()].map((n) => ({ name: n, categories: [...(catsOf.get(n) ?? [])].sort((a, b) => a - b), aliases: [...(aliasesOf.get(n) ?? [])] })),
  { complete: true, globalShare: true },
);
kwErrors.push(...kwCheck.errors);
if (kwErrors.length) throw new Error(`Keyword data is invalid (run: pnpm --filter @tarunno/articon exec tsx scripts/keywords.ts check --complete):\n  ` + kwErrors.slice(0, 30).join('\n  ') + (kwErrors.length > 30 ? `\n  … and ${kwErrors.length - 30} more` : ''));
const keywords = kwCheck.byName as Map<string, KeywordEntry>;

// Component-name collision check (canonical + alias exports)
const compNames = new Map<string, string>();
for (const n of defs.keys()) compNames.set(pascal(n), n);
for (const a of Object.keys(aliases)) {
  const c = pascal(a);
  if (compNames.has(c) && compNames.get(c) !== aliases[a].to) throw new Error(`Alias component ${c} collides with ${compNames.get(c)}`);
}

// ── manifest (motion + sound specs) ──────────────────────────────────────────
const VOICES: Record<string, { timbre: string; envelope: string; material: string }> = {
  tick: { timbre: 'Sine partials ×1, ×2.76, ×5.4 (struck small metal bar)', envelope: '2 ms attack, exponential decay; upper partials decay faster', material: 'muted metal' },
  glass: { timbre: 'Sine partials ×1, ×2.32, ×4.25 (glass)', envelope: '2 ms attack, exponential decay ≈140 ms', material: 'glass' },
  metal: { timbre: 'Bell partials ×1, ×1.5, ×2, ×2.74, ×3.76', envelope: '2 ms attack, long exponential ring', material: 'bell metal' },
  wood: { timbre: 'Sine with 18% downward pitch glide + band-passed noise transient', envelope: '2 ms attack, ≈60 ms decay', material: 'wood' },
  rubber: { timbre: 'Low sine with 30% pitch drop + low-passed noise', envelope: '4 ms attack, ≈90 ms decay', material: 'rubber / soft contact' },
  paper: { timbre: 'Band-passed noise with 34 Hz square-wave flutter', envelope: '12 ms attack, exponential decay', material: 'paper' },
  air: { timbre: 'Band-passed noise sweeping f → f2', envelope: '40% rise / 60% fall over duration', material: 'air movement' },
  digital: { timbre: 'Low-passed triangle notes (semitone list)', envelope: '3 ms attack per note, ≈1.3× step decay', material: 'restrained digital tone' },
  click: { timbre: 'High-passed noise burst + short high sine', envelope: '<1 ms attack, ≈6–12 ms decay', material: 'mechanical switch' },
  thud: { timbre: 'Low sine with 40% pitch drop + low-passed noise', envelope: '3 ms attack, ≈110 ms decay', material: 'weighty impact' },
  pop: { timbre: 'Sine with fast upward (or downward) pitch blip', envelope: '3 ms attack, ≈60 ms decay', material: 'bubble' },
  drop: { timbre: 'Sine with exponential upward pitch glide', envelope: '2 ms attack, ≈70 ms decay', material: 'water' },
  crackle: { timbre: 'Seven deterministic band-passed noise bursts', envelope: 'Burst 1 ms attack, 4–9 ms decay', material: 'fire / crunch' },
  spark: { timbre: 'Band-passed noise + low-passed 90 Hz sawtooth buzz', envelope: '1 ms attack, ≈70 ms decay', material: 'electric' },
  engine: { timbre: 'Low-passed sawtooth gliding f → f2', envelope: '25% rise / 75% fall', material: 'motor hum' },
  pluck: { timbre: 'Triangle through closing low-pass (4.2 kHz → 500 Hz)', envelope: '2 ms attack, ≈260 ms decay', material: 'plucked string' },
  scratch: { timbre: 'Three band-passed noise strokes', envelope: 'Each stroke rises/falls over a third of the duration', material: 'pen on paper' },
};
const DEFAULT_F: Record<string, number> = { tick: 2400, glass: 3000, metal: 900, wood: 520, rubber: 170, paper: 3200, air: 700, digital: 880, click: 3200, thud: 110, pop: 520, drop: 900, crackle: 2600, spark: 4200, engine: 55, pluck: 440, scratch: 4600 };
const DEFAULT_D: Record<string, number> = { tick: 45, glass: 140, metal: 380, wood: 60, rubber: 90, paper: 140, air: 200, digital: 70, click: 12, thud: 110, pop: 60, drop: 70, crackle: 220, spark: 70, engine: 260, pluck: 260, scratch: 150 };

const segDesc = (s: Seg) =>
  s.k != null
    ? { type: 'spring', stiffness: s.k, damping: s.c, mass: 1, to: s.to ?? 'rest' }
    : { type: 'ease', ms: s.ms, easing: EASE_CSS[s.e ?? 'out'], to: s.to ?? 'rest' };
const partIds = (ps: IconDef['parts']): string[] => ps.flatMap((p) => [p.id, ...(p.kids ? partIds(p.kids) : [])]);

const manifest: Record<string, unknown> = {};
const registryOut: unknown[] = [];
for (const [name, d] of [...defs.entries()].sort(([a], [b]) => a.localeCompare(b))) {
  const cats = [...(catsOf.get(name) ?? [])].sort((a, b) => a - b);
  const als = [...(aliasesOf.get(name) ?? [])].sort();
  const m = meta.get(name)!;
  const source = extensionNames.has(name) ? 'extension' : 'lucide';
  const entry = {
    name,
    displayName: display(name),
    component: pascal(name),
    categories: cats,
    aliases: als,
    family: m.family ?? null,
    tags: keywords.get(name)!.tags,
    keywordsBn: keywords.get(name)!.keywordsBn,
    description: keywords.get(name)!.description,
    motionSummary: d.motion.concept,
    source,
    variants: VARIANTS,
    defaultTrigger: d.motion.trigger,
    durationMs: d.motion.dur,
    animatedParts: [...new Set(d.motion.tracks.map((t) => t.p))],
    soundVoices: [...new Set(d.sound.map((s) => s.v))],
    a11y: { decorativeByDefault: true, suggestedLabel: display(name) },
  };
  registryOut.push(entry);
  manifest[name] = {
    ...entry,
    parts: partIds(d.parts),
    motion: {
      concept: d.motion.concept,
      trigger: d.motion.trigger === 'hover' ? 'hover + keyboard focus (discoverability), press/click (action feedback), play()' : 'press/click, play()',
      durationMs: d.motion.dur,
      loops: false,
      tracks: d.motion.tracks.map((t) => ({
        part: t.p,
        origin: findOrigin(d.parts, t.p),
        delayMs: t.at ?? 0,
        sequence: t.seq.map(segDesc),
        ...(t.sym ? { endsOnSymmetry: t.sym === -1 ? 'mirror' : `${t.sym}°` } : {}),
      })),
      rest: 'Every track starts and ends on the canonical static geometry (or a declared symmetry-equivalent pose).',
      reducedMotion: 'Renders the exact static icon; no transforms or opacity changes. Sound (if the user enabled it) still plays on press/play().',
    },
    sound: {
      default: 'off — plays only after the user opts in via setSoundEnabled(true) and has interacted with the page',
      trigger: 'press/click and play(); hover/focus only when configure({ sound: { onHover: true } }) or sound="always"',
      throttle: 'per-icon 140 ms; global ≤8 events per 700 ms with 0.7× gain per recent event; ≤10 concurrent voices',
      events: d.sound.map((s) => ({
        voice: s.v,
        source: 'Web Audio synthesis (no audio files)',
        material: VOICES[s.v].material,
        timbre: VOICES[s.v].timbre,
        envelope: VOICES[s.v].envelope,
        atMs: s.at,
        pitchHz: s.f ?? DEFAULT_F[s.v],
        ...(s.f2 ? { pitchEndHz: s.f2 } : {}),
        ...(s.n ? { notes: s.n } : {}),
        durationMs: s.d ?? DEFAULT_D[s.v],
        gain: s.g ?? 0.5,
        pan: s.pan ?? 0,
      })),
    },
  };
}
function findOrigin(ps: IconDef['parts'], id: string): [number, number] | null {
  for (const p of ps) {
    if (p.id === id) return p.o;
    const k = p.kids && findOrigin(p.kids, id);
    if (k) return k;
  }
  return null;
}

// ── write generated sources ──────────────────────────────────────────────────
const GEN = rel('src/generated');
rm(GEN);
const names = [...defs.keys()].sort();
for (const n of names) {
  write(path.join(GEN, 'icons', `${n}.ts`), `import type { IconDef } from '../../core/types';\nconst def: IconDef = ${JSON.stringify(defs.get(n))};\nexport default def;\n`);
  write(path.join(GEN, 'react', `${n}.ts`), `'use client';\nimport { createIcon } from '../../react/createIcon';\nimport def from '../icons/${n}';\nexport const ${pascal(n)} = /*#__PURE__*/ createIcon(def, '${pascal(n)}');\nexport default ${pascal(n)};\n`);
}
write(path.join(GEN, 'icons', 'index.ts'), names.map((n) => `export { default as ${pascal(n)}Def } from './${n}';`).join('\n') + '\n');
const aliasLines = Object.entries(aliases)
  .filter(([a]) => !compNames.has(pascal(a)))
  .map(([a, v]) =>
    v.variant
      ? `export const ${pascal(a)} = /*#__PURE__*/ withVariant(${pascal(v.to)}, '${v.variant}', '${pascal(a)}');`
      : `export { ${pascal(v.to)} as ${pascal(a)} } from './${v.to}';`,
  );
const needVariantImports = Object.values(aliases).filter((v) => v.variant).map((v) => v.to);
write(
  path.join(GEN, 'react', 'index.ts'),
  `'use client';\n// Generated. Tree-shakeable: each icon is its own module.\n` +
    names.map((n) => `export { ${pascal(n)} } from './${n}';`).join('\n') +
    `\n\n// Legacy / catalogue aliases\nimport { withVariant } from '../../react/withVariant';\n` +
    [...new Set(needVariantImports)].map((n) => `import { ${pascal(n)} } from './${n}';`).join('\n') +
    '\n' + aliasLines.join('\n') + '\n',
);
write(
  path.join(GEN, 'loaders.ts'),
  `// Generated. Name → lazy loader (one chunk per icon) + alias resolution.\nimport type { IconDef } from '../core/types';\n` +
    `export type IconName =\n${names.map((n) => `  | '${n}'`).join('\n')};\n` +
    `export type IconAlias =\n${Object.keys(aliases).sort().map((n) => `  | '${n}'`).join('\n')};\n` +
    `export const ICON_NAMES: readonly IconName[] = ${JSON.stringify(names)};\n` +
    `export const ALIASES: Readonly<Record<IconAlias, { to: IconName; variant?: 'solid' }>> = ${JSON.stringify(Object.fromEntries(Object.entries(aliases).map(([k, v]) => [k, { to: v.to, ...(v.variant ? { variant: v.variant } : {}) }])))} as any;\n` +
    `const L: Record<IconName, () => Promise<{ default: IconDef }>> = {\n${names.map((n) => `  '${n}': () => import('./icons/${n}'),`).join('\n')}\n};\n` +
    `export function resolveName(name: string): IconName | null {\n  if ((L as any)[name]) return name as IconName;\n  const a = (ALIASES as any)[name];\n  return a ? a.to : null;\n}\n` +
    `export async function loadIcon(name: string): Promise<IconDef | null> {\n  const n = resolveName(name);\n  return n ? (await L[n]()).default : null;\n}\n`,
);
write(
  path.join(GEN, 'registry.ts'),
  `// Generated. Typed metadata registry (no geometry — import icons individually).\nimport type { IconName } from './loaders';\n` +
    `export interface IconRecord { name: IconName; displayName: string; component: string; categories: number[]; aliases: string[]; family: string | null; tags: string[]; keywordsBn: string[]; description: string; motionSummary: string; source: 'lucide' | 'extension'; variants: readonly ('outline' | 'solid' | 'duotone' | 'tonal' | 'glass')[]; defaultTrigger: 'hover' | 'click'; durationMs: number; animatedParts: string[]; soundVoices: string[]; a11y: { decorativeByDefault: boolean; suggestedLabel: string } }\n` +
    `export const CATEGORIES = ${JSON.stringify(cat.categories)} as const;\n` +
    `export const ICONS: readonly IconRecord[] = ${JSON.stringify(registryOut)} as any;\n`,
);

// ── JSON artefacts, SVGs, checklist ──────────────────────────────────────────
const OUT = rel('dist-data');
rm(OUT);
write(path.join(OUT, 'registry.json'), JSON.stringify({ lucideVersion: cat.lucideVersion, categories: cat.categories, icons: registryOut }, null, 1));
write(path.join(OUT, 'aliases.json'), JSON.stringify(aliases, null, 1));
write(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 1));

// Search index (ENHANCE-ARTICON §2.3): compact tuples, normalised by the same code that queries it.
const searchIndex = {
  v: 1 as const,
  categories: [...CATEGORY_SLUGS] as string[],
  icons: names.map((n) => [n, [...(aliasesOf.get(n) ?? [])].sort(), keywords.get(n)!.tags, keywords.get(n)!.keywordsBn.map(nfkc), [...(catsOf.get(n) ?? [])].sort((a, b) => a - b)]),
};
const searchJson = JSON.stringify(searchIndex);
write(path.join(OUT, 'search-index.json'), searchJson);
const searchGzip = zlib.gzipSync(searchJson, { level: 9 }).length;
const SEARCH_BUDGET_GZIP = 150 * 1024;
if (searchGzip > SEARCH_BUDGET_GZIP) throw new Error(`search-index.json is ${searchGzip} bytes gzip, over the ${SEARCH_BUDGET_GZIP} byte budget`);
write(path.join(GEN, 'search-index.ts'), `// Generated from src/data/keywords by scripts/build.ts. Same data as dist-data/search-index.json.\nimport type { SearchIndexData } from '../search/types';\nexport const SEARCH_INDEX: SearchIndexData = ${searchJson};\n`);
const SVG = rel('svg');
rm(SVG);
for (const v of VARIANTS) for (const n of names) write(path.join(SVG, v, `${n}.svg`), renderSVG(defs.get(n)!, { variant: v, uid: `ac-${n}` }) + '\n');

const catTitle = Object.fromEntries(cat.categories.map((c) => [c.n, c.title]));
const csv = ['name,categories,canonical,component,resolution,lucide_status,variants,animation,sound,note'];
const md = [
  `# Catalogue checklist`,
  ``,
  `One row per unique name in \`icon-library-23-categories.md\` (${cat.rows.length} unique of ${cat.rows.reduce((a, r) => a + r.occurrences, 0)} listed). Names validated against Lucide ${cat.lucideVersion}.`,
  ``,
  `| Name | Categories | Canonical | Component | Resolution | Variants | Motion | Sound |`,
  `|---|---|---|---|---|---|---|---|`,
];
for (const r of rows.sort((a, b) => a.name.localeCompare(b.name))) {
  const d = defs.get(r.canonical)!;
  const motion = d.motion.tracks.length ? `✓ ${d.motion.dur} ms` : d.motion.still ? 'static (documented)' : '—';
  const sound = d.sound.length ? `✓ ${[...new Set(d.sound.map((s) => s.v))].join('+')}` : '—';
  const res = r.kind === 'canonical' ? 'Lucide canonical' : r.kind === 'lucide-alias' ? `Lucide alias → ${r.canonical}` : r.kind === 'extension' ? 'Original extension' : `Mapped → ${r.canonical}${r.variant ? ` (${r.variant})` : ''}${r.exception ? ' ⚠' : ''}`;
  md.push(`| \`${r.name}\` | ${r.categories.join(', ')} | \`${r.canonical}\` | ${pascal(r.name)} | ${res} | 5/5 | ${motion} | ${sound} |`);
  csv.push([r.name, r.categories.join(' '), r.canonical, pascal(r.name), r.kind, r.lucide, '5', d.motion.tracks.length ? 'yes' : 'no', d.sound.length ? 'yes' : 'no', JSON.stringify(r.note ?? '')].join(','));
}
write(rel('catalogue/checklist.md'), md.join('\n') + '\n');
write(rel('catalogue/checklist.csv'), csv.join('\n') + '\n');

// Gallery data (compact)
write(rel('out/gallery-data.json'), JSON.stringify({ lucideVersion: cat.lucideVersion, categories: cat.categories.map((c) => ({ ...c })), icons: names.map((n) => ({ def: defs.get(n), meta: registryOut.find((r: any) => r.name === n) })), aliases, catTitle }));

console.log(`icons ${names.length} · catalogue names ${rows.length} · aliases ${Object.keys(aliases).length} · svg files ${names.length * VARIANTS.length} · search index ${(searchJson.length / 1024).toFixed(1)} KB (${(searchGzip / 1024).toFixed(1)} KB gzip)`);
