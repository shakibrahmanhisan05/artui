// Parse the 23-category catalogue and validate every name against lucide-static.
import fs from 'node:fs';
const md = fs.readFileSync(new URL('../catalogue/icon-library-23-categories.md', import.meta.url), 'utf8');
const body = md.split('# Production prompt')[0];
const lines = body.split('\n');
let cat = null, sub = null;
const entries = []; // {name, category, sub}
for (const line of lines) {
  let m;
  if ((m = line.match(/^## (\d+)\. (.+)$/))) { cat = { n: +m[1], title: m[2].trim() }; sub = null; continue; }
  if ((m = line.match(/^### (.+)$/))) { sub = m[1].trim(); continue; }
  if (cat && line.includes('`')) for (const t of line.matchAll(/`([a-z0-9-]+)`/g)) entries.push({ name: t[1], cat: cat.n, catTitle: cat.title, sub });
}
const lucideMjs = fs.readFileSync(new URL('../node_modules/lucide-static/dist/esm/lucide-static.mjs', import.meta.url), 'utf8');
const norm = (s) => s.toLowerCase().replace(/-/g, '');
const lucide = new Map(); // normalized alias -> canonical kebab
const canonicalSet = new Set();
for (const m of lucideMjs.matchAll(/export \{([^}]+)\} from '\.\/icons\/([a-z0-9-]+)\.mjs'/g)) {
  const file = m[2]; canonicalSet.add(file);
  lucide.set(norm(file), file);
  for (const a of m[1].matchAll(/default as (\w+)/g)) if (!lucide.has(norm(a[1]))) lucide.set(norm(a[1]), file);
}
const byName = new Map();
for (const e of entries) {
  if (!byName.has(e.name)) byName.set(e.name, { name: e.name, categories: [], occurrences: 0 });
  const r = byName.get(e.name); r.occurrences++;
  if (!r.categories.includes(e.cat)) r.categories.push(e.cat);
}
const rows = [...byName.values()].map((r) => {
  const canon = lucide.get(norm(r.name));
  return { ...r, lucide: canon ? (canon === r.name ? 'canonical' : 'alias') : 'missing', lucideCanonical: canon ?? null };
});
const cats = [...new Map(entries.map((e) => [e.cat, e.catTitle])).entries()].map(([n, title]) => ({ n, title }));
fs.writeFileSync(new URL('../catalogue/parsed.json', import.meta.url), JSON.stringify({ lucideVersion: JSON.parse(fs.readFileSync(new URL('../node_modules/lucide-static/package.json', import.meta.url))).version, categories: cats, totalListed: entries.length, rows }, null, 1));
console.log('listed', entries.length, 'unique', rows.length, 'categories', cats.length);
console.log('canonical', rows.filter((r) => r.lucide === 'canonical').length, 'alias', rows.filter((r) => r.lucide === 'alias').length, 'missing', rows.filter((r) => r.lucide === 'missing').length);
console.log('ALIASES:', rows.filter((r) => r.lucide === 'alias').map((r) => `${r.name}->${r.lucideCanonical}`).join(', '));
console.log('MISSING:', rows.filter((r) => r.lucide === 'missing').map((r) => r.name).join(', '));
const canonTargets = new Set(rows.map((r) => r.lucideCanonical ?? r.name));
console.log('unique canonical targets (incl missing):', canonTargets.size);
