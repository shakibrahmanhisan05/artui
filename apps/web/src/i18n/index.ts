// One lookup for every user-facing string: generated keys (en.ts / bn.ts from specs.md) plus the
// few pending S-01 keys. `t('icons.count', { n: 597 })` fills {placeholders}.
import { en, type CopyKey } from './en.ts';
import { bn } from './bn.ts';
import { pending } from './pending.ts';

export type Lang = 'en' | 'bn';
export type Key = CopyKey | keyof typeof pending;

export function t(key: Key, vars: Record<string, string | number> = {}, lang: Lang = 'en'): string {
  const table = (lang === 'bn' ? bn : en) as Record<string, string>;
  const raw = table[key] ?? (en as Record<string, string>)[key] ?? (pending as Record<string, string>)[key];
  if (raw === undefined) throw new Error(`Missing copy key: ${key}`);
  return raw.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

/** Bangla digits for bn pages (S-00): the shared helper. */
export const toBnDigits = (s: string | number) => String(s).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]!);
