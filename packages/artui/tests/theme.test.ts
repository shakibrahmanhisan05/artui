import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { resolveTheme, themeToCSS, validateTheme, importTheme, exportTheme, deriveRoles, contrast, STYLE_PACK_NAMES, RECIPES, PALETTES, withPalette, getPalette, mergeConfig, PERSONALITIES, resolveMotion, springEasing, onColor, ensureContrast } from '../src';

describe('theme engine', () => {
  it('passes every contrast check for all 68 curated palettes × style packs × modes', () => {
    let total = 0; const fails: string[] = [];
    for (const p of PALETTES) for (const style of STYLE_PACK_NAMES) for (const mode of ['light', 'dark'] as const) {
      const t = resolveTheme(withPalette({ style }, p.slug, { mode }));
      const name = p.slug;
      for (const c of t.contrast) { total++; if (!c.pass) fails.push(`${name}/${style}/${mode}: ${c.label} ${c.ratio.toFixed(2)} < ${c.target}`); }
    }
    expect(total).toBeGreaterThan(40000);
    expect(fails).toEqual([]);
  });
  it('keeps every curated palette exact in its native mode', () => {
    expect(PALETTES).toHaveLength(68);
    const drift: string[] = [];
    for (const p of PALETTES) {
      const t = resolveTheme(withPalette({}, p.slug));
      const r = t.roles[p.mode], c = p.colors;
      const same = (a: string, b: string, role: string) => { if (a.toLowerCase() !== b.toLowerCase()) drift.push(`${p.slug} ${role}: ${b} → ${a}`); };
      same(r.canvas, c.bg, 'bg'); same(r.surface, c.surface, 'surface'); same(r.text, c.text, 'text'); same(r.textMuted, c.muted, 'muted');
      same(r.border, c.border, 'border'); same(r.brand, c.primary, 'primary'); same(r.borderStrong, c.border_strong, 'border-strong'); same(r.selection, c.selection, 'selection');
    }
    expect(drift).toEqual([]);
  });
  it('pairs light and dark palettes, and derives the other mode when no pair is listed', () => {
    const t = withPalette({}, 'cloud-dancer-persimmon');
    expect(t.mode).toBe('light');
    expect(t.darkPalette?.canvas).toBe(getPalette('plum-noir-wasabi')!.colors.bg);
    const d = withPalette({}, 'clubroom-noir-gold');
    expect(d.mode).toBe('dark');
    expect(d.palette?.canvas).toBe(getPalette('champagne-charcoal')!.colors.bg);
    const solo = withPalette({}, 'swiss-grid');
    expect(solo.darkPalette).toBeUndefined();
    expect(resolveTheme({ ...solo, mode: 'dark' }).contrast.every((c: any) => c.pass)).toBe(true);
  });
  it('a theme can name a palette with paletteId alone', () => {
    const m = mergeConfig({ paletteId: 'eid-emerald-gold' });
    expect(m.palette.brand).toBe('#C9A227');
    expect(validateTheme({ paletteId: 'eid-emerald-gold' }).ok).toBe(true);
    expect(validateTheme({ paletteId: 'not-a-palette' }).ok).toBe(false);
  });
  it('every website recipe resolves with passing contrast and a silent policy where required', () => {
    for (const r of RECIPES) {
      const t = resolveTheme(r.theme);
      expect(t.contrast.every((c: any) => c.pass), r.id).toBe(true);
      if (['healthcare-booking', 'university-portal', 'corporate-institutional'].includes(r.id)) expect(r.theme.sound?.policy, r.id).not.toBe('optional');
    }
  });
  it('handles white and black brands with an outline and readable foreground', () => {
    const w = resolveTheme({ palette: { brand: '#ffffff' }, mode: 'light' });
    expect(w.light['--aui-brand-outline']).not.toBe('transparent');
    expect(contrast(w.roles.light.brand, w.roles.light.brandFg)).toBeGreaterThanOrEqual(4.5);
    const b = resolveTheme({ palette: { brand: '#000000' }, mode: 'dark' });
    expect(contrast(b.roles.dark.brandFg, b.roles.dark.brand)).toBeGreaterThanOrEqual(4.5);
  });
  it('derives hover/pressed/subtle and a focus ring ≥ 3:1', () => {
    const { roles } = deriveRoles({ brand: '#39ff14' }, 'light');
    expect(roles.brandHover).not.toBe(roles.brand);
    expect(roles.brandPressed).not.toBe(roles.brandHover);
    expect(contrast(roles.focusRing, roles.canvas)).toBeGreaterThanOrEqual(3);
  });
  it('system mode emits a prefers-color-scheme block; light/dark do not', () => {
    const t = resolveTheme({ paletteId: 'cloud-dancer-persimmon', mode: 'system' });
    expect(t.attrs['data-aui-mode']).toBe('system');
    const css = themeToCSS(t, '.x');
    expect(css).toContain('prefers-color-scheme: dark');
    expect(themeToCSS(resolveTheme({ paletteId: 'cloud-dancer-persimmon', mode: 'light' }), '.x')).not.toContain('prefers-color-scheme');
  });
  it('validates, exports and imports configs', () => {
    expect(validateTheme({ palette: { brand: 'nope' } }).ok).toBe(false);
    expect(validateTheme({ palette: { brand: '#123456' }, style: 'nonexistent' }).ok).toBe(false);
    expect(validateTheme({ palette: { brand: '#123456' }, overrides: { color: 'red' } }).ok).toBe(false);
    const json = exportTheme({ palette: { brand: '#123456' }, style: 'editorial', mode: 'dark' });
    const back = importTheme(json);
    expect(back.ok).toBe(true);
    expect(back.config?.style).toBe('editorial');
    expect(importTheme('{bad json').ok).toBe(false);
  });
  it('colour helpers keep text readable', () => {
    expect(contrast(onColor('#ffe066'), '#ffe066')).toBeGreaterThanOrEqual(4.5);
    expect(contrast(ensureContrast('#9aa0a6', '#ffffff', 4.5), '#ffffff')).toBeGreaterThanOrEqual(4.5);
  });
});

describe('motion tokens', () => {
  it('stay inside the documented ranges for every personality', () => {
    for (const [n, p] of Object.entries(PERSONALITIES)) {
      const m = resolveMotion(n as any, 'standard', 1);
      expect(m.durations.press, n).toBeGreaterThanOrEqual(70); expect(m.durations.press, n).toBeLessThanOrEqual(160);
      expect(m.durations.micro, n).toBeGreaterThanOrEqual(100); expect(m.durations.micro, n).toBeLessThanOrEqual(220);
      expect(m.durations.control, n).toBeGreaterThanOrEqual(160); expect(m.durations.control, n).toBeLessThanOrEqual(280);
      expect(m.durations.menu, n).toBeGreaterThanOrEqual(160); expect(m.durations.menu, n).toBeLessThanOrEqual(300);
      expect(m.durations.dialog, n).toBeGreaterThanOrEqual(200); expect(m.durations.dialog, n).toBeLessThanOrEqual(380);
      expect(m.durations.spatial, n).toBeGreaterThanOrEqual(250); expect(m.durations.spatial, n).toBeLessThanOrEqual(500);
      expect(m.durations.exit, n).toBeLessThan(m.durations.dialog);
      expect(p).toBeTruthy();
    }
  });
  it('clamps duration scale and samples springs into CSS linear()', () => {
    expect(resolveMotion('calm', 'standard', 10).durations.control).toBe(resolveMotion('calm', 'standard', 2).durations.control);
    expect(springEasing({ stiffness: 300, damping: 24 }).css).toMatch(/^linear\(/);
  });
  it('base CSS zeroes spatial motion under reduced/none and honours prefers-reduced-motion only for auto', () => {
    const css = fs.readFileSync('src/styles/base.css', 'utf8');
    expect(css).toMatch(/data-aui-motion='reduced'\][^{]*\{[^}]*--aui-d-spatial: 0ms/);
    expect(css).toMatch(/prefers-reduced-motion: reduce\)\s*\{\s*\.aui-root\[data-aui-motion='auto'\]/);
    expect(css).toMatch(/data-aui-motion='none'\][^{]*\{[^}]*--aui-d-micro: 0ms/);
  });
});

describe('stylesheet lint', () => {
  it('has no hard-coded colours in component styles (tokens only)', () => {
    const offenders: string[] = [];
    for (const f of fs.readdirSync('src/styles')) {
      const css = fs.readFileSync(`src/styles/${f}`, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
      css.split('\n').forEach((line, i) => {
        const l = line.replace(/forced-colors[^)]*\)/g, '').replace(/\b(Highlight|CanvasText|Canvas|currentColor|transparent)\b/g, '')
          .replace(/\boklch\(from var\(/g, ''); // a shade worked out from a token is still a token's colour
        if (/#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(|\boklch\(|\b(white|black|red|blue|green|gray|grey|orange|yellow|purple|pink)\b(?![-\w])/.test(l)) offenders.push(`${f}:${i + 1}: ${line.trim().slice(0, 100)}`);
      });
    }
    expect(offenders).toEqual([]);
  });
  it('every var(--aui-*) used in CSS is emitted by the theme or defined locally', () => {
    const t = resolveTheme({ paletteId: 'cloud-dancer-persimmon' });
    const known = new Set([...Object.keys(t.shared), ...Object.keys(t.light)]);
    const css = fs.readdirSync('src/styles').map((f) => fs.readFileSync(`src/styles/${f}`, 'utf8')).join('\n');
    const local = new Set([...css.matchAll(/(--aui-[\w-]+)\s*:/g)].map((m) => m[1]));
    const used = new Set([...css.matchAll(/var\((--aui-[\w-]+)/g)].map((m) => m[1]));
    const missing = [...used].filter((v) => !known.has(v) && !local.has(v));
    expect(missing).toEqual([]);
  });
});
