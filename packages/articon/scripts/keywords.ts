/**
 * Keyword data tool (ENHANCE-ARTICON §2.2).
 *   tsx scripts/keywords.ts todo <category-number>...    list the icons to write for those primary categories
 *   tsx scripts/keywords.ts check [file...]               validate files (default: all); exits 1 on errors
 *   tsx scripts/keywords.ts check --complete              also require every icon to be covered + global tag-share rule
 *   tsx scripts/keywords.ts csv                           write qa/out/keywords-<category>.csv (gitignored) for skimming
 */
import fs from 'node:fs';
import path from 'node:path';
import { CATEGORY_SLUGS } from '../src/search/categories';
import { KEYWORDS_DIR, LIMITS, listKeywordFiles, loadKeywordFile, validateFiles, type IconRef, type KeywordEntry } from './lib/keywords';

const ROOT = path.resolve(import.meta.dirname, '..');
const registry = JSON.parse(fs.readFileSync(path.join(ROOT, 'dist-data/registry.json'), 'utf8')) as {
  categories: { n: number; title: string }[];
  icons: (IconRef & { family: string | null; tags: string[] })[];
};
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'dist-data/manifest.json'), 'utf8')) as Record<string, { motion: { concept: string } }>;
const slugOf = (n: number) => CATEGORY_SLUGS[n - 1] ?? `cat${n}`;

const [cmd, ...rest] = process.argv.slice(2);

if (cmd === 'todo') {
  const want = new Set(rest.map(Number));
  const rows = registry.icons.filter((i) => want.has(i.categories[0]));
  for (const i of rows) {
    console.log(
      JSON.stringify({
        name: i.name,
        file: `${String(i.categories[0]).padStart(2, '0')}-${slugOf(i.categories[0])}.json`,
        alsoIn: i.categories.slice(1).map(slugOf),
        family: i.family,
        aliases: i.aliases,
        existingTags: i.tags,
        motion: manifest[i.name].motion.concept,
      }),
    );
  }
  console.error(`${rows.length} icons in categories ${[...want].join(', ')}`);
} else if (cmd === 'check') {
  const complete = rest.includes('--complete');
  const given = rest.filter((a) => !a.startsWith('--'));
  const files = (given.length ? given.map((f) => path.resolve(f)) : listKeywordFiles(KEYWORDS_DIR)).map((f) => {
    const errs: string[] = [];
    const lf = loadKeywordFile(f, errs);
    if (errs.length) { console.error(errs.join('\n')); process.exitCode = 1; }
    return lf;
  });
  const res = validateFiles(files, registry.icons, { complete, globalShare: complete });
  for (const w of res.warnings) console.log('warn  ' + w);
  for (const e of res.errors) console.log('ERROR ' + e);
  const n = files.reduce((a, f) => a + Object.keys(f.entries).length, 0);
  console.log(`${n} entries in ${files.length} file(s) · ${res.errors.length} errors · ${res.warnings.length} warnings${complete ? ` · icons ${registry.icons.length}` : ''}`);
  if (res.errors.length) process.exitCode = 1;
} else if (cmd === 'csv') {
  const errs: string[] = [];
  const all = new Map<string, KeywordEntry>();
  for (const f of listKeywordFiles()) for (const [k, v] of Object.entries(loadKeywordFile(f, errs).entries)) all.set(k, v);
  const outDir = path.join(ROOT, 'qa', 'out');
  fs.mkdirSync(outDir, { recursive: true });
  const q = (s: string) => `"${String(s).replace(/"/g, '""')}"`;
  let written = 0;
  for (const c of registry.categories) {
    const rows = registry.icons.filter((i) => i.categories.includes(c.n)).sort((a, b) => a.name.localeCompare(b.name));
    const lines = ['name,primary_category,tags,tag_count,keywords_bn,bn_count,description,description_length,motion_summary'];
    for (const i of rows) {
      const e = all.get(i.name);
      lines.push(
        [
          i.name,
          slugOf(i.categories[0]),
          q(e?.tags.join('; ') ?? ''),
          e?.tags.length ?? 0,
          q(e?.keywordsBn.join('; ') ?? ''),
          e?.keywordsBn.length ?? 0,
          q(e?.description ?? ''),
          e ? Array.from(e.description).length : 0,
          q(manifest[i.name].motion.concept),
        ].join(','),
      );
    }
    // UTF-8 BOM so spreadsheet apps read the Bangla correctly.
    fs.writeFileSync(path.join(outDir, `keywords-${slugOf(c.n)}.csv`), '\uFEFF' + lines.join('\n') + '\n');
    written++;
  }
  console.log(`wrote ${written} CSV files to qa/out/ (limits: ${LIMITS.tagsMin}-${LIMITS.tagsMax} tags, ${LIMITS.bnMin}-${LIMITS.bnMax} Bangla, description ≤ ${LIMITS.descMax})`);
} else {
  console.error('usage: keywords.ts todo <n...> | check [files] [--complete] | csv');
  process.exitCode = 2;
}
