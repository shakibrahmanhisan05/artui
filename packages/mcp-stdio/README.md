# @tarunno/artui-mcp

The ArtUI MCP server, run on your own machine over stdio. It gives AI agents read-only access to Articon icons, ArtUI components, palettes and templates. No key, no account.

It has the same ten tools as the remote server, and works offline from the registry snapshot that ships with each version.

## Run it

<!-- install:local -->
```sh
npx -y @tarunno/artui-mcp
```
<!-- /install -->

Node 20 or later. Your MCP client starts it for you; you don't need to keep a terminal open.

## Add it to your client

Claude Code:

<!-- install:claudeCodeLocal -->
```sh
claude mcp add artui -- npx -y @tarunno/artui-mcp
```
<!-- /install -->

Codex:

<!-- install:codexLocal -->
```sh
codex mcp add artui -- npx -y @tarunno/artui-mcp
```
<!-- /install -->

Other clients that read a JSON config:

<!-- install:otherStdioJson -->
```json
{
  "mcpServers": {
    "artui": {
      "command": "npx",
      "args": [
        "-y",
        "@tarunno/artui-mcp"
      ]
    }
  }
}
```
<!-- /install -->

Rather not run anything locally? Use the remote server instead (rate-limited per IP):

<!-- install:remoteUrl -->
```text
https://artui.tarunno.tech/mcp
```
<!-- /install -->

Step-by-step setup for each client: https://artui.tarunno.tech/agents

## Tools

| Tool | What it gives your agent |
|---|---|
| `design_rules` | Colour, type, motion, layout, accessibility and Bangla rules. Call it first. |
| `search_icons` | Articon icons by name, tag or Bangla keyword |
| `get_icon` | One icon as React, SVG, HTML, Vue or an agent prompt |
| `search_components` | ArtUI components and presets |
| `get_component` | Install line, import, props, keyboard and ARIA; `format: "source"` adds the files |
| `list_palettes` | The curated palettes, light and dark |
| `get_palette` | One palette as CSS, Tailwind, shadcn, tokens, ThemeConfig or JSON |
| `list_templates` | Starter templates |
| `get_template` | The command that creates a project from a template |
| `build_theme` | A full theme: ThemeConfig, CSS variables, Tailwind theme and contrast warnings |

Every result includes the registry version and a link to the item's page on artui.tarunno.tech.

## Options

| Flag | What it does |
|---|---|
| `--registry <url\|path>` | Use another registry: a site URL such as `https://artui.tarunno.tech`, or a folder that holds `meta.json` |
| `--version` | Print the package version and the registry version |
| `--help` | Show the options |

## What it reads and sends

- Everything comes from the bundled snapshot, except component source files (`get_component` with `format: "source"`). Those are fetched from artui.tarunno.tech when you ask for them; offline, that call answers with the CLI command to use instead.
- The local server records nothing and sends no usage data.

## Licence

MIT. The licences of the bundled third-party packages are in `dist/THIRD_PARTY_LICENSES.txt`.

Not affiliated with Anthropic, OpenAI, Cursor or any agent vendor. Product names are trademarks of their owners.
