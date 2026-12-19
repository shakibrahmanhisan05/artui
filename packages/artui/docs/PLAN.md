# ArtUI — implementation plan (recorded before building)

## What I inspected in Articon (articon 0.1.0, installed from its own `npm pack` tarball, unmodified)

- Public entry points: `articon` (runtime, config, `resolveName`, `loadIcon`), `@tarunno/articon/react` (597 PascalCase icon components, `createIcon`, `Icon`, `DynamicIcon`, `withVariant`, config functions, `unlockAudio`), `articon/dom`, `articon/icons/*`, `articon/registry`, static `articon/svg/*`.
- Icon props: `variant`, `size`, `strokeWidth`, `animate` (`'hover'` = hover + focus + press), `sound` (`true` = press/play()), `label`, `accent`, `color`. Ref: `play()`.
- Icons attach triggers to the nearest interactive ancestor (`button`, `a[href]`, roles button/link/tab/menuitem/switch/checkbox/option, `label`, `summary`, `[tabindex]`) and keep `pointer-events: none`.
- Sound: off by default, plays on press/`play()` when globally enabled, throttled per icon. Motion preference: `'system' | 'reduce' | 'full'`.

## Lessons reused as architecture (not code)

Typed registry + manifest as source of truth; per-item motion/sound specs; QA gates that fail the build; contact sheets; honest coverage report; SSR-first static output with progressive behaviour.

## What stays Articon-only

Glyph artwork, icon motion, icon sounds. ArtUI never draws icons. ArtUI renders an icon slot: an Articon component type (`icon={Bell}`) is rendered by ArtUI with the right size, `aria-hidden`, and `sound={false}` whenever ArtUI plays its own cue for the same action (one event → one cue). Any ReactNode also works, so ArtUI runs without Articon.

## Package layout

```
artui/
  src/core/theme      ThemeConfig, colour science (OKLab/OKLCH, WCAG), derivation, validation, presets, recipes, CSS vars
  src/core/motion     personalities, durations, spring → CSS linear(), preference resolution, FLIP glide helper
  src/core/sound      opt-in synth bus (original voices), throttle, per-event dedupe, Articon bridge
  src/core/a11y       FocusScope, roving tabindex, announcer, ids
  src/core/utils      controllable state, anchored positioning, portal, scroll lock, escape stack
  src/react           ThemeProvider/ThemeRoot, icon slot, hooks
  src/components      component families (navigation, actions, forms, surfaces, feedback, overlays, data, content, media, commerce, account, social, ai, developer, industry)
  src/styles          one CSS file per family, all values from --aui-* tokens, @layer artui
  catalogue/          the supplied catalogue + generated status registry
  gallery/            gallery + theme lab + seven showcases, built with ArtUI itself
  examples/           integration examples (React)
  tests/ qa/ docs/
```

## Batches

1. Foundation → 2. Navigation flagship → 3. Actions & forms → 4–5. Surfaces, feedback, overlays → 6–8. Data, content, commerce, specialist → registry + gallery + showcases → 9. QA and release.

## Ground rules

No hard-coded colours in component CSS (lint gate). Container queries so previews at any width are truly responsive. Motion only on transform/opacity/clip where possible; every motion has a rest state, interruption rule and reduced-motion fallback. Product-level motion preference can only reduce motion (`auto` follows the system; `reduced`; `none`). Sound off by default, never before a user gesture, never the only feedback. Components that are only a preset of another are recorded as presets, and anything not built is recorded as `planned`.

## As built (where the result differs from this plan)

- The focus, roving-tabindex, anchoring, layer-stack and controllable-state helpers live in `src/react/hooks.ts` instead of `src/core/a11y` and `src/core/utils`. They all depend on React, so a separate core folder added nothing.
- The generated registry is in `registry/manifest.json` (shipped as `@tarunno/artui/registry`). The catalogue source is still in `catalogue/`.
- The gallery has eight showcases, not seven: SaaS dashboard, storefront, editorial, university, healthcare booking, portfolio, AI workspace and a mobile app.
- Batch 9 ("release") stopped at a versioned, tested package. Nothing is published to a registry, so no item is marked `released`.
