# @tarunno/artui-cli

The ArtUI command line. Copy ArtUI components into your project as source, write a theme from any of the 68 palettes, start a site from a template, and search icons and components.

Node 20 or later. No install needed: run it with `npx`.

## Add components

<!-- install:cliAddButton -->
```sh
npx @tarunno/artui-cli add button
```
<!-- /install -->

This copies the component's source and everything it needs into `src/components/artui`, then prints the import lines. Files you have changed are kept; `--overwrite` replaces them. Aliases work (`add Autocomplete` adds Combobox).

| Flag | What it does |
|---|---|
| `--dir <path>` | Copy into another folder |
| `--dry-run` | Show what would be written, write nothing |
| `--overwrite` | Replace files you have changed |

Prefer the npm package instead of copies?

<!-- install:npmArtui -->
```sh
npm i @tarunno/artui
```
<!-- /install -->

The same components also work with the shadcn CLI:

<!-- install:shadcnButton -->
```sh
npx shadcn@latest add https://artui.tarunno.tech/r/button.json
```
<!-- /install -->

## Set up a project

```sh
npx @tarunno/artui-cli init
```

Finds Astro, Next.js or Vite from the config file, writes `artui.json` and asks before installing `@tarunno/artui` and `@tarunno/articon` with your package manager. `--yes` skips the question; `--pm npm|pnpm|yarn|bun` and `--palette <slug>` choose for you.

## Write a theme

```sh
npx @tarunno/artui-cli theme --palette dhaka-rickshaw-art --pack editorial
```

Writes `artui.theme.json` and `src/styles/artui-theme.css`. Add `--tailwind` for a Tailwind v4 `@theme` block, `--motion <personality>` and `--mode light|dark` to choose more. Contrast problems are listed when there are any.

## Start from a template

<!-- install:cliCreate -->
```sh
npx @tarunno/artui-cli create <template> --target vite
```
<!-- /install -->

`--target astro|next|vite`, `--dir <name>` (default: the template name), `--palette <slug>`, `--pm <pm>`, `--no-install`. The folder must be empty.

## Search

```sh
npx @tarunno/artui-cli search bell
```

Prints the top 10 icons and components with links. `--icons` or `--components` narrows it; `--json` prints JSON.

## Offline and other registries

The CLI reads the registry from artui.tarunno.tech and keeps what it reads in `~/.cache/artui/<registry version>/` (or `ARTUI_CACHE_DIR`). After one run online, it works offline. `--registry <url|path>` reads another registry: a site URL or a local folder. `artui --version` prints the CLI version and the registry version the site serves.

## Exit codes

`0` done · `1` error · `2` you cancelled · `3` not found (suggestions are printed) · `4` the folder isn't empty

## Licence

MIT. Docs: https://artui.tarunno.tech/docs/cli
