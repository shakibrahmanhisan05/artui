#!/usr/bin/env node
// Phase 11 T5 / S-14: the repo's templates/{slug}/{target}/ folders, written from the registry's starters
// (packages/registry/out/templates/{slug}/{target}.json, the same files `artui create` writes). A folder exists only for
// a listed template (qa "pass", which needs Hisan's review), and the template page links to it as "Use the GitHub
// template" only when it exists. Run after `pnpm build` (or registry:build).
//   node scripts/sync-templates.mjs           write templates/ to match the registry (removes folders it no longer lists)
//   node scripts/sync-templates.mjs --check   fail if templates/ differs (CI)
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REG = path.join(ROOT, 'packages/registry/out/templates');
const OUT = path.join(ROOT, 'templates');
const CHECK = process.argv.includes('--check');
const read = (f) => JSON.parse(readFileSync(f, 'utf8'));

if (!existsSync(path.join(REG, 'index.json'))) {
  console.error('sync-templates: packages/registry/out/templates/index.json is missing. Run pnpm build first.');
  process.exit(1);
}
const CLI = read(path.join(ROOT, 'packages/cli/package.json')).name;
const SITE = 'https://artui.tarunno.tech';
const LABEL = { astro: 'Astro', next: 'Next.js', vite: 'Vite' };
const list = read(path.join(REG, 'index.json'));

/** Every file templates/ should hold, by path relative to it (forward slashes). */
const want = new Map();
for (const t of list) {
  for (const target of t.targets) {
    const { files } = read(path.join(REG, t.slug, `${target}.json`));
    for (const f of files) want.set(`${t.slug}/${target}/${f.path}`, f.content);
  }
  want.set(`${t.slug}/README.md`, [
    `# ${t.name}`, '', t.description, '',
    `Live preview: ${SITE}/templates/${t.slug}`, '',
    'One starter per framework. Copy a folder, or let the CLI write it for you:', '',
    ...t.targets.map((x) => `- \`${x}/\` (${LABEL[x] ?? x}): \`npx ${CLI} create ${t.slug} --target ${x}\``), '',
    'Generated from the ArtUI registry by scripts/sync-templates.mjs. Change the template in packages/artui, not here.', '',
  ].join('\n'));
}
if (list.length) {
  want.set('README.md', [
    '# ArtUI templates', '',
    `Starters for each listed template, generated from the registry. Browse them at ${SITE}/templates.`, '',
    ...list.map((t) => `- [${t.name}](${t.slug}/)`), '',
  ].join('\n'));
}

/** What templates/ holds now. */
const have = new Map();
const walk = (dir, rel = '') => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const r = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) walk(path.join(dir, e.name), r);
    else have.set(r, readFileSync(path.join(dir, e.name), 'utf8').replace(/\r\n/g, '\n'));
  }
};
if (existsSync(OUT)) walk(OUT);

const missing = [...want.keys()].filter((k) => !have.has(k));
const extra = [...have.keys()].filter((k) => !want.has(k));
const changed = [...want.keys()].filter((k) => have.has(k) && have.get(k) !== want.get(k).replace(/\r\n/g, '\n'));

if (CHECK) {
  if (missing.length + extra.length + changed.length) {
    const show = (label, a) => a.length && console.error(`  ${label} (${a.length}): ${a.slice(0, 8).join(', ')}${a.length > 8 ? ', …' : ''}`);
    console.error('sync-templates: templates/ does not match the registry.');
    show('missing', missing); show('not listed', extra); show('changed', changed);
    console.error('Run pnpm templates:sync and commit templates/.');
    process.exit(1);
  }
  console.log(`sync-templates: templates/ matches the registry (${list.length} listed template(s), ${want.size} files).`);
  process.exit(0);
}

rmSync(OUT, { recursive: true, force: true });
for (const [rel, content] of want) {
  const f = path.join(OUT, rel);
  mkdirSync(path.dirname(f), { recursive: true });
  writeFileSync(f, content);
}
console.log(list.length
  ? `sync-templates: wrote ${want.size} files for ${list.length} template(s) (${missing.length} new, ${changed.length} changed, ${extra.length} removed).`
  : 'sync-templates: no listed templates, so no templates/ folder (the template pages show no GitHub link).');
