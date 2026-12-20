// The one shared scorer (ADR-05). Used by the site, the MCP servers and the CLI so results match.
// Icon ranking is Articon's own `searchIcons` (S-35.2 weights, ENHANCE-ARTICON §2); this adapter maps its
// `{ name, score }` hits back to registry records. Components, palettes and templates join the cross-type
// index later with the same `SEARCH_WEIGHTS`.
import { prepareIcon, prepareQuery, scoreIcon, searchIcons as articonSearch, tokenize, type PreparedIcon } from '@tarunno/articon/search';
import { kebab } from './names.ts';
import type { ComponentRecord, IconRecord } from './types.ts';

export { SEARCH_WEIGHTS } from '@tarunno/articon/search';

export interface ScoredIcon { record: IconRecord; score: number }

export function searchIcons(
  query: string,
  icons: readonly IconRecord[],
  opts: { limit?: number; category?: string } = {},
): ScoredIcon[] {
  const limit = Math.max(1, Math.min(opts.limit ?? 12, 50));
  const byName = new Map(icons.map((r) => [r.name, r] as const));
  const out: ScoredIcon[] = [];
  for (const hit of articonSearch(query, { limit: byName.size, category: opts.category })) {
    const record = byName.get(hit.name);
    if (!record) continue;
    out.push({ record, score: hit.score });
    if (out.length === limit) break;
  }
  return out;
}

// ── Components (S-32 search_components, CLI `artui search`) ──
// Same scorer and weights as icons (ADR-05): the component's kebab slug is the "name", its aliases are aliases, its
// family and preset target are tags, its category is the category. When nothing else matches, a description word
// match scores 5 (below every SEARCH_WEIGHTS tier), so plain-English queries still find something.

export interface ScoredComponent { record: ComponentRecord; score: number }
const DESCRIPTION_MATCH = 5;
interface PreparedComponent { record: ComponentRecord; icon: PreparedIcon; desc: Set<string> }
const preparedCache = new WeakMap<readonly ComponentRecord[], PreparedComponent[]>();

function prepareComponents(components: readonly ComponentRecord[], aliases: Record<string, string>): PreparedComponent[] {
  const hit = preparedCache.get(components);
  if (hit) return hit;
  const aliasesOf = new Map<string, string[]>();
  for (const [alias, target] of Object.entries(aliases)) aliasesOf.set(target, [...(aliasesOf.get(target) ?? []), kebab(alias)]);
  const cats = [...new Set(components.map((c) => c.categorySlug))].sort();
  const out = components.map((record) => {
    const tags = [kebab(record.family), ...(record.presetOf ? [kebab(record.presetOf)] : [])].filter((t) => t && t !== record.slug);
    const icon = prepareIcon([record.slug, aliasesOf.get(record.name) ?? [], tags, [], [cats.indexOf(record.categorySlug) + 1]], cats);
    return { record, icon, desc: new Set(tokenize(record.description)) };
  });
  preparedCache.set(components, out);
  return out;
}

export function searchComponents(
  query: string,
  components: readonly ComponentRecord[],
  aliases: Record<string, string>,
  opts: { limit?: number; category?: string; kind?: 'component' | 'preset' | 'any' } = {},
): ScoredComponent[] {
  const limit = Math.max(1, Math.min(opts.limit ?? 12, 50));
  const q = prepareQuery(query);
  if (!q.phrase) return [];
  const scored: ScoredComponent[] = [];
  for (const { record, icon, desc } of prepareComponents(components, aliases)) {
    if (opts.category && record.categorySlug !== opts.category) continue;
    if (opts.kind && opts.kind !== 'any' && record.kind !== opts.kind) continue;
    const s = scoreIcon(q, icon);
    if (s) scored.push({ record, score: s.score });
    else if (q.tokens.length && q.tokens.every((t) => desc.has(t))) scored.push({ record, score: DESCRIPTION_MATCH });
  }
  // Ties: components before presets, then catalogue (name) order — stable across runs.
  scored.sort((a, b) => b.score - a.score || (a.record.kind === b.record.kind ? 0 : a.record.kind === 'component' ? -1 : 1) || a.record.name.localeCompare(b.record.name));
  return scored.slice(0, limit);
}

/** "Did you mean" for not-found errors (S-32, S-33): scorer hits first, then the closest names by edit distance. */
export function suggest(name: string, candidates: readonly string[], scored: readonly string[] = [], n = 5): string[] {
  const out = [...new Set(scored)].slice(0, n);
  if (out.length >= n) return out;
  const target = name.toLowerCase();
  const near = candidates
    .map((c) => [c, editDistance(target, c.toLowerCase())] as const)
    .filter(([c, d]) => d <= Math.max(2, Math.floor(target.length / 3)) && !out.includes(c))
    .sort((a, b) => a[1] - b[1] || a[0].localeCompare(b[0]));
  for (const [c] of near) { if (out.length >= n) break; out.push(c); }
  return out;
}

function editDistance(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 8) return 99;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j]! + 1, cur[j - 1]! + 1, prev[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length]!;
}
