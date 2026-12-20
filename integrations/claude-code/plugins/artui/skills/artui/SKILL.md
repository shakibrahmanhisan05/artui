---
name: artui
description: Use when building or restyling a React web UI (Astro, Next.js, Vite) and the work needs icons, components, a colour palette, a theme or a page template, or when the person names ArtUI, Articon or a Bangla/Bangladesh design. Calls the artui MCP server in the order design_rules, search, get, then installs with the ArtUI CLI, npm or shadcn.
---
<!-- Generated from packages/registry/src/integrations.ts: edit it there, then run pnpm --filter registry readmes. -->

# ArtUI

ArtUI is a free, MIT-licensed library: Articon animated icons, ArtUI React components, palettes and page templates, with first-class Bangla support. The `artui` MCP server that comes with this plugin reads all of it. No key, no sign-up.

## When to use it

- The person asks for a page, a section, a component, an icon, a palette or a theme, and the project uses React (Astro, Next.js or Vite).
- They name ArtUI, Articon, a palette (like `dhaka-rickshaw-art`) or a template.
- They want a Bangla or Bangladesh-flavoured design.

Skip it when the project is not React, or the person wants to keep a design system they already have. Then offer only icons, and only if asked.

## Call the tools in this order

1. **`design_rules`**, once, before you design anything. Follow the rules it returns (one palette, semantic colour roles, one CTA colour per view, motion and accessibility). Pass `topic` to read one group again later.
2. **Search** with the person's own words: `search_icons`, `search_components`, `list_palettes`, `list_templates`. If nothing fits, try a synonym before giving up.
3. **Get** the items you picked: `get_icon`, `get_component`, `get_palette`, `get_template`. These give the code or props, the install line, the import, the CSS files and the docs link.
4. **`build_theme`** when the project needs a theme: it returns the CSS variables, a Tailwind v4 block and `artui.theme.json`, with contrast warnings.

Copy names exactly as search returns them. When a call says an item was not found, use its "Did you mean" suggestions.

## Install

Use the install line that `get_component` or `get_icon` returns rather than guessing paths, and the project's own package manager.

- Components as source files (prints the import lines): `npx @tarunno/artui-cli add <name>`
- The same through shadcn: `npx shadcn@latest add https://artui.tarunno.tech/r/<name>.json`
- Packages: `npm i @tarunno/artui @tarunno/articon`
- A theme file: `npx @tarunno/artui-cli theme --palette <slug>`
- A new site from a template: `npx @tarunno/artui-cli create <template> --target astro|next|vite`

Ask before installing packages or creating a new folder.

## While you build

- Use ArtUI's semantic tokens (`--aui-*`), not raw hex values.
- Keep `prefers-reduced-motion` working and sound off unless the person asks for it.
- Give icon-only buttons a label; keep visible focus rings.
- Bangla text: `lang="bn"`, line height about 1.7, no letter spacing.
- Show only real content: no invented numbers, logos or testimonials.

## If the server is busy

The remote server allows 60 calls a minute. If it says the limit was reached, wait a minute or switch to the local server, which works offline after one run: `npx -y @tarunno/artui-mcp`.

Docs: https://artui.tarunno.tech/docs · Agents: https://artui.tarunno.tech/agents
