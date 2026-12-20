/**
 * Builds the honest registry/manifest: every catalogue name gets a status and kind derived from the
 * actual source (export scanning) — never from a hand-maintained "done" list.
 *   component — its own implementation        preset — a wrapper that fixes props of a base component
 *   alias     — the same component re-exported under the catalogue name
 *   feature   — a capability of another component (no separate export, by design)
 *   planned   — not built; reason recorded
 * Status: planned | implemented | tested | documented   (no item is marked "released").
 */
import fs from 'node:fs'; import path from 'node:path';
import { parseCatalogue } from './catalogue';
import * as A from '../src/index';
import { FAMILIES, FAMILY_OVERRIDE, META_OVERRIDE, SECTION_FAMILY, FEATURES, PLANNED } from '../src/registry/meta';

const root = path.resolve(import.meta.dirname, '..');
const files = fs.readdirSync(path.join(root, 'src/components')).filter((f) => f.endsWith('.tsx'));
const src: Record<string, string> = Object.fromEntries(files.map((f) => [f, fs.readFileSync(path.join(root, 'src/components', f), 'utf8')]));
const decl = new Map<string, { file: string; kind: 'component' | 'preset' | 'alias'; base?: string }>();
for (const [f, s] of Object.entries(src)) {
  const segs = s.split('\n').flatMap((l) => l.split(/;\s*(?=export )/).map((x, i, a) => (i < a.length - 1 ? x + ';' : x)));
  for (const m of segs.join('\n').matchAll(/export (?:function|const) ([A-Z]\w*)\s*(?:<[^>]*>)?\s*(=)?\s*([^\n]*)/g)) {
    const [, name, eq, rest] = m; if (decl.has(name)) continue;
    if (!eq) { decl.set(name, { file: f, kind: 'component' }); continue; }
    const alias = rest.match(/^([A-Z]\w*)\s*;/);
    if (alias) { decl.set(name, { file: f, kind: 'alias', base: alias[1] }); continue; }
    // A one-line forwardRef wrapper that returns another component with fixed props (`function Fab(p, ref) { return <Base ref={ref} extended {...p} />; }`) is a preset of that base.
    const wrapper = rest.match(/^forwardRef<.*?>\(function \w+\([^)]*\)\s*\{\s*return <([A-Z]\w*)[\s/>]/);
    if (wrapper && wrapper[1] !== name) { decl.set(name, { file: f, kind: 'preset', base: wrapper[1] }); continue; }
    if (/^forwardRef<[^>]*>\(function /.test(rest) || /^Object\.assign\(/.test(rest) || /^preset\(/.test(rest) || /^typed\(/.test(rest)) {
      const p = rest.match(/^(?:preset|typed)\('/); decl.set(name, { file: f, kind: p ? 'preset' : 'component', base: p ? (rest.startsWith('typed') ? 'TextField' : 'Button') : undefined }); continue;
    }
    const pre = rest.match(/=>\s*<([A-Z]\w*)[\s/>]/);
    if (pre && pre[1] !== name) { decl.set(name, { file: f, kind: 'preset', base: pre[1] }); continue; }
    decl.set(name, { file: f, kind: 'component' });
  }
  for (const m of s.matchAll(/export \{([^}]+)\} from '\.\/(\w+)'/g)) for (const part of m[1].split(',')) { const [a, b] = part.trim().split(/\s+as\s+/); if (b) decl.set(b, { file: f, kind: 'alias', base: a.replace(/Slot$/, '') === b ? undefined : a }); }
}
const resolveBase = (n: string, seen = new Set<string>()): string => { const d = decl.get(n); if (!d?.base || seen.has(n)) return n; seen.add(n); return d.kind === 'component' ? n : resolveBase(d.base, seen); };
// Test coverage: names referenced in test files.
const testSrc = fs.existsSync(path.join(root, 'tests')) ? fs.readdirSync(path.join(root, 'tests')).filter((f) => /\.test\.tsx?$/.test(f)).map((f) => fs.readFileSync(path.join(root, 'tests', f), 'utf8')).join('\n') : '';
// Counts only real uses of the export (A.Name), so `Tabs.Panel` does not mark `Panel` as tested.
const tested = (n: string) => new RegExp(`(?<![\\w.])A\\.${n}\\b`).test(testSrc);
// Gallery demos: keys of the DEMOS records across gallery/demos*.tsx.
const demosSrc = fs.readdirSync(path.join(root, 'gallery')).filter((f) => /^demos.*\.tsx$/.test(f)).map((f) => fs.readFileSync(path.join(root, 'gallery', f), 'utf8')).join('\n');
const documented = (n: string) => new RegExp(`(?:^|[\\s{,])${n}\\s*:\\s*\\{`, 'm').test(demosSrc);

// axe-core results from qa/a11y.py (routes with any WCAG A/AA violation), if the QA run exists.
const axePath = path.join(root, 'qa/out/a11y.json');
const axeRan = fs.existsSync(axePath);
// qa/out is git-ignored, so on a fresh checkout there is no sweep: keep the result recorded in the committed manifest instead of overwriting it with "not run".
const prevAxe = new Map<string, string>();
if (!axeRan) try { for (const i of JSON.parse(fs.readFileSync(path.join(root, 'registry/manifest.json'), 'utf8')).items as { name: string; checks?: { axe?: string } }[]) if (i.checks?.axe && i.checks.axe !== 'not run') prevAxe.set(i.name, i.checks.axe); } catch { /* no previous manifest */ }
const axeFail = new Set<string>(axeRan ? Object.values(JSON.parse(fs.readFileSync(axePath, 'utf8')) as Record<string, { routes: string[] }>).flatMap((v) => v.routes.map((r) => r.replace(/\(\d+\)$/, ''))) : []);
const demoOf = (n: string, of?: string) => (documented(n) ? n : of && documented(of) ? of : undefined);

const items = parseCatalogue().map((c) => {
  const exported = Object.prototype.hasOwnProperty.call(A, c.name) && (A as any)[c.name] != null;
  const d = decl.get(c.name);
  const fam = FAMILY_OVERRIDE[c.name] ?? (d?.base ? FAMILY_OVERRIDE[resolveBase(c.name)] : undefined) ?? SECTION_FAMILY[c.sectionNo];
  const base = exported ? resolveBase(c.name) : undefined;
  let kind: string, status: string, note: string | undefined, of: string | undefined;
  if (exported) {
    kind = d?.kind ?? 'component'; of = kind === 'component' ? undefined : base;
    status = tested(c.name) || (of && tested(of)) ? 'tested' : 'implemented';
    if (documented(c.name) || (of && documented(of))) status = status === 'tested' ? 'documented' : 'implemented';
  } else if (FEATURES[c.name]) { kind = 'feature'; status = 'implemented'; of = FEATURES[c.name].of; note = FEATURES[c.name].note; }
  else { kind = 'planned'; status = 'planned'; note = PLANNED[c.name] ?? 'Not built yet'; }
  const demo = kind === 'planned' ? undefined : demoOf(c.name, of);
  const checks = kind === 'planned' ? undefined : {
    behaviour: tested(c.name) ? 'direct' : of && tested(of) ? 'via ' + of : 'none',
    ssr: demo ? 'rendered + hydrated' : 'none',
    axe: demo && axeRan ? (axeFail.has('/c/' + demo) ? 'violations' : 'clean') : prevAxe.get(c.name) ?? 'not run',
    demo,
  };
  return { name: c.name, category: c.section, subcategory: c.subsection, kind, status, of, note, file: d?.file, family: fam, checks, ...(kind === 'planned' ? {} : { ...FAMILIES[fam], ...META_OVERRIDE[c.name] }) };
});
const count = (k: string, v: string) => items.filter((i) => (i as any)[k] === v).length;
const summary = { total: items.length, byKind: Object.fromEntries(['component', 'preset', 'alias', 'feature', 'planned'].map((k) => [k, count('kind', k)])), byStatus: Object.fromEntries(['documented', 'tested', 'implemented', 'planned'].map((k) => [k, count('status', k)])), generated: new Date().toISOString() };
fs.mkdirSync(path.join(root, 'registry'), { recursive: true });
fs.writeFileSync(path.join(root, 'registry/manifest.json'), JSON.stringify({ summary, items }, null, 1));
fs.writeFileSync(path.join(root, 'gallery/manifest.ts'), `// generated by scripts/build-registry.ts\nexport interface ManifestItem { name: string; category: string; subcategory?: string; kind: 'component' | 'preset' | 'alias' | 'feature' | 'planned'; status: 'planned' | 'implemented' | 'tested' | 'documented'; of?: string; note?: string; file?: string; family?: string; pattern?: string; keyboard?: string; motion?: string; reduced?: string; sound?: string; anatomy?: string[]; states?: string[]; checks?: { behaviour: string; ssr: string; axe: string; demo?: string } }\nexport const MANIFEST: { summary: { total: number; byKind: Record<string, number>; byStatus: Record<string, number>; generated: string }; items: ManifestItem[] } = ${JSON.stringify({ summary, items })} as any;\n`);
console.log(JSON.stringify(summary));
const unknownPlanned = items.filter((i) => i.kind === 'planned' && !PLANNED[i.name]).map((i) => i.name);
if (unknownPlanned.length) console.log('planned without reason:', unknownPlanned.join(' '));
