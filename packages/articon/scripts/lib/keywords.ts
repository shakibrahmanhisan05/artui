/**
 * Keyword data (ENHANCE-ARTICON §2): loading and validation shared by `scripts/build.ts` and `scripts/keywords.ts`.
 * Data lives in `src/data/keywords/NN-<category-slug>.json`, one file per primary category, keyed by canonical
 * icon name: { "bell": { "tags": [...], "keywordsBn": [...], "description": "..." } }.
 */
import fs from 'node:fs';
import path from 'node:path';

export interface KeywordEntry {
  tags: string[];
  keywordsBn: string[];
  description: string;
}
export interface IconRef {
  name: string;
  categories: number[];
  aliases: string[];
}

export const LIMITS = {
  tagsMin: 6,
  tagsMax: 15,
  bnMin: 3,
  bnMax: 8,
  descMax: 140,
  descMin: 25,
  /** A tag shared by more icons than this is too generic to help search (ENHANCE-ARTICON §2.2). */
  tagShareMax: 25,
} as const;

const BANNED_TAGS = new Set(['icon', 'icons', 'symbol', 'glyph', 'button', 'extension', 'animated', 'animation', 'svg', 'ui']);
const TAG_RE = /^[a-z0-9]+(?:[ '\-+&.][a-z0-9]+)*$/;
const BN_RE = /^[\u0980-\u09FF]+(?: [\u0980-\u09FF]+)*$/;

export const KEYWORDS_DIR = path.resolve(import.meta.dirname, '..', '..', 'src', 'data', 'keywords');

/** NFKC so a precomposed ড় (U+09DC) and its decomposed form compare equal everywhere. */
export const nfkc = (s: string) => s.normalize('NFKC');

export interface LoadedFile {
  file: string;
  /** Leading number in the file name (the primary category it covers). */
  category: number;
  entries: Record<string, KeywordEntry>;
}

export function listKeywordFiles(dir = KEYWORDS_DIR): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => /^\d\d-.+\.json$/.test(f)).sort().map((f) => path.join(dir, f));
}

export function loadKeywordFile(file: string, errors: string[]): LoadedFile {
  const base = path.basename(file);
  const category = Number(base.slice(0, 2));
  let raw: unknown;
  try {
    raw = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
  } catch (e) {
    errors.push(`${base}: not valid JSON (${(e as Error).message})`);
    return { file, category, entries: {} };
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    errors.push(`${base}: top level must be an object keyed by icon name`);
    return { file, category, entries: {} };
  }
  const entries: Record<string, KeywordEntry> = {};
  for (const [name, v] of Object.entries(raw as Record<string, any>)) {
    if (!v || typeof v !== 'object') { errors.push(`${base}/${name}: entry must be an object`); continue; }
    const extra = Object.keys(v).filter((k) => !['tags', 'keywordsBn', 'description'].includes(k));
    if (extra.length) errors.push(`${base}/${name}: unknown field(s) ${extra.join(', ')} (allowed: tags, keywordsBn, description)`);
    entries[name] = {
      tags: Array.isArray(v.tags) ? v.tags.map((t: unknown) => (typeof t === 'string' ? nfkc(t) : String(t))) : (v.tags as any),
      keywordsBn: Array.isArray(v.keywordsBn) ? v.keywordsBn.map((t: unknown) => (typeof t === 'string' ? nfkc(t) : String(t))) : (v.keywordsBn as any),
      description: typeof v.description === 'string' ? v.description : (v.description as any),
    };
  }
  return { file, category, entries };
}

/** Validate one entry; returns problems (empty = fine). `icon` supplies name and aliases for redundancy checks. */
export function validateEntry(icon: IconRef, e: KeywordEntry): { errors: string[]; warnings: string[] } {
  const errors: string[] = [];
  const warnings: string[] = [];
  const at = icon.name;

  // tags
  if (!Array.isArray(e.tags)) errors.push(`${at}: tags must be an array`);
  else {
    if (e.tags.length < LIMITS.tagsMin || e.tags.length > LIMITS.tagsMax)
      errors.push(`${at}: ${e.tags.length} tags (need ${LIMITS.tagsMin}-${LIMITS.tagsMax})`);
    const seen = new Set<string>();
    const own = new Set([icon.name, ...icon.aliases].map((s) => s.replace(/-/g, ' ')));
    for (const t of e.tags) {
      if (typeof t !== 'string') { errors.push(`${at}: tag is not a string`); continue; }
      if (t !== t.trim() || t !== t.toLowerCase() || !TAG_RE.test(t) || t.length > 32 || t.split(' ').length > 4)
        errors.push(`${at}: bad tag "${t}" (lowercase ASCII words, max 4 words, no edge spaces)`);
      if (BANNED_TAGS.has(t)) errors.push(`${at}: tag "${t}" is too generic to be useful`);
      if (seen.has(t)) errors.push(`${at}: duplicate tag "${t}"`);
      seen.add(t);
      if (own.has(t.replace(/-/g, ' '))) errors.push(`${at}: tag "${t}" repeats the icon's own name or alias (already matched at weight 100/80)`);
    }
  }

  // Bangla
  if (!Array.isArray(e.keywordsBn)) errors.push(`${at}: keywordsBn must be an array`);
  else {
    if (e.keywordsBn.length < LIMITS.bnMin || e.keywordsBn.length > LIMITS.bnMax)
      errors.push(`${at}: ${e.keywordsBn.length} keywordsBn (need ${LIMITS.bnMin}-${LIMITS.bnMax})`);
    const seen = new Set<string>();
    for (const t of e.keywordsBn) {
      if (typeof t !== 'string') { errors.push(`${at}: keywordsBn entry is not a string`); continue; }
      if (!BN_RE.test(t)) errors.push(`${at}: keywordsBn "${t}" must be Bengali script and single spaces only (no Latin, digits, punctuation)`);
      if (t.length > 30) errors.push(`${at}: keywordsBn "${t}" is long (max 30 characters)`);
      if (seen.has(t)) errors.push(`${at}: duplicate keywordsBn "${t}"`);
      seen.add(t);
    }
  }

  // description
  const d = e.description;
  if (typeof d !== 'string') errors.push(`${at}: description must be a string`);
  else {
    const len = Array.from(d).length;
    if (len > LIMITS.descMax) errors.push(`${at}: description is ${len} characters (max ${LIMITS.descMax})`);
    if (len < LIMITS.descMin) errors.push(`${at}: description is too short (${len}, min ${LIMITS.descMin})`);
    if (/[\r\n\t]/.test(d)) errors.push(`${at}: description must be a single line`);
    if (d !== d.trim()) errors.push(`${at}: description has edge spaces`);
    if (!/^[A-Z0-9]/.test(d)) errors.push(`${at}: description must start with a capital letter`);
    if (!/[.]$/.test(d)) errors.push(`${at}: description must end with a full stop`);
    if (/\.\s+[A-Z]/.test(d)) errors.push(`${at}: description must be ONE sentence`);
    if (/\bicons?\b/i.test(d)) warnings.push(`${at}: description says "icon" (say what is drawn instead)`);
    if (!/\b(use|used|for|when|to)\b/i.test(d)) warnings.push(`${at}: description should say when to use it`);
  }
  return { errors, warnings };
}

export interface ValidationResult {
  errors: string[];
  warnings: string[];
  byName: Map<string, KeywordEntry>;
  /** tag → icon names carrying it */
  tagShare: Map<string, string[]>;
}

/**
 * Validate a set of loaded files against the icon list.
 * @param opts.complete require every icon to be covered (build / final check); false = only validate what exists.
 */
export function validateFiles(files: LoadedFile[], icons: IconRef[], opts: { complete: boolean; globalShare: boolean }): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const byName = new Map<string, KeywordEntry>();
  const owner = new Map<string, string>();
  const ref = new Map(icons.map((i) => [i.name, i]));
  const aliasOf = new Map<string, string>();
  for (const i of icons) for (const a of i.aliases) aliasOf.set(a, i.name);

  for (const f of files) {
    const base = path.basename(f.file);
    for (const [name, entry] of Object.entries(f.entries)) {
      const icon = ref.get(name);
      if (!icon) {
        errors.push(`${base}: "${name}" is not a canonical icon name${aliasOf.has(name) ? ` (it is an alias of "${aliasOf.get(name)}"; use that)` : ''}`);
        continue;
      }
      if (icon.categories[0] !== f.category) errors.push(`${base}: "${name}" has primary category ${icon.categories[0]}; it belongs in file ${String(icon.categories[0]).padStart(2, '0')}-*.json`);
      if (owner.has(name)) { errors.push(`${name}: written twice (${owner.get(name)} and ${base})`); continue; }
      owner.set(name, base);
      const r = validateEntry(icon, entry);
      errors.push(...r.errors);
      warnings.push(...r.warnings);
      byName.set(name, entry);
    }
  }

  if (opts.complete) {
    const missing = icons.filter((i) => !byName.has(i.name)).map((i) => i.name);
    if (missing.length) errors.push(`missing keyword entries for ${missing.length} icon(s): ${missing.slice(0, 40).join(', ')}${missing.length > 40 ? ', …' : ''}`);
  }

  const tagShare = new Map<string, string[]>();
  for (const [name, e] of byName) for (const t of Array.isArray(e.tags) ? e.tags : []) {
    if (!tagShare.has(t)) tagShare.set(t, []);
    tagShare.get(t)!.push(name);
  }
  for (const [t, names] of tagShare) {
    if (names.length > LIMITS.tagShareMax) {
      const msg = `tag "${t}" is on ${names.length} icons (max ${LIMITS.tagShareMax}; too generic): ${names.slice(0, 12).join(', ')}${names.length > 12 ? ', …' : ''}`;
      (opts.globalShare ? errors : warnings).push(msg);
    }
  }
  return { errors, warnings, byName, tagShare };
}

export function loadAll(errors: string[], dir = KEYWORDS_DIR): LoadedFile[] {
  return listKeywordFiles(dir).map((f) => loadKeywordFile(f, errors));
}
