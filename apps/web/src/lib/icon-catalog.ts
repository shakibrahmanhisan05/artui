// Build-time helpers for the icon pages (S-03/S-04/S-05): the 24 categories (23 from the registry + `bangladesh`, which
// has no icons until the Bangladesh pack lands), the index's sections and lazy packs, related categories and icons.
import { t, type Key } from '../i18n/index.ts';
import { iconCategories, icons } from './registry.ts';
import { LOVED } from './home-data.ts';
import type { IconRecord } from 'registry/types';

export interface CategoryLink { slug: string; n: number; title: string; count: number }
export interface IconCategoryPage extends CategoryLink { fullTitle: string }

const BANGLADESH = { slug: 'bangladesh', n: 24 } as const;

export function allIconCategories(): IconCategoryPage[] {
  const cats = iconCategories().map((c) => ({ slug: c.slug as string, n: c.n, fullTitle: c.title, count: c.count }));
  if (!cats.some((c) => c.slug === BANGLADESH.slug)) cats.push({ ...BANGLADESH, fullTitle: t('iconcat.name.bangladesh'), count: 0 });
  return cats.sort((a, b) => a.n - b.n).map((c) => ({ ...c, title: t(`iconcat.name.${c.slug}` as Key) }));
}

/** PRESS-IT §6.6: a category with no icons (Bangladesh & South Asia today) is hidden from every menu, list and sitemap
 *  until it has icons; its page stays, noindex. */
export const shownIconCategories = (cats = allIconCategories()) => cats.filter((c) => c.count > 0);

/** The index opens with about 60 icons people love (the home board's order), not with arrows in A to Z order. */
export const LOVED_ON_INDEX = 60;
export const lovedIcons = (all = icons()): IconRecord[] => {
  const by = new Map(all.map((r) => [r.name, r] as const));
  return LOVED.map((n) => by.get(n)).filter((r): r is IconRecord => !!r).slice(0, LOVED_ON_INDEX);
};

export interface IconSection { id: string; title: string; slug?: string; count?: number; icons: IconRecord[] }
/** The index: the loved keys, then every other icon once, under its first category (catalogue order). The category
 *  pages list every member; a section links there. Each icon's lazy pack is the section it sits in on /icons. */
export function indexSections(all = icons()): IconSection[] {
  const loved = lovedIcons(all);
  const seen = new Set(loved.map((r) => r.name));
  const out: IconSection[] = [{ id: 'loved', title: t('icons.loved'), icons: loved }];
  for (const c of shownIconCategories()) {
    const list = all.filter((r) => r.categories[0] === c.slug && !seen.has(r.name));
    if (list.length) out.push({ id: c.slug, title: c.title, slug: c.slug, count: c.count, icons: list });
  }
  const placed = new Set(out.flatMap((s) => s.icons.map((r) => r.name)));
  const lost = all.filter((r) => !placed.has(r.name));
  if (lost.length) throw new Error(`/icons would miss ${lost.length} icons: ${lost.slice(0, 5).map((r) => r.name).join(', ')}`);
  return out;
}
/** name → the pack (section id) that carries its animation. */
export function packOf(all = icons()): Map<string, string> {
  return new Map(indexSections(all).flatMap((s) => s.icons.map((r) => [r.name, s.id] as const)));
}

/** S-04 "Related categories": the 3 sharing the most icons (ties: catalogue order); largest categories when none share. */
export function relatedCategories(slug: string, cats = shownIconCategories(), all = icons()): IconCategoryPage[] {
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
