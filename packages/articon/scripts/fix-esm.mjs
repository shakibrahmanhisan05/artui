// Add explicit .js extensions to relative imports in dist so it runs in plain Node ESM too.
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve('dist');
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
let n = 0;
for (const f of walk(root)) {
  if (!f.endsWith('.js') && !f.endsWith('.d.ts')) continue;
  const src = fs.readFileSync(f, 'utf8');
  const out = src.replace(/(from\s+|import\()(['"])(\.{1,2}\/[^'"]+)\2/g, (m, pre, q, spec) => {
    if (/\.(js|json)$/.test(spec)) return m;
    const abs = path.resolve(path.dirname(f), spec);
    const target = fs.existsSync(abs + '.js') || fs.existsSync(abs + '.d.ts') ? spec + '.js' : fs.existsSync(path.join(abs, 'index.js')) ? spec + '/index.js' : spec + '.js';
    n++;
    return `${pre}${q}${target}${q}`;
  });
  if (out !== src) fs.writeFileSync(f, out);
}
console.log('rewrote', n, 'specifiers');
