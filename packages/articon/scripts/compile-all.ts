import fs from 'node:fs';
import '../src/defs/index';
import { registry } from '../src/author/kit';
import { compileIcon } from '../src/author/compile';
const out: any[] = [];
const errors: string[] = [];
for (const a of registry().values()) {
  try { out.push(compileIcon(a)); } catch (e: any) { errors.push(e.message); }
}
fs.mkdirSync('out', { recursive: true });
fs.writeFileSync('out/defs.json', JSON.stringify(out));
const meta = [...registry().values()].map((a) => ({ name: a.name, family: a.family, tags: a.tags }));
fs.writeFileSync('out/authored-meta.json', JSON.stringify(meta));
console.log('compiled', out.length, 'errors', errors.length);
if (errors.length) { console.log(errors.join('\n')); process.exit(1); }
