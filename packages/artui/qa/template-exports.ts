// Proves the exported starters build (Phase 9: "export builds"). Outside the repo, with the local packages packed as
// tarballs (so React is not duplicated), one shared install, then each starter's own `npm run build`.
//   pnpm --filter @tarunno/articon build && pnpm --filter @tarunno/artui build:lib   (dist must exist)
//   npx tsx qa/template-exports.ts [--targets vite,next,astro] [--slugs a,b] [--dir <tmp>]
// Records { exportBuilds: { vite: true, ... } } per template in templates/qa.json; logs go to <dir>/logs/.
import { execFileSync, execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { TEMPLATE_SLUGS } from '../src/templates/types';
import { exportTemplate } from '../scripts/templates';
import { TARGETS, type Target } from '../scripts/lib/starters';

const root = path.resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const opt = (n: string) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : undefined; };
const targets = (opt('targets')?.split(',') ?? ['vite']) as Target[];
const slugs = opt('slugs')?.split(',') ?? [...TEMPLATE_SLUGS];
const dir = path.resolve(opt('dir') ?? path.join(os.tmpdir(), 'artui-template-exports'));
for (const t of targets) if (!TARGETS.includes(t)) throw new Error(`Unknown target ${t}`);
if (dir.startsWith(path.resolve(root, '../..'))) throw new Error('Use a folder outside the repository');
fs.mkdirSync(path.join(dir, 'logs'), { recursive: true });

// 1. Pack the local builds.
const pack = (pkgDir: string) => {
  for (const f of fs.readdirSync(dir)) if (f.endsWith('.tgz') && f.startsWith(path.basename(pkgDir) === 'artui' ? 'tarunno-artui-' : 'tarunno-articon-')) fs.rmSync(path.join(dir, f));
  const out = execSync(`pnpm pack --pack-destination "${dir}"`, { cwd: pkgDir, encoding: 'utf8' }).trim().split('\n').pop()!.trim();
  return path.basename(out);
};
const artuiTgz = pack(root);
const articonTgz = pack(path.join(root, '../articon'));

// 2. Write every starter, and one install that covers all of them.
const deps: Record<string, string> = {};
const starters: { slug: string; target: Target; dir: string }[] = [];
for (const slug of slugs) for (const target of targets) {
  const out = path.join(dir, `${slug}-${target}`);
  fs.rmSync(out, { recursive: true, force: true });
  for (const f of await exportTemplate(slug, target)) { const p = path.join(out, f.path); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, f.content); }
  const pkg = JSON.parse(fs.readFileSync(path.join(out, 'package.json'), 'utf8'));
  Object.assign(deps, pkg.dependencies, pkg.devDependencies);
  starters.push({ slug, target, dir: out });
}
deps['@tarunno/artui'] = `file:./${artuiTgz}`;
deps['@tarunno/articon'] = `file:./${articonTgz}`;
fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ name: 'artui-template-exports', private: true, dependencies: deps }, null, 2));
console.log(`installing in ${dir} …`);
// The tarballs keep their name and version between runs, so npm would keep an older install (and its lock entry) and the
// starters would build against yesterday's library. Drop both, then check that what got installed is what was packed.
fs.rmSync(path.join(dir, 'package-lock.json'), { force: true });
fs.rmSync(path.join(dir, 'node_modules', '@tarunno'), { recursive: true, force: true });
fs.rmSync(path.join(dir, 'node_modules', '.package-lock.json'), { force: true });
execSync('npm install --no-audit --no-fund --loglevel=error', { cwd: dir, stdio: 'inherit' });
const lock = JSON.parse(fs.readFileSync(path.join(dir, 'package-lock.json'), 'utf8')) as { packages: Record<string, { integrity?: string }> };
for (const [name, tgz, pkgDir] of [['@tarunno/artui', artuiTgz, root], ['@tarunno/articon', articonTgz, path.join(root, '../articon')]] as const) {
  const packed = 'sha512-' + createHash('sha512').update(fs.readFileSync(path.join(dir, tgz))).digest('base64');
  if (lock.packages[`node_modules/${name}`]?.integrity !== packed) throw new Error(`${name}: npm locked another build than the one just packed`);
  const installed = path.join(dir, 'node_modules', name, 'dist');
  const files = (d: string) => fs.readdirSync(d, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => path.join(e.parentPath, e.name));
  const stale = files(installed).filter((f) => { const src = path.join(pkgDir, 'dist', path.relative(installed, f)); return !fs.existsSync(src) || !fs.readFileSync(src).equals(fs.readFileSync(f)); });
  if (stale.length || !files(installed).length) throw new Error(`${name}: ${stale.length} installed files differ from the local dist, e.g. ${stale[0]}`);
  console.log(`${name}: installed build matches the local dist`);
}

// 3. Build each starter with its own script (binaries resolve from the shared node_modules above it).
const qaFile = path.join(root, 'templates/qa.json');
const qa = fs.existsSync(qaFile) ? JSON.parse(fs.readFileSync(qaFile, 'utf8')) : {};
let failed = 0;
for (const s of starters) {
  const t0 = Date.now();
  let ok = true; let log = '';
  try { log = execFileSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['run', 'build'], { cwd: s.dir, encoding: 'utf8', stdio: 'pipe', shell: process.platform === 'win32', env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1', ASTRO_TELEMETRY_DISABLED: '1' } }); }
  catch (e) { ok = false; const x = e as { stdout?: string; stderr?: string }; log = `${x.stdout ?? ''}\n${x.stderr ?? ''}`; }
  fs.writeFileSync(path.join(dir, 'logs', `${s.slug}-${s.target}.log`), log);
  qa[s.slug] = { ...qa[s.slug], exportBuilds: { ...qa[s.slug]?.exportBuilds, [s.target]: ok } };
  if (!ok) failed++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${s.slug} (${s.target}) ${((Date.now() - t0) / 1000).toFixed(1)}s${ok ? '' : `  → ${path.join(dir, 'logs', `${s.slug}-${s.target}.log`)}`}`);
}
fs.writeFileSync(qaFile, JSON.stringify(Object.fromEntries(Object.entries(qa).sort(([a], [b]) => a.localeCompare(b))), null, 2) + '\n');
console.log(`${starters.length - failed}/${starters.length} starters built`);
process.exit(failed ? 1 : 0);
