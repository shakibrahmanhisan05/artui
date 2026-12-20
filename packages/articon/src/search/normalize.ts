/**
 * Query and index normalisation (S-35.2): lowercase, NFKC, strip Latin diacritics, Bangla digits to Latin digits
 * for numeric tokens, and a light plural fold so "notifications" finds "notification". Both the index and the
 * query go through the same functions, so any consistent folding is safe.
 */
const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
const BENGALI_NON_DIGIT = /[\u0980-\u09E5\u09F0-\u09FF]/;

/** Lowercase, NFKC, strip Latin combining marks (Bengali vowel signs and the nukta are kept). */
export function normalizeText(s: string): string {
  return s
    .normalize('NFKC')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .normalize('NFKC');
}

/** Map Bangla digits to Latin digits in a token that has no Bengali letters ("৩ডি" stays; "৫০" becomes "50"). */
export function mapDigits(token: string): string {
  if (BENGALI_NON_DIGIT.test(token)) return token;
  return token.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));
}

/** Fold simple English plurals: batteries→battery, boxes→box, notifications→notification (Latin words only). */
export function stem(token: string): string {
  if (token.length < 4 || !/^[a-z]+$/.test(token)) return token;
  if (token.endsWith('ies') && token.length > 4) return token.slice(0, -3) + 'y';
  if (/(?:s|x|z|ch|sh)es$/.test(token)) return token.slice(0, -2);
  if (token.endsWith('s') && !/(?:ss|us|is)$/.test(token)) return token.slice(0, -1);
  return token;
}

const STOP = new Set(['a', 'an', 'the', 'of', 'for', 'to', 'in', 'on', 'and', 'or', 'with', 'icon', 'icons']);

/** Words exactly as typed after normalisation and digit mapping (no plural fold). */
export function tokenizeRaw(s: string): string[] {
  return normalizeText(s)
    .split(/[^\p{L}\p{M}\p{N}]+/u)
    .filter(Boolean)
    .map(mapDigits);
}

/** Split into words on anything that is not a letter, mark or digit; apply digit mapping and the plural fold. */
export function tokenize(s: string): string[] {
  return tokenizeRaw(s).map(stem);
}

/** Query words with filler words removed (kept as-is if the query is nothing but filler). */
export function queryTokens(query: string): string[] {
  return queryWords(query).content;
}

export interface QueryWords {
  /** Every word, plural-folded. */
  all: string[];
  /** The same without filler words (equals `all` if nothing is left), plural-folded. */
  content: string[];
  /** `all` as typed (not plural-folded). */
  allRaw: string[];
  /** `content` as typed (not plural-folded). */
  contentRaw: string[];
}

export function queryWords(query: string): QueryWords {
  const allRaw = tokenizeRaw(query);
  const all = allRaw.map(stem);
  const keep = all.map((t) => !STOP.has(t));
  const any = keep.some(Boolean);
  const pick = <T,>(a: T[]) => (any ? a.filter((_, i) => keep[i]) : a);
  return { all, content: pick(all), allRaw, contentRaw: pick(allRaw) };
}

export const phrase = (tokens: string[]) => tokens.join(' ');
