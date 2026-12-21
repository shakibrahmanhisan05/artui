// @vitest-environment jsdom
// The built file that jsDelivr serves. It lives in its own file so nothing else registers <articon-icon> first:
// in the same file as the src/element.ts test the tag was already defined and dist/element.js was never loaded.
import { describe, it, expect, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(import.meta.dirname, '..');
const built = fs.existsSync(path.join(ROOT, 'dist/element.js'));

(built ? describe : describe.skip)('dist/element.js (what jsDelivr serves)', () => {
  it('uses only relative .js specifiers, so it resolves from any base URL', () => {
    const src = fs.readFileSync(path.join(ROOT, 'dist/element.js'), 'utf8');
    const specs = [...src.matchAll(/(?:from\s+|import\()['"]([^'"]+)['"]/g)].map((m) => m[1]);
    expect(specs.length).toBeGreaterThan(0);
    for (const s of specs) expect(s, s).toMatch(/^\.{1,2}\/.+\.js$/);
    const loaders = fs.readFileSync(path.join(ROOT, 'dist/generated/loaders.js'), 'utf8');
    expect(loaders).toMatch(/import\('\.\/icons\/bell\.js'\)/);
  });

  it('importing the built file is what registers the tag, and it renders bell', async () => {
    expect(customElements.get('articon-icon'), 'nothing else may have registered the tag yet').toBeUndefined();
    await import(/* @vite-ignore */ pathToFileURL(path.join(ROOT, 'dist/element.js')).href);
    expect(customElements.get('articon-icon')).toBeDefined();
    const el = document.createElement('articon-icon');
    el.setAttribute('name', 'bell');
    el.setAttribute('variant', 'solid');
    document.body.appendChild(el);
    await vi.waitFor(() => expect(el.querySelector('svg')).not.toBeNull(), { timeout: 4000 });
    expect(el.querySelector('svg')!.getAttribute('data-ac')).toBe('bell');
    el.remove();
  });
});
