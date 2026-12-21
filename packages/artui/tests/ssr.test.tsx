// Every gallery demo and every showcase renders on the server and hydrates without mismatches.
import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { hydrateRoot } from 'react-dom/client';
import { act } from 'react';
import * as A from '../src';
import { DEMOS } from '../gallery/demos';
import { SHOWCASES } from '../gallery/app';

const theme: A.ThemeConfig = { paletteId: 'cloud-dancer-persimmon', style: 'clean-minimal' };
async function ssrAndHydrate(node: React.ReactNode) {
  const tree = <A.ThemeRoot theme={theme}>{node}</A.ThemeRoot>;
  const html = renderToString(tree);
  const el = document.createElement('div'); el.innerHTML = html; document.body.appendChild(el);
  const errors: string[] = [];
  let root!: ReturnType<typeof hydrateRoot>;
  await act(async () => { root = hydrateRoot(el, tree, { onRecoverableError: (e: any) => errors.push(String(e?.message ?? e).slice(0, 200)) }); });
  // Unmount, or exit and close timers still running after the last test call setState once jsdom's window is gone.
  await act(async () => root.unmount());
  el.remove();
  return { html, errors };
}
describe('SSR + hydration', () => {
  it('renders and hydrates every demo', async () => {
    const failures: string[] = [];
    for (const [name, d] of Object.entries(DEMOS)) {
      try { const { html, errors } = await ssrAndHydrate(d.render()); if (!html.includes('aui-root')) failures.push(`${name}: empty`); if (errors.length) failures.push(`${name}: ${errors[0]}`); }
      catch (e) { failures.push(`${name}: threw ${(e as Error).message.slice(0, 160)}`); }
    }
    expect(failures).toEqual([]);
  }, 180000);
  it('renders and hydrates every showcase', async () => {
    const failures: string[] = [];
    for (const s of SHOWCASES) { try { const { errors } = await ssrAndHydrate(s.render()); if (errors.length) failures.push(`${s.id}: ${errors[0]}`); } catch (e) { failures.push(`${s.id}: threw ${(e as Error).message.slice(0, 160)}`); } }
    expect(failures).toEqual([]);
  }, 120000);
  it('server output contains no AudioContext and scoped theme CSS', () => {
    const html = renderToString(<A.ThemeRoot theme={{ ...theme, mode: 'system' }}><A.Button>x</A.Button></A.ThemeRoot>);
    expect(html).toContain('prefers-color-scheme');
    expect(A.soundState().created).toBe(false);
  });
});
