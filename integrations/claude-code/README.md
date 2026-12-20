# ArtUI for Claude Code

A Claude Code plugin with two parts:

- the **`artui` MCP server** (the remote server, nothing to run): read-only access to Articon icons, ArtUI components, palettes, templates, themes and design rules;
- the **`artui` skill**: when to use ArtUI and the order to call the tools (`design_rules`, then search, then get).

ArtUI is free and MIT-licensed. No key, no sign-up. Not affiliated with or endorsed by Anthropic.

## Install the plugin

Run these in Claude Code, one at a time:

<!-- install:claudePlugin -->
```text
/plugin marketplace add shakibrahmanhisan05/artui
/plugin install artui@artui
```
<!-- /install -->

The marketplace file sits at the repository root (`.claude-plugin/marketplace.json`) and points to `plugins/artui` here. From a clone, adding the marketplace by its folder, `./integrations/claude-code`, works too.

## Only the MCP server

<!-- install:claudeCode -->
```sh
claude mcp add --transport http artui https://artui.tarunno.tech/mcp
```
<!-- /install -->

Or run it on your own machine (works offline after one run):

<!-- install:claudeCodeLocal -->
```sh
claude mcp add artui -- npx -y @tarunno/artui-mcp
```
<!-- /install -->

## What's here

| Path | What it is |
|---|---|
| `.claude-plugin/marketplace.json` | The marketplace `artui`, for a local add |
| `plugins/artui/.claude-plugin/plugin.json` | The plugin manifest |
| `plugins/artui/.mcp.json` | The remote MCP server |
| `plugins/artui/skills/artui/SKILL.md` | The skill |

The JSON files are generated from `packages/registry/src/install.ts`: change them there and run `pnpm --filter registry readmes`.

## Licence

MIT. Docs: https://artui.tarunno.tech/docs
