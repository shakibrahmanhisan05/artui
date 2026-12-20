// ENHANCE-ARTUI §7: ArtUI's built-in PALETTES and @tarunno/artui-palettes (packages/palettes/palettes.json) must never drift.
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { PALETTES } from '../src';

const pkgDir = path.resolve(__dirname, '../../palettes');
const read = (f: string) => fs.readFileSync(path.join(pkgDir, f), 'utf8');
const json = Object.values(JSON.parse(read('palettes.json'))) as any[];

describe('built-in PALETTES vs @tarunno/artui-palettes', () => {
  it('has the same 68 palettes in the same order', () => {
    expect(json.length).toBe(68);
    expect(PALETTES.map((p) => p.slug)).toEqual(json.map((p) => p.slug));
  });
  it.each(PALETTES.map((p) => [p.slug, p] as const))('%s: name, category, mode, copy, colours and contrast match', (slug, p) => {
    const q = json.find((x) => x.slug === slug);
    expect(q, `${slug} missing from palettes.json`).toBeTruthy();
    expect({ rank: p.rank, name: p.name, category: p.category, mode: p.mode, vibe: p.vibe, best_for: p.bestFor }).toEqual({ rank: q.rank, name: q.name, category: q.category, mode: q.mode, vibe: q.vibe, best_for: q.best_for });
    expect(p.colors).toEqual(q.colors);
    expect(p.contrast).toEqual({ text: q.contrast.text_on_bg, muted: q.contrast.muted_on_bg, primary: q.contrast.primary_on_bg, onPrimary: q.contrast.on_primary });
  });
  it('palettes.css carries every built-in colour', () => {
    const css = read('palettes.css');
    for (const p of PALETTES) {
      const block = css.slice(css.indexOf(`[data-palette="${p.slug}"]`));
      for (const [role, hex] of Object.entries(p.colors)) expect(block, `${p.slug} --color-${role}`).toContain(`--color-${role.replace(/_/g, '-')}: ${hex};`);
    }
  });
  it('the catalogue copy of palettes.json is byte-identical to the package copy', () => {
    expect(fs.readFileSync(path.resolve(__dirname, '../catalogue/palettes/palettes.json'), 'utf8')).toBe(read('palettes.json'));
  });
});
