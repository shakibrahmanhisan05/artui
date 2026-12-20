// The ten S-32 tools. Inputs are JSON Schema subsets (additionalProperties: false) checked by validate.ts; outputs
// go out as text JSON + structuredContent. Every result carries registryVersion and per-item site URLs.
import { ICON_CATEGORY_SLUGS } from 'registry/categories';
import { RULE_TOPICS, designRules, type RuleTopic } from 'registry/design-rules';
import { agentPrompt, htmlCode, reactCode, vueCode, VARIANTS, type IconVariant } from 'registry/icon-code';
import { PKG, cliAdd, cliCreate, npmInstall } from 'registry/install';
import componentCategories from 'registry/out/components/categories.json';
import paletteGroups from 'registry/out/palettes/groups.json';
import { searchComponents, searchIcons, suggest } from 'registry/search';
import { buildTheme } from 'registry/theme';
import { DEFAULTS as LAB_DEFAULTS, DENSITIES, INTENSITIES, PACKS, PERSONALITIES } from 'registry/theme-state';
import type { PaletteExport } from 'registry/types';
import { SITE, type Registry } from './data.ts';
import type { ObjectSchema } from './validate.ts';

export type Out = Record<string, unknown>;
export interface ToolDef {
  name: string;
  title: string;
  description: string;
  inputSchema: ObjectSchema;
  outputSchema: Record<string, unknown>;
  run(args: Record<string, unknown>, reg: Registry): Promise<Out>;
}

/** A tool-level failure the agent should see as a result (isError: true), not a protocol error (S-32). */
export class ToolError extends Error {}

export const ANNOTATIONS = { readOnlyHint: true, openWorldHint: false } as const;

const notFound = (kind: string, name: string, hint: string, suggestions: string[]) =>
  new ToolError(`No ${kind} named "${name}". ${hint}${suggestions.length ? ` Did you mean: ${suggestions.join(', ')}?` : ''}`);

// ── Output-schema helpers (loose on purpose: clients validate structuredContent against these) ──
const str = { type: 'string' } as const;
const num = { type: 'number' } as const;
const bool = { type: 'boolean' } as const;
const strs = { type: 'array', items: str } as const;
const any = {} as const;
const obj = (properties: Record<string, unknown>, required = Object.keys(properties)) => ({ type: 'object', properties, required });
const result = (properties: Record<string, unknown>, required?: string[]) =>
  obj({ registryVersion: str, ...properties }, required ? ['registryVersion', ...required] : undefined);

const COMPONENT_CATEGORY_SLUGS = (componentCategories as { slug: string }[]).map((c) => c.slug);
const PALETTE_GROUP_SLUGS = (paletteGroups as { slug: string }[]).map((g) => g.slug);
const PALETTE_FORMATS = ['css', 'tailwind', 'shadcn', 'tokens', 'themeconfig', 'json'] as const;
const ICON_FORMATS = ['react', 'svg', 'html', 'vue', 'agent'] as const;
/** S-32 code cap for get_icon, and get_component's source cap. */
export const ICON_CODE_MAX = 20 * 1024;
export const SOURCE_MAX = 200 * 1024;
const byteLength = (s: string) => new TextEncoder().encode(s).length;

export const searchIconsTool: ToolDef = {
  name: 'search_icons',
  title: 'Search Articon icons',
  description:
    'Search the Articon animated icon set by name, alias, tag or Bangla keyword. Returns the best matches with their docs URL. Use get_icon for code.',
  inputSchema: {
    type: 'object',
    properties: {
      query: { type: 'string', minLength: 1, maxLength: 80, description: 'What the icon shows, e.g. "bell" or "টাকা".' },
      limit: { type: 'integer', minimum: 1, maximum: 50, default: 12, description: 'Max results (1–50).' },
      category: { type: 'string', enum: ICON_CATEGORY_SLUGS, description: 'Only icons in this category.' },
    },
    required: ['query'],
    additionalProperties: false,
  },
  outputSchema: result({ results: { type: 'array', items: obj({ name: str, displayName: str, categories: strs, tags: strs, score: num, url: str }) } }),
  async run(args, reg) {
    const hits = searchIcons(String(args.query), await reg.icons(), { limit: args.limit as number, category: args.category as string | undefined });
    return {
      registryVersion: reg.version,
      results: hits.map(({ record: r, score }) => ({
        name: r.name, displayName: r.displayName, categories: r.categories, tags: r.tags, score, url: `${SITE}/icons/${r.name}`,
      })),
    };
  },
};

const getIconTool: ToolDef = {
  name: 'get_icon',
  title: 'Get an Articon icon',
  description:
    'Code for one Articon icon in a variant and format (React, SVG, HTML custom element, Vue or an agent prompt), with its motion and accessibility facts.',
  inputSchema: {
    type: 'object',
    properties: {
      name: { type: 'string', minLength: 1, maxLength: 80, description: 'Icon name from search_icons, e.g. "bell".' },
      variant: { type: 'string', enum: VARIANTS, default: 'outline', description: 'Visual variant.' },
      format: { type: 'string', enum: ICON_FORMATS, default: 'react', description: 'Code format.' },
    },
    required: ['name'],
    additionalProperties: false,
  },
  outputSchema: result({
    name: str, displayName: str, variant: str, format: str, code: str, install: str,
    motion: obj({ trigger: str, durationMs: num, animatedParts: strs }),
    a11y: obj({ decorativeByDefault: bool, suggestedLabel: str }), url: str,
  }),
  async run(args, reg) {
    const name = String(args.name);
    const icon = await reg.icon(name);
    if (!icon) {
      const icons = await reg.icons();
      throw notFound('icon', name, `Try search_icons with "${name}".`, suggest(name, icons.map((r) => r.name), searchIcons(name, icons, { limit: 5 }).map((h) => h.record.name)));
    }
    const variant = args.variant as IconVariant;
    const format = args.format as (typeof ICON_FORMATS)[number];
    const svg = icon.svg[variant];
    const code =
      format === 'react' ? reactCode(icon.component, variant, 32)
      : format === 'svg' ? svg
      : format === 'html' ? htmlCode(icon.name, variant, reg.meta.packages[PKG.articon] ?? 'latest')
      : format === 'vue' ? vueCode(icon.name, variant)
      : agentPrompt({ name: icon.name, displayName: icon.displayName, component: icon.component, durationMs: icon.durationMs, animatedParts: icon.animatedParts, suggestedLabel: icon.a11y.suggestedLabel }, variant);
    if (byteLength(code) > ICON_CODE_MAX) throw new ToolError(`The ${format} code for "${icon.name}" is over 20 KB; download it from ${SITE}/icons/${icon.name}.`);
    return {
      registryVersion: reg.version,
      name: icon.name, displayName: icon.displayName, variant, format, code,
      install: npmInstall(PKG.articon),
      motion: { trigger: icon.defaultTrigger, durationMs: icon.durationMs, animatedParts: icon.animatedParts },
      a11y: icon.a11y,
      url: `${SITE}/icons/${icon.name}`,
    };
  },
};

const searchComponentsTool: ToolDef = {
  name: 'search_components',
  title: 'Search ArtUI components',
  description:
    'Search ArtUI React components and presets by name, alias, family or purpose. Returns the best matches with their docs URL. Use get_component for props and code.',
  inputSchema: {
    type: 'object',
    properties: {
      query: { type: 'string', minLength: 1, maxLength: 80, description: 'What you need, e.g. "date picker" or "pricing".' },
      limit: { type: 'integer', minimum: 1, maximum: 50, default: 12, description: 'Max results (1–50).' },
      category: { type: 'string', enum: COMPONENT_CATEGORY_SLUGS, description: 'Only this category.' },
      kind: { type: 'string', enum: ['component', 'preset', 'any'], default: 'any', description: 'Components, presets or both.' },
    },
    required: ['query'],
    additionalProperties: false,
  },
  outputSchema: result({ results: { type: 'array', items: obj({ name: str, kind: str, category: str, status: str, description: str, score: num, url: str }) } }),
  async run(args, reg) {
    const [list, aliases] = await Promise.all([reg.components(), reg.aliases()]);
    const hits = searchComponents(String(args.query), list, aliases, {
      limit: args.limit as number, category: args.category as string | undefined, kind: args.kind as 'component' | 'preset' | 'any',
    });
    return {
      registryVersion: reg.version,
      results: hits.map(({ record: r, score }) => ({
        name: r.name, kind: r.kind, category: r.categorySlug, status: r.status, description: r.description, score, url: `${SITE}/components/${r.slug}`,
      })),
    };
  },
};

const getComponentTool: ToolDef = {
  name: 'get_component',
  title: 'Get an ArtUI component',
  description:
    'One ArtUI component: install line, import, CSS files, props, states, keyboard, ARIA and motion. format "source" adds the source files (copy-paste install).',
  inputSchema: {
    type: 'object',
    properties: {
      name: { type: 'string', minLength: 1, maxLength: 80, description: 'Component name or slug, e.g. "Button" or "date-picker". Aliases work.' },
      format: { type: 'string', enum: ['import', 'source'], default: 'import', description: '"import" (npm) or "source" (files).' },
    },
    required: ['name'],
    additionalProperties: false,
  },
  outputSchema: result({
    name: str, kind: str, status: str, install: str, import: str, css: strs, props: { type: 'array' }, states: strs,
    keyboard: { type: 'array' }, aria: any, motion: any, url: str,
    files: { type: 'array', items: obj({ path: str, content: str }) }, dependencies: strs,
  }, ['name', 'kind', 'status', 'install', 'import', 'css', 'props', 'states', 'keyboard', 'url']),
  async run(args, reg) {
    const name = String(args.name);
    const c = await reg.component(name);
    if (!c) {
      const [list, aliases] = await Promise.all([reg.components(), reg.aliases()]);
      throw notFound('component', name, `Try search_components with "${name}".`,
        suggest(name, list.map((r) => r.name), searchComponents(name, list, aliases, { limit: 5 }).map((h) => h.record.name)));
    }
    const docs = c.docsJson as { props?: unknown[]; keyboard?: unknown[]; aria?: unknown; motion?: unknown };
    const base: Out = {
      registryVersion: reg.version,
      name: c.name, kind: c.kind, status: c.status,
      install: c.install.package, import: c.install.import, css: c.install.css,
      props: docs.props ?? [], states: c.states, keyboard: docs.keyboard ?? [], aria: docs.aria ?? null, motion: docs.motion ?? null,
      url: `${SITE}/components/${c.slug}`,
    };
    if (args.format !== 'source') return base;
    // The npm stdio package leaves r/ out and fetches it from the site; offline that read fails.
    const item = await reg.shadcnItem(c.slug).catch(() => null);
    if (!item) throw new ToolError(`Source for "${c.name}" isn't available here; use the CLI: ${cliAdd(c.slug)}`);
    const files = item.files.map((f) => ({ path: f.path, content: f.content }));
    if (byteLength(JSON.stringify(files)) > SOURCE_MAX) throw new ToolError(`Too large; use the CLI: ${cliAdd(c.name)}`);
    const dependencies = [
      ...(item.registryDependencies ?? []).map((u) => u.replace(/^.*\//, '').replace(/\.json$/, '')),
      ...(item.dependencies ?? []),
    ];
    return { ...base, files, dependencies };
  },
};

const listPalettesTool: ToolDef = {
  name: 'list_palettes',
  title: 'List ArtUI palettes',
  description: 'The 68 curated ArtUI palettes (light and dark, including Bangladesh palettes), with key colours, what each is best for and text contrast.',
  inputSchema: {
    type: 'object',
    properties: {
      group: { type: 'string', enum: PALETTE_GROUP_SLUGS, description: 'Only this group.' },
      mode: { type: 'string', enum: ['light', 'dark'], description: 'Only light or only dark palettes.' },
    },
    additionalProperties: false,
  },
  outputSchema: result({
    palettes: { type: 'array', items: obj({ slug: str, name: str, group: str, mode: str, bestFor: str, colors: obj({ bg: str, primary: str, accent: str }), contrastTextOnBg: num, url: str }) },
  }),
  async run(args, reg) {
    const list = (await reg.palettes()).filter((p) => (!args.group || p.group === args.group) && (!args.mode || p.mode === args.mode));
    return {
      registryVersion: reg.version,
      palettes: list.map((p) => ({
        slug: p.slug, name: p.name, group: p.group, mode: p.mode, bestFor: p.best_for,
        colors: { bg: p.colors.bg, primary: p.colors.primary, accent: p.colors.accent },
        contrastTextOnBg: p.contrast.text_on_bg, url: `${SITE}/palettes/${p.slug}`,
      })),
    };
  },
};

const getPaletteTool: ToolDef = {
  name: 'get_palette',
  title: 'Get an ArtUI palette',
  description: 'One palette as CSS variables, a Tailwind v4 theme, shadcn variables, design tokens, an ArtUI ThemeConfig or raw JSON, with contrast and type pairing.',
  inputSchema: {
    type: 'object',
    properties: {
      slug: { type: 'string', minLength: 1, maxLength: 80, description: 'Palette slug from list_palettes, e.g. "cloud-dancer-persimmon".' },
      format: { type: 'string', enum: PALETTE_FORMATS, default: 'css', description: 'Export format.' },
    },
    required: ['slug'],
    additionalProperties: false,
  },
  outputSchema: result({ slug: str, name: str, mode: str, format: str, code: str, contrast: { type: 'object' }, typePairing: str, url: str }),
  async run(args, reg) {
    const slug = String(args.slug);
    const p = await reg.palette(slug);
    if (!p) throw notFound('palette', slug, 'Try list_palettes.', suggest(slug, (await reg.palettes()).map((x) => x.slug)));
    const format = args.format as PaletteExport | 'json';
    return {
      registryVersion: reg.version,
      slug: p.slug, name: p.name, mode: p.mode, format, code: p.exportText[format],
      contrast: p.contrast, typePairing: p.type_pairing, url: `${SITE}/palettes/${p.slug}`,
    };
  },
};

const listTemplatesTool: ToolDef = {
  name: 'list_templates',
  title: 'List ArtUI templates',
  description: 'Starter site templates built from ArtUI components and Articon icons, with their style pack, recommended palettes and sections.',
  inputSchema: {
    type: 'object',
    properties: { tag: { type: 'string', minLength: 1, maxLength: 40, description: 'Only templates with this tag, e.g. "saas".' } },
    additionalProperties: false,
  },
  outputSchema: result({
    templates: { type: 'array', items: obj({ slug: str, name: str, description: str, stylePack: str, recommendedPalettes: strs, sections: strs, url: str }) },
  }),
  async run(args, reg) {
    const list = (await reg.templates()).filter((t) => !args.tag || t.tags.includes(String(args.tag)));
    return {
      registryVersion: reg.version,
      templates: list.map((t) => ({
        slug: t.slug, name: t.name, description: t.description, stylePack: t.stylePack,
        recommendedPalettes: t.recommendedPalettes, sections: t.sections, url: `${SITE}/templates/${t.slug}`,
      })),
    };
  },
};

const getTemplateTool: ToolDef = {
  name: 'get_template',
  title: 'Get an ArtUI template',
  description: 'How to start a project from one template: the CLI command for Astro, Next.js or Vite, and the components, icons and sections it uses.',
  inputSchema: {
    type: 'object',
    properties: {
      slug: { type: 'string', minLength: 1, maxLength: 80, description: 'Template slug from list_templates.' },
      target: { type: 'string', enum: ['astro', 'next', 'vite'], default: 'vite', description: 'Framework.' },
    },
    required: ['slug'],
    additionalProperties: false,
  },
  outputSchema: result({ slug: str, target: str, command: str, componentsUsed: strs, iconsUsed: strs, sections: strs, url: str }),
  async run(args, reg) {
    const slug = String(args.slug);
    const list = await reg.templates();
    const t = list.find((x) => x.slug === slug);
    if (!t) throw notFound('template', slug, 'Try list_templates.', suggest(slug, list.map((x) => x.slug)));
    const target = String(args.target);
    return {
      registryVersion: reg.version,
      slug: t.slug, target, command: cliCreate(t.slug, target),
      componentsUsed: t.componentsUsed, iconsUsed: t.iconsUsed, sections: t.sections, url: `${SITE}/templates/${t.slug}`,
    };
  },
};

const buildThemeTool: ToolDef = {
  name: 'build_theme',
  title: 'Build an ArtUI theme',
  description:
    'A complete ArtUI theme from a palette, style pack, motion personality, mode and density: ThemeConfig JSON, CSS variables, a Tailwind v4 theme, contrast warnings and a Theme Lab link.',
  inputSchema: {
    type: 'object',
    properties: {
      palette: { type: 'string', minLength: 1, maxLength: 80, description: 'Palette slug from list_palettes.' },
      stylePack: { type: 'string', enum: PACKS, default: 'clean-minimal', description: 'Style pack.' },
      motion: { type: 'string', enum: PERSONALITIES, default: 'calm', description: 'Motion personality.' },
      intensity: { type: 'string', enum: INTENSITIES, default: 'standard', description: 'Motion intensity.' },
      mode: { type: 'string', enum: ['light', 'dark'], description: 'Defaults to the palette’s own mode.' },
      density: { type: 'string', enum: DENSITIES, default: 'comfortable', description: 'Spacing density.' },
    },
    required: ['palette'],
    additionalProperties: false,
  },
  outputSchema: result({
    themeConfig: { type: 'object' }, css: str, tailwind: str,
    contrastWarnings: { type: 'array', items: obj({ mode: str, pair: str, ratio: num, target: num }) }, url: str,
  }),
  async run(args, reg) {
    const slug = String(args.palette);
    const list = await reg.palettes();
    const p = list.find((x) => x.slug === slug);
    if (!p) throw notFound('palette', slug, 'Try list_palettes.', suggest(slug, list.map((x) => x.slug)));
    const out = buildTheme({
      ...LAB_DEFAULTS,
      palette: p.slug,
      mode: (args.mode as 'light' | 'dark' | undefined) ?? p.mode,
      pack: args.stylePack as (typeof PACKS)[number],
      personality: args.motion as (typeof PERSONALITIES)[number],
      intensity: args.intensity as (typeof INTENSITIES)[number],
      density: args.density as (typeof DENSITIES)[number],
    }, SITE);
    return { registryVersion: reg.version, ...out };
  },
};

const designRulesTool: ToolDef = {
  name: 'design_rules',
  title: 'ArtUI design rules',
  description:
    'Rules to follow before designing a page with ArtUI: colour (anti-slop bans, one CTA colour, contrast), type, motion, layout, accessibility and Bangla typography. Call this first.',
  inputSchema: {
    type: 'object',
    properties: { topic: { type: 'string', enum: ['all', ...RULE_TOPICS], default: 'all', description: 'One topic or all.' } },
    additionalProperties: false,
  },
  outputSchema: result({ rules: { type: 'array', items: obj({ id: str, rule: str, why: str }) } }),
  async run(args, reg) {
    return {
      registryVersion: reg.version,
      rules: designRules(args.topic as RuleTopic | 'all').map(({ id, rule, why }) => ({ id, rule, why })),
    };
  },
};

/** S-32 order. */
export const TOOLS: ToolDef[] = [
  searchIconsTool, getIconTool, searchComponentsTool, getComponentTool, listPalettesTool, getPaletteTool,
  listTemplatesTool, getTemplateTool, buildThemeTool, designRulesTool,
];
