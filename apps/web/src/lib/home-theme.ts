// Theme Lab teaser (S-02): puts a palette and a style pack on the sample components. Loaded on the first change.
import { DEFAULTS, encodeShare, type LabState } from 'registry/theme-state';
import { toConfig } from 'registry/theme';
import { resolveTheme } from '@tarunno/artui/core/theme/resolve';

export function applyStack(root: HTMLElement, palette: string, mode: 'light' | 'dark', pack: string): string {
  const state: LabState = { ...DEFAULTS, palette, mode, pack: pack as LabState['pack'] };
  const r = resolveTheme(toConfig(state));
  const id = root.dataset.auiTheme!;
  // ThemeRoot's own <style>, so every token of the old theme goes with it.
  root.querySelector('style')!.textContent = `[data-aui-theme="${id}"]{${Object.entries({ ...r.shared, ...r[mode] }).map(([k, v]) => `${k}:${v}`).join(';')}}`;
  for (const [k, v] of Object.entries(r.attrs)) root.setAttribute(k, v);
  return `/theme-lab?t=${encodeShare(state)}`; // "Open Theme Lab" continues from here
}
