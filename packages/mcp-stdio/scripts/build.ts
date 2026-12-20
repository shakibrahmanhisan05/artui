// Builds @tarunno/artui-mcp: one self-contained ESM file (dist/cli.js, zero runtime dependencies) plus the registry
// snapshot it serves (dist/registry: meta, icons, components, palettes, templates — not r/ or svg/, see src/cli.ts)
// and the licences of every bundled third-party package (dist/THIRD_PARTY_LICENSES.txt).
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const REGISTRY_OUT = path.resolve(ROOT, '../registry/out');
const SNAPSHOT = ['meta.json', 'icons', 'components', 'palettes', 'templates'];
const pkg = JSON.parse(readFileSync(path.join(ROOT, 'package.json'), 'utf8')) as { version: string };

if (!existsSync(path.join(REGISTRY_OUT, 'meta.json'))) throw new Error('Run pnpm registry:build first (packages/registry/out is missing).');
rmSync(DIST, { recursive: true, force: true });

const result = await build({
  entryPoints: [path.join(ROOT, 'src/cli.ts')],
  outfile: path.join(DIST, 'cli.js'),
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node20',
  minify: true,
  legalComments: 'none', // full licence texts go to THIRD_PARTY_LICENSES.txt below
  metafile: true,
  define: { __PKG_VERSION__: JSON.stringify(pkg.version) },
  // CommonJS dependencies inside an ESM bundle still call require() for Node built-ins.
  banner: { js: '#!/usr/bin/env node\nimport { createRequire as __artuiRequire } from "node:module"; const require = __artuiRequire(import.meta.url);' },
});

for (const entry of SNAPSHOT) cpSync(path.join(REGISTRY_OUT, entry), path.join(DIST, 'registry', entry), { recursive: true });

// Third-party licences: every node_modules package that ended up in the bundle.
const roots = new Map<string, string>();
for (const input of Object.keys(result.metafile.inputs)) {
  const norm = input.replace(/\\/g, '/');
  const at = norm.lastIndexOf('node_modules/');
  if (at < 0) continue;
  const rest = norm.slice(at + 'node_modules/'.length).split('/');
  const name = rest[0]!.startsWith('@') ? `${rest[0]}/${rest[1]}` : rest[0]!;
  if (name.startsWith('@tarunno/')) continue; // ours: MIT, root LICENSE
  roots.set(name, path.resolve(norm.slice(0, at + 'node_modules/'.length) + name));
}
const sections: string[] = [];
for (const [name, dir] of [...roots].sort(([a], [b]) => a.localeCompare(b))) {
  const meta = JSON.parse(readFileSync(path.join(dir, 'package.json'), 'utf8')) as { version: string; license?: string };
  const file = readdirSync(dir).find((f) => /^(licen[cs]e|copying)(\.|$)/i.test(f));
  if (!file) throw new Error(`${name} has no licence file; check its terms before bundling it.`);
  sections.push(`${name}@${meta.version} (${meta.license ?? 'see text'})\n\n${readFileSync(path.join(dir, file), 'utf8').trim()}`);
}
mkdirSync(DIST, { recursive: true });
writeFileSync(
  path.join(DIST, 'THIRD_PARTY_LICENSES.txt'),
  `Third-party software bundled in @tarunno/artui-mcp ${pkg.version}\n\n${sections.join(`\n\n${'-'.repeat(72)}\n\n`)}\n`,
);

const bytes = readFileSync(path.join(DIST, 'cli.js')).length;
console.log(`artui-mcp: dist/cli.js ${(bytes / 1024).toFixed(0)} KB, ${roots.size} third-party packages, snapshot ${SNAPSHOT.join(', ')}`);
