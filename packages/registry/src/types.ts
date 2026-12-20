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
