// AC-S33-2: `artui add button` in a clean Vite-style React app compiles (type-check with tsc, bundle with esbuild).
// The app lives under packages/cli/test/.tmp so react and @types/react resolve from this package's devDependencies.
import { spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { afterAll, expect, it } from 'vitest';
import type { Context } from '../src/context.ts';
import { run } from '../src/run.ts';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(HERE, '../../registry/out');
const APP = path.join(HERE, '.tmp', `vite-app-${process.pid}`);
afterAll(() => rmSync(APP, { recursive: true, force: true }));

it('add button → tsc --noEmit and an esbuild bundle both succeed', async () => {
  rmSync(APP, { recursive: true, force: true });
  mkdirSync(path.join(APP, 'src'), { recursive: true });
  writeFileSync(path.join(APP, 'package.json'), '{"name":"app","private":true,"type":"module"}');
  writeFileSync(path.join(APP, 'vite.config.ts'), 'export default {};\n');
  const lines: string[] = [];
  const ctx: Context = {
    cwd: APP, env: {}, out: (l) => lines.push(l), err: (l) => lines.push(l), fetch: globalThis.fetch,
    ask: async () => null, exec: async () => 0, cacheDir: path.join(APP, '.cache'),
  };
  expect(await run(['add', 'button', '--registry', OUT], ctx)).toBe(0);

  // The import lines the CLI printed, used as they are.
  const imports = lines.filter((l) => l.trim().startsWith('import ')).map((l) => l.trim());
  expect(imports).toContain("import { Button } from './components/artui/components/buttons';");
  writeFileSync(path.join(APP, 'src/main.tsx'), [
    "import { createRoot } from 'react-dom/client';",
    ...imports,
    "createRoot(document.getElementById('root')!).render(<Button>Save</Button>);",
  ].join('\n'));
  // What vite/client's types give every Vite app for CSS imports.
  writeFileSync(path.join(APP, 'src/vite-env.d.ts'), "declare module '*.css';\n");
  writeFileSync(path.join(APP, 'tsconfig.json'), JSON.stringify({
    compilerOptions: {
      target: 'ES2022', lib: ['ES2022', 'DOM', 'DOM.Iterable'], module: 'ESNext', moduleResolution: 'Bundler', jsx: 'react-jsx',
      strict: true, skipLibCheck: true, noEmit: true, isolatedModules: true, types: [],
    },
    include: ['src'],
  }));

  const tsc = spawnSync(process.execPath, [path.resolve(HERE, '../node_modules/typescript/bin/tsc'), '-p', APP], { encoding: 'utf8' });
  expect(tsc.stdout + tsc.stderr).toBe('');
  expect(tsc.status).toBe(0);

  const bundle = await build({
    entryPoints: [path.join(APP, 'src/main.tsx')], bundle: true, write: false, outdir: path.join(APP, 'dist'),
    jsx: 'automatic', format: 'esm', logLevel: 'silent', define: { 'process.env.NODE_ENV': '"production"' },
  });
  expect(bundle.errors).toEqual([]);
  expect(bundle.outputFiles.some((f) => f.path.endsWith('.css') && f.text.length > 100)).toBe(true);
}, 120_000);
