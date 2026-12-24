#!/usr/bin/env node
// Site lint without extra dependencies. ADR-03 / CLAUDE.md §6: no hex colours in site CSS — colours come from
// --aui-* tokens. Checks apps/web/src/**/*.css and <style> blocks in .astro files.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = 'apps/web/src';
const HEX = /#[0-9a-fA-F]{3,8}\b/g;
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
// The theme's tracking tokens are allowed: they are 0em in Bangla themes, and ArtUI's base layer forces `normal !important`
// on every :lang(bn) element (packages/artui/src/styles/base.css), so they never reach Bangla text (v2 type, PRESS-IT.md §4.2).
const SPACED = /letter-spacing\s*:(?!\s*(?:0(?:px|em|rem)?\s*(?:[;}!]|$)|normal\b|(?:calc\(\s*)?var\(--aui-tracking-(?:display|ui)\)))/;
const bad = [];
const spaced = [];
for (const file of walk(ROOT)) {
  let css = '';
  if (file.endsWith('.css')) css = readFileSync(file, 'utf8');
  else if (file.endsWith('.astro')) css = [...readFileSync(file, 'utf8').matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
  else continue;
  css = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const [i, line] of css.split('\n').entries()) {
    HEX.lastIndex = 0;
    if (HEX.test(line)) bad.push(`${file}:${i + 1}: ${line.trim()}`);
    if (SPACED.test(line)) spaced.push(`${file}:${i + 1}: ${line.trim()}`);
  }
}
if (bad.length) {
  console.error(`::error::Hex colour in site CSS (use --aui-* tokens):\n${bad.join('\n')}`);
  process.exit(1);
}

// AC-S21-1: Bangla text is never letter-spaced. The same classes style English and Bangla pages, so no site rule sets a
// fixed value (only the theme's tracking tokens, above).
if (spaced.length) {
  console.error(`::error::letter-spacing in site CSS (it breaks Bangla text):\n${spaced.join('\n')}`);
  process.exit(1);
}

// site.css and the page groups beside it: every class rule sits inside `@layer site` (ADR-03 layer order). A rule appended after the layer's
// closing brace can land in a trailing @media block and silently apply only there (PHASE 8: /agents, /docs and
// /draw were unstyled unless reduced motion was on).
for (const name of ['site.css', 'library.css', 'landing.css', 'forms.css', 'templates.css', 'template-preview.css', 'keys.css', 'chrome.css', 'docs.css', 'draw.css', 'home.css', 'brand.css', 'brand-keys.css']) {
  const file = join(ROOT, 'styles', name);
  const site = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const outside = [];
  let depth = 0;
  let start = 0;
  let prev = 0; // end of the previous top-level statement or block
  for (let i = 0; i < site.length; i++) {
    const c = site[i];
    if (c === ';' && depth === 0) prev = i + 1;
    if (c === '{' && depth++ === 0) start = i;
    if (c === '}' && --depth === 0) {
      const head = site.slice(prev, start).trim();
      if (head !== '@layer site' && /(^|[\s,{}])\.[a-z]/i.test(site.slice(start, i))) outside.push(head);
      prev = i + 1;
    }
  }
  if (depth !== 0) outside.push(`unbalanced braces (depth ${depth} at end of file)`);
  if (outside.length) {
    console.error(`::error::${file}: class rules outside @layer site:\n  ${outside.join('\n  ')}`);
    process.exit(1);
  }
}
console.log('lint: OK (no hex colours or letter-spacing in site CSS; all its classes inside @layer site)');
