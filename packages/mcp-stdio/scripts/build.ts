// Builds @tarunno/artui-mcp: one self-contained ESM file (dist/cli.js, zero runtime dependencies) plus the registry
// snapshot it serves (dist/registry: meta, icons, components, palettes, templates — not r/ or svg/, see src/cli.ts)
// and the licences of every bundled third-party package (dist/THIRD_PARTY_LICENSES.txt).
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { thirdPartyLicences } from 'registry/licences';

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

mkdirSync(DIST, { recursive: true });
const licences = thirdPartyLicences(result.metafile, `@tarunno/artui-mcp ${pkg.version}`);
writeFileSync(path.join(DIST, 'THIRD_PARTY_LICENSES.txt'), licences.text);

const bytes = readFileSync(path.join(DIST, 'cli.js')).length;
console.log(`artui-mcp: dist/cli.js ${(bytes / 1024).toFixed(0)} KB, ${licences.packages.length} third-party packages, snapshot ${SNAPSHOT.join(', ')}`);
