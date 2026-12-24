/** ArtUI theme contract. Every dimension is independent: palette ≠ shape ≠ type ≠ motion ≠ sound. */
export type Mode = 'light' | 'dark' | 'system';
export type StylePack =
  | 'clean-minimal' | 'editorial' | 'swiss-modernist' | 'soft-friendly' | 'premium-luxury'
  | 'neo-brutalist' | 'glass-layered' | 'dark-cinematic' | 'retro-digital' | 'organic-botanical'
  | 'technical-industrial' | 'playful-colorful' | 'academic-institutional' | 'clinical-trustworthy' | 'commerce-conversion'
  | 'press-it';
export type Density = 'compact' | 'comfortable' | 'spacious';
export type MotionPersonality = 'calm' | 'precise' | 'playful' | 'energetic' | 'luxurious' | 'mechanical' | 'organic' | 'editorial';
export type MotionIntensity = 'subtle' | 'standard' | 'expressive';
/** Product-level preference can only reduce motion; 'auto' follows the OS/browser setting. */
export type MotionPreference = 'auto' | 'reduced' | 'none';
export type Material = 'flat' | 'paper' | 'glass' | 'soft' | 'elevated' | 'outlined' | 'textured';
export type Motif = 'none' | 'geometric' | 'organic' | 'botanical' | 'architectural' | 'scientific' | 'playful' | 'technical' | 'heritage' | 'minimal' | 'editorial';
export type RadiusScale = 'none' | 'sharp' | 'soft' | 'round' | 'pill';
export type SoundPolicy = 'silent' | 'essential' | 'optional';

/** Raw palette input. Only `brand` is required; everything else is derived when absent. */
export interface PaletteInput {
  brand: string;
  accent?: string;
  canvas?: string;
  surface?: string;
  text?: string;
  muted?: string;
  border?: string;
  success?: string;
  warning?: string;
  danger?: string;
  info?: string;
  data?: string[];
}

export const SEMANTIC = ['success', 'warning', 'danger', 'info'] as const;
export type Semantic = (typeof SEMANTIC)[number];

/** Resolved semantic colour roles (one set per mode). */
export interface ColorRoles {
  canvas: string; surface: string; surfaceElevated: string; surfaceSunken: string;
  text: string; textMuted: string; textSubtle: string; textInverse: string;
  brand: string; brandFg: string; brandHover: string; brandPressed: string; brandSubtle: string; brandSubtleFg: string;
  /** Brand as a graphical mark (indicators, selected borders, progress): the brand when it reaches 3:1 on the surfaces, else brand ink. */
  brandMark: string;
  accent: string; accentFg: string; accentSubtle: string;
  /** A second, quieter accent for seasoning (tags, chart series). */
  accent2: string;
  /** Text and icons on an `accent2` fill (4.5:1). */
  accent2Fg: string;
  /** Text selection highlight. */
  selection: string;
  border: string; borderStrong: string; divider: string; focusRing: string;
  hover: string; pressed: string; scrim: string;
  success: string; successFg: string; successSubtle: string; successStrong: string; successBorder: string; successText: string;
  warning: string; warningFg: string; warningSubtle: string; warningStrong: string; warningBorder: string; warningText: string;
  danger: string; dangerFg: string; dangerSubtle: string; dangerStrong: string; dangerBorder: string; dangerText: string;
  info: string; infoFg: string; infoSubtle: string; infoStrong: string; infoBorder: string; infoText: string;
  data: string[];
  /** The palette's own data colours, unadjusted: fills for bars, slices and areas, each edged in the matching `data` colour (3:1). */
  dataFill?: string[];
}

/** Component recipes: how a style pack expresses each structural component. Independent of colour. */
export interface Recipes {
  button: 'solid' | 'soft' | 'outline-heavy' | 'hard-shadow' | 'underline' | 'glass' | 'pixel' | 'pill';
  card: 'outlined' | 'elevated' | 'paper' | 'glass' | 'flat' | 'hard-shadow' | 'ruled' | 'framed';
  nav: 'underline' | 'pill' | 'block' | 'ink' | 'bracket' | 'dot';
  input: 'outlined' | 'filled' | 'underlined' | 'boxed';
  focus: 'ring' | 'offset' | 'thick' | 'glow';
  header: 'bar' | 'floating' | 'ruled' | 'block' | 'glass';
  tabs: 'underline' | 'pill' | 'block' | 'bracket';
  badge: 'soft' | 'solid' | 'outline' | 'pixel';
}

/**
 * The writing system the theme is tuned for.
 *  - `latin`   (default) the pack's stacks, unchanged.
 *  - `bengali` Bengali fonts first (Hind Siliguri for UI and body, Noto Serif Bengali for headings), Bengali line heights, no letter-spacing.
 *  - `auto`    Latin first with Bengali fonts as per-glyph fallbacks; the Bengali line heights and zero letter-spacing apply inside `lang="bn"` content only.
 * Fonts are not bundled: install them from @fontsource (see docs/BANGLA.md).
 */
export type TypographyScript = 'latin' | 'bengali' | 'auto';

export interface Typography {
  display: string; body: string; ui: string; code: string;
  script: TypographyScript;
  /** Base size in px and modular scale ratio for the heading steps. */
  base: number; scale: number;
  displayWeight: number; bodyWeight: number; uiWeight: number; strongWeight: number;
  displayTracking: number; uiTracking: number; lineHeight: number; displayLineHeight: number;
  labelCase: 'none' | 'uppercase' | 'small-caps';
  numeric: 'tabular' | 'proportional';
}

export interface ThemeConfig {
  name?: string;
  /** Slug of the curated palette this theme was built from (see PALETTES / withPalette). Informational. */
  paletteId?: string;
  mode?: Mode;
  identity?: { brand?: string; logoText?: string; industry?: string; purpose?: string; audience?: string; tone?: string[] };
  /** Palette input. Optional when `paletteId` names a curated palette (or to use the style pack's suggestion). */
  palette?: PaletteInput;
  /** Optional dark-mode palette input; derived from `palette` when absent. */
  darkPalette?: Partial<PaletteInput>;
  /** Explicit role overrides where derivation is unsuitable (light / dark). */
  colors?: Partial<Omit<ColorRoles, 'data'>>;
  darkColors?: Partial<Omit<ColorRoles, 'data'>>;
  style?: StylePack;
  shape?: { radius?: RadiusScale | number; border?: 'none' | 'hairline' | 'fine' | 'bold'; borderStyle?: 'solid' | 'dashed' | 'double' };
  depth?: { material?: Material; elevation?: 'none' | 'subtle' | 'standard' | 'dramatic' | 'hard' };
  typography?: Partial<Typography>;
  density?: Density;
  motion?: { personality?: MotionPersonality; intensity?: MotionIntensity; durationScale?: number; preference?: MotionPreference };
  sound?: { policy?: SoundPolicy; volume?: number };
  motif?: Motif;
  components?: Partial<Recipes>;
  /** Per-component CSS variable overrides, e.g. { button: { '--aui-btn-weight': '700' } }. */
  overrides?: Record<string, Record<string, string>>;
}

/** Everything a style pack sets. Deliberately excludes palette. */
export interface StyleProfile {
  label: string;
  description: string;
  shape: Required<NonNullable<ThemeConfig['shape']>>;
  depth: Required<NonNullable<ThemeConfig['depth']>>;
  typography: Typography;
  density: Density;
  motion: { personality: MotionPersonality; intensity: MotionIntensity };
  motif: Motif;
  components: Recipes;
  /** Suggested (not imposed) palette used only when a preset is previewed without one. */
  samplePalette: PaletteInput;
  /** Slug of the curated palette that suits this pack (see PALETTES). */
  palette: string;
  /** Base sizes in px at `comfortable` density, for a pack that wants bigger controls than the default (30, 38, 46; text 14; row 44). */
  metrics?: { control: [sm: number, md: number, lg: number]; text: number; row: number };
  /** Weight of the big icons (cards, features, options, empty states) when the icon has weights, as Articon has. Default: as drawn. */
  icons?: 'solid' | 'duotone';
  /** Extra tokens the pack sets, after the derived ones and before the config's `overrides`. */
  tokens?: Record<string, string>;
}
