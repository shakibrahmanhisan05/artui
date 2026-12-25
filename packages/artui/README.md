# ArtUI

Original React + TypeScript UI components that take on any brand. One `ThemeConfig` (palette, mode, style pack, shape, depth, type, density, motif, motion, sound) drives every component through CSS custom properties. It ships with 68 curated palettes (light and dark) — see [docs/PALETTES.md](docs/PALETTES.md). Motion follows the user's reduced-motion setting, and sound is off until someone turns it on.

ArtUI pairs with Articon for animated icons but does not depend on it: every icon slot takes an Articon component, any React node, or nothing.

```tsx
import { ThemeRoot, SiteHeader, Button, TextField, withPalette } from '@tarunno/artui';
import '@tarunno/artui/styles.css';
import { Bell } from '@tarunno/articon/react'; // optional

export default function App() {
  return (
    <ThemeRoot theme={withPalette({ style: 'clinical-trustworthy' }, 'health-calm-teal-cream')}>
      <SiteHeader brand="Northfield Clinic" items={[{ label: 'Find care', href: '/care', current: true }, { label: 'Locations', href: '/locations' }]}
        actions={<Button icon={Bell}>Book a visit</Button>} />
      <TextField label="Date of birth" type="date" required />
    </ThemeRoot>
  );
}
```

## What is in the package

| Area | Contents |
| --- | --- |
| Palettes | 68 curated palettes in seven groups (Top 2026, Elegant, Minimal White, Vibrant, Dark Premium, Industry, Bangladesh). Each is a complete role set kept exact in its native mode; the other mode comes from its listed pair or is derived. `PALETTES`, `withPalette`, `getPalette`, `PalettePicker`, `PaletteSwatches` |
| Theme engine | OKLab/OKLCH palette derivation from one brand colour (for custom palettes), WCAG contrast enforcement (body 7:1, text 4.5:1 on every neutral surface, controls 3:1), light/dark/system, 16 style packs, 10 website recipes, validation, JSON import/export |
| Motion | 8 personalities × 3 intensities, spring easing sampled to CSS `linear()`, durations inside the spec ranges (press 70–160 ms, micro 100–220, control 160–280, menu 160–300, dialog 200–380, spatial 250–500), `auto / reduced / none` preference that can only reduce |
| Sound | One shared `AudioContext`, 13 synthesised cues, off by default, throttled, one cue per event, `silent / essential / optional` policies, two-way link with Articon's sound settings |
| Components | Navigation (headers, bars, sidebars, rails, mobile docks, tabs, menus, breadcrumbs, pagination, steppers, footers), actions, forms and pickers, overlays, feedback, surfaces, data tables and views, charts, content, media, commerce, account, social, AI, developer and industry components |
| Gallery | Built with ArtUI: all 68 palettes live (index on the overview, a specimen page with every role and its contrast), search, filters, anatomy inspector, viewport previews, theme lab, state playgrounds, copyable usage/tokens/JSON, accessibility and motion notes, the 14 templates |
| Templates | 14 full pages built only from ArtUI and Articon (`@tarunno/artui/templates/<slug>`), each with metadata, demo-labelled sample content and a starter export for Vite, Next.js or Astro. See [Templates](#templates) |
| Illustrations and marketing motion | `ScenePlaceholder` (12 original flat scenes drawn with theme tokens only, so they follow every palette and both modes) and six landing-page motion components (`ScrollReveal`, `NumberTicker`, `TextReveal`, `Marquee`, `SpotlightCard`, `StickyStorySection`), each with a rest state and a reduced-motion path. See [docs/MOTION.md](docs/MOTION.md) |
| Registry | `@tarunno/artui/registry`: every catalogue name with its status (planned / implemented / tested / documented), kind (component, preset, alias, feature, planned), ARIA pattern, keyboard model, motion, reduced-motion behaviour and sound policy |

Bangla and Bangladesh: `typography.script` (`latin | auto | bengali`) for Bengali fonts and line heights, `formatBDT` / `formatNumber` / `parseBanglaDigits`, and six Bangladesh components (`BDPhoneField`, `BDAddressFields`, `DeliveryZonePicker`, `MobileWalletPicker`, `CODNotice`, `CashOnDeliveryCheckout`). See [docs/BANGLA.md](docs/BANGLA.md).

See [docs/COVERAGE.md](docs/COVERAGE.md) for honest counts. Nothing is marked "released".

## Install and build

```sh
npm install @tarunno/artui react react-dom        # @tarunno/articon is an optional peer
npm run build        # dist/esm (per-module ESM), dist/types, dist/artui.css, registry, gallery
npm test             # vitest: theme, contrast, colour lint, sound, motion, keyboard/ARIA behaviour, SSR + hydration
npm run typecheck
npm run qa:a11y      # axe-core over every gallery route (needs a local static server, see qa/README.md)
```

Imports are tree-shakeable (`sideEffects: ["*.css"]`). Styles are in `@layer artui.base, artui.components, artui.recipes`, so your own unlayered CSS always wins. Per-family files live at `@tarunno/artui/styles/*.css` if you want only part of the stylesheet.

## Templates

Fourteen complete pages, in `src/templates/`: `saas-landing`, `saas-dashboard`, `ai-workspace`, `agency`, `portfolio`, `editorial`, `storefront`, `bd-cod-storefront` (cash on delivery; English, or Bangla with `locale="bn"`), `restaurant`, `healthcare`, `university`, `coaching-centre` (English, or Bangla with `locale="bn"`), `ngo-donation` and `mobile-app`.

```tsx
import { ThemeRoot, withPalette } from '@tarunno/artui';
import Page, { meta } from '@tarunno/artui/templates/restaurant';   // needs @tarunno/articon too

<ThemeRoot theme={withPalette({ style: meta.stylePack, ...meta.theme }, meta.recommendedPalettes[0])} lang={meta.lang}><Page /></ThemeRoot>
```

- Each module exports the page (default) and `meta`: `slug, name, description, tags, recommendedPalettes, stylePack, sections, componentsUsed, iconsUsed, lang, layout`. `@tarunno/artui/templates` lists the slugs and loads any template lazily.
- All names, prices, addresses and images are demo content and say so on the page. There are no ratings, testimonials, client logos or invented numbers.
- `pnpm template:export <slug> --target vite|next|astro [--out dir]` writes a runnable starter: the page, `artui.theme.json`, the theme CSS, fonts and a build script. `pnpm templates:build` writes the same starters as JSON for the CLI (`artui create`) and the site, to `dist/templates/`.
- `pnpm templates:sync` regenerates `componentsUsed` and `iconsUsed` from the sources (a test fails when they are stale).
- QA: `node qa/template_shots.mjs` (screenshots at 1280 and 390, axe in light and dark, console errors, layout shift) and `npx tsx qa/template-exports.ts` (builds the exported starters outside the repo). A template is marked `qa: "pass"` in `dist/templates/index.json` only when those checks pass **and** its slug is listed in `templates/review.json` after a human review.

## Machine-readable docs and copy-paste source

`pnpm build` also writes, for the website, the MCP server and the CLI:

- `dist/docs/<Name>.json` for every component and preset: props with types, defaults and allowed values read from the TypeScript source, description, anatomy, states, keyboard, ARIA, motion and sound, type-checked usage examples, and the modules and stylesheets it needs. `dist/docs/aliases.json` maps each alias to its target; `dist/docs/index.json` lists everything. Shipped in the package as `@tarunno/artui/docs/*`.
- `dist/registry/r/<name>.json`: [shadcn registry](https://ui.shadcn.com/docs/registry) items (kebab-case file names), served by the site at `https://artui.tarunno.tech/r/<name>.json` and not part of the npm package. `npx shadcn@latest add https://artui.tarunno.tech/r/button.json` copies the source, the shared core and the stylesheets into `components/artui/`. `qa/registry-install/run.mjs` installs items into clean Vite and Next.js apps and builds them.

## Docs

- [Theming](docs/THEMING.md): ThemeConfig, derivation, packs, recipes, overrides, SSR
- [Motion](docs/MOTION.md): personalities, tokens, preference model, per-family concepts
- [Sound](docs/SOUND.md): bus, cues, policies, limits
- [Accessibility](docs/ACCESSIBILITY.md): patterns, keyboard models, test coverage, known gaps
- [Articon integration](docs/ARTICON.md): icon slot, who plays which sound, shared settings
- [Components](docs/COMPONENTS.md): generated reference of every exported name
- [Coverage](docs/COVERAGE.md): generated status report
- [Bundle size](docs/BUNDLE_SIZE.md): what an app pays for a few imports (a `Button` is 3.2 KB gzipped, with ThemeRoot and the theme engine 23.3 KB, a site header with footer and buttons 13.0 KB; everything is 186.0 KB; measured by `scripts/size.mjs`)

## Credits

The gallery and showcases load ten open-source type families (Archivo, Atkinson Hyperlegible, DM Serif Display, Fraunces, IBM Plex Mono, Instrument Sans, Literata, Nunito, Silkscreen, Syne) from Fontsource under the SIL Open Font License. The library itself ships no fonts: packs name font stacks with system fallbacks. All component designs, illustrations (`ImagePlaceholder`, `ScenePlaceholder`), template content and sounds are original to ArtUI.
