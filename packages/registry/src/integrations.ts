// The Claude Code plugin's JSON files (S-41), generated from install.ts so the MCP URL and repo never drift (AC-S41-1).
// `pnpm --filter registry readmes` writes them with the README snippets; `… readmes --check` and the tests fail on drift.
//
// Layout (Claude Code docs, checked 20 Dec 2026, PROGRESS §5):
//   .claude-plugin/marketplace.json                          ← `/plugin marketplace add owner/repo` reads the repo root
//   integrations/claude-code/.claude-plugin/marketplace.json ← the S-41 location, for `/plugin marketplace add ./integrations/claude-code`
//   integrations/claude-code/plugins/artui/.claude-plugin/plugin.json
//   integrations/claude-code/plugins/artui/.mcp.json          ← remote server; "type": "http" is required with "url"
//   integrations/claude-code/plugins/artui/skills/artui/SKILL.md (hand-written)
import { MCP_URL, REPO_URL, SITE } from './install.ts';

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

const json = (v: unknown) => `${JSON.stringify(v, null, 2)}\n`;
/** Repo-relative path → exact file content. */
export const GENERATED_FILES: Record<string, string> = {
  '.claude-plugin/marketplace.json': json(marketplace(`./${PLUGIN_DIR}`)),
  'integrations/claude-code/.claude-plugin/marketplace.json': json(marketplace('./plugins/artui')),
  [`${PLUGIN_DIR}/.claude-plugin/plugin.json`]: json(plugin),
  [`${PLUGIN_DIR}/.mcp.json`]: json(PLUGIN_MCP),
};
