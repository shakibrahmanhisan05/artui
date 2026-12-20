// The registry as the tools see it (ADR-08: one registry for the site, the MCP servers and the CLI).
// A RegistrySource reads files from packages/registry/out (or the same tree at /data/registry on the site, or a
// snapshot bundled in @tarunno/artui-mcp). Indexes are cached per process/isolate; detail files are read on demand.
import type {
  ComponentDetail, ComponentRecord, IconDetail, IconRecord, PaletteDetail, PaletteRecord, RegistryMeta, TemplateRecord,
} from 'registry/types';

import { kebab } from 'registry/names';

export { SITE, MCP_RATE_PER_MIN, RATE_LIMIT_MESSAGE } from 'registry/install';

export interface RegistrySource {
  /** Text of one registry file, e.g. "icons/index.json" or "r/button.json"; null when it doesn't exist. */
  read(rel: string): Promise<string | null>;
}

/** Names that may reach a file path: letters, digits and dashes only (no "..", no slashes). */
const SAFE = /^[A-Za-z0-9][A-Za-z0-9-]{0,79}$/;

export interface ShadcnItem {
  name: string;
  registryDependencies?: string[];
  dependencies?: string[];
  files: { path: string; type?: string; target?: string; content: string }[];
}

export class Registry {
  private readonly cache = new Map<string, Promise<unknown>>();
  constructor(readonly meta: RegistryMeta, private readonly source: RegistrySource) {}

  get version(): string { return this.meta.registryVersion; }

  private async parse<T>(rel: string): Promise<T | null> {
    const text = await this.source.read(rel);
    return text === null ? null : (JSON.parse(text) as T);
  }
  /** Cached read for the small, hot index files. A failed read is not cached. */
  private index<T>(rel: string, fallback?: T): Promise<T> {
    let p = this.cache.get(rel) as Promise<T> | undefined;
    if (!p) {
      p = this.parse<T>(rel).then((v) => {
        if (v !== null) return v;
        if (fallback !== undefined) return fallback;
        throw new Error(`registry file missing: ${rel}`);
      });
      p.catch(() => this.cache.delete(rel));
      this.cache.set(rel, p);
    }
    return p;
  }

  icons(): Promise<IconRecord[]> { return this.index('icons/index.json'); }
  components(): Promise<ComponentRecord[]> { return this.index('components/index.json'); }
  aliases(): Promise<Record<string, string>> { return this.index('components/aliases.json'); }
  palettes(): Promise<PaletteRecord[]> { return this.index('palettes/index.json'); }
  templates(): Promise<TemplateRecord[]> { return this.index('templates/index.json', [] as TemplateRecord[]); }

  /** By canonical name or a legacy alias (S-05: 62 renamed icons). */
  async icon(name: string): Promise<IconDetail | null> {
    if (!SAFE.test(name)) return null;
    const icons = await this.icons();
    const rec = icons.find((r) => r.name === name) ?? icons.find((r) => r.aliases.includes(name));
    return rec ? this.parse<IconDetail>(`icons/${rec.name}.json`) : null;
  }

  /** Accepts the PascalCase name, the kebab slug, or an alias of either (aliases resolve to their target). */
  async componentRecord(name: string): Promise<ComponentRecord | null> {
    if (!SAFE.test(name)) return null;
    const [list, aliases] = await Promise.all([this.components(), this.aliases()]);
    const lower = name.toLowerCase();
    const find = (n: string) => list.find((r) => r.name === n || r.slug === n) ?? list.find((r) => r.name.toLowerCase() === n.toLowerCase() || r.slug === n.toLowerCase());
    const direct = find(name);
    if (direct) return direct;
    const alias = Object.keys(aliases).find((a) => a.toLowerCase() === lower || kebab(a) === lower);
    return alias ? (find(aliases[alias]!) ?? null) : null;
  }
  async component(name: string): Promise<ComponentDetail | null> {
    const rec = await this.componentRecord(name);
    return rec ? this.parse<ComponentDetail>(`components/${rec.name}.json`) : null;
  }
  /** The shadcn registry item (source files) for a component slug: /r/{slug}.json. */
  async shadcnItem(slug: string): Promise<ShadcnItem | null> {
    return SAFE.test(slug) ? this.parse<ShadcnItem>(`r/${slug}.json`) : null;
  }

  /** A template exported for one framework (Phase 9 `template:export`, written by registry:build): the files of a
   *  runnable starter. null when the template or that target doesn't exist. */
  async templateFiles(slug: string, target: string): Promise<{ files: { path: string; content: string }[] } | null> {
    return SAFE.test(slug) && SAFE.test(target) ? this.parse(`templates/${slug}/${target}.json`) : null;
  }

  async palette(slug: string): Promise<PaletteDetail | null> {
    if (!SAFE.test(slug)) return null;
    const list = await this.palettes();
    return list.some((p) => p.slug === slug) ? this.parse<PaletteDetail>(`palettes/${slug}.json`) : null;
  }
}

/** Where a registry file is served on the site: r/ items at /r/{slug}.json, everything else at /data/registry/{rel}. */
export const sitePath = (rel: string) => (rel.startsWith('r/') ? `/${rel}` : `/data/registry/${rel}`);

/** A source over a Map (tests) or any object of files. */
export const memorySource = (files: Record<string, string>): RegistrySource => ({ read: async (rel) => files[rel] ?? null });
