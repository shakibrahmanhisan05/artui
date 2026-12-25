import * as esbuild from 'esbuild'; import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
const [entry, out] = [process.argv[2], process.argv[3] ?? '/tmp/preview'];
fs.mkdirSync(out, { recursive: true });
await esbuild.build({ entryPoints: [entry], bundle: true, outfile: out + '/app.js', format: 'esm', jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"' }, minify: false, logLevel: 'warning' });
const css = ['base', 'controls', 'pickers', 'nav', 'surfaces', 'feedback', 'overlays', 'data', 'charts', 'content', 'media', 'domain', 'more', 'marketing', 'press'].map((n) => `src/styles/${n}.css`).filter((f) => fs.existsSync(f)).map((f) => fs.readFileSync(f, 'utf8')).join('\n');
fs.writeFileSync(out + '/artui.css', css);
if (!fs.existsSync(out + '/fonts.css')) execFileSync(process.execPath, ['scripts/fonts.mjs', out]);
fs.writeFileSync(out + '/index.html', `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="fonts.css"><link rel="stylesheet" href="artui.css"><style>body{margin:0}</style></head><body><div id="root"></div><script type="module" src="app.js"></script></body></html>`);
console.log('built', out);
