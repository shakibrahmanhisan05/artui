// ENHANCE-ARTUI §2.5 / Phase 3 T3: install generated registry items into clean Vite and Next.js apps with the real shadcn CLI and build them.
//
//   node qa/registry-install/run.mjs [--framework vite|next|both] [--keep] [--work <dir>]
//
// 1. serves a fresh `registry:copy --base http://127.0.0.1:<port>/r` build from a local HTTP server (no deploy needed),
// 2. writes a minimal app (Vite + React + TypeScript, or Next.js App Router) and a components.json,
// 3. `npx shadcn@<SHADCN_VERSION> add` an item that needs several modules (site-header), a plain one (button) and an alias (modal),
// 4. renders them inside ThemeRoot, then type-checks and builds the app.
// Needs network (npm registry). Takes a few minutes; it is a CI job, not part of `pnpm test`.
// SHADCN_VERSION is pinned to the version the format was verified against; bump it on purpose (and re-run) when shadcn ships a new CLI.
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const SHADCN_VERSION = process.env.SHADCN_VERSION ?? '4.24.1';
const root = path.resolve(import.meta.dirname, '../..');
const args = process.argv.slice(2);
const opt = (f, d) => { const i = args.indexOf(f); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
const frameworks = (opt('--framework', 'both') === 'both' ? ['vite', 'next'] : [opt('--framework', 'both')]);
const keep = args.includes('--keep');
const work = path.resolve(opt('--work', path.join(os.tmpdir(), `artui-registry-install-${process.pid}`)));
const ITEMS = ['site-header', 'button', 'modal'];
const win = process.platform === 'win32';

const log = (m) => console.log(`[registry-install] ${m}`);
// Async on purpose: the local registry server lives in this process, so a blocking spawnSync would starve it and the CLI would hang.
function run(cmd, a, cwd) {
  // npm and npx are .cmd files on Windows and need a shell; quote arguments for it. node itself never does.
  const shell = win && (cmd === 'npm' || cmd === 'npx');
  return new Promise((ok, fail) => {
    const p = spawn(cmd, shell ? a.map((x) => (/[\s&|<>^]/.test(x) ? `"${x}"` : x)) : a, { cwd, stdio: 'inherit', shell, env: { ...process.env, CI: '1', npm_config_update_notifier: 'false' } });
    p.on('error', fail);
    p.on('exit', (code) => (code === 0 ? ok() : fail(new Error(`${cmd} ${a.join(' ')} failed in ${cwd} (exit ${code})`))));
  });
}
const write = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };

// ── 1. local registry ──
fs.rmSync(work, { recursive: true, force: true }); fs.mkdirSync(work, { recursive: true });
const serveDir = path.join(work, 'serve');
const server = http.createServer((q, s) => {
  const f = path.join(serveDir, decodeURIComponent(q.url.split('?')[0]));
  if (f.startsWith(serveDir) && fs.existsSync(f) && fs.statSync(f).isFile()) { s.writeHead(200, { 'content-type': 'application/json' }); s.end(fs.readFileSync(f)); } else { s.writeHead(404); s.end('not found'); }
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${server.address().port}/r`;
log(`serving ${base}`);
let failed = null;
try {
  await run(process.execPath, ['--import', 'tsx', 'scripts/registry-copy.ts', '--base', base, '--out', path.join(serveDir, 'r')], root);

  // ── 2-4. per framework ──
  const app = {
    vite: () => {
      const d = path.join(work, 'vite-app');
      write(path.join(d, 'package.json'), JSON.stringify({ name: 'vite-app', private: true, version: '0.0.0', type: 'module', scripts: { build: 'tsc --noEmit && vite build' },
        dependencies: { react: '^19.0.0', 'react-dom': '^19.0.0' }, devDependencies: { vite: 'latest', '@vitejs/plugin-react': 'latest', typescript: '^5.9.0', '@types/react': '^19.0.0', '@types/react-dom': '^19.0.0' } }, null, 2));
      write(path.join(d, 'vite.config.ts'), `import { defineConfig } from 'vite';\nimport react from '@vitejs/plugin-react';\nexport default defineConfig({ plugins: [react()] });\n`);
      write(path.join(d, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="UTF-8" /><title>registry install</title></head><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>\n`);
      write(path.join(d, 'tsconfig.json'), JSON.stringify({ compilerOptions: { target: 'ES2022', lib: ['ES2022', 'DOM', 'DOM.Iterable'], module: 'ESNext', moduleResolution: 'bundler', jsx: 'react-jsx', strict: true, skipLibCheck: true, noEmit: true, isolatedModules: true, baseUrl: '.', paths: { '@/*': ['./src/*'] } }, include: ['src'] }, null, 2));
      write(path.join(d, 'src/vite-env.d.ts'), `/// <reference types="vite/client" />\n`);
      write(path.join(d, 'src/index.css'), '/* clean app */\n');
      write(path.join(d, 'src/main.tsx'), `import { createRoot } from 'react-dom/client';\nimport App from './App';\ncreateRoot(document.getElementById('root')!).render(<App />);\n`);
      return { d, src: path.join(d, 'src'), app: path.join(d, 'src/App.tsx'), build: ['run', 'build'], out: path.join(d, 'dist/index.html') };
    },
    next: () => {
      const d = path.join(work, 'next-app');
      write(path.join(d, 'package.json'), JSON.stringify({ name: 'next-app', private: true, version: '0.0.0', scripts: { build: 'next build' }, dependencies: { next: 'latest', react: '^19.0.0', 'react-dom': '^19.0.0' }, devDependencies: { typescript: '^5.9.0', '@types/node': '^24.0.0', '@types/react': '^19.0.0', '@types/react-dom': '^19.0.0' } }, null, 2));
      write(path.join(d, 'next.config.mjs'), `export default {};\n`);
      write(path.join(d, 'tsconfig.json'), JSON.stringify({ compilerOptions: { target: 'ES2022', lib: ['dom', 'dom.iterable', 'esnext'], allowJs: false, skipLibCheck: true, strict: true, noEmit: true, esModuleInterop: true, module: 'esnext', moduleResolution: 'bundler', resolveJsonModule: true, isolatedModules: true, jsx: 'preserve', incremental: true, plugins: [{ name: 'next' }], paths: { '@/*': ['./src/*'] } }, include: ['next-env.d.ts', '**/*.ts', '**/*.tsx', '.next/types/**/*.ts'], exclude: ['node_modules'] }, null, 2));
      write(path.join(d, 'src/app/layout.tsx'), `export const metadata = { title: 'registry install' };\nexport default function RootLayout({ children }: { children: React.ReactNode }) {\n  return (<html lang="en"><body>{children}</body></html>);\n}\n`);
      return { d, src: path.join(d, 'src'), app: path.join(d, 'src/app/page.tsx'), build: ['run', 'build'], out: path.join(d, '.next/BUILD_ID') };
    },
  };

  for (const fw of frameworks) {
    log(`── ${fw} ──`);
    const a = app[fw]();
    write(path.join(a.d, 'components.json'), JSON.stringify({ $schema: 'https://ui.shadcn.com/schema.json', style: 'new-york', rsc: fw === 'next', tsx: true, tailwind: { config: '', css: 'src/index.css', baseColor: 'neutral', cssVariables: true }, aliases: { components: '@/components', utils: '@/lib/utils', ui: '@/components/ui', lib: '@/lib', hooks: '@/hooks' } }, null, 2));
    if (fw === 'next') write(path.join(a.src, 'index.css'), '/* clean app */\n');
    await run('npm', ['install', '--no-audit', '--no-fund', '--loglevel=error'], a.d);
    await run('npx', ['--yes', `shadcn@${SHADCN_VERSION}`, 'add', ...ITEMS.map((i) => `${base}/${i}.json`), '--yes', '--cwd', a.d], a.d);

    for (const f of ['components/artui/components/buttons.tsx', 'components/artui/components/navbars.tsx', 'components/artui/components/overlays.tsx', 'components/artui/react/theme-root.tsx', 'components/artui/core/theme/palettes.ts', 'components/artui/styles/base.css', 'components/artui/styles/controls.css', 'components/artui/styles/nav.css']) {
      if (!fs.existsSync(path.join(a.src, f))) throw new Error(`${fw}: shadcn add did not write src/${f}`);
    }
    const body = `import { useState } from 'react';
import { Button } from './components/artui/components/buttons';
import { Modal } from './components/artui/components/overlays';
import { SiteHeader } from './components/artui/components/navbars';
import { ThemeRoot } from './components/artui/react/theme-root';
import { withPalette } from './components/artui/core/theme/palettes';
import './components/artui/styles/base.css';
import './components/artui/styles/controls.css';
import './components/artui/styles/nav.css';
import './components/artui/styles/feedback.css';
import './components/artui/styles/overlays.css';

export function Demo() {
  const [open, setOpen] = useState(false);
  return (
    <ThemeRoot theme={withPalette({}, 'cloud-dancer-persimmon')}>
      <SiteHeader brand="Registry install" items={[{ label: 'Home', href: '/' }]} actions={<Button onClick={() => setOpen(true)}>Open</Button>} />
      <Modal open={open} onOpenChange={setOpen} title="Installed from the registry">It works.</Modal>
    </ThemeRoot>
  );
}
`;
    if (fw === 'vite') {
      write(a.app, body + `\nexport default Demo;\n`);
    } else {
      write(path.join(a.src, 'app/demo.tsx'), `'use client';\n` + body.replace(/'\.\/components/g, "'../components"));
      write(a.app, `import { Demo } from './demo';\nexport default function Page() { return <Demo />; }\n`);
    }
    await run('npm', a.build, a.d);
    if (!fs.existsSync(a.out)) throw new Error(`${fw}: build produced no ${path.relative(a.d, a.out)}`);
    log(`${fw}: installed ${ITEMS.join(', ')} and built OK`);
  }
  log('OK');
} catch (e) { failed = e; console.error(`[registry-install] FAILED: ${e.message}`); }
finally {
  server.close();
  if (!keep && !failed) fs.rmSync(work, { recursive: true, force: true }); else log(`work directory kept: ${work}`);
}
process.exit(failed ? 1 : 0);
