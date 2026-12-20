# @tarunno/artui-palettes

68 curated colour palettes for websites and apps, light and dark, used by [ArtUI](https://artui.tarunno.tech). Each palette is a complete set of 17 colour roles (background, surfaces, text, muted text, borders, primary, on-primary, accent, a second accent, focus, selection, and the four status colours) with its measured WCAG contrast ratios.

The palettes are free to use (MIT licence). Nothing here needs ArtUI: every format below works on its own.

```sh
npm install @tarunno/artui-palettes
```

## What is in the package

| Import | What it is |
| --- | --- |
| `@tarunno/artui-palettes` or `…/palettes.json` | The source data: `rank`, `name`, `slug`, `category`, `mode`, `vibe`, `best_for`, `colors{}`, `type_pairing`, `contrast{}` for every palette |
| `…/palettes.css` | Every palette as `[data-palette="slug"] { --color-bg: …; }` custom properties |
| `…/instructions` | `COLOR-PALETTES-AI-INSTRUCTIONS.md`: how to choose and apply a palette (for people and for AI agents) |
| `…/css/<slug>.css` | One palette as `[data-palette]` custom properties |
| `…/tailwind/<slug>.css` | One palette as a Tailwind CSS v4 `@theme` block |
| `…/shadcn/<slug>.css` | One palette as shadcn/ui variables (`--background`, `--primary`, …) |
| `…/tokens/<slug>.json` | One palette as W3C Design Tokens (DTCG 2025.10 colour objects, with a `hex` fallback) |
| `…/themeconfig/<slug>.ts` | An ArtUI `ThemeConfig` snippet for the palette |
| `…/all.css`, `all.shadcn.css`, `all.tokens.json`, `all.json`, `all.ts` | Every palette in one file |
| `…/exports.json` | `{ slug: { css, tailwind, shadcn, tokens, themeconfig } }` file locations |

Per-palette files are generated from `palettes.json` by `pnpm --filter @tarunno/artui-palettes build`, and a test checks that `palettes.css` always equals what `palettes.json` generates. ArtUI's built-in `PALETTES` is checked against `palettes.json` in ArtUI's own tests, so the two cannot drift.

## Use it

Plain CSS: load `palettes.css` and set the attribute on any element.

```html
<link rel="stylesheet" href="node_modules/@tarunno/artui-palettes/palettes.css" />
<body data-palette="cloud-dancer-persimmon" style="background: var(--color-bg); color: var(--color-text)">
```

Tailwind CSS v4: import one palette after Tailwind. The roles become theme variables, so `bg-bg`, `text-text`, `bg-primary`, `text-on-primary` and `border-border` exist.

```css
@import "tailwindcss";
@import "@tarunno/artui-palettes/tailwind/cloud-dancer-persimmon.css";
```

shadcn/ui: import the file after your base styles. A light palette sets `:root`; a dark palette sets `.dark`, so add `class="dark"` to `<html>`. `all.shadcn.css` scopes every palette to `[data-palette]` instead, for switching at runtime.

```css
@import "@tarunno/artui-palettes/shadcn/plum-noir-wasabi.css";
```

How palette roles fill the shadcn variables:

| shadcn variable | Palette role |
| --- | --- |
| `--background`, `--foreground` | `bg`, `text` |
| `--card`, `--card-foreground` | `surface`, `text` |
| `--popover`, `--popover-foreground` | `surface_raised`, `text` |
| `--primary`, `--primary-foreground` | `primary`, `on_primary` |
| `--secondary`, `--muted` | `surface_raised` (foregrounds: `text`, and `muted` for `--muted-foreground`) |
| `--accent`, `--accent-foreground` | `selection`, `text` |
| `--destructive` | `danger` |
| `--border`, `--input`, `--ring` | `border`, `border_strong`, `focus` |
| `--chart-1` … `--chart-5` | `primary`, `accent`, `accent2`, `info`, `success` |
| `--sidebar*` | `surface`, `text`, `primary`, `on_primary`, `selection`, `border`, `focus` |

The tests check that every text pair above reaches 4.5:1 and the `--input` and `--ring` colours reach 3:1 against `--background`, in all 68 palettes.

Design tokens (Style Dictionary, Tokens Studio and other tools that read DTCG):

```json
{ "color": { "$type": "color", "primary": { "$value": { "colorSpace": "srgb", "components": [0.760784, 0.231373, 0.117647], "hex": "#c23b1e" } } } }
```

ArtUI: apply the palette through the theme engine, which also picks a paired palette for the other mode where one is listed.

```ts
import { withPalette } from '@tarunno/artui';
export const theme = withPalette({}, 'cloud-dancer-persimmon');
```

## Palettes and modes

Each palette is exact in its own mode (`light` or `dark`). A dark palette is a redesign of its light partner, not an inversion; pick the pair that fits instead of flipping one. Groups: Top 2026, Elegant, Minimal White, Vibrant, Dark Premium, Industry and Bangladesh.

## Licence

MIT. See `LICENSE`. Tailwind CSS and shadcn/ui are named only to say which format a file uses; this package is not affiliated with or endorsed by them.
