// S-35.2 cross-type search index (search/all.json) and its scorer, used by the site's search dialog (S-01).
// Browser-safe: imports only Articon's scoring functions, never its bundled icon index.
import { prepareIcon, prepareQuery, scoreIcon, tokenize, type PreparedIcon } from '@tarunno/articon/search';
import { kebab } from './names.ts';
import type { ComponentRecord, IconRecord, PaletteRecord, TemplateRecord } from './types.ts';

/** i = icon, c = component, p = palette, t = template, g = page. The order is also the tie-break order (S-35.2). */
export type SearchKind = 'i' | 'c' | 'p' | 't' | 'g';
export const SEARCH_KINDS: readonly SearchKind[] = ['i', 'c', 'p', 't', 'g'];

/** S-34 `{ t, id, n, k, bn, cat }`, plus `a` and `w`: S-35.2 weighs aliases (80) and plain description words apart from
 * keywords (40), so they can't share `k`. Empty lists are left out to keep the file small. */
export interface SearchDoc {
  t: SearchKind;
  /** URL segment: icon name, component/palette/template slug, or a page path. */
  id: string;
  /** Display name, when it isn't the id. */
  n?: string;
  a?: string[];
  k?: string[];
  bn?: string[];
  cat?: string[];
  /** Description words that match nothing else: worth 5 points, below every S-35.2 weight. */
  w?: string[];
  /** Palettes: background, primary and accent, for the swatch. */
  c?: [string, string, string];
}
export interface SearchAll { v: 1; docs: SearchDoc[] }

const STOP = new Set('a an and any are as at be by can for from has have in into is it its of on or per that the their them then this to use used uses using when with you your one two not no'.split(' '));
const words = (text: string, seen: readonly string[]) => {
  const have = new Set(seen.flatMap((s) => tokenize(s)));
  return [...new Set(tokenize(text))].filter((w) => w.length > 2 && !STOP.has(w) && !have.has(w));
};
const compact = (d: SearchDoc): SearchDoc => Object.fromEntries(Object.entries(d).filter(([, v]) => v !== undefined && !(Array.isArray(v) && v.length === 0))) as unknown as SearchDoc;

export interface SearchSources {
  icons: readonly IconRecord[];
  components: readonly ComponentRecord[];
  componentAliases: Readonly<Record<string, string>>;
  palettes: readonly PaletteRecord[];
  templates: readonly TemplateRecord[];
}

export function buildSearchDocs(src: SearchSources): SearchDoc[] {
  const aliasesOf = new Map<string, string[]>();
  for (const [alias, target] of Object.entries(src.componentAliases)) aliasesOf.set(target, [...(aliasesOf.get(target) ?? []), kebab(alias)]);
  return [
    ...src.icons.map((r): SearchDoc => ({ t: 'i', id: r.name, a: r.aliases, k: r.tags, bn: r.keywordsBn, cat: r.categories })),
    ...src.components.map((r): SearchDoc => {
      const a = aliasesOf.get(r.name) ?? [];
      const k = [kebab(r.family), ...(r.presetOf ? [kebab(r.presetOf)] : [])].filter((x) => x && x !== r.slug);
      // Generated one-liners ("X is a component in the Y category.") only repeat the name and category.
      const text = / in the .+ category\.$/.test(r.description) ? '' : r.description;
      return { t: 'c', id: r.slug, n: r.name, a, k, cat: [r.categorySlug], w: words(text, [r.slug, r.categorySlug, ...a, ...k]) };
    }),
    ...src.palettes.map((r): SearchDoc => {
      const k = [r.mode, ...r.best_for.split(/[,;]/).map((s) => s.trim().toLowerCase()).filter(Boolean)];
      return { t: 'p', id: r.slug, n: r.name, k, cat: [r.group], w: words(r.vibe, [r.slug, r.group, ...k]), c: [r.colors.bg, r.colors.primary, r.colors.accent] };
    }),
    ...src.templates.map((r): SearchDoc => ({ t: 't', id: r.slug, n: r.name, k: r.tags, w: words(`${r.sections.join(' ')} ${r.description}`, [r.slug, ...r.tags]) })),
  ].map(compact);
}

const DESCRIPTION_MATCH = 5;
interface Prepared { doc: SearchDoc; icon: PreparedIcon; words: Set<string>; order: number }
export interface SearchGroup { kind: SearchKind; docs: SearchDoc[]; total: number }
/** Groups with a match, the group holding the best match first (ties: icons, components, palettes, templates, pages). */
export type SearchFn = (query: string, perGroup?: number) => SearchGroup[];

export function createSearch(index: SearchAll): SearchFn {
  const prepared: Prepared[] = index.docs.map((doc, order) => {
    const cats = doc.cat ?? [];
    // Pages are found by their title; everything else by its id, which is the name in kebab case.
    const name = doc.t === 'g' ? (doc.n ?? doc.id) : doc.id;
    return { doc, order, words: new Set(doc.w), icon: prepareIcon([name, doc.a ?? [], doc.k ?? [], doc.bn ?? [], cats.map((_, i) => i + 1)], cats) };
  });
  return (query, perGroup = 8) => {
    const q = prepareQuery(query);
    if (!q.phrase) return [];
    const hits = new Map<SearchKind, { p: Prepared; score: number }[]>();
    for (const p of prepared) {
      const score = scoreIcon(q, p.icon)?.score ?? (q.tokens.length && q.tokens.every((t) => p.words.has(t)) ? DESCRIPTION_MATCH : 0);
      if (!score) continue;
      const list = hits.get(p.doc.t);
      if (list) list.push({ p, score }); else hits.set(p.doc.t, [{ p, score }]);
    }
    return SEARCH_KINDS
      .flatMap((kind) => {
        const list = hits.get(kind)?.sort((a, b) => b.score - a.score || a.p.order - b.p.order);
        return list ? [{ kind, best: list[0]!.score, total: list.length, docs: list.slice(0, perGroup).map((h) => h.p.doc) }] : [];
      })
      // Tiers, not raw scores: tie-break fractions must not reorder groups that matched equally well.
      .sort((a, b) => Math.floor(b.best / 10) - Math.floor(a.best / 10))
      .map(({ kind, docs, total }) => ({ kind, docs, total }));
  };
}
