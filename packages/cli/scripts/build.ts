// Builds @tarunno/artui-cli: one self-contained ESM file (dist/cli.js, zero runtime dependencies) and the licences of
// any bundled third-party package (dist/THIRD_PARTY_LICENSES.txt). The registry is read at run time (S-33).
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { thirdPartyLicences } from 'registry/licences';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const pkg = JSON.parse(readFileSync(path.join(ROOT, 'package.json'), 'utf8')) as { version: string };
rmSync(DIST, { recursive: true, force: true });

const result = await build({
  entryPoints: [path.join(ROOT, 'src/cli.ts')],
  outfile: path.join(DIST, 'cli.js'),
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node20',
  minify: true,
  legalComments: 'none',
  metafile: true,
  define: { __PKG_VERSION__: JSON.stringify(pkg.version) },
  banner: { js: '#!/usr/bin/env node\nimport { createRequire as __artuiRequire } from "node:module"; const require = __artuiRequire(import.meta.url);' },
});
mkdirSync(DIST, { recursive: true });
const licences = thirdPartyLicences(result.metafile, `@tarunno/artui-cli ${pkg.version}`);
writeFileSync(path.join(DIST, 'THIRD_PARTY_LICENSES.txt'), licences.text);
const bytes = readFileSync(path.join(DIST, 'cli.js')).length;
console.log(`artui-cli: dist/cli.js ${(bytes / 1024).toFixed(0)} KB, ${licences.packages.length} third-party packages`);
