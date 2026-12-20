// The Claude Code plugin's JSON files (S-41), generated from install.ts so the MCP URL and repo never drift (AC-S41-1).
// `pnpm --filter registry readmes` writes them with the README snippets; `… readmes --check` and the tests fail on drift.
//
// Layout (Claude Code docs, checked 20 Dec 2026, PROGRESS §5):
//   .claude-plugin/marketplace.json                          ← `/plugin marketplace add owner/repo` reads the repo root
//   integrations/claude-code/.claude-plugin/marketplace.json ← the S-41 location, for `/plugin marketplace add ./integrations/claude-code`
//   integrations/claude-code/plugins/artui/.claude-plugin/plugin.json
//   integrations/claude-code/plugins/artui/.mcp.json          ← remote server; "type": "http" is required with "url"
//   integrations/claude-code/plugins/artui/skills/artui/SKILL.md (its install lines come from install.ts)
import { LOCAL_COMMAND, MCP_RATE_PER_MIN, MCP_URL, PKG, REPO_URL, SITE, cliAdd, cliCreate, npmInstall, shadcnAdd } from './install.ts';

export const PLUGIN_DIR = 'integrations/claude-code/plugins/artui';
/** Marketplace and plugin are both "artui": `/plugin install artui@artui` (S-41). */
export const PLUGIN_NAME = 'artui';
const DESCRIPTION =
  'ArtUI for Claude Code: the ArtUI MCP server (icons, components, palettes, templates, themes, design rules) and a skill that says when and how to use it.';

const owner = { name: 'ArtUI authors', url: SITE };
const entry = (source: string) => ({
  name: PLUGIN_NAME,
  source,
  description: DESCRIPTION,
  category: 'design',
  tags: ['ui', 'icons', 'components', 'design-system', 'mcp', 'bangla'],
  homepage: `${SITE}/agents`,
});
const marketplace = (source: string) => ({
  name: PLUGIN_NAME,
  description: 'The ArtUI plugin for Claude Code.',
  owner,
  plugins: [entry(source)],
});

/** No "version": without one, Claude Code follows the repo's commits, so skill fixes reach people without a manual bump. */
const plugin = {
  name: PLUGIN_NAME,
  description: DESCRIPTION,
  author: owner,
  homepage: `${SITE}/agents`,
  repository: REPO_URL,
  license: 'MIT',
  /** Required by the plugin directory for plugins that talk to a remote server (S-27 page). */
  privacyPolicyUrl: `${SITE}/privacy`,
  keywords: ['artui', 'articon', 'icons', 'react', 'components', 'palettes', 'design-system', 'mcp', 'bangla'],
};
export const PLUGIN_MCP = { mcpServers: { artui: { type: 'http', url: MCP_URL } } };


/** The skill (S-41): when to use ArtUI and the order to call the tools. The prose is edited here; install lines,
 *  the rate and the URLs come from install.ts. */
const SKILL_MD = `---
name: artui
description: Use when building or restyling a React web UI (Astro, Next.js, Vite) and the work needs icons, components, a colour palette, a theme or a page template, or when the person names ArtUI, Articon or a Bangla/Bangladesh design. Calls the artui MCP server in the order design_rules, search, get, then installs with the ArtUI CLI, npm or shadcn.
---
<!-- Generated from packages/registry/src/integrations.ts: edit it there, then run pnpm --filter registry readmes. -->

# ArtUI

ArtUI is a free, MIT-licensed library: Articon animated icons, ArtUI React components, palettes and page templates, with first-class Bangla support. The \`artui\` MCP server that comes with this plugin reads all of it. No key, no sign-up.

## When to use it

- The person asks for a page, a section, a component, an icon, a palette or a theme, and the project uses React (Astro, Next.js or Vite).
- They name ArtUI, Articon, a palette (like \`dhaka-rickshaw-art\`) or a template.
- They want a Bangla or Bangladesh-flavoured design.

Skip it when the project is not React, or the person wants to keep a design system they already have. Then offer only icons, and only if asked.

## Call the tools in this order

1. **\`design_rules\`**, once, before you design anything. Follow the rules it returns (one palette, semantic colour roles, one CTA colour per view, motion and accessibility). Pass \`topic\` to read one group again later.
2. **Search** with the person's own words: \`search_icons\`, \`search_components\`, \`list_palettes\`, \`list_templates\`. If nothing fits, try a synonym before giving up.
3. **Get** the items you picked: \`get_icon\`, \`get_component\`, \`get_palette\`, \`get_template\`. These give the code or props, the install line, the import, the CSS files and the docs link.
4. **\`build_theme\`** when the project needs a theme: it returns the CSS variables, a Tailwind v4 block and \`artui.theme.json\`, with contrast warnings.

Copy names exactly as search returns them. When a call says an item was not found, use its "Did you mean" suggestions.

## Install

Use the install line that \`get_component\` or \`get_icon\` returns rather than guessing paths, and the project's own package manager.

- Components as source files (prints the import lines): \`${cliAdd('<name>')}\`
- The same through shadcn: \`${shadcnAdd('<name>')}\`
- Packages: \`${npmInstall(`${PKG.artui} ${PKG.articon}`)}\`
- A theme file: \`npx ${PKG.cli} theme --palette <slug>\`
- A new site from a template: \`${cliCreate('<template>', 'astro|next|vite')}\`

Ask before installing packages or creating a new folder.

## While you build

- Use ArtUI's semantic tokens (\`--aui-*\`), not raw hex values.
- Keep \`prefers-reduced-motion\` working and sound off unless the person asks for it.
- Give icon-only buttons a label; keep visible focus rings.
- Bangla text: \`lang="bn"\`, line height about 1.7, no letter spacing.
- Show only real content: no invented numbers, logos or testimonials.

## If the server is busy

The remote server allows ${MCP_RATE_PER_MIN} calls a minute. If it says the limit was reached, wait a minute or switch to the local server, which works offline after one run: \`${LOCAL_COMMAND}\`.

Docs: ${SITE}/docs · Agents: ${SITE}/agents
`;

const json = (v: unknown) => `${JSON.stringify(v, null, 2)}\n`;
/** Repo-relative path → exact file content. */
export const GENERATED_FILES: Record<string, string> = {
  '.claude-plugin/marketplace.json': json(marketplace(`./${PLUGIN_DIR}`)),
  'integrations/claude-code/.claude-plugin/marketplace.json': json(marketplace('./plugins/artui')),
  [`${PLUGIN_DIR}/.claude-plugin/plugin.json`]: json(plugin),
  [`${PLUGIN_DIR}/.mcp.json`]: json(PLUGIN_MCP),
  [`${PLUGIN_DIR}/skills/artui/SKILL.md`]: SKILL_MD,
};
