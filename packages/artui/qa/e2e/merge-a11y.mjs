// Merges the axe chunks that a11y.spec.ts and rtl.spec.ts write (qa/out/a11y/<mode>-NN.json, { route: violations[] })
// into qa/out/a11y.json ({ ruleId: { impact, routes, ex } }), the file scripts/build-registry.ts reads for each item's
// axe status. Run after the Playwright run: `node qa/e2e/merge-a11y.mjs`. Light and dark both count: a route that
// fails in either mode is listed (once) under each rule it breaks.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const dir = path.join(root, 'qa/out/a11y');
if (!fs.existsSync(dir)) { console.error('merge-a11y: no qa/out/a11y; run the a11y spec first'); process.exit(1); }
const files = fs.readdirSync(dir).filter((f) => /^(light|dark)-\d+\.json$/.test(f)).sort();
const out = {};
let routes = 0;
for (const f of files) {
  const mode = f.split('-')[0];
  const found = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  for (const [route, vs] of Object.entries(found)) {
    routes++;
    for (const v of vs) {
      const o = (out[v.id] ??= { impact: v.impact, routes: [], ex: v.targets?.[0] ?? '' });
      if (!o.routes.includes(route)) o.routes.push(route);
      (o.modes ??= {})[mode] = (o.modes[mode] ?? 0) + 1;
    }
  }
}
fs.writeFileSync(path.join(root, 'qa/out/a11y.json'), JSON.stringify(out, null, 1));
console.log(`merge-a11y: ${files.length} chunk files, ${Object.keys(out).length} rules, ${routes} route results with violations -> qa/out/a11y.json`);
