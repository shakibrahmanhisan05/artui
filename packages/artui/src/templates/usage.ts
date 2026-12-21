import { USAGE } from './usage.generated';

/** componentsUsed / iconsUsed for a template, read from the source by `pnpm templates:sync` (a test fails when stale). */
export function usage(slug: string): { componentsUsed: string[]; iconsUsed: string[] } {
  const u = (USAGE as Record<string, { componentsUsed: readonly string[]; iconsUsed: readonly string[] }>)[slug];
  return { componentsUsed: [...(u?.componentsUsed ?? [])], iconsUsed: [...(u?.iconsUsed ?? [])] };
}
