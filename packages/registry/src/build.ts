// pnpm registry:build → packages/registry/out/ (S-34, icons part — Phase 1).
// Reads Articon's dist-data (and later ArtUI, palettes, templates). Counts are computed, never typed.
// registryVersion = siteSemver + "+" + first8(sha256 of every out/ file except meta.json, sorted by path).
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { categorySlugFromNumber } from './categories.ts';
import { ICON_VARIANTS, type IconCategory, type IconDetail, type IconRecord, type RegistryMeta } from './types.ts';

const here = path.dirname(fileURLToPath(import.meta.url));
const PKG = path.resolve(here, '..');
const ROOT = path.resolve(PKG, '../..');
const OUT = path.join(PKG, 'out');
const ARTICON = path.join(ROOT, 'packages/articon');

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

function buildIcons() {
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
      usedInTemplates: [],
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

function listFiles(dir: string, base = dir): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = path.join(dir, f);
    return statSync(p).isDirectory() ? listFiles(p, base) : [path.relative(base, p).split(path.sep).join('/')];
  });
}

function main() {
  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(OUT, { recursive: true });
  const counts = buildIcons();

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
    },
    counts,
    files: { icons: 'icons/index.json', iconCategories: 'icons/categories.json' },
  };
  writeJson('meta.json', meta);
  console.log(`registry: ${counts.icons} icons, ${counts.iconCategories} categories → ${meta.registryVersion}`);
}

main();
