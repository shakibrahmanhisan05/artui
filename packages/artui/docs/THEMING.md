# Theming

A theme is one typed object. Each dimension is independent, so changing the palette never changes shape, and changing the style pack never changes colour.

```ts
import type { ThemeConfig } from '@tarunno/artui';

const theme: ThemeConfig = {
  name: 'Harbour Bank',
  mode: 'system',                       // 'light' | 'dark' | 'system'
  paletteId: 'porcelain-cobalt',        // one of the 68 curated palettes (or give `palette` yourself)
  style: 'clinical-trustworthy',        // one of 16 packs; sets shape, depth, type, density, motion, motif and recipes
  shape: { radius: 'soft', border: 'fine' },
  depth: { material: 'paper', elevation: 'subtle' },
  typography: { body: 'Literata, serif', base: 17 },
  density: 'comfortable',
  motion: { personality: 'calm', intensity: 'subtle', preference: 'auto' },
  sound: { policy: 'silent' },
  motif: 'architectural',
  components: { button: 'soft', input: 'filled' },   // per-component recipes
  overrides: { button: { '--aui-btn-weight': '600' } },
};
```

Wrap any subtree in `<ThemeRoot theme={theme}>`. Roots nest, so a dark promo band inside a light page is just another root. Each root emits a scoped `<style>` (`[data-aui-theme="…"]`) that renders on the server, so there is no flash and no hydration mismatch. In `system` mode the dark block sits inside `@media (prefers-color-scheme: dark)`.

## Curated palettes

ArtUI ships the 68 palettes from the palette pack (see [PALETTES.md](PALETTES.md) for the full list). Use one by name:

```ts
import { withPalette, PALETTES } from '@tarunno/artui';

const theme = withPalette({ style: 'editorial' }, 'jamdani-ivory-indigo');   // or { paletteId: 'jamdani-ivory-indigo' }
```

`withPalette` maps the pack's roles onto the engine — bg → canvas, surface, text, muted, border, border-strong, primary → brand (with its on-primary), accent, accent2, focus, selection and the four states — and keeps them exact in the palette's native mode (a test checks every one). Chart series follow the pack's order: primary → accent → accent2 → info → warning → success, then tints of the same colours; red is left out so red/green never pair.

The other mode uses the pairing from the pack (01↔03, 02↔62, 04↔52, 05↔51, 07↔14, 15↔41, 17↔43, 24↔41, 31↔42, 38↔50, 57↔44, 61↔62). Palettes without a pair get the other mode derived from their own primary and accent. `partnerOf(palette)` tells you which.

Following the pack's rules, the components spend colour on jobs only: primary for the main action, links and current/selected states; accent for highlights and data; neutrals for everything else. Kickers, eyebrows and icons are neutral; images that are missing render as tone-on-tone placeholders in the palette's own neutrals.

## Palette derivation (custom palettes)

`deriveRoles(palette, mode)` builds 60+ colour roles in OKLab/OKLCH from as little as one brand colour:

- Neutrals take a whisper of the brand hue (canvas, surface, elevated, sunken, text, muted, subtle).
- Body text is pushed to at least 7:1 on surface and canvas.
- Muted text, semantic text (success, warning, danger, info) and brand link text reach 4.5:1 on **every** neutral surface, including sunken wells such as code blocks and logs.
- Brand fills get a label colour with at least 4.5:1. If the brand is too light or too dark to carry a label, a usable fill is derived and noted.
- Input borders, focus rings and data colours reach 3:1 against the surface.
- Dark mode is derived, not inverted. Brand lightness is re-targeted for dark surfaces, and you can supply `darkPalette` or `darkColors` instead.

Every adjustment is reported in `resolveTheme(theme).notes` and `checks` (pair, ratio, target, pass, suggestion). The theme lab shows this table live. `tests/theme.test.ts` runs every check for all 68 curated palettes × 16 packs × 2 modes (over 40,000 pairs), plus single-colour stress cases (white, black and neon brands), and fails the build on any miss.

## Style packs

`clean-minimal`, `editorial`, `swiss-modernist`, `soft-friendly`, `premium-luxury`, `neo-brutalist`, `glass-layered`, `dark-cinematic`, `retro-digital`, `organic-botanical`, `technical-industrial`, `playful-colorful`, `academic-institutional`, `clinical-trustworthy`, `commerce-conversion`, `press-it`.

A pack is a `StyleProfile`: shape, depth, typography, density, motion personality, motif and component recipes (button, card, nav, input, focus, header, tabs, badge). It carries a sample palette for previews only. It never imposes colour.

### `press-it`

The look of artui.tarunno.tech. Every part is cut from the same thick board as the Articon icons, and its thickness says what it is for. Ask of any part: do you press it, fill it, read it, or is it a fact? That is its body, and nothing has two.

| Body | What it means | How it is drawn |
|---|---|---|
| **Key** | You press it | Lit from the upper left, one gloss line, a thick lower side. It goes down when pressed; a chosen key stays down and turns primary. Buttons, chips, pages, steppers, the send and mic keys |
| **Slot** | You put something in it | Sunk into the page, shaded along the top edge. Fields, tracks, segmented controls, progress, the voice wave |
| **Sheet** | You read it | A thin slab with a cut edge and a 4 px lower side; never a sheet inside a sheet. Cards, tables, the answer in a chat. Code, logs and notice bars are dark ink sheets in both modes |
| **Stamp** | A fact | Solid ink with a sign (✓ ! ✕ clock). Status, ranks, the top three places |
| **Toy** | The picture | A solid icon cut from thick board, standing on a coloured floor. `ImagePlaceholder`, `ScenePlaceholder` and empty states draw them |

Text in parts is 15 px (long text 16 to 18, never under 13); controls are 40, 48 and 56 px; list and table rows 56. `press.css` reads the page's `--key-*` values, so the four site brands (round, sharp, fat keys) need no other change. Every rule is scoped to `[data-aui-style='press-it']`; the other packs do not change.

```ts
<ThemeRoot theme={{ paletteId: 'cobalt-citrus', style: 'press-it' }}>…</ThemeRoot>
```

![press-it: keys, a slot, sheets, stamps and a toy, light mode at 390 px](./press-it.jpg)

## Bengali script

`typography: { script: 'latin' | 'auto' | 'bengali' }` (default `'latin'`). `'auto'` adds Bengali font fallbacks and, inside `lang="bn"`, Bengali line heights (+0.12 body, +0.15 display and UI) with letter-spacing off; `'bengali'` puts the Bengali stack first everywhere. Fonts are not bundled. Install lines, the stacks and the Bangladesh components are in [BANGLA.md](BANGLA.md).

## Website recipes

`RECIPES` holds 10 complete starting points: saas-dashboard, ecommerce-storefront, editorial-publication, university-portal, healthcare-booking, creative-portfolio, corporate-institutional, ai-workspace, developer-console and events-booking. Each recipe pairs a theme with a layout note, and `recipe(id).theme` returns the theme.

## Tokens

Everything is a CSS custom property on the root:

| Prefix | Meaning |
| --- | --- |
| `--aui-c-*` | colour roles (`--aui-c-brand`, `--aui-c-text-muted`, `--aui-c-danger-text`, `--aui-c-data-1..8`, inks `--aui-c-on-dark`/`--aui-c-on-light`) |
| `--aui-s-1..13` | spacing scale (density-scaled) |
| `--aui-r-*` | radii; `--aui-bw` border width |
| `--aui-fs-*`, `--aui-fw-*`, `--aui-font-*` | type |
| `--aui-d-*`, `--aui-ease*` | motion durations and easings |
| `--aui-shadow-*` | elevation |

Root attributes (`data-aui-style`, `-material`, `-motif`, `-density`, `-motion`, `-mode`, `-sound`, and the recipe attributes `data-aui-button/card/nav/input/focus/header/tabs/badge`) let recipe CSS vary structure without touching colour.

Component CSS uses tokens only. A lint test fails if any stylesheet contains a hex, rgb(), hsl(), oklch() or named colour, or uses a `var(--aui-*)` that no theme emits.

## Validation, import, export

```ts
validateTheme(json)   // { ok, errors, warnings, config }
exportTheme(theme)    // JSON string with $schema
importTheme(text)     // validate + parse
themeToCSS(resolveTheme(theme), ':root') // static CSS for non-React pages
```

## Server rendering

Theme CSS, recipe attributes and live regions all render on the server. Overlays portal into a container inside the root only after mount. The SSR test renders every gallery demo and all 8 showcases with `renderToString`, hydrates them, and fails on any recoverable hydration error.
