// Parses the ArtUI catalogue into { name, section, subsection } for every component name in backticks.
import fs from 'node:fs';
export interface CatalogueItem { name: string; section: string; subsection?: string; sectionNo: number }
export function parseCatalogue(path = new URL('../catalogue/artui-component-catalogue.md', import.meta.url)): CatalogueItem[] {
  const md = fs.readFileSync(path, 'utf8').split('\n');
  const out: CatalogueItem[] = []; const seen = new Set<string>();
  let sec = '', sub: string | undefined, no = 0;
  for (const l of md) {
    const h2 = l.match(/^## (\d+)\.\s+(.*)/); if (h2) { no = +h2[1]; sec = h2[2].trim(); sub = undefined; continue; }
    const h3 = l.match(/^### (?:[\d.]+\s+)?(.*)/); if (h3) { sub = h3[1].trim(); continue; }
    if (no < 2 || no > 19 || !l.trim().startsWith('-')) continue;
    for (const m of l.matchAll(/`([A-Z][A-Za-z0-9]+)`/g)) { const name = m[1]; const key = `${name}`; if (seen.has(key)) continue; seen.add(key); out.push({ name, section: sec, subsection: sub, sectionNo: no }); }
  }
  return out;
}
if (process.argv[1]?.endsWith('catalogue.ts')) { const c = parseCatalogue(); const by = new Map<string, number>(); c.forEach((x) => by.set(x.section, (by.get(x.section) ?? 0) + 1)); console.log(c.length, 'unique names'); by.forEach((n, s) => console.log(String(n).padStart(4), s)); }
