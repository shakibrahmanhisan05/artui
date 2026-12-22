// AC-S14-1: for each target, the command a template page copies (`artui create {slug} --target …`) makes a project that
// runs `npm run dev` and `npm run build` without errors. It runs the built CLI (what npm will publish) against the local
// registry, with the local ArtUI and Articon builds packed as tarballs, in a folder outside the repository: one shared
// `npm install` above all the projects (each project resolves from it), then each project's own build and dev server.
//
//   pnpm --filter @tarunno/articon build && pnpm --filter @tarunno/artui build && pnpm registry:build && pnpm --filter @tarunno/artui-cli build
//   node scripts/check-template-create.mjs [--targets astro,next,vite] [--slugs a,b] [--dir <tmp>] [--no-dev]
//
// Only listed templates (registry templates/index.json, qa "pass") are created; with none listed it says so and passes.
// Logs go to <dir>/logs/.
import { execFileSync, execSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REGISTRY = path.join(ROOT, 'packages/registry/out');
const CLI = path.join(ROOT, 'packages/cli/dist/cli.js');
const TARGETS = ['astro', 'next', 'vite'];
const WIN = process.platform === 'win32';
const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : undefined; };
const targets = opt('targets')?.split(',') ?? TARGETS;
const dir = path.resolve(opt('dir') ?? path.join(os.tmpdir(), 'artui-template-create'));
const dev = !args.includes('--no-dev');
for (const t of targets) if (!TARGETS.includes(t)) throw new Error(`Unknown target ${t}; use ${TARGETS.join(', ')}`);
const rel = path.relative(ROOT, dir);
if (!rel.startsWith('..') && !path.isAbsolute(rel)) throw new Error('Use a folder outside the repository (--dir)');

const need = [
  [path.join(REGISTRY, 'templates/index.json'), 'pnpm registry:build'],
  [CLI, 'pnpm --filter @tarunno/artui-cli build'],
  [path.join(ROOT, 'packages/artui/dist'), 'pnpm --filter @tarunno/artui build'],
  [path.join(ROOT, 'packages/articon/dist'), 'pnpm --filter @tarunno/articon build'],
];
for (const [p, cmd] of need) if (!existsSync(p)) { console.error(`::error::${path.relative(ROOT, p)} is missing; run: ${cmd}`); process.exit(1); }

const listed = JSON.parse(readFileSync(path.join(REGISTRY, 'templates/index.json'), 'utf8')).map((t) => t.slug);
const slugs = opt('slugs')?.split(',') ?? listed;
for (const s of slugs) if (!listed.includes(s)) throw new Error(`${s} isn't a listed template (listed: ${listed.join(', ') || 'none'})`);
if (!slugs.length) { console.log('check-template-create: no templates are listed yet (review.json approves none), so there is nothing to create.'); process.exit(0); }

mkdirSync(path.join(dir, 'logs'), { recursive: true });
const npm = (cmdArgs, cwd, opts = {}) => execFileSync(WIN ? 'npm.cmd' : 'npm', cmdArgs, { cwd, encoding: 'utf8', stdio: 'pipe', shell: WIN, ...opts });

// 1. Pack the local builds (the projects ask for ^<current version>, which the tarballs are).
const pack = (pkg) => {
  for (const f of readdirSync(dir)) if (f.startsWith(`tarunno-${pkg}-`) && f.endsWith('.tgz')) rmSync(path.join(dir, f));
  return path.basename(execSync(`pnpm pack --pack-destination "${dir}"`, { cwd: path.join(ROOT, 'packages', pkg), encoding: 'utf8' }).trim().split('\n').pop().trim());
};
const tgz = { '@tarunno/artui': pack('artui'), '@tarunno/articon': pack('articon') };

// 2. Create every project with the CLI, exactly as a template page tells people to (registry and install aside).
const env = { ...process.env, ARTUI_CACHE_DIR: path.join(dir, '.cache'), NEXT_TELEMETRY_DISABLED: '1', ASTRO_TELEMETRY_DISABLED: '1', CI: '1' };
const deps = {};
const projects = [];
let failed = 0;
let passed = 0;
for (const target of targets) for (const slug of slugs) {
  const name = `${slug}-${target}`;
  rmSync(path.join(dir, name), { recursive: true, force: true });
  try {
    execFileSync(process.execPath, [CLI, 'create', slug, '--target', target, '--dir', name, '--registry', REGISTRY, '--no-install'], { cwd: dir, env, encoding: 'utf8', stdio: 'pipe' });
  } catch (e) {
    writeFileSync(path.join(dir, 'logs', `${name}-create.log`), `${e.stdout ?? ''}\n${e.stderr ?? ''}`);
    console.log(`FAIL ${name}: artui create exited ${e.status}  → ${path.join(dir, 'logs', `${name}-create.log`)}`);
    failed++;
    continue;
  }
  const pkg = JSON.parse(readFileSync(path.join(dir, name, 'package.json'), 'utf8'));
  Object.assign(deps, pkg.dependencies, pkg.devDependencies);
  projects.push({ slug, target, name, cwd: path.join(dir, name) });
}

// 3. One install for all of them, with the packed builds. A fresh lock each time, or npm keeps yesterday's tarball.
for (const [n, f] of Object.entries(tgz)) deps[n] = `file:./${f}`;
writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ name: 'artui-template-create', private: true, dependencies: deps }, null, 2));
rmSync(path.join(dir, 'package-lock.json'), { force: true });
rmSync(path.join(dir, 'node_modules', '@tarunno'), { recursive: true, force: true });
rmSync(path.join(dir, 'node_modules', '.package-lock.json'), { force: true });
console.log(`installing in ${dir} …`);
execSync('npm install --no-audit --no-fund --loglevel=error', { cwd: dir, stdio: 'inherit', env });

// 4. Build each project, then start its dev server and wait for the page.
const freePort = (() => { let p = 4610; return () => p++; })();
async function devCheck(p) {
  const port = freePort();
  const child = spawn(WIN ? 'npm.cmd' : 'npm', ['run', 'dev', '--', '--port', String(port)], { cwd: p.cwd, env, shell: WIN, detached: !WIN, stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  child.stdout.on('data', (d) => { log += d; });
  child.stderr.on('data', (d) => { log += d; });
  const stop = () => {
    if (child.exitCode !== null) return;
    if (WIN) { try { execSync(`taskkill /pid ${child.pid} /T /F`, { stdio: 'ignore' }); } catch { /* already gone */ } } else { try { process.kill(-child.pid, 'SIGTERM'); } catch { /* already gone */ } }
  };
  const end = Date.now() + 120_000;
  let ok = false; let why = 'no answer within 120 s';
  while (Date.now() < end && child.exitCode === null) {
    try {
      const res = await fetch(`http://localhost:${port}/`, { signal: AbortSignal.timeout(60_000) });
      const html = await res.text();
      // Vite serves index.html before compiling; ask for the entry module too, which compiles the page.
      const entry = p.target === 'vite' ? html.match(/<script[^>]+type="module"[^>]+src="([^"]+)"/)?.[1] : null;
      const mod = entry ? await fetch(`http://localhost:${port}${entry}`, { signal: AbortSignal.timeout(60_000) }) : null;
      if (res.ok && (!mod || mod.ok)) { ok = true; break; }
      why = `GET / ${res.status}${mod ? `, ${entry} ${mod.status}` : ''}`;
      break;
    } catch { await new Promise((r) => setTimeout(r, 1000)); }
  }
  if (child.exitCode !== null && !ok) why = `dev exited with code ${child.exitCode}`;
  stop();
  return { ok, why, log };
}

for (const p of projects) {
  const t0 = Date.now();
  let log = '';
  let ok = true; let why = '';
  try { log = npm(['run', 'build'], p.cwd, { env }); } catch (e) { ok = false; why = 'build failed'; log = `${e.stdout ?? ''}\n${e.stderr ?? ''}`; }
  if (ok && dev) { const d = await devCheck(p); ok = d.ok; why = d.ok ? '' : `dev: ${d.why}`; log += `\n--- npm run dev ---\n${d.log}`; }
  writeFileSync(path.join(dir, 'logs', `${p.name}.log`), log);
  if (ok) passed++; else failed++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${p.name} ${((Date.now() - t0) / 1000).toFixed(1)}s${ok ? '' : `  ${why} → ${path.join(dir, 'logs', `${p.name}.log`)}`}`);
}
console.log(`check-template-create: ${passed}/${slugs.length * targets.length} projects created, built${dev ? ' and served' : ''}`);
process.exit(failed ? 1 : 0);
