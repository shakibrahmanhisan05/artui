// AC-S18-1: every docs code block tagged `tsx check` or `ts check` compiles. Blocks are written to apps/web/.snippets (gitignored)
// and type-checked with strict tsc against the built packages (run after `pnpm build`).
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = path.join(ROOT, 'apps/web/src/content/docs');
const OUT = path.join(ROOT, 'apps/web/.snippets');
const BLOCK = /^```(tsx|ts) check[^\n]*\n([\s\S]*?)^```/gm;

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
let count = 0;
for (const file of readdirSync(DOCS).filter((f) => f.endsWith('.mdx')).sort()) {
  const text = readFileSync(path.join(DOCS, file), 'utf8').replace(/\r\n/g, '\n');
  let n = 0;
  for (const m of text.matchAll(BLOCK)) {
    n++;
    const body = m[2];
    // A block without import/export is still compiled as its own module.
    writeFileSync(path.join(OUT, `${file.replace(/\.mdx$/, '')}-${n}.${m[1]}`), /^\s*(import|export)\b/m.test(body) ? body : `${body}\nexport {};\n`);
  }
  count += n;
}
writeFileSync(path.join(OUT, 'env.d.ts'), "declare module '*.css';\n");
writeFileSync(path.join(OUT, 'tsconfig.json'), JSON.stringify({
  compilerOptions: {
    target: 'ES2022', lib: ['ES2022', 'DOM', 'DOM.Iterable'], module: 'ESNext', moduleResolution: 'Bundler', jsx: 'react-jsx',
    strict: true, skipLibCheck: true, noEmit: true, isolatedModules: true, noUnusedLocals: false, types: [],
  },
  include: ['*.tsx', 'env.d.ts'],
}, null, 2));
const tsc = path.join(ROOT, 'apps/web/node_modules/typescript/bin/tsc');
const r = spawnSync(process.execPath, [tsc, '-p', OUT], { encoding: 'utf8', cwd: path.join(ROOT, 'apps/web') });
if (r.status !== 0) {
  console.error(`docs snippets: tsc failed (files kept in apps/web/.snippets)\n${r.stdout}${r.stderr}`);
  process.exit(1);
}
rmSync(OUT, { recursive: true, force: true });
console.log(`docs snippets: ${count} tsx check block(s) compile`);
