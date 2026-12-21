// Shared palette helpers for S-10/S-11/S-12 (build time).
import type { PaletteRecord } from 'registry/types';

/** WCAG level from a contrast ratio (S-11: AA ≥ 4.5, AAA ≥ 7; large-text AA ≥ 3). */
export function wcagLevel(ratio: number): 'AAA' | 'AA' | 'AA large' | null {
  if (ratio >= 7) return 'AAA';
  if (ratio >= 4.5) return 'AA';
  if (ratio >= 3) return 'AA large';
  return null;
}
/** S-10 card strip: bg, surface, primary, accent, accent2. */
export const STRIP = ['bg', 'surface', 'primary', 'accent', 'accent2'] as const;
/** S-10 order: Top 2026 first, then Bangladesh, then the rest in data order. */
export function orderGroups<T extends { slug: string }>(groups: T[]): T[] {
  const rank = (s: string) => (s === 'top-2026' ? 0 : s === 'bangladesh' ? 1 : 2);
  return [...groups].sort((a, b) => rank(a.slug) - rank(b.slug));
}
/** Palette choices for a template: its recommended ones first (S-14), then the rest in data order. */
export function recommendedFirst(all: PaletteRecord[], first: string[]): { slug: string; name: string; mode: 'light' | 'dark' }[] {
  const own = first.map((s) => all.find((p) => p.slug === s)).filter((p): p is PaletteRecord => !!p);
  return [...own, ...all.filter((p) => !own.includes(p))].map(({ slug, name, mode }) => ({ slug, name, mode: mode === 'dark' ? 'dark' : 'light' }));
}
export const ratioText = (r: number) => `${r.toFixed(1)}:1`;
export type { PaletteRecord };
