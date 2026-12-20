// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(import.meta.dirname, '..');
const built = fs.existsSync(path.join(ROOT, 'dist/element.js'));

async function renders(name: string) {
  const el = document.createElement('articon-icon');
  el.setAttribute('name', name);
  el.setAttribute('variant', 'solid');
  document.body.appendChild(el);
  await vi.waitFor(() => expect(el.querySelector('svg')).not.toBeNull(), { timeout: 4000 });
  return el;
}

describe('<articon-icon> self-registering entry (src/element.ts)', () => {
  it('defines the tag on import and renders bell', async () => {
    vi.resetModules();
    await import('../src/element');
    expect(customElements.get('articon-icon')).toBeDefined();
    const el = await renders('bell');
    const svg = el.querySelector('svg')!;
    expect(svg.getAttribute('data-ac')).toBe('bell');
    expect(svg.getAttribute('data-variant')).toBe('solid');
    expect(svg.getAttribute('aria-hidden')).toBe('true'); // no label: decorative
    el.remove();
  });
  it('resolves aliases and renders nothing for an unknown name', async () => {
    await import('../src/element');
    const el = await renders('home'); // alias of house
    expect(el.querySelector('svg')!.getAttribute('data-ac')).toBe('house');
    el.remove();
    const none = document.createElement('articon-icon');
    none.setAttribute('name', 'not-an-icon');
    document.body.appendChild(none);
    await new Promise((r) => setTimeout(r, 50));
    expect(none.querySelector('svg')).toBeNull();
    none.remove();
  });
  it('is safe to import twice and never redefines the tag', async () => {
    await import('../src/element');
    const ctor = customElements.get('articon-icon');
    vi.resetModules();
    await expect(import('../src/element')).resolves.toBeDefined();
    expect(customElements.get('articon-icon')).toBe(ctor);
  });
  it('does nothing without customElements (SSR-safe)', async () => {
    const saved = Object.getOwnPropertyDescriptor(globalThis, 'customElements')!;
    Object.defineProperty(globalThis, 'customElements', { value: undefined, configurable: true });
    try {
      vi.resetModules();
      await expect(import('../src/element')).resolves.toBeDefined();
    } finally {
      Object.defineProperty(globalThis, 'customElements', saved);
    }
  });
});

(built ? describe : describe.skip)('dist/element.js (what jsDelivr serves)', () => {
  it('uses only relative .js specifiers, so it resolves from any base URL', () => {
    const src = fs.readFileSync(path.join(ROOT, 'dist/element.js'), 'utf8');
    const specs = [...src.matchAll(/(?:from\s+|import\()['"]([^'"]+)['"]/g)].map((m) => m[1]);
    expect(specs.length).toBeGreaterThan(0);
    for (const s of specs) expect(s, s).toMatch(/^\.{1,2}\/.+\.js$/);
    const loaders = fs.readFileSync(path.join(ROOT, 'dist/generated/loaders.js'), 'utf8');
    expect(loaders).toMatch(/import\('\.\/icons\/bell\.js'\)/);
  });
  it('registers the tag and renders bell from the built file', async () => {
    customElements.get('articon-icon') ?? (await import(pathToFileURL(path.join(ROOT, 'dist/element.js')).href));
    expect(customElements.get('articon-icon')).toBeDefined();
    const el = await renders('bell');
    expect(el.querySelector('svg')!.getAttribute('data-ac')).toBe('bell');
    el.remove();
  });
});
