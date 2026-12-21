# QA & coverage report

Generated from the build and QA outputs (`qa/qa-results.json`, `dist-data/*.json`).

## Totals

| Measure | Result |
|---|---|
| Catalogue entries (with repeats across categories) | 1024 |
| Unique catalogue names | **620** across **23** categories |
| Names that are canonical in Lucide 1.89.0 | 552 |
| Names that are Lucide aliases (renamed in Lucide 1.x) | 46 → kept as aliases |
| Names absent from Lucide | 22 → 16 mapped to the nearest canonical icon, 6 drawn as original extensions |
| Unique icons drawn | **597** (every catalogue name resolves to one of them) |
| Aliases shipped (`aliases.json`, React alias exports, `resolveName`) | 62 |
| Static drawings completed | 597 / 597 |
| Visual variants completed | 2985 SVGs (5 × 597) |
| Motion profiles completed | 597 / 597 (0 intentionally static) |
| Sound profiles completed | 597 / 597 (937 synthesized events, 0 audio files) |
| Built from the shared modifier grammar (inner glyph, corner badge, status dot, off-slash) | 145 |
| Motion duration | 360–949 ms, median 793 ms |
| Automated QA | 0 errors, 0 warnings over 2985 SVGs, 2309 paths, 1067 motion tracks |
| Unit tests | 26 passing (vitest) |

Original extensions (no Lucide equivalent): `api`, `clipboard-pulse`, `map-pins`, `monitor-sun`, `network-off`, `passport`.

Synth voices used: tick 152, click 107, pop 93, wood 91, air 85, paper 77, digital 69, glass 65, metal 49, rubber 49, thud 21, scratch 21, drop 21, engine 17, pluck 11, spark 5, crackle 4.

## Name mapping decisions

- `circle-info` → `info`: Not a Lucide name; Lucide `info` is the circled "i".
- `video-call` → `video`: Lucide expresses video calls with `video`.
- `store-icon` → `store`: Component-suffix duplicate of `store`.
- `star-filled` → `star` (solid preset): A filled star is `star` in the solid variant (alias carries variant preset).
- `blockquote` → `text-quote`: Lucide `text-quote` depicts a block quote.
- `building-3` → `building`: Numbered name with no Lucide meaning; mapped to nearest canonical building.
- `building-4` → `building-complex`: Numbered name with no Lucide meaning; mapped to nearest canonical building.
- `bathroom` → `shower-head`: Nearest Lucide bathroom fixture distinct from `bath` (already in the catalogue).
- `trees-icon` → `trees`: Component-suffix duplicate of `trees`.
- `hashtag` → `hash`: Lucide name for the hash/hashtag symbol is `hash`.
- `github` → `folder-git`: Brand logo not drawn (third-party trademark; Lucide has deprecated brand icons). Mapped to a neutral repository icon.
- `gitlab` → `folder-git`: Brand logo not drawn (third-party trademark; Lucide has deprecated brand icons). Mapped to a neutral repository icon.
- `nodes` → `chart-network`: Lucide `chart-network` is a node graph.
- `image-crop` → `crop`: Lucide expresses cropping with `crop`.
- `vpn` → `globe-lock`: Lucide `globe-lock` (secure network) is the nearest VPN metaphor.
- `donate` → `hand-coins`: Lucide `hand-coins` (giving money) is the nearest donate metaphor.

Lucide 1.x renamed many icons (for example `alert-triangle` → `triangle-exclamation-point`, `home` → `house`, `bike` → `person-cycling`, `music` → `eighth-notes`). Articon uses the current Lucide names as canonical and keeps every catalogue spelling as an alias, so `<AlertTriangle />`, `resolveName('alert-triangle')` and `<articon-icon name="alert-triangle">` all work.

## What the automated checks cover

- SVG well-formedness (XML parse of every icon × variant), `viewBox="0 0 24 24"`, path-data grammar (command/argument counts, arc flags, finite numbers).
- Instance-scoped ids (two instances never collide), no dangling `url(#…)` references, no hard-coded colours in artwork.
- Every inner detail has a filled ancestor shape, so nothing disappears in solid/tonal.
- Registry record for every icon; every catalogue name and alias resolves.
- Motion: concept text present, every track targets a real part, every track ends at rest or a declared symmetry-equivalent pose, translation ≤ 3.5u, scale ≤ 1.9×, duration within budget.
- No infinite animations anywhere in source or build output; every runtime animation has `iterations: 1`.
- Sound: valid voice, synced within the motion, gain ≤ 0.6, pan ≤ ±0.35, length ≤ 600 ms.
- Icon-only buttons and links in the integration examples have an accessible name.
- Tests: sound off by default, no AudioContext before user activation, one shared context, per-icon throttling and global caps, sounds dropped (not queued) unless the context is only still starting (held 600 ms, latest press only), voices kept connected until the audio clock passes their end, turning sound on inside a click warms the context, reduced motion renders static, in-product override, static fallback without Web Animations, keyboard focus parity, touch does not trigger hover, icon never takes the hit target, SSR output is static, deterministic and hydration-safe, alias components.

## Contact sheets

`qa/contact-sheets/` has one sheet per category at 16, 24 and 32 px (outline) plus 24 px solid, duotone and on dark. All 597 icons were reviewed on review sheets during drawing; problems found there were redrawn (seal badge, cog modifier, phone-off slash direction, locate ring, coins, lectern, quote marks, videotape, hammer, beef, ice-cream cone, map-pins, pencil-ruler).

## Known exceptions and limits

1. **Brand marks** `github` and `gitlab` are not drawn (third-party trademarks; Lucide has deprecated its brand icons too). They alias to the neutral `folder-git`. Use the brands' official assets under their guidelines where a logo is needed.
2. **Duplicates collapse.** `building-3`/`building-4` have no meaning in Lucide and map to `building`/`building-complex`; `trash`/`trash-2`, `circle-alert`/`alert-circle`, `triangle-alert`/`alert-triangle` and `home`/`house` are one drawing each, as in Lucide 1.x.
3. **Line-only icons** (arrows, chevrons, `x`, `check`…) have no surfaces, so all five variants render the same strokes. That is by design, not missing work.
4. **Loaders don't spin forever.** `loader`, `loader-circle` and `loader-pinwheel` advance one step per `play()`. For indeterminate loading, call `play()` on an interval while loading (and not when reduced motion applies).
5. **Crisp stroke redraws** (check, x, ban, text cursor…) run 360–440 ms, slightly under the 450 ms guideline, because a longer draw feels sluggish for confirmation.
6. **Motion budget.** A build step raises spring damping (keeping each spring's bounce ratio) so every icon settles within 950 ms; a few pendulum motions are therefore brisker than first authored.
7. **Drawings to give a designer's second look** before a 1.0: `hand-helping`, `handshake`, `swords`, `pencil-ruler`, `brain`, `germ`, `utensils-crossed`, `sandwich` (reads closer to a burger), `container`, `lectern`. They are complete and legible but the least distinctive of the set.
8. **Browser coverage.** Phase 10 ran a Playwright matrix (`pnpm --filter @tarunno/articon exec playwright test`, results in `qa/crossbrowser.md`) on desktop Chromium, desktop Firefox, Playwright's WebKit build (27.2) and a Chromium small-Android profile (360×800, device scale factor 3): a 60-icon sample, all 597 icons, reduced motion, SSR, the `<articon-icon>` snippet, the gallery and sound unlock with real mouse, touch and keyboard input. **Sound could not be tested in WebKit**: Playwright's WebKit build for Windows has no Web Audio API at all, so those checks are reported as not testable, not as passed. That build is not Safari, so **real Safari (macOS and iOS) is not verified**, in particular whether it starts an AudioContext suspended as Firefox does; `qa/ci/articon-e2e.yml.example` is a Linux job that also runs WebKit. Earlier runs on the same Windows machine could not launch WebKit at all (Playwright reported missing dependencies and launch timeouts; the cause was not established), so a different machine state may give different results. Real Samsung Internet, Facebook in-app browser, Safari and iOS devices are for Hisan's device pass.
9. **Sound was measured, not listened to.** Every icon sound was rendered offline through the shipped audio graph and measured (peak, loudness, duration, spectral centroid): `qa/sound-measurements.md`. Icons more than 3 LU from the median of their voice got a per-icon trim (`src/data/sound-trim.json`). Whether the sounds are pleasant, and which should be muted by default, needs a human: `qa/sheets/sound-listening.html` is the checklist for Hisan.
10. **React Native / Expo** is not implemented. The icon data (`IconDef` JSON) and the renderer logic are portable to react-native-svg, but Web Audio and the Web Animations API are browser APIs; a native port needs Reanimated and a native audio module.
