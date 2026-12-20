// Templates: complete pages built only from ArtUI and Articon (ENHANCE-ARTUI §4). Not part of the main entry:
// import one page with `@tarunno/artui/templates/{slug}` (default export = page, `meta` = metadata),
// or load any of them lazily from here with `@tarunno/artui/templates`.
import type { TemplateModule, TemplateSlug } from './types';

export { TEMPLATE_SLUGS, sectionId, type TemplateMeta, type TemplateModule, type TemplateSlug, type TemplateTag } from './types';
export { DemoNotice, DEMO_LABEL } from './kit';

export const TEMPLATE_LOADERS: Record<TemplateSlug, () => Promise<TemplateModule>> = {
  'saas-landing': () => import('./saas-landing'),
  'saas-dashboard': () => import('./saas-dashboard'),
  'ai-workspace': () => import('./ai-workspace'),
  agency: () => import('./agency'),
  portfolio: () => import('./portfolio'),
  editorial: () => import('./editorial'),
  storefront: () => import('./storefront'),
  'bd-cod-storefront': () => import('./bd-cod-storefront'),
  restaurant: () => import('./restaurant'),
  healthcare: () => import('./healthcare'),
  university: () => import('./university'),
  'coaching-centre': () => import('./coaching-centre'),
  'ngo-donation': () => import('./ngo-donation'),
  'mobile-app': () => import('./mobile-app'),
};

/** The page component and metadata for one template. */
export function loadTemplate(slug: TemplateSlug): Promise<TemplateModule> {
  const load = TEMPLATE_LOADERS[slug];
  if (!load) return Promise.reject(new Error(`Unknown template "${slug}"`));
  return load();
}
