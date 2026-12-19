// Contact sheets per catalogue category at 16/24/32 px (outline) + 24 px solid & duotone, light and dark.
import fs from 'node:fs';
import path from 'node:path';
import { renderSVG } from '../src/core/render';
import { ICONS, CATEGORIES } from '../src/generated/registry';
const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'qa/contact-sheets');
fs.mkdirSync(OUT, { recursive: true });
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'out/gallery-data.json'), 'utf8'));
const defs = new Map<string, any>(data.icons.map((i: any) => [i.def.name, i.def]));
let uid = 0;
const pages: string[] = [];
for (const c of CATEGORIES) {
  const icons = ICONS.filter((i) => i.categories.includes(c.n));
  const cell = (n: string) => {
    const d = defs.get(n);
    const r = (o: any) => renderSVG(d, { ...o, uid: 'u' + uid++ });
    return `<div class=c><div class=r>${r({ size: 16 })}${r({ size: 24 })}${r({ size: 32 })}</div><div class=r>${r({ size: 24, variant: 'solid' })}${r({ size: 24, variant: 'duotone' })}<span class=dk>${r({ size: 24 })}</span></div><div class=n>${n}</div></div>`;
  };
  const html = `<!doctype html><meta charset=utf-8><style>body{margin:0;padding:16px;font:11px system-ui;color:#16181d;background:#fff}h1{font-size:14px;margin:0 0 10px}.g{display:grid;grid-template-columns:repeat(10,1fr);gap:0}.c{border:1px solid #eee;padding:8px 2px 4px;text-align:center}.r{display:flex;gap:6px;justify-content:center;align-items:flex-end;margin-bottom:4px}.dk{background:#16181d;color:#f3f4f6;border-radius:4px;padding:1px;display:inline-flex}.n{color:#666;font-size:9.5px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}</style><h1>${c.n}. ${c.title} — ${icons.length} icons · 16 / 24 / 32 px outline · 24 px solid, duotone, dark</h1><div class=g>${icons.map((i) => cell(i.name)).join('')}</div>`;
  const file = path.join(OUT, `${String(c.n).padStart(2, '0')}-${c.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '')}.html`);
  fs.writeFileSync(file, html);
  pages.push(file);
}
fs.writeFileSync(path.join(OUT, 'pages.json'), JSON.stringify(pages));
console.log('sheets', pages.length);
