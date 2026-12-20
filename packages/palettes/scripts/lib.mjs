// Pure rendering of every @tarunno/artui-palettes export from palettes.json. No timestamps, no randomness:
// the same palettes.json always produces byte-identical files (the registry hashes them).
import fs from 'node:fs';
import path from 'node:path';

export const root = path.resolve(import.meta.dirname, '..');

/** The 17 colour roles every palette carries, in the order they are written. */
export const ROLES = ['bg', 'surface', 'surface_raised', 'text', 'muted', 'border', 'border_strong', 'primary', 'on_primary', 'accent', 'accent2', 'focus', 'selection', 'success', 'warning', 'danger', 'info'];

const HEX = /^#[0-9A-Fa-f]{6}$/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const cssName = (role) => role.replace(/_/g, '-');

/** Read palettes.json (an object keyed "0".."n") into an array sorted by rank, and validate it. */
export function loadPalettes(file = path.join(root, 'palettes.json')) {
  const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
  const list = (Array.isArray(raw) ? raw : Object.values(raw)).sort((a, b) => a.rank - b.rank);
  const seen = new Set();
  for (const p of list) {
    if (!SLUG.test(p.slug)) throw new Error(`palette "${p.name}": bad slug "${p.slug}"`);
    if (seen.has(p.slug)) throw new Error(`duplicate palette slug "${p.slug}"`);
    seen.add(p.slug);
    if (p.mode !== 'light' && p.mode !== 'dark') throw new Error(`${p.slug}: mode must be light or dark`);
    for (const r of ROLES) if (!HEX.test(p.colors?.[r] ?? '')) throw new Error(`${p.slug}: role "${r}" is missing or not a #RRGGBB colour`);
    for (const r of Object.keys(p.colors)) if (!ROLES.includes(r)) throw new Error(`${p.slug}: unexpected role "${r}"`);
  }
  return list;
}

const header = (p) => `${String(p.rank).padStart(2, '0')} ${p.name} — ${p.category} / ${p.mode}`;
const vars = (entries, indent = '  ') => entries.map(([k, v]) => `${indent}${k}: ${v};`).join('\n');

/** Plain CSS custom properties scoped to [data-palette="slug"] (the same shape as palettes.css). */
export function cssBlock(p) {
  return `/* ${header(p)} */\n[data-palette="${p.slug}"] {\n${vars(ROLES.map((r) => [`--color-${cssName(r)}`, p.colors[r]]))}\n}\n`;
}

/** Tailwind CSS v4: the roles become theme variables, so bg-primary, text-text, border-border … exist. */
export function tailwindCss(p) {
  return `/* ${header(p)} — Tailwind CSS v4 theme variables.\n   Use: @import "tailwindcss"; @import "@tarunno/artui-palettes/tailwind/${p.slug}.css"; */\n@theme {\n${vars(ROLES.map((r) => [`--color-${cssName(r)}`, p.colors[r]]))}\n}\n`;
}

/** How palette roles fill the shadcn/ui variable set. Documented in the README; tests check the contrast of the pairs. */
export function shadcnVars(c) {
  return [
    ['--background', c.bg], ['--foreground', c.text],
    ['--card', c.surface], ['--card-foreground', c.text],
    ['--popover', c.surface_raised], ['--popover-foreground', c.text],
    ['--primary', c.primary], ['--primary-foreground', c.on_primary],
    ['--secondary', c.surface_raised], ['--secondary-foreground', c.text],
    ['--muted', c.surface_raised], ['--muted-foreground', c.muted],
    ['--accent', c.selection], ['--accent-foreground', c.text],
    ['--destructive', c.danger],
    ['--border', c.border], ['--input', c.border_strong], ['--ring', c.focus],
    ['--chart-1', c.primary], ['--chart-2', c.accent], ['--chart-3', c.accent2], ['--chart-4', c.info], ['--chart-5', c.success],
    ['--sidebar', c.surface], ['--sidebar-foreground', c.text],
    ['--sidebar-primary', c.primary], ['--sidebar-primary-foreground', c.on_primary],
    ['--sidebar-accent', c.selection], ['--sidebar-accent-foreground', c.text],
    ['--sidebar-border', c.border], ['--sidebar-ring', c.focus],
  ];
}
/** shadcn/ui variables in the palette's native mode: light palettes on :root, dark palettes on .dark. */
export function shadcnCss(p) {
  const sel = p.mode === 'dark' ? '.dark' : ':root';
  return `/* ${header(p)} — shadcn/ui variables.\n   Native mode: ${p.mode}.${p.mode === 'dark' ? ' Add class="dark" to <html>.' : ''} */\n${sel} {\n  color-scheme: ${p.mode};\n${vars(shadcnVars(p.colors))}\n}\n`;
}
/** The same shadcn/ui variables scoped to [data-palette], so many palettes can live in one stylesheet. */
export function shadcnScopedCss(p) {
  return `/* ${header(p)} */\n[data-palette="${p.slug}"] {\n  color-scheme: ${p.mode};\n${vars(shadcnVars(p.colors))}\n}\n`;
}

/** JSON with 2-space indent, but short number arrays kept on one line. */
const pretty = (o) => JSON.stringify(o, null, 2).replace(/\[\s+(-?[\d.]+(?:,\s+-?[\d.]+)*)\s+\]/g, (_, a) => `[${a.replace(/\s+/g, ' ')}]`) + '\n';
const hexToSrgb = (hex) => [1, 3, 5].map((i) => Number((parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(6)));
const colorToken = (hex) => ({ $value: { colorSpace: 'srgb', components: hexToSrgb(hex), hex: hex.toLowerCase() } });
/** W3C Design Tokens (DTCG 2025.10) colour group for one palette. */
export function tokenGroup(p) {
  const color = { $type: 'color' };
  for (const r of ROLES) color[cssName(r)] = colorToken(p.colors[r]);
  return color;
}
export function tokensJson(p) {
  return pretty({
    $description: `${p.name} — ${p.category}, ${p.mode}. ArtUI palette as W3C Design Tokens.`,
    color: tokenGroup(p),
    $extensions: { 'tech.tarunno.artui': { slug: p.slug, rank: p.rank, category: p.category, mode: p.mode, contrast: p.contrast } },
  });
}

/** ArtUI ThemeConfig snippet: withPalette() applies the palette (and its paired mode where one is listed). */
export function themeConfigTs(p) {
  return `import { withPalette, type ThemeConfig } from '@tarunno/artui';\n\n/** ${p.name} — ${p.category}, ${p.mode}. */\nexport const theme: ThemeConfig = withPalette({}, '${p.slug}');\nexport default theme;\n`;
}

/** Every output file as relPath -> text. */
export function renderAll(palettes) {
  const out = new Map();
  for (const p of palettes) {
    out.set(`css/${p.slug}.css`, cssBlock(p));
    out.set(`tailwind/${p.slug}.css`, tailwindCss(p));
    out.set(`shadcn/${p.slug}.css`, shadcnCss(p));
    out.set(`tokens/${p.slug}.json`, tokensJson(p));
    out.set(`themeconfig/${p.slug}.ts`, themeConfigTs(p));
  }
  out.set('all.css', palettes.map(cssBlock).join('\n'));
  out.set('all.shadcn.css', palettes.map(shadcnScopedCss).join('\n'));
  const all = { $description: 'Every ArtUI palette as W3C Design Tokens, one group per palette slug.' };
  for (const p of palettes) all[p.slug] = { $description: `${p.name} — ${p.category}, ${p.mode}`, color: tokenGroup(p) };
  out.set('all.tokens.json', pretty(all));
  out.set('all.json', JSON.stringify(palettes.map((p) => ({ rank: p.rank, slug: p.slug, name: p.name, category: p.category, mode: p.mode, colors: p.colors })), null, 2) + '\n');
  out.set('all.ts', `import { withPalette, type ThemeConfig } from '@tarunno/artui';\n\n/** Every palette as an ArtUI ThemeConfig, keyed by slug. */\nexport const themes: Record<string, ThemeConfig> = {\n${palettes.map((p) => `  '${p.slug}': withPalette({}, '${p.slug}'),`).join('\n')}\n};\nexport const slugs = ${JSON.stringify(palettes.map((p) => p.slug))} as const;\nexport default themes;\n`);
  // Per-palette file locations, relative to the package root: the registry copies this into palettes/index.json exports{}.
  const exp = {};
  for (const p of palettes) exp[p.slug] = { css: `dist/css/${p.slug}.css`, tailwind: `dist/tailwind/${p.slug}.css`, shadcn: `dist/shadcn/${p.slug}.css`, tokens: `dist/tokens/${p.slug}.json`, themeconfig: `dist/themeconfig/${p.slug}.ts` };
  out.set('exports.json', JSON.stringify(exp, null, 2) + '\n');
  return out;
}

export function writeAll(palettes, dist) {
  fs.rmSync(dist, { recursive: true, force: true });
  const files = renderAll(palettes);
  for (const [rel, text] of files) {
    const f = path.join(dist, rel);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, text);
  }
  return files.size;
}

/** WCAG relative luminance / contrast, used by the tests for the shadcn role pairs. */
export function contrastRatio(a, b) {
  const lum = (hex) => { const [r, g, bl] = hexToSrgb(hex).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * bl; };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
