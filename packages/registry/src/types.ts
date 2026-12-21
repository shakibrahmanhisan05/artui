// Registry record shapes (specs.md S-34). Fields Articon 0.1.0 doesn't have yet are empty, never invented.
import type { IconCategorySlug } from './categories.ts';

export const ICON_VARIANTS = ['outline', 'solid', 'duotone', 'tonal', 'glass'] as const;
export type IconVariant = (typeof ICON_VARIANTS)[number];

export interface IconRecord {
  name: string;
  displayName: string;
  component: string;
  categories: IconCategorySlug[];
  aliases: string[];
  family: string;
  tags: string[];
  keywordsBn: string[];
  description: string;
  motionSummary: string;
  variants: IconVariant[];
  defaultTrigger: string;
  durationMs: number;
  animatedParts: string[];
  soundVoices: string[];
  a11y: { decorativeByDefault: boolean; suggestedLabel: string };
  usedInTemplates: string[];
}

export interface IconDetail extends IconRecord {
  svg: Record<IconVariant, string>;
}

export interface IconCategory {
  slug: IconCategorySlug;
  n: number;
  title: string;
  count: number;
}

export interface RegistryMeta {
  registryVersion: string;
  generatedAt: string;
  packages: Record<string, string>;
  counts: Record<string, number>;
  files: Record<string, string>;
}

// ── Components (S-34, from @tarunno/artui dist/docs + dist/registry) ──
export type ComponentKind = 'component' | 'preset';
export type ComponentStatus = 'tested' | 'documented' | 'implemented';

export interface ComponentRecord {
  name: string;
  /** kebab-case URL segment (PX-059): /components/{slug}, /r/{slug}.json */
  slug: string;
  kind: ComponentKind;
  category: string;
  categorySlug: string;
  family: string;
  status: ComponentStatus;
  description: string;
  states: string[];
  presetOf?: string;
  docs: boolean;
  /** ArtUI manifest `checks.behaviour`: "none", "direct" or "via <Component>" (AC-S07-2 filter). */
  behaviour: string;
  /** ArtUI gallery demo key (manifest `checks.demo`) used by the live-demo frame; null when the gallery has none. */
  demo: string | null;
  /** Stylesheet family file name (`@tarunno/artui/styles/{styleFamily}.css`). */
  styleFamily: string;
}

export interface ComponentInstall {
  package: string;
  import: string;
  css: string[];
  shadcn: string;
  cli: string;
}

export interface ComponentDetail extends ComponentRecord {
  /** The ArtUI docs JSON for this item (props[], anatomy[], keyboard[], aria, motion, sound, examples[] …). */
  docsJson: Record<string, unknown>;
  install: ComponentInstall;
  /** Same-family items (S-08 Related), at most 8, catalogue order. */
  related: string[];
}

export interface ComponentCategory {
  slug: string;
  title: string;
  count: number;
}

// ── Palettes (S-34, from @tarunno/artui-palettes) ──
export const PALETTE_ROLES = [
  'bg', 'surface', 'surface_raised', 'text', 'muted', 'border', 'border_strong', 'primary', 'on_primary',
  'accent', 'accent2', 'focus', 'selection', 'success', 'warning', 'danger', 'info',
] as const;
export type PaletteRole = (typeof PALETTE_ROLES)[number];
export const PALETTE_EXPORTS = ['css', 'tailwind', 'shadcn', 'tokens', 'themeconfig'] as const;
export type PaletteExport = (typeof PALETTE_EXPORTS)[number];

export interface PaletteRecord {
  rank: number;
  name: string;
  slug: string;
  category: string;
  /** group slug: /palettes/group/{group} */
  group: string;
  mode: 'light' | 'dark';
  vibe: string;
  best_for: string;
  colors: Record<PaletteRole, string>;
  type_pairing: string;
  contrast: { text_on_bg: number; muted_on_bg: number; primary_on_bg: number; on_primary: number };
  /** Paths of the generated export files inside the palettes package (`palettes/{slug}.json` holds the contents). */
  exports: Record<PaletteExport, string>;
}

export interface PaletteDetail extends PaletteRecord {
  /** Byte-equal copies of the palettes package's generated files (AC-S11-1), plus the raw JSON record. */
  exportText: Record<PaletteExport | 'json', string>;
  /** S-11 Similar palettes: 4 nearest by primary/accent hue distance, same mode. */
  similar: string[];
}

export interface PaletteGroup {
  slug: string;
  title: string;
  count: number;
}

// ── Templates (S-34) ──
export type TemplateTarget = 'vite' | 'next' | 'astro';
export interface TemplateRecord {
  slug: string;
  name: string;
  description: string;
  tags: string[];
  recommendedPalettes: string[];
  stylePack: string;
  sections: string[];
  componentsUsed: string[];
  iconsUsed: string[];
  /** Language of the page copy. */
  lang: 'en' | 'bn';
  /** 'page' scrolls the document; 'app' fills the window and scrolls inside; 'mobile' is a phone-width column. */
  layout: 'page' | 'app' | 'mobile';
  /** Frameworks with a starter in templates/{slug}/{target}.json. */
  targets: TemplateTarget[];
  /** PNG, 1280×800 and 390×844, relative to the registry root. */
  screenshots: { desktop: string; phone: string };
  qa: 'pass' | 'fail';
}
