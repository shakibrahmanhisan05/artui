// What an app pays for a few imports. The site ships Button, SegmentedControl, SiteHeader and SiteFooter as islands and resolves
// its theme on the server, so none of the theme engine, the 68 palettes or the form fields may end up in that bundle.
// Runs against dist/esm (what consumers get), so build first: `pnpm --filter @tarunno/artui build:lib`.
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = path.resolve(__dirname, '..');
const have = fs.existsSync(path.join(root, 'dist/esm/index.js'));

// esbuild refuses to load inside the jsdom test environment, so bundle in a child process.
const BUNDLER = `
import path from 'node:path'; import zlib from 'node:zlib'; import * as esbuild from 'esbuild';
const root = process.argv[1]; const src = process.argv[2];
const r = await esbuild.build({ stdin: { contents: src, resolveDir: root, loader: 'js' }, bundle: true, write: false, minify: true, format: 'esm', platform: 'browser', treeShaking: true, metafile: true,
  external: ['react', 'react-dom', 'react/jsx-runtime', 'react-dom/client', '@tarunno/articon', '@tarunno/articon/*'], alias: { '@tarunno/artui': path.join(root, 'dist/esm/index.js') }, logLevel: 'silent' });
const out = r.outputFiles[0].contents;
console.log(JSON.stringify({ gzip: zlib.gzipSync(out, { level: 9 }).length, inputs: Object.keys(r.metafile.outputs[Object.keys(r.metafile.outputs)[0]].inputs).map((f) => f.replace(/\\\\/g, '/')), bytes: Object.fromEntries(Object.entries(r.metafile.outputs[Object.keys(r.metafile.outputs)[0]].inputs).map(([f, v]) => [f.replace(/\\\\/g, '/'), v.bytesInOutput])), code: Buffer.from(out).toString() }));
`;
function bundle(src: string): { gzip: number; inputs: string[]; bytes: Record<string, number>; code: string } {
  return JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', BUNDLER, root, src], { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }));
}

describe('tree-shaking of dist/esm', () => {
  it('exists (run `pnpm --filter @tarunno/artui build:lib` first)', () => expect(have).toBe(true));
  if (!have) return;

  it('a site header, footer, Button and SegmentedControl stay under 25 KB gzip and skip the theme engine', () => {
    const b = bundle(`import { SiteHeader, SiteFooter, Button, SegmentedControl } from '@tarunno/artui'; console.log(SiteHeader, SiteFooter, Button, SegmentedControl);`);
    expect(b.gzip).toBeLessThan(25 * 1024);
    for (const heavy of ['core/theme/palettes', 'core/theme/packs', 'core/theme/resolve', 'core/theme/derive', 'react/theme-root']) {
      expect(b.inputs.some((f) => f.includes(`dist/esm/${heavy}.js`)), `${heavy} must not be pulled in by the header`).toBe(false);
    }
  });

  it('does not keep form fields alive that nothing imports (forwardRef factories are annotated pure)', () => {
    const b = bundle(`import { SegmentedControl } from '@tarunno/artui'; console.log(SegmentedControl);`);
    const forms = Object.entries(b.bytes).find(([f]) => f.endsWith('dist/esm/components/forms.js'))?.[1] ?? 0;
    expect(forms, 'bytes of forms.js kept for SegmentedControl alone').toBeLessThan(4 * 1024); // the whole module is ~55 KB of source
    expect(b.gzip).toBeLessThan(8 * 1024);
  });

  it('still tree-shakes ThemeRoot out and keeps it importable', () => {
    const without = bundle(`import { Button } from '@tarunno/artui'; console.log(Button);`);
    const withRoot = bundle(`import { Button, ThemeRoot } from '@tarunno/artui'; console.log(Button, ThemeRoot);`);
    expect(without.inputs.some((f) => f.includes('core/theme/palettes'))).toBe(false);
    expect(withRoot.inputs.some((f) => f.includes('core/theme/palettes'))).toBe(true);
    expect(withRoot.gzip).toBeGreaterThan(without.gzip);
  });

  it('keeps the per-family stylesheet names the site imports stable', () => {
    const names = fs.readdirSync(path.join(root, 'dist/styles')).sort();
    expect(names).toEqual(['base', 'charts', 'content', 'controls', 'data', 'domain', 'feedback', 'marketing', 'media', 'more', 'nav', 'overlays', 'pickers', 'press', 'surfaces'].map((n) => `${n}.css`).sort());
  });
});
