// @vitest-environment node
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { resolveName, loadIcon, ICON_NAMES, ALIASES } from '../src/generated/loaders';
import { ICONS, CATEGORIES } from '../src/generated/registry';

const cat = JSON.parse(fs.readFileSync(new URL('../catalogue/parsed.json', import.meta.url), 'utf8'));

describe('registry & catalogue coverage', () => {
  it('every one of the catalogue names resolves to a drawn icon', () => {
    const missing = cat.rows.filter((r: any) => !resolveName(r.name));
    expect(missing).toEqual([]);
  });
  it('covers all 23 categories and every icon has a typed record', () => {
    expect(CATEGORIES.length).toBe(23);
    expect(ICONS.length).toBe(ICON_NAMES.length);
    for (const c of CATEGORIES) expect(ICONS.some((i) => i.categories.includes(c.n))).toBe(true);
  });
  it('lazy-loads by canonical name or legacy alias', async () => {
    expect((await loadIcon('alert-triangle'))!.name).toBe('triangle-exclamation-point');
    expect((await loadIcon('home'))!.name).toBe('house');
    expect(await loadIcon('definitely-not-an-icon')).toBeNull();
    expect(Object.keys(ALIASES).length).toBeGreaterThan(40);
  });
});
