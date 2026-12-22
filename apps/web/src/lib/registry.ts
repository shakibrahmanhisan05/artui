// Build-time access to the registry output (ADR-08). Pages read counts and records from here only.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import type {
  ComponentCategory, ComponentDetail, ComponentRecord, IconCategory, IconDetail, IconRecord, PaletteDetail, PaletteGroup, PaletteRecord, RegistryMeta, TemplateRecord,
} from 'registry/types';

const OUT = path.resolve(process.cwd(), '../../packages/registry/out');
const cache = new Map<string, unknown>();
function read<T>(rel: string): T {
  if (!cache.has(rel)) cache.set(rel, JSON.parse(readFileSync(path.join(OUT, rel), 'utf8')));
  return cache.get(rel) as T;
}

export const meta = (): RegistryMeta => read<RegistryMeta>('meta.json');
export const icons = (): IconRecord[] => read<IconRecord[]>('icons/index.json');
export const iconCategories = (): IconCategory[] => read<IconCategory[]>('icons/categories.json');
export const icon = (name: string): IconDetail => read<IconDetail>(`icons/${name}.json`);
export type ComponentEntry = ComponentRecord & { catalogue?: false };
/** All component pages (catalogue items + alias-target implementation pages), catalogue order. */
export const componentPages = (): ComponentEntry[] => read<ComponentEntry[]>('components/index.json');
/** Catalogue items only (what counts and the index show; AC-S07-1). */
export const components = (): ComponentEntry[] => componentPages().filter((c) => c.catalogue !== false);
export const component = (name: string): ComponentDetail => read<ComponentDetail>(`components/${name}.json`);
export const componentCategories = (): ComponentCategory[] => read<ComponentCategory[]>('components/categories.json');
export const componentAliases = (): Record<string, string> => read<Record<string, string>>('components/aliases.json');
export const palettes = (): PaletteRecord[] => read<PaletteRecord[]>('palettes/index.json');
export const palette = (slug: string): PaletteDetail => read<PaletteDetail>(`palettes/${slug}.json`);
export const paletteGroups = (): PaletteGroup[] => read<PaletteGroup[]>('palettes/groups.json');
/** Templates that passed QA and Hisan's review, catalogue order (S-13). The registry leaves the others out. */
export const templates = (): TemplateRecord[] => read<TemplateRecord[]>('templates/index.json');
export const hasTemplate = (slug: string) => templates().some((t) => t.slug === slug);
/** AC-S07-2: "Only behaviour-tested" = status tested|documented and a behaviour test exists (manifest checks.behaviour ≠ "none"). */
export const isBehaviourTested = (c: ComponentRecord) => (c.status === 'tested' || c.status === 'documented') && c.behaviour !== 'none';
export const REGISTRY_OUT = OUT;
/** S-36 sitemaps: the day each item's record last changed (`icon:bell`, `component:Button`, `palette:…`, `template:…`). */
export const lastmods = (): Record<string, string> => read<Record<string, string>>('lastmod.json');
/** An icon's static outline SVG, for pages that show icons without their animation (the /bn pages, reduced motion). */
export const iconSvg = (name: string, size = 24): string =>
  readFileSync(path.join(OUT, 'svg', `${name}-outline.svg`), 'utf8').replace(/ width="24" height="24"/, ` width="${size}" height="${size}"`).replace(/ data-p="[^"]*"/g, '').trim();
