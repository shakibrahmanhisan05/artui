import { phrase, queryWords, tokenize } from './normalize';
import type { SearchIconTuple } from './types';
import { SEARCH_TIEBREAK, SEARCH_WEIGHTS, type SearchSignal } from './weights';

/** An index entry with every string normalised once. */
export interface PreparedIcon {
  name: string;
  namePhrase: string;
  nameWords: string[];
  aliasPhrases: Set<string>;
  tags: string[];
  bn: string[];
  /** Every word of name, aliases, tags and Bangla keywords. */
  words: string[];
  /** Category slug words (and whole slug phrases) for this icon's categories. */
  categoryTerms: Set<string>;
}

export function prepareIcon(t: SearchIconTuple, categorySlugs: string[]): PreparedIcon {
  const [name, aliases, tags, bn, cats] = t;
  const nameTokens = tokenize(name);
  const aliasTokens = aliases.map(tokenize);
  const tagTokens = tags.map(tokenize);
  const bnTokens = bn.map(tokenize);
  const categoryTerms = new Set<string>();
  for (const n of cats) {
    const slug = categorySlugs[n - 1];
    if (!slug) continue;
    const toks = tokenize(slug);
    categoryTerms.add(phrase(toks));
    for (const w of toks) categoryTerms.add(w);
  }
  return {
    name,
    namePhrase: phrase(nameTokens),
    nameWords: nameTokens,
    aliasPhrases: new Set(aliasTokens.map(phrase)),
    tags: tagTokens.map(phrase),
    bn: bnTokens.map(phrase),
    words: [...new Set([...nameTokens, ...aliasTokens.flat(), ...tagTokens.flat(), ...bnTokens.flat()])],
    categoryTerms,
  };
}

export interface PreparedQuery {
  /** Query words without filler words ("the", "icon", ...). */
  tokens: string[];
  phrase: string;
  /** The phrase with every word kept ("sign in"); tried before the filler-free phrase for exact matches. */
  fullPhrase: string;
}
export const prepareQuery = (query: string): PreparedQuery => {
  const { all, content } = queryWords(query);
  return { tokens: content, phrase: phrase(content), fullPhrase: phrase(all) };
};

const MIN_PREFIX = 2;
const SIGNAL_ORDER: SearchSignal[] = ['exactName', 'aliasExact', 'namePrefix', 'tag', 'keywordsBn', 'tokenPrefix', 'category'];

/**
 * Score one icon for a query. Every signal that fires adds its weight once (token prefix: once per query word),
 * see `SEARCH_WEIGHTS`. Returns null for no match.
 */
export function scoreIcon(q: PreparedQuery, e: PreparedIcon): { score: number; match: SearchSignal } | null {
  if (!q.phrase) return null;
  const W = SEARCH_WEIGHTS;
  const hit: Partial<Record<SearchSignal, number>> = {};

  // Exact signals try the full phrase first ("sign in"), then the phrase without filler words ("bell icon" -> "bell").
  const phrases = q.fullPhrase === q.phrase ? [q.phrase] : [q.fullPhrase, q.phrase];
  const find = (list: string[]) => {
    for (const p of phrases) {
      const i = list.indexOf(p);
      if (i >= 0) return i;
    }
    return -1;
  };
  if (phrases.includes(e.namePhrase)) hit.exactName = W.exactName;
  else if (q.fullPhrase.length >= MIN_PREFIX && e.namePhrase.startsWith(q.fullPhrase)) hit.namePrefix = W.namePrefix;
  if (phrases.some((p) => e.aliasPhrases.has(p))) hit.aliasExact = W.aliasExact;

  const orderBonus = (i: number, n: number) => SEARCH_TIEBREAK.listOrder * (1 - i / n);
  const ti = find(e.tags);
  if (ti >= 0) hit.tag = W.tag + orderBonus(ti, e.tags.length);
  const bi = find(e.bn);
  if (bi >= 0) hit.keywordsBn = W.keywordsBn + orderBonus(bi, e.bn.length);

  let tokenHits = 0;
  let nameHits = 0;
  for (const t of q.tokens) {
    if (t.length < MIN_PREFIX && !e.words.includes(t)) continue;
    if (e.words.some((w) => w.startsWith(t))) {
      tokenHits++;
      if (e.nameWords.some((w) => w.startsWith(t))) nameHits++;
    }
  }
  if (tokenHits) hit.tokenPrefix = tokenHits * W.tokenPrefix + Math.min(0.9, nameHits * SEARCH_TIEBREAK.nameWord);

  if (e.categoryTerms.has(q.phrase) || q.tokens.some((t) => e.categoryTerms.has(t))) hit.category = W.category;

  let score = 0;
  let match: SearchSignal | null = null;
  for (const s of SIGNAL_ORDER) {
    const v = hit[s];
    if (v == null) continue;
    score += v;
    if (!match) match = s;
  }
  return match ? { score, match } : null;
}
