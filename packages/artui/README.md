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
| Theme engine | OKLab/OKLCH palette derivation from one brand colour (for custom palettes), WCAG contrast enforcement (body 7:1, text 4.5:1 on every neutral surface, controls 3:1), light/dark/system, 15 style packs, 10 website recipes, validation, JSON import/export |
| Motion | 8 personalities × 3 intensities, spring easing sampled to CSS `linear()`, durations inside the spec ranges (press 70–160 ms, micro 100–220, control 160–280, menu 160–300, dialog 200–380, spatial 250–500), `auto / reduced / none` preference that can only reduce |
| Sound | One shared `AudioContext`, 13 synthesised cues, off by default, throttled, one cue per event, `silent / essential / optional` policies, two-way link with Articon's sound settings |
| Components | Navigation (headers, bars, sidebars, rails, mobile docks, tabs, menus, breadcrumbs, pagination, steppers, footers), actions, forms and pickers, overlays, feedback, surfaces, data tables and views, charts, content, media, commerce, account, social, AI, developer and industry components |
| Gallery | Built with ArtUI: all 68 palettes live (index on the overview, a specimen page with every role and its contrast), search, filters, anatomy inspector, viewport previews, theme lab, state playgrounds, copyable usage/tokens/JSON, accessibility and motion notes, 8 full-page showcases |
| Registry | `@tarunno/artui/registry`: every catalogue name with its status (planned / implemented / tested / documented), kind (component, preset, alias, feature, planned), ARIA pattern, keyboard model, motion, reduced-motion behaviour and sound policy |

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

## Docs

- [Theming](docs/THEMING.md): ThemeConfig, derivation, packs, recipes, overrides, SSR
- [Motion](docs/MOTION.md): personalities, tokens, preference model, per-family concepts
- [Sound](docs/SOUND.md): bus, cues, policies, limits
- [Accessibility](docs/ACCESSIBILITY.md): patterns, keyboard models, test coverage, known gaps
- [Articon integration](docs/ARTICON.md): icon slot, who plays which sound, shared settings
- [Components](docs/COMPONENTS.md): generated reference of every exported name
- [Coverage](docs/COVERAGE.md): generated status report
- [Bundle size](docs/BUNDLE_SIZE.md): what an app pays for a few imports (a `Button` with the theme engine is 13.9 KB gzipped; everything is 120 KB)
- [Plan](docs/PLAN.md): architecture decisions recorded before building

## Credits

The gallery and showcases load ten open-source type families (Archivo, Atkinson Hyperlegible, DM Serif Display, Fraunces, IBM Plex Mono, Instrument Sans, Literata, Nunito, Silkscreen, Syne) from Fontsource under the SIL Open Font License. The library itself ships no fonts: packs name font stacks with system fallbacks. All component designs, illustrations (`ImagePlaceholder`) and sounds are original to ArtUI.
