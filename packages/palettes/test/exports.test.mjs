import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { loadPalettes, renderAll, writeAll, shadcnVars, contrastRatio, ROLES, root } from '../scripts/lib.mjs';

const palettes = loadPalettes();
const byFile = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

test('palettes.json holds the 68 curated palettes with all 17 roles', () => {
  assert.equal(palettes.length, 68);
  assert.equal(new Set(palettes.map((p) => p.slug)).size, 68);
  assert.deepEqual(palettes.map((p) => p.rank), palettes.map((_, i) => i + 1));
  for (const p of palettes) assert.deepEqual(Object.keys(p.colors).sort(), [...ROLES].sort(), p.slug);
});

test('palettes.css is exactly what palettes.json generates (they cannot drift)', () => {
  const generated = renderAll(palettes).get('all.css').replace(/\r\n/g, '\n').trimEnd();
  assert.equal(byFile('palettes.css').replace(/\r\n/g, '\n').trimEnd(), generated);
});

test('every palette gets css, tailwind, shadcn, tokens and themeconfig files, plus all.*', () => {
  const dist = fs.mkdtempSync(path.join(os.tmpdir(), 'artui-palettes-'));
  try {
    writeAll(palettes, dist);
    for (const p of palettes) for (const f of [`css/${p.slug}.css`, `tailwind/${p.slug}.css`, `shadcn/${p.slug}.css`, `tokens/${p.slug}.json`, `themeconfig/${p.slug}.ts`]) assert.ok(fs.existsSync(path.join(dist, f)), f);
    for (const f of ['all.css', 'all.shadcn.css', 'all.tokens.json', 'all.json', 'all.ts', 'exports.json']) assert.ok(fs.existsSync(path.join(dist, f)), f);
    const exp = JSON.parse(fs.readFileSync(path.join(dist, 'exports.json'), 'utf8'));
    assert.equal(Object.keys(exp).length, 68);
    for (const p of palettes) for (const rel of Object.values(exp[p.slug])) assert.ok(fs.existsSync(path.join(dist, rel.replace(/^dist\//, ''))), rel);
  } finally { fs.rmSync(dist, { recursive: true, force: true }); }
});

test('output is deterministic (two renders are identical)', () => {
  const a = renderAll(palettes), b = renderAll(loadPalettes());
  assert.deepEqual([...a.keys()], [...b.keys()]);
  for (const [k, v] of a) assert.equal(v, b.get(k), k);
});

test('tailwind files define one @theme block with all 17 colour variables', () => {
  for (const [rel, text] of renderAll(palettes)) {
    if (!rel.startsWith('tailwind/')) continue;
    assert.equal((text.match(/@theme \{/g) ?? []).length, 1, rel);
    assert.equal((text.match(/--color-[a-z0-9-]+:/g) ?? []).length, ROLES.length, rel);
  }
});

test('shadcn files carry the standard shadcn variable set in the native mode', () => {
  const need = ['--background', '--foreground', '--card', '--card-foreground', '--popover', '--popover-foreground', '--primary', '--primary-foreground', '--secondary', '--secondary-foreground', '--muted', '--muted-foreground', '--accent', '--accent-foreground', '--destructive', '--border', '--input', '--ring', '--chart-1', '--chart-5', '--sidebar'];
  const files = renderAll(palettes);
  for (const p of palettes) {
    const t = files.get(`shadcn/${p.slug}.css`);
    assert.ok(t.includes(p.mode === 'dark' ? '.dark {' : ':root {'), p.slug);
    for (const v of need) assert.ok(t.includes(`  ${v}: #`), `${p.slug} ${v}`);
  }
});

test('shadcn role pairs keep WCAG AA contrast in every palette', () => {
  for (const p of palettes) {
    const m = Object.fromEntries(shadcnVars(p.colors));
    const text = [['--foreground', '--background'], ['--card-foreground', '--card'], ['--popover-foreground', '--popover'], ['--primary-foreground', '--primary'], ['--secondary-foreground', '--secondary'], ['--muted-foreground', '--muted'], ['--accent-foreground', '--accent'], ['--sidebar-foreground', '--sidebar']];
    for (const [fg, bg] of text) assert.ok(contrastRatio(m[fg], m[bg]) >= 4.5, `${p.slug} ${fg} on ${bg}`);
    for (const [fg, bg] of [['--input', '--background'], ['--ring', '--background']]) assert.ok(contrastRatio(m[fg], m[bg]) >= 3, `${p.slug} ${fg} on ${bg}`);
  }
});

test('design tokens follow the W3C DTCG colour format and match the hex values', () => {
  const files = renderAll(palettes);
  for (const p of palettes) {
    const t = JSON.parse(files.get(`tokens/${p.slug}.json`));
    assert.equal(t.color.$type, 'color');
    for (const r of ROLES) {
      const v = t.color[r.replace(/_/g, '-')].$value;
      assert.equal(v.colorSpace, 'srgb');
      assert.equal(v.components.length, 3);
      assert.ok(v.components.every((c) => c >= 0 && c <= 1));
      assert.equal(v.hex, p.colors[r].toLowerCase());
      const back = '#' + v.components.map((c) => Math.round(c * 255).toString(16).padStart(2, '0')).join('');
      assert.equal(back, p.colors[r].toLowerCase(), `${p.slug} ${r} components round-trip`);
    }
  }
});

test('themeconfig snippets name their own palette', () => {
  const files = renderAll(palettes);
  for (const p of palettes) assert.ok(files.get(`themeconfig/${p.slug}.ts`).includes(`withPalette({}, '${p.slug}')`), p.slug);
});

test('package.json ships the licence, README and the files it exports', () => {
  const pkg = JSON.parse(byFile('package.json'));
  assert.equal(pkg.name, '@tarunno/artui-palettes');
  assert.equal(pkg.license, 'MIT');
  assert.ok(fs.existsSync(path.join(root, 'LICENSE')) && fs.existsSync(path.join(root, 'README.md')));
  const lic = byFile('LICENSE');
  assert.ok(lic.includes('Copyright (c) 2026 The ArtUI authors') && lic.includes('Copyright (c) 2026 Articon contributors'));
  for (const f of ['palettes.json', 'palettes.css', 'COLOR-PALETTES-AI-INSTRUCTIONS.md', 'dist']) assert.ok(pkg.files.includes(f), f);
});
