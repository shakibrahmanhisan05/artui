import type { ComponentType } from 'react';
import type { StylePack, ThemeConfig } from '../core/theme/types';

/** Fixed template slugs (PX-052). The site URL is /templates/{slug}. */
export const TEMPLATE_SLUGS = [
  'saas-landing', 'saas-dashboard', 'ai-workspace', 'agency', 'portfolio', 'editorial',
  'storefront', 'bd-cod-storefront', 'restaurant', 'healthcare', 'university', 'coaching-centre',
  'ngo-donation', 'mobile-app',
] as const;
export type TemplateSlug = (typeof TEMPLATE_SLUGS)[number];

/** Filter groups on /templates (PX-055): Business · Commerce · Bangladesh · Education · Health · Personal. */
export type TemplateTag = 'business' | 'commerce' | 'bangladesh' | 'education' | 'health' | 'personal';

export interface TemplateMeta {
  slug: TemplateSlug;
  name: string;
  description: string;
  tags: TemplateTag[];
  /** Palette slugs, best first. The first one is the template's default (CLI, preview, screenshots). */
  recommendedPalettes: string[];
  stylePack: StylePack;
  /** Human-readable section names in page order; each renders an element with `data-section="{kebab name}"`. */
  sections: string[];
  /** ArtUI catalogue names used by the page (kept equal to the source by `pnpm templates:sync` and a test). */
  componentsUsed: string[];
  /** Articon icon names (kebab case) used by the page. */
  iconsUsed: string[];
  /** Language of the page copy. */
  lang: 'en' | 'bn';
  /** `page`: scrolls with the document. `app`: fills a fixed-height viewport (dashboard, chat). `mobile`: phone-width app. */
  /** How it fills the window: 'page' scrolls the document (min-height 100dvh); 'app' fills the viewport exactly and
   *  scrolls inside its panes (height 100dvh); 'mobile' is a phone-width app column that fills the viewport. */
  layout: 'page' | 'app' | 'mobile';
  /** Theme fields the page needs beyond palette and pack, merged by hosts and starters (e.g. Bengali typography). */
  theme?: Partial<Pick<ThemeConfig, 'typography' | 'density' | 'motion'>>;
}

export interface TemplateModule {
  meta: TemplateMeta;
  default: ComponentType;
}

/** `data-section` value for a section name: "Call to action" → "call-to-action". */
export const sectionId = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
