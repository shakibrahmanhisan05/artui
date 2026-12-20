// S-42 /llms.txt (≤ 10 KB) and /llms-full.txt (≤ 2 MB), generated at build from the registry, the docs collection,
// the MCP tool definitions and the design rules. registryVersion is on the first line of both.
import { TOOLS } from 'mcp-core/tools';
import { designRules } from 'registry/design-rules';
import { INSTALL, SITE } from 'registry/install';
import type { TemplateRecord } from 'registry/types';
import { docPages, type DocEntry } from './docs.ts';
import { components, icons, meta, palettes, REGISTRY_OUT } from './registry.ts';
import { readFileSync } from 'node:fs';
import path from 'node:path';

export const LLMS_MAX = 10 * 1024;
export const LLMS_FULL_MAX = 2 * 1024 * 1024;
const CATALOGUES = ['icons', 'components', 'palettes', 'templates'] as const;
const templates = (): TemplateRecord[] => JSON.parse(readFileSync(path.join(REGISTRY_OUT, 'templates/index.json'), 'utf8'));
const cell = (s: string | undefined) => (s ?? '').replace(/\s+/g, ' ').replace(/\|/g, '\\|').trim();
const abs = (md: string) => md.replace(/\]\(\//g, `](${SITE}/`);

function summary(): string {
  const c = meta().counts;
  const parts = [`${c.icons} hand-animated Articon icons`, `${c.components} ArtUI React components (${c.presets} of them presets)`, `${c.palettes} palettes`];
  if (c.templates > 0) parts.push(`${c.templates} templates`);
  const list = `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}`;
  return `> ArtUI is a free, open-source (MIT) UI library: ${list}, with first-class Bangla support. Copy any item as source, install the npm packages, or let an AI agent read the whole catalogue over MCP: no key, no sign-up.`;
}

function toolLines(): string[] {
  return TOOLS.map((t) => `- \`${t.name}\`: ${cell(t.description)}`);
}

export async function llmsTxt(): Promise<string> {
  const docs = await docPages();
  return [
    `# ArtUI (registry ${meta().registryVersion})`,
    '',
    summary(),
    '',
    '## Use with agents',
    '',
    `- MCP server (Streamable HTTP): ${INSTALL.remoteUrl}`,
    `- Local server (stdio): \`${INSTALL.local}\``,
    `- Install steps for each client: ${SITE}/agents`,
    '',
    'Tools:',
    '',
    ...toolLines(),
    '',
    '## Docs',
    '',
    ...docs.map((d) => `- [${d.data.title}](${SITE}/docs/${d.id}): ${cell(d.data.description)}`),
    '',
    '## Catalogues',
    '',
    ...CATALOGUES.map((k) => `- [${k}](${SITE}/data/registry/${k}/index.json)`),
    '',
    '## Optional',
    '',
    `- [Full text: the docs, every catalogue and the design rules](${SITE}/llms-full.txt)`,
    '',
  ].join('\n');
}

/** A docs page as plain Markdown: its title and description, MDX comments removed, absolute links. */
export function docMarkdown(d: DocEntry): string {
  const body = (d.body ?? '')
    .replace(/\{\/\*[\s\S]*?\*\/\}\n?/g, '')
    .replace(/^```(\w+) check\b/gm, '```$1')
    .trim();
  return abs(`# ${d.data.title}\n\n${d.data.description}\n\n${body}`);
}

export async function llmsFullTxt(): Promise<string> {
  const docs = await docPages();
  const out: string[] = [
    `# ArtUI: full text (registry ${meta().registryVersion})`,
    '',
    summary(),
    '',
    `MCP server (Streamable HTTP): ${INSTALL.remoteUrl} · local (stdio): \`${INSTALL.local}\` · install steps: ${SITE}/agents`,
    '',
    `Generated from ${SITE} at build time. Sections: the docs, the catalogues (icons, components, palettes, templates) and the design rules.`,
    '',
  ];
  for (const d of docs) out.push(docMarkdown(d), '');

  out.push('# Catalogues', '', '## Icons', '', 'Page: https://artui.tarunno.tech/icons/{name}', '', '| name | categories | description |', '|---|---|---|');
  for (const i of icons()) out.push(`| ${i.name} | ${i.categories.join(', ')} | ${cell(i.description)} |`);
  out.push('', '## Components', '', 'Page: https://artui.tarunno.tech/components/{slug} (slug = kebab-case name)', '', '| name | kind | category | description |', '|---|---|---|---|');
  for (const c of components()) out.push(`| ${c.name} | ${c.kind} | ${cell(c.category)} | ${cell(c.description)} |`);
  out.push('', '## Palettes', '', 'Page: https://artui.tarunno.tech/palettes/{slug}', '', '| slug | mode | best for |', '|---|---|---|');
  for (const p of palettes()) out.push(`| ${p.slug} | ${p.mode} | ${cell(p.best_for)} |`);
  out.push('', '## Templates', '');
  const tpl = templates();
  if (tpl.length) {
    out.push('| slug | description |', '|---|---|');
    for (const t of tpl) out.push(`| ${t.slug} | ${cell(t.description)} |`);
  } else {
    out.push('None published yet.');
  }

  out.push('', '# Design rules', '', 'The same rules the MCP tool `design_rules` returns.', '');
  for (const r of designRules('all')) out.push(`- **${r.id}** (${r.topic}): ${r.rule} Why: ${r.why}`);
  out.push('');
  return out.join('\n');
}
