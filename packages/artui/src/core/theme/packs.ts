import { getPalette, paletteInput } from './palettes';
import type { StylePack, StyleProfile, Typography } from './types';

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const SERIF = 'ui-serif, Georgia, "Times New Roman", serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';
const font = (name: string, fb: string) => `"${name}", ${fb}`;

const T = (p: Partial<Typography>): Typography => ({
  display: font('Instrument Sans', SANS), body: font('Instrument Sans', SANS), ui: font('Instrument Sans', SANS), code: font('IBM Plex Mono', MONO), script: 'latin',
  base: 16, scale: 1.25, displayWeight: 600, bodyWeight: 400, uiWeight: 500, strongWeight: 600,
  displayTracking: -0.02, uiTracking: 0, lineHeight: 1.55, displayLineHeight: 1.1, labelCase: 'none', numeric: 'tabular', ...p,
});

/**
 * Sixteen style packs. Each is a token profile + component recipes. None of them sets colour:
 * the `samplePalette` is only a preview default and is replaced by whatever palette the product supplies.
 */
const sample = (slug: string) => paletteInput(getPalette(slug)!);
export const STYLE_PACKS: Record<StylePack, StyleProfile> = {
  'clean-minimal': {
    label: 'Clean minimal', description: 'Restrained borders, quiet surfaces and clear hierarchy.',
    shape: { radius: 'soft', border: 'hairline', borderStyle: 'solid' }, depth: { material: 'flat', elevation: 'subtle' },
    typography: T({}), density: 'comfortable', motion: { personality: 'precise', intensity: 'subtle' }, motif: 'none',
    components: { button: 'solid', card: 'outlined', nav: 'underline', input: 'outlined', focus: 'offset', header: 'bar', tabs: 'underline', badge: 'soft' },
    palette: 'soft-slate-teal', samplePalette: sample('soft-slate-teal'),
  },
  editorial: {
    label: 'Editorial', description: 'Expressive serif display, ruled lines, asymmetric rhythm and spacious reading measure.',
    shape: { radius: 'sharp', border: 'fine', borderStyle: 'solid' }, depth: { material: 'paper', elevation: 'none' },
    typography: T({ display: font('Fraunces', SERIF), body: font('Literata', SERIF), ui: font('Instrument Sans', SANS), displayWeight: 600, displayTracking: -0.025, scale: 1.333, lineHeight: 1.65, displayLineHeight: 1.04, numeric: 'proportional' }),
    density: 'spacious', motion: { personality: 'editorial', intensity: 'subtle' }, motif: 'editorial',
    components: { button: 'underline', card: 'ruled', nav: 'ink', input: 'underlined', focus: 'offset', header: 'ruled', tabs: 'underline', badge: 'outline' },
    palette: 'paper-ink-red', samplePalette: sample('paper-ink-red'),
  },
  'swiss-modernist': {
    label: 'Swiss modernist', description: 'Strict grid, strong alignment, systematic grotesk typography, square geometry.',
    shape: { radius: 'none', border: 'fine', borderStyle: 'solid' }, depth: { material: 'flat', elevation: 'none' },
    typography: T({ display: font('Archivo', SANS), body: font('Archivo', SANS), ui: font('Archivo', SANS), displayWeight: 800, displayTracking: -0.035, uiWeight: 500, scale: 1.414, displayLineHeight: 0.98 }),
    density: 'comfortable', motion: { personality: 'mechanical', intensity: 'subtle' }, motif: 'geometric',
    components: { button: 'solid', card: 'flat', nav: 'block', input: 'boxed', focus: 'thick', header: 'block', tabs: 'block', badge: 'solid' },
    palette: 'swiss-grid', samplePalette: sample('swiss-grid'),
  },
  'soft-friendly': {
    label: 'Soft friendly', description: 'Rounded geometry, warm surfaces, generous padding and gentle springs.',
    shape: { radius: 'round', border: 'none', borderStyle: 'solid' }, depth: { material: 'soft', elevation: 'standard' },
    typography: T({ display: font('Nunito', SANS), body: font('Nunito', SANS), ui: font('Nunito', SANS), displayWeight: 800, uiWeight: 700, displayTracking: -0.01 }),
    density: 'spacious', motion: { personality: 'organic', intensity: 'standard' }, motif: 'organic',
    components: { button: 'pill', card: 'elevated', nav: 'pill', input: 'filled', focus: 'glow', header: 'floating', tabs: 'pill', badge: 'soft' },
    palette: 'cool-blue-jade', samplePalette: sample('cool-blue-jade'),
  },
  'premium-luxury': {
    label: 'Premium luxury', description: 'Controlled contrast, refined hairlines, high-contrast serif display, slow deliberate motion.',
    shape: { radius: 'sharp', border: 'hairline', borderStyle: 'solid' }, depth: { material: 'paper', elevation: 'subtle' },
    typography: T({ display: font('DM Serif Display', SERIF), displayWeight: 400, displayTracking: -0.01, uiTracking: 0.06, labelCase: 'uppercase', scale: 1.414, uiWeight: 500 }),
    density: 'spacious', motion: { personality: 'luxurious', intensity: 'subtle' }, motif: 'heritage',
    components: { button: 'outline-heavy', card: 'framed', nav: 'underline', input: 'underlined', focus: 'offset', header: 'ruled', tabs: 'underline', badge: 'outline' },
    palette: 'champagne-charcoal', samplePalette: sample('champagne-charcoal'),
  },
  'neo-brutalist': {
    label: 'Neo-brutalist', description: 'Thick borders, hard offset shadows, confident blocks and direct snaps.',
    shape: { radius: 'sharp', border: 'bold', borderStyle: 'solid' }, depth: { material: 'flat', elevation: 'hard' },
    typography: T({ display: font('Archivo', SANS), body: font('Archivo', SANS), ui: font('IBM Plex Mono', MONO), displayWeight: 800, uiWeight: 500, displayTracking: -0.03, scale: 1.333 }),
    density: 'comfortable', motion: { personality: 'energetic', intensity: 'expressive' }, motif: 'geometric',
    components: { button: 'hard-shadow', card: 'hard-shadow', nav: 'block', input: 'boxed', focus: 'thick', header: 'block', tabs: 'block', badge: 'solid' },
    palette: 'persimmon-wasabi-pop', samplePalette: sample('persimmon-wasabi-pop'),
  },
  'glass-layered': {
    label: 'Glass layered', description: 'Translucent layered surfaces with blur, always backed by a contrast-safe fallback.',
    shape: { radius: 'round', border: 'hairline', borderStyle: 'solid' }, depth: { material: 'glass', elevation: 'standard' },
    typography: T({ uiWeight: 500 }), density: 'comfortable', motion: { personality: 'calm', intensity: 'standard' }, motif: 'none',
    components: { button: 'glass', card: 'glass', nav: 'pill', input: 'filled', focus: 'glow', header: 'glass', tabs: 'pill', badge: 'soft' },
    palette: 'porcelain-cobalt', samplePalette: sample('porcelain-cobalt'),
  },
  'dark-cinematic': {
    label: 'Dark cinematic', description: 'Deep surfaces, focused highlights, wide display type and slow reveals.',
    shape: { radius: 'soft', border: 'hairline', borderStyle: 'solid' }, depth: { material: 'elevated', elevation: 'dramatic' },
    typography: T({ display: font('Syne', SANS), displayWeight: 700, displayTracking: -0.02, scale: 1.414 }),
    density: 'comfortable', motion: { personality: 'luxurious', intensity: 'standard' }, motif: 'minimal',
    components: { button: 'solid', card: 'elevated', nav: 'dot', input: 'filled', focus: 'glow', header: 'glass', tabs: 'underline', badge: 'soft' },
    palette: 'clubroom-noir-gold', samplePalette: sample('clubroom-noir-gold'),
  },
  'retro-digital': {
    label: 'Retro digital', description: 'Pixel display face, monospaced interface, square stepped details and snappy state changes.',
    shape: { radius: 'none', border: 'bold', borderStyle: 'solid' }, depth: { material: 'flat', elevation: 'hard' },
    typography: T({ display: font('Silkscreen', MONO), ui: font('IBM Plex Mono', MONO), body: font('IBM Plex Mono', MONO), displayWeight: 400, displayTracking: 0, scale: 1.25, lineHeight: 1.6 }),
    density: 'compact', motion: { personality: 'mechanical', intensity: 'standard' }, motif: 'technical',
    components: { button: 'pixel', card: 'hard-shadow', nav: 'bracket', input: 'boxed', focus: 'thick', header: 'block', tabs: 'bracket', badge: 'pixel' },
    palette: 'retro-terminal-warm', samplePalette: sample('retro-terminal-warm'),
  },
  'organic-botanical': {
    label: 'Organic botanical', description: 'Leaf-cut corners, soft serif display, earthy rhythm and growing transitions.',
    shape: { radius: 'round', border: 'fine', borderStyle: 'solid' }, depth: { material: 'textured', elevation: 'subtle' },
    typography: T({ display: font('Fraunces', SERIF), body: font('Nunito', SANS), ui: font('Nunito', SANS), displayWeight: 500, uiWeight: 600, displayTracking: -0.015 }),
    density: 'spacious', motion: { personality: 'organic', intensity: 'standard' }, motif: 'botanical',
    components: { button: 'pill', card: 'paper', nav: 'dot', input: 'filled', focus: 'offset', header: 'bar', tabs: 'pill', badge: 'soft' },
    palette: 'sage-silk', samplePalette: sample('sage-silk'),
  },
  'technical-industrial': {
    label: 'Technical industrial', description: 'Precise grid, utilitarian controls, compact density, monospaced data.',
    shape: { radius: 'sharp', border: 'fine', borderStyle: 'solid' }, depth: { material: 'outlined', elevation: 'none' },
    typography: T({ display: font('Archivo', SANS), body: font('Archivo', SANS), ui: font('IBM Plex Mono', MONO), uiWeight: 500, displayWeight: 700, scale: 1.2, labelCase: 'uppercase', uiTracking: 0.02 }),
    density: 'compact', motion: { personality: 'precise', intensity: 'subtle' }, motif: 'technical',
    components: { button: 'solid', card: 'outlined', nav: 'block', input: 'boxed', focus: 'thick', header: 'bar', tabs: 'block', badge: 'outline' },
    palette: 'charcoal-ember', samplePalette: sample('charcoal-ember'),
  },
  'playful-colorful': {
    label: 'Playful colourful', description: 'Expressive accents, chunky rounded shapes, lively but controlled springs.',
    shape: { radius: 'pill', border: 'fine', borderStyle: 'solid' }, depth: { material: 'flat', elevation: 'hard' },
    typography: T({ display: font('Syne', SANS), body: font('Nunito', SANS), ui: font('Nunito', SANS), displayWeight: 700, uiWeight: 700 }),
    density: 'comfortable', motion: { personality: 'playful', intensity: 'expressive' }, motif: 'playful',
    components: { button: 'hard-shadow', card: 'hard-shadow', nav: 'pill', input: 'filled', focus: 'thick', header: 'floating', tabs: 'pill', badge: 'solid' },
    palette: 'coral-reef-pop', samplePalette: sample('coral-reef-pop'),
  },
  'academic-institutional': {
    label: 'Academic institutional', description: 'Formal hierarchy, serif headings, clear wayfinding and calm transitions.',
    shape: { radius: 'sharp', border: 'fine', borderStyle: 'solid' }, depth: { material: 'paper', elevation: 'subtle' },
    typography: T({ display: font('Literata', SERIF), body: font('Instrument Sans', SANS), displayWeight: 600, displayTracking: -0.01 }),
    density: 'comfortable', motion: { personality: 'calm', intensity: 'subtle' }, motif: 'architectural',
    components: { button: 'solid', card: 'framed', nav: 'underline', input: 'outlined', focus: 'offset', header: 'ruled', tabs: 'underline', badge: 'outline' },
    palette: 'ivory-bordeaux', samplePalette: sample('ivory-bordeaux'),
  },
  'clinical-trustworthy': {
    label: 'Clinical trustworthy', description: 'Hyper-legible type, calm surfaces, strong state visibility, minimal motion.',
    shape: { radius: 'soft', border: 'fine', borderStyle: 'solid' }, depth: { material: 'flat', elevation: 'subtle' },
    typography: T({ display: font('Atkinson Hyperlegible', SANS), body: font('Atkinson Hyperlegible', SANS), ui: font('Atkinson Hyperlegible', SANS), displayWeight: 700, uiWeight: 700, base: 17, lineHeight: 1.6 }),
    density: 'spacious', motion: { personality: 'calm', intensity: 'subtle' }, motif: 'minimal',
    components: { button: 'solid', card: 'outlined', nav: 'block', input: 'outlined', focus: 'thick', header: 'bar', tabs: 'block', badge: 'solid' },
    palette: 'health-calm-teal-cream', samplePalette: sample('health-calm-teal-cream'),
  },
  'commerce-conversion': {
    label: 'Commerce conversion', description: 'Product-first clarity, focused primary actions, reassuring checkout cues.',
    shape: { radius: 'soft', border: 'hairline', borderStyle: 'solid' }, depth: { material: 'elevated', elevation: 'standard' },
    typography: T({ display: font('Archivo', SANS), displayWeight: 700, displayTracking: -0.02 }),
    density: 'comfortable', motion: { personality: 'energetic', intensity: 'subtle' }, motif: 'none',
    components: { button: 'solid', card: 'flat', nav: 'underline', input: 'outlined', focus: 'ring', header: 'bar', tabs: 'underline', badge: 'solid' },
    palette: 'white-cobalt-coral', samplePalette: sample('white-cobalt-coral'),
  },
  'press-it': {
    label: 'Press it', description: 'Thick keys you press, thick sheets you read, sunk slots you fill, solid stamps. Drawn by the same hand as Articon.',
    shape: { radius: 'round', border: 'none', borderStyle: 'solid' }, depth: { material: 'flat', elevation: 'none' },
    typography: T({ displayWeight: 760, uiWeight: 560, strongWeight: 660, displayTracking: -0.025, displayLineHeight: 1.06, scale: 1.25, numeric: 'proportional' }),
    density: 'comfortable', motion: { personality: 'precise', intensity: 'standard' }, motif: 'none',
    components: { button: 'solid', card: 'outlined', nav: 'underline', input: 'outlined', focus: 'offset', header: 'bar', tabs: 'pill', badge: 'solid' },
    palette: 'cobalt-citrus', samplePalette: sample('cobalt-citrus'),
    icons: 'solid', metrics: { control: [40, 48, 56], text: 15, row: 56 },
    // Corners follow the page's key (`--key-r`, set by the site's brands); .24 when the page sets none.
    tokens: {
      '--aui-r-xs': 'calc(16px * var(--key-r, 0.24))', '--aui-r-sm': 'calc(28px * var(--key-r, 0.24))', '--aui-r-md': 'min(20px, calc(48px * var(--key-r, 0.24)))',
      '--aui-r-control': 'calc(48px * var(--key-r, 0.24))', '--aui-r-surface': 'min(28px, calc(72px * var(--key-r, 0.24)))', '--aui-r-overlay': 'min(30px, calc(80px * var(--key-r, 0.24)))',
      '--aui-r-chip': 'calc(28px * var(--key-r, 0.24))', '--aui-r-pill': 'calc(56px * var(--key-r, 0.24))',
      '--aui-fs-xs': '13px', '--aui-pad-surface': '22px',
      '--pr-hi': '#fff', '--pr-amber': 'oklch(0.82 0.165 80)', // light on a key's top edge; a warning is amber, never brown
    },
  },
};
export const STYLE_PACK_NAMES = Object.keys(STYLE_PACKS) as StylePack[];
