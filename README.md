# ArtUI

<p align="center"><a href="https://artui.tarunno.tech"><img src="https://artui.tarunno.tech/og/page/index.png" width="640" alt="ArtUI: hand-animated icons, React components, palettes and templates"></a></p>

Handcrafted icons, UI, palettes and templates — animated, accessible, free forever, and ready for your AI agent.

Every icon, component and palette here is already built, animated and accessible. Copy it in one click, or let your agent pull it over MCP.

**Site:** [artui.tarunno.tech](https://artui.tarunno.tech) · [Docs](https://artui.tarunno.tech/docs) · [For AI agents](https://artui.tarunno.tech/agents) · [বাংলা](https://artui.tarunno.tech/bn)

## Install

Components and icons:

<!-- install:npmArtuiArticon -->
```sh
npm i @tarunno/artui @tarunno/articon
```
<!-- /install -->

Add ArtUI to Claude Code (Cursor, Codex and other clients: [/agents](https://artui.tarunno.tech/agents)):

<!-- install:claudeCode -->
```sh
claude mcp add --transport http artui https://artui.tarunno.tech/mcp
```
<!-- /install -->

Or run the MCP server on your own machine:

<!-- install:local -->
```sh
npx -y @tarunno/artui-mcp
```
<!-- /install -->

## Packages

| Package | What it is |
|---|---|
| [`@tarunno/articon`](packages/articon) | Original hand-animated icons: five variants, part-based spring motion, opt-in synthesised sound, and English and Bangla search. |
| [`@tarunno/artui`](packages/artui) | Original, theme-adaptive, animated React UI components with an opt-in sound layer. Works alone or with Articon icons. |
| [`@tarunno/artui-palettes`](packages/palettes) | 68 curated colour palettes as JSON, CSS custom properties, Tailwind v4 `@theme`, shadcn/ui variables, W3C design tokens and ArtUI ThemeConfig snippets. |
| [`@tarunno/artui-cli`](packages/cli) | The `artui` command: add ArtUI components to your project, create a site from a template, and write a theme. |
| [`@tarunno/artui-mcp`](packages/mcp-stdio) | The ArtUI MCP server over stdio: icons, components, palettes and templates for AI agents. Read-only, no key. |

## Working on this repo

pnpm 10 and Node 24 (`.nvmrc`):

```sh
pnpm install --frozen-lockfile
pnpm --filter web dev
```

`pnpm build`, `pnpm test`, `pnpm lint` and `pnpm typecheck` run across the workspace. [AGENTS.md](AGENTS.md) and [CLAUDE.md](CLAUDE.md) hold the rules for contributors and coding agents; published packages need a changeset (`pnpm changeset`).

## Licence

Code is MIT ([LICENSE](LICENSE)). Fonts keep their SIL OFL notices; other third-party items are listed in [THIRD_PARTY.md](THIRD_PARTY.md).

Made in Bangladesh, for every screen in the world. By [Tarunno](https://tarunno.tech).

Not affiliated with Anthropic, OpenAI, Cursor or any agent vendor. Product names are trademarks of their owners.
