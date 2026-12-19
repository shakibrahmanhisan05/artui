// AC-S34-2/3 (icons part): counts come from the data; same input → same registryVersion; scorer puts exact names first.
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { searchIcons } from '../src/search.ts';
import type { IconRecord, RegistryMeta } from '../src/types.ts';

const PKG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(PKG, 'out');
const build = () => execFileSync(process.execPath, ['--import', 'tsx', 'src/build.ts'], { cwd: PKG, encoding: 'utf8' });
const meta = () => JSON.parse(readFileSync(path.join(OUT, 'meta.json'), 'utf8')) as RegistryMeta;

describe('registry build', () => {
  it('is deterministic (same input → same registryVersion)', { timeout: 60_000 }, () => {
    build();
    const a = meta().registryVersion;
    build();
    expect(meta().registryVersion).toBe(a);
    expect(a).toMatch(/^\d+\.\d+\.\d+\+[0-9a-f]{8}$/);
  });
  it('meta.json icon count equals the icon files and the Articon manifest', () => {
    const files = readdirSync(path.join(OUT, 'icons')).filter((f) => f.endsWith('.json') && f !== 'index.json' && f !== 'categories.json');
    const manifest = JSON.parse(readFileSync(path.resolve(PKG, '../articon/dist-data/manifest.json'), 'utf8'));
    expect(meta().counts.icons).toBe(files.length);
    expect(meta().counts.icons).toBe(Object.keys(manifest).length);
    expect(readdirSync(path.join(OUT, 'svg')).length).toBe(files.length * 5);
  });
  it('SVG copies are byte-equal to the package files', () => {
    expect(readFileSync(path.join(OUT, 'svg/bell-solid.svg'))).toEqual(readFileSync(path.resolve(PKG, '../articon/svg/solid/bell.svg')));
  });
  it('scorer: "bell" ranks bell first', () => {
    const icons = JSON.parse(readFileSync(path.join(OUT, 'icons/index.json'), 'utf8')) as IconRecord[];
    expect(searchIcons('bell', icons)[0]?.record.name).toBe('bell');
    expect(searchIcons('Bell Ring', icons)[0]?.record.name).toBe('bell-ring');
  });
});
