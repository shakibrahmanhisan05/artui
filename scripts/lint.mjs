#!/usr/bin/env node
// Site lint without extra dependencies. ADR-03 / CLAUDE.md §6: no hex colours in site CSS — colours come from
// --aui-* tokens. Checks apps/web/src/**/*.css and <style> blocks in .astro files.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = 'apps/web/src';
const HEX = /#[0-9a-fA-F]{3,8}\b/g;
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const bad = [];
for (const file of walk(ROOT)) {
  let css = '';
  if (file.endsWith('.css')) css = readFileSync(file, 'utf8');
  else if (file.endsWith('.astro')) css = [...readFileSync(file, 'utf8').matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
  else continue;
  css = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const [i, line] of css.split('\n').entries()) if (HEX.test(line)) bad.push(`${file}:${i + 1}: ${line.trim()}`);
}
if (bad.length) {
  console.error(`::error::Hex colour in site CSS (use --aui-* tokens):\n${bad.join('\n')}`);
  process.exit(1);
}
console.log('lint: OK (no hex colours in site CSS)');
