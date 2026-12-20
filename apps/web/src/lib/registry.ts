// Build-time access to the registry output (ADR-08). Pages read counts and records from here only.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { IconDetail, IconRecord, IconCategory, RegistryMeta } from 'registry/types';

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
export const REGISTRY_OUT = OUT;
