// Builds the harness (browser bundle + icon data) and the gallery page before the run; clears old results.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { build } from 'esbuild';
import { pickSample, ROOT } from './sample';

export default async function globalSetup() {
  const out = path.join(ROOT, 'qa/out/harness');
  fs.rmSync(path.join(ROOT, 'qa/out/crossbrowser'), { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  if (!fs.existsSync(path.join(ROOT, 'out/gallery-data.json'))) throw new Error('out/gallery-data.json missing: run `pnpm --filter @tarunno/articon build` first');
  await build({ entryPoints: [path.join(ROOT, 'qa/e2e/harness/entry.ts')], bundle: true, format: 'iife', globalName: 'Articon', outfile: path.join(out, 'articon.js'), target: 'es2020', logLevel: 'error' });
  for (const f of fs.readdirSync(path.join(ROOT, 'qa/e2e/harness'))) if (f.endsWith('.html')) fs.copyFileSync(path.join(ROOT, 'qa/e2e/harness', f), path.join(out, f));
  const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'out/gallery-data.json'), 'utf8')) as { icons: { def: { name: string } }[] };
  const sample = pickSample().map((s) => s.name);
  fs.writeFileSync(path.join(out, 'data.js'), `window.ARTICON_DEFS=${JSON.stringify(data.icons.map((i) => i.def))};window.ARTICON_SAMPLE=${JSON.stringify(sample)};`);
  execFileSync(process.execPath, [path.join(ROOT, 'node_modules/tsx/dist/cli.mjs'), 'scripts/gallery.ts'], { cwd: ROOT, stdio: 'inherit' });
}
