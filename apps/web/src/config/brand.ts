// The four brands the site wears (BRAND.md). This file is safe to ship: names and settings only. The colours are in
// theme/brands.ts, which stays in the build.

/** How long one brand stays, in seconds of the page being visible. The one number to change. 0 = never by itself. */
export const BRAND_EVERY_SECONDS = 60;

/** The order they come in. The first one is the default and is part of every page. */
export const BRAND_ORDER = ['line', 'folded', 'balloon', 'ride'] as const;
export type BrandId = (typeof BRAND_ORDER)[number];
export const BRAND_DEFAULT: BrandId = 'line';

/** The one logo for places that can't change: share pictures, /favicon.ico, installed icon, npm, GitHub. */
export const BRAND_FIXED: BrandId = 'line';

export const BRAND_LABEL: Record<BrandId, string> = { line: 'One line', folded: 'Folded', balloon: 'Balloon', ride: 'The ride' };
export const isBrand = (x: unknown): x is BrandId => BRAND_ORDER.includes(x as BrandId);
export const brandAfter = (id: BrandId): BrandId => BRAND_ORDER[(BRAND_ORDER.indexOf(id) + 1) % BRAND_ORDER.length]!;
