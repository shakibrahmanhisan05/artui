// The ten S-32 tools live here; Phase 1 ships search_icons.
import { ICON_CATEGORY_SLUGS } from 'registry/categories';
import { searchIcons } from 'registry/search';
import { SITE, type RegistryData } from './data.ts';
import type { ObjectSchema } from './validate.ts';

export interface ToolDef {
  name: string;
  title: string;
  description: string;
  inputSchema: ObjectSchema;
  outputSchema: Record<string, unknown>;
  run(args: Record<string, unknown>, data: RegistryData): Record<string, unknown>;
}

const ANNOTATIONS = { readOnlyHint: true, openWorldHint: false } as const;
export { ANNOTATIONS };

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
  outputSchema: {
    type: 'object',
    properties: {
      registryVersion: { type: 'string' },
      results: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            name: { type: 'string' }, displayName: { type: 'string' },
            categories: { type: 'array', items: { type: 'string' } }, tags: { type: 'array', items: { type: 'string' } },
            score: { type: 'number' }, url: { type: 'string' },
          },
          required: ['name', 'displayName', 'categories', 'tags', 'score', 'url'],
        },
      },
    },
    required: ['registryVersion', 'results'],
  },
  run(args, data) {
    const hits = searchIcons(String(args.query), data.icons, { limit: args.limit as number, category: args.category as string | undefined });
    return {
      registryVersion: data.meta.registryVersion,
      results: hits.map(({ record: r, score }) => ({
        name: r.name, displayName: r.displayName, categories: r.categories, tags: r.tags, score, url: `${SITE}/icons/${r.name}`,
      })),
    };
  },
};

export const TOOLS: ToolDef[] = [searchIconsTool];
