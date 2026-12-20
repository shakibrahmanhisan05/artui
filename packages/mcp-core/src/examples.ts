// One example call per tool, shown on /agents (S-17 "example call"), the MCP docs page and llms.txt. The tests run
// every example through the real server, so a schema change that breaks one fails CI.
export const TOOL_EXAMPLES: Record<string, Record<string, unknown>> = {
  search_icons: { query: 'bell', limit: 5 },
  get_icon: { name: 'bell', format: 'react' },
  search_components: { query: 'date picker', kind: 'component' },
  get_component: { name: 'Button' },
  list_palettes: { mode: 'dark' },
  get_palette: { slug: 'dhaka-rickshaw-art', format: 'tailwind' },
  list_templates: {},
  get_template: { slug: 'saas-landing', target: 'astro' },
  build_theme: { palette: 'monsoon-teal-marigold', stylePack: 'editorial', motion: 'calm', mode: 'dark' },
  design_rules: { topic: 'bangla' },
};
