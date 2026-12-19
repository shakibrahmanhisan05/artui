// Assemble the self-contained gallery page: fonts + CSS + runtime + data + app inlined.
import fs from 'node:fs';
import path from 'node:path';
import { buildSync } from 'esbuild';
const ROOT = path.resolve(import.meta.dirname, '..');
const r = (...p: string[]) => path.join(ROOT, ...p);
const font = (w: number) => 'data:font/woff2;base64,' + fs.readFileSync(r(`node_modules/@fontsource/schibsted-grotesk/files/schibsted-grotesk-latin-${w}-normal.woff2`)).toString('base64');
let css = fs.readFileSync(r('gallery/style.css'), 'utf8').replace('FONT400', font(400)).replace('FONT500', font(500)).replace('FONT600', font(600));
const runtime = buildSync({ entryPoints: [r('src/core/browser.ts')], bundle: true, format: 'iife', globalName: 'Articon', minify: true, write: false }).outputFiles[0].text;
const data = JSON.parse(fs.readFileSync(r('out/gallery-data.json'), 'utf8'));
const slim = { categories: data.categories, icons: data.icons.map((i: any) => ({ def: i.def, meta: { displayName: i.meta.displayName, component: i.meta.component, categories: i.meta.categories, aliases: i.meta.aliases, family: i.meta.family, tags: i.meta.tags, source: i.meta.source } })) };
const app = buildSync({ entryPoints: [r('gallery/app.js')], minify: true, write: false, target: 'es2020' }).outputFiles[0].text;
const html = fs.readFileSync(r('gallery/template.html'), 'utf8')
  .replace('/*CSS*/', () => css)
  .replace('/*RUNTIME*/', () => runtime.replace(/<\/script/g, '<\\/script'))
  .replace('/*DATA*/', () => JSON.stringify(slim).replace(/</g, '\\u003c'))
  .replace('/*APP*/', () => app.replace(/<\/script/g, '<\\/script'));
fs.mkdirSync(r('gallery/dist'), { recursive: true });
fs.writeFileSync(r('gallery/dist/index.html'), html);
console.log('gallery', (html.length / 1024).toFixed(0), 'KB');
