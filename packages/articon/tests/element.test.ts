// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';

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
