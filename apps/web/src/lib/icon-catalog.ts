// Build-time helpers for the icon pages (S-03/S-04/S-05): the 24 categories (23 from the registry + `bangladesh`, which
// has no icons until the Bangladesh pack lands), compact rows for the grid island, related categories and icons.
import { t, type Key } from '../i18n/index.ts';
import { iconCategories, icons } from './registry.ts';
import type { CategoryLink, IconRow } from '../components/IconsBrowser.tsx';
import type { IconRecord } from 'registry/types';

export interface IconCategoryPage extends CategoryLink { fullTitle: string }

const BANGLADESH = { slug: 'bangladesh', n: 24 } as const;

export function allIconCategories(): IconCategoryPage[] {
  const cats = iconCategories().map((c) => ({ slug: c.slug as string, n: c.n, fullTitle: c.title, count: c.count }));
  if (!cats.some((c) => c.slug === BANGLADESH.slug)) cats.push({ ...BANGLADESH, fullTitle: t('iconcat.name.bangladesh'), count: 0 });
  return cats.sort((a, b) => a.n - b.n).map((c) => ({ ...c, title: t(`iconcat.name.${c.slug}` as Key) }));
}

export function iconRows(list: IconRecord[] = icons()): IconRow[] {
  const n = new Map(allIconCategories().map((c) => [c.slug, c.n] as const));
  return list.map((r) => [r.name, r.component, r.categories.map((s) => n.get(s)!).filter(Boolean)]);
}

/** S-04 "Related categories": the 3 sharing the most icons (ties: catalogue order); largest categories when none share. */
export function relatedCategories(slug: string, cats = allIconCategories(), all = icons()): IconCategoryPage[] {
  const mine = all.filter((r) => (r.categories as string[]).includes(slug));
  const shared = cats.filter((c) => c.slug !== slug).map((c) => ({ c, k: mine.filter((r) => (r.categories as string[]).includes(c.slug)).length }));
  const ranked = shared.some((x) => x.k > 0) ? shared.sort((a, b) => b.k - a.k || a.c.n - b.c.n) : shared.sort((a, b) => b.c.count - a.c.count || a.c.n - b.c.n);
  return ranked.slice(0, 3).map((x) => x.c);
}

/** S-05 "Related icons (8: same family first, then shared categories)". */
export function relatedIcons(rec: IconRecord, all = icons()): IconRecord[] {
  const others = all.filter((r) => r.name !== rec.name);
  const fam = rec.family ? others.filter((r) => r.family === rec.family) : [];
  const shares = (r: IconRecord) => r.categories.filter((c) => rec.categories.includes(c)).length;
  const rest = others.filter((r) => !fam.includes(r) && shares(r) > 0).sort((a, b) => shares(b) - shares(a) || a.name.localeCompare(b.name));
  return [...fam, ...rest].slice(0, 8);
}

/** Strings for the grid island (S-03 table + pending keys). */
export function browserStrings(): import('../components/IconsBrowser.tsx').BrowserStrings {
  return {
    search: t('icons.search.placeholder', { iconCount: icons().length }), filters: t('icons.filters'), categories: t('icons.categories'), all: t('icons.all'),
    results: t('icons.results'), empty: t('icons.empty'), emptyDraw: t('icons.empty.draw'), emptyRequest: t('icons.empty.request'),
    variant: t('icons.variant'),
    variants: { outline: t('icons.variant.outline'), solid: t('icons.variant.solid'), duotone: t('icons.variant.duotone'), tonal: t('icons.variant.tonal'), glass: t('icons.variant.glass') },
    size: t('icons.size'), stroke: t('icons.stroke'), strokeNa: t('icons.stroke.na'),
    colour: t('icons.colour'), colourTheme: t('icons.colour.theme'), colourCustom: t('icons.colour.custom'), colourPick: t('icons.colour.pick'),
    animate: t('icons.animate'), animateHover: t('icons.animate.hover'), animateClick: t('icons.animate.click'), animateOff: t('icons.animate.off'),
    tileCopy: t('icons.tile.copy'), copied: t('common.copy.done'), copyFail: t('common.copy.fail'), emptyCategory: t('iconcat.empty'),
  };
}

/** S-04 intro (≤ 160 chars): count + category + 3 example names, the first ones in catalogue order that fit. */
export function categoryIntro(title: string, names: string[]): string {
  if (names.length < 3) return '';
  const make = (a: string, b: string, c: string) => t('iconcat.intro', { count: names.length, category: title, a, b, c });
  const picked: string[] = [];
  for (const n of names) {
    const rest = [...picked, n];
    const shortest = [...names].filter((x) => !rest.includes(x)).sort((x, y) => x.length - y.length).slice(0, 3 - rest.length);
    const [a, b, c] = [...rest, ...shortest];
    if (a && b && c && make(a, b, c).length <= 160) picked.push(n);
    if (picked.length === 3) break;
  }
  const [a, b, c] = picked.length === 3 ? picked : [...names].sort((x, y) => x.length - y.length);
  const out = make(a!, b!, c!);
  if (out.length > 160) throw new Error(`S-04 intro over 160 chars for ${title} (${out.length})`);
  return out;
}
