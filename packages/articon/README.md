# Articon

> **Looking for `articon`?** Articon is the icon set of [ArtUI](https://artui.tarunno.tech) and publishes under the `@tarunno` scope as **`@tarunno/articon`**. The unscoped npm name is not used by this project; install the scoped package below.

597 original icons that move like the things they draw. Every icon is built from named parts with real pivots: a bell swings from its hanger and its clapper lags behind, a trash lid opens on its hinge, a pin drops onto the map and squashes slightly. Motion settles on springs, plays once and stops. Each icon also has a short synthesized sound tied to its motion. Sound stays off until the person using your product turns it on.

<!-- Phase 5: the counts in this list and in the intro (597 icons, 620 names, 23 categories, 62 aliases, 2,985 SVG files) are measured on the current build; update them from dist-data/registry.json when the Bangladesh pack lands. -->
- **Coverage:** every one of the 620 names in the 23-category catalogue resolves to a drawn icon (`qa/COVERAGE.md`).
- **Five variants from one drawing:** `outline`, `solid`, `duotone`, `tonal`, `glass`.
- **Lucide-compatible names:** canonical names follow Lucide 1.89; 62 legacy and catalogue spellings are aliases.
- **Searchable in English and Bangla:** every icon carries English tags, Bangla keywords and a one-sentence description, and `searchIcons('টাকা')` works with no extra dependency.
- **No audio files:** 17 Web Audio voices synthesize every sound in a single shared, lazily created context.
- **Accessible by default:** follows `prefers-reduced-motion`, keyboard focus gets the same motion as hover, decorative unless labelled, and the icon never takes the hit target.

All artwork, motion and sound synthesis is original. Lucide is used only for naming interoperability, and JiggIcons was a quality reference only. No icon, motion or audio from either is reused.

## Install

```sh
npm i @tarunno/articon
# or
pnpm add @tarunno/articon
```

React ≥ 18 is an optional peer dependency (only needed for `@tarunno/articon/react`).

## Usage

### React and Next.js

```tsx
import { Bell, Trash, type IconHandle } from '@tarunno/articon/react';

// Icon-only control: the button carries the name; the icon is decorative.
<button aria-label="Notifications">
  <Bell animate="hover" />
</button>

// Icon with its own accessible name (standalone image)
<Bell label="3 new notifications" />

// Action feedback: play when the work actually finishes
const ref = useRef<IconHandle>(null);
<Trash ref={ref} animate={false} />
await deleteItem();
ref.current?.play();
```

Each icon is its own module, so bundles only include the icons you import (`sideEffects: false`). `@tarunno/articon/react/bell` also works as a direct path.

The component modules carry `'use client'`, so they work in the Next.js App Router. On the server they render the final static SVG (deterministic, hydration-safe instance ids via `useId`). Motion and sound attach in the browser after hydration. Nothing touches `window`, `matchMedia` or `AudioContext` during server rendering.

**By name**, for CMS-driven or user-configured icons:

```tsx
import { DynamicIcon } from '@tarunno/articon/react';
<DynamicIcon name="alert-triangle" />   // aliases resolve; each icon loads as its own chunk
```

`DynamicIcon` holds an empty same-size box until the chunk arrives, so the layout doesn't shift. For icons above the fold, prefer static imports because they render on the server.

### Props

| Prop | Default | |
|---|---|---|
| `variant` | `'outline'` | `'outline' \| 'solid' \| 'duotone' \| 'tonal' \| 'glass'` |
| `size` | `24` | Number (px) or CSS length. Stroke weight adapts: 2 at 16 px, 1.75 at 24 px, 1.5 at 48 px. |
| `strokeWidth` | optical | Override the stroke, in 24-unit grid units. |
| `animate` | `'hover'` | `'hover'` = hover + keyboard focus + press · `'click'` · `'focus'` · `false`/`'none'` · or an array of triggers |
| `sound` | `true` | Whether this icon may sound when sound is enabled globally. `'always'` also sounds on hover/focus. |
| `label` | — | Accessible name. Without it the icon is `aria-hidden`. |
| `accent` | — | Duotone accent colour. |
| `color` | `currentColor` | Any CSS colour. |

The ref exposes `play()` and `element`.

### Plain HTML, Vue, Svelte and others

```ts
import { mount, defineArticonElement, setSoundEnabled } from '@tarunno/articon/dom';
import { loadIcon } from '@tarunno/articon';
import bell from '@tarunno/articon/icons/bell';

const icon = mount(document.querySelector('#slot')!, bell, { variant: 'solid', label: 'Alerts' });
icon.play();

defineArticonElement(loadIcon); // enables <articon-icon name="bell" variant="duotone" animate="hover">
```

No bundler? One script tag registers the element and loads each icon on demand:

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@tarunno/articon@1/dist/element.js"></script>
<articon-icon name="bell" variant="outline" animate="hover"></articon-icon>
```

With a bundler, `import '@tarunno/articon/element'` does the same. In Vue, register it once with `import '@tarunno/articon/element'` and tell Vue's compiler that `articon-icon` is a custom element (`compilerOptions.isCustomElement: (tag) => tag === 'articon-icon'`).

Static files are under `@tarunno/articon/svg/<variant>/<name>.svg` (2,985 files). They use `currentColor` and need no JavaScript. <!-- Phase 5: update the file count. -->

## Search

`searchIcons` is a tiny scorer (no dependency) over each icon's name, aliases, English tags, Bangla keywords and category. The site, the MCP server and the CLI use the same weights.

```ts
import { searchIcons, SEARCH_WEIGHTS } from '@tarunno/articon';

searchIcons('notification');            // → [{ name: 'bell', score, match: 'tag' }, …]
searchIcons('টাকা', { limit: 5 });       // Bangla queries work
searchIcons('mute', { category: 'communication' });
```

| Signal | Weight (`SEARCH_WEIGHTS`) |
|---|---|
| exact name | 100 |
| alias exact | 80 |
| name prefix | 60 |
| tag exact | 40 |
| Bangla keyword exact | 40 |
| token prefix (per query word) | 20 |
| category | 10 |

An icon's score is its strongest signal, so the tiers always rank in this order: exact name, alias, name prefix, tag or Bangla keyword, token prefix (per query word, at most three), category. Other signals that also fire only separate equal scores, by less than 3 points in total. The exact-name signal compares the query as typed: `users` finds the `users` icon before `user`. Queries are normalised with NFKC, lowercased, stripped of Latin diacritics, and Bangla digits become Latin digits in numeric words; simple English plurals fold (`notifications` finds `notification`). Tags and Bangla keywords are written most-defining-first, and an earlier entry scores a fraction of a point more than a later one. Remaining ties break by name. `@tarunno/articon/search` also exports `scoreIcon`, `prepareIcon` and `prepareQuery`, so other indexes can reuse the exact scoring.

To avoid bundling the index, fetch `@tarunno/articon/search-index.json` yourself and call `createIconSearch(index)`. The index file is compact and stays within a 150 KB gzip budget.

## Use with AI agents

Agents can search and install Articon icons without a key:

```sh
claude mcp add --transport http artui https://artui.tarunno.tech/mcp   # remote MCP server
npx -y @tarunno/artui-mcp                                               # local stdio server
```

Setup for other clients, the agent skill and the plain-text catalogue are described at [artui.tarunno.tech/agents](https://artui.tarunno.tech/agents) and [artui.tarunno.tech/llms.txt](https://artui.tarunno.tech/llms.txt). Every icon's record (`tags`, `keywordsBn`, `description`, `motionSummary`) is in `dist-data/registry.json`. Not affiliated with Anthropic, OpenAI, Cursor or any agent vendor.

## Bangla and the Bangladesh pack

Every icon carries Bangla search keywords (`keywordsBn`), so queries such as `ঘণ্টা` (bell) or `টাকা` (money) work today.

The dedicated Bangladesh icon pack is not part of 1.0.0. Nothing in the package is named or counted as part of it yet; when it ships it will be listed here from `dist-data/registry.json`.
<!-- Phase 5 (skipped by the owner on 20 Dec 2026, to be done later): add the Bangladesh pack here (icon list, aliases, category and counts from dist-data/registry.json) once it is merged. Do not list icons before they exist. -->

## Variants

All five variants are generated from the same geometry. Each path in an icon has a role: a body **shape**, an open **line**, an inner **detail**, or a small **fill** mark. Each variant treats those roles differently:

| Variant | Shapes | Details | Lines |
|---|---|---|---|
| outline | stroked | stroked | stroked |
| solid | filled | knocked out of the fill (masks that move with animated parts) | stroked |
| duotone | stroked + accent fill (`--ac-accent`, default `currentColor` at 30%) | stroked | stroked |
| tonal | filled | knocked out | second tone (50%); modifier badges stay full strength |
| glass | stroked + frosted vertical gradient | stroked | stroked |

Line-only glyphs such as arrows and chevrons have no surfaces, so they render the same strokes in every variant.

```css
.toolbar { --ac-accent: #3553e8; --ac-accent-opacity: 1; }   /* duotone accent */
.toolbar svg.ac { color: var(--brand-ink); }                    /* currentColor */
```

## Motion

- Each icon has its own motion concept, described in its spec: what moves, around which pivot, and why.
- Motions run on the Web Animations API with springs pre-sampled into keyframes. Only `transform`, `opacity` and stroke-dash change, so there is no layout or reflow.
- Every motion plays once and ends exactly on the canonical drawing, or on a pose that is visually identical by symmetry (a gear advances one tooth; a die lands showing the same face). Nothing loops automatically.
- Durations run 360–949 ms (median 793 ms). A build step keeps every icon within a 950 ms budget.
- Hover, focus and press never restart a motion that is already running. `play()` always does.
- Loaders advance one step per `play()`. For indeterminate loading, call `play()` on an interval while loading.

### Reduced motion

Articon follows `prefers-reduced-motion: reduce` and renders the exact static icon. If your product has its own motion setting, override it there:

```ts
import { setMotionPreference } from '@tarunno/articon';
setMotionPreference('system'); // 'reduce' | 'full'
```

## Sound

Sound is off by default. Turn it on only from an explicit control the person uses, such as a “Sound” switch:

```ts
import { setSoundEnabled, setVolume, unlockAudio, configure, subscribe } from '@tarunno/articon';

// inside the switch's click handler (a user gesture)
setSoundEnabled(true);
unlockAudio();
setVolume(0.5);

configure({ sound: { onHover: false, spatial: true } }); // defaults
subscribe((cfg) => saveToYourSettings(cfg.sound));       // persist only through your own settings and consent model
```

- **When sounds play.** By default, on press and `play()` only. Hover and focus are silent unless you opt in with `onHover` or `sound="always"`.
- **Before first interaction.** Nothing is created or played until the page has had a user interaction. Sounds are dropped, never queued. One exception: when the browser is still starting audio (observed in Firefox, which creates a new context suspended even inside a click; Safari is expected to behave the same but has not been verified), the latest press waits up to 600 ms and then plays, using the volume and spatial setting it was accepted under; if the browser is slower than that it is dropped.
- **What `playSound` returns.** `true` means the sound was scheduled now or is being held for that short start-up window (it then plays, or is dropped if the browser is too slow). `false` means it was skipped: sound off, no interaction yet, throttled, over the density caps, or no Web Audio. Retry only on `false`.
- **Turning sound on.** `setSoundEnabled(true)` called inside a click also warms the audio context, so the next press is audible even if your switch forgets `unlockAudio()`. A saved preference restored at page load creates nothing until the person's first interaction.
- **Spam control.** Each icon waits 140 ms between plays. Globally there are at most 8 events per 700 ms, gain falls to 0.7× with each recent event, and at most 10 voices sound at once.
- **Spatial audio.** Panning is subtle (±0.35 at most) and follows the moving part plus the icon's position on screen. Mono playback sounds correct.
- **Never essential.** Sound never carries meaning on its own. Every success, error or navigation cue is also visible.

The 17 voices are tick, glass, metal, wood, rubber, paper, air, digital, click, thud, pop, drop, crackle, spark, engine, pluck and scratch. Each icon's events are timed to its motion's contact beats, such as the lid landing or the pin touching down.

## Accessibility checklist

- Put icon-only buttons and links behind an `aria-label` on the control. Leave the icon decorative.
- Give standalone meaningful icons a `label`. This sets `role="img"` and `aria-label`.
- Keep visible focus styles on your controls. Icons animate on `:focus-visible` exactly as on hover.
- Hover never reveals anything by itself; motion is only an embellishment.
- Status is never encoded by colour alone. Modifiers carry shape: ✓, ×, !, ?, slash.

## Registry, aliases and specs

```ts
import { ICONS, CATEGORIES } from '@tarunno/articon/registry'; // typed metadata, no geometry
import { resolveName, ALIASES, ICON_NAMES } from '@tarunno/articon';
resolveName('alert-triangle'); // → 'triangle-exclamation-point'
```

| File | Contents |
|---|---|
| `dist-data/registry.json` | Every icon: categories, aliases, family, English `tags`, Bangla `keywordsBn`, `description`, `motionSummary`, source, variants, trigger, duration, animated parts, voices, a11y defaults |
| `dist-data/search-index.json` | The compact search index used by `searchIcons` (also `@tarunno/articon/search-index.json`) |
| `dist-data/aliases.json` | Legacy and catalogue name → canonical name, with the reason |
| `dist-data/manifest.json` | Full motion spec per icon (parts, pivots, delays, eased and spring segments, symmetry, reduced-motion behaviour) and sound spec (voice, timbre, envelope, pitch, duration, gain, pan, trigger, throttling) |
| `docs/icon-specs.md` | The same specs in readable form, grouped by category |
| `catalogue/checklist.md` / `.csv` | One row per catalogue name: categories, canonical name, component, resolution, variants, motion, sound |
| `qa/COVERAGE.md` | Coverage numbers, name decisions and known exceptions |

## Customizing and adding icons

Icons are authored as data in `src/defs/*.ts` with the kit in `src/author/`. Search keywords live beside them in `src/data/keywords/NN-<category>.json` (English tags, Bangla keywords, a description of at most 140 characters); the build fails if an icon has none:

```ts
icon('bell', {
  parts: [p('body', [12, 3.4], { s: BODY, l: HANGER }, [p('clapper', [12, 8], { l: CLAPPER })])],
  concept: 'Bell body swings from its hanger; the clapper follows with a smaller, delayed arc.',
  tracks: [t('body', 0, e(110, { r: 14 }), k(210, 11)), t('clapper', 70, e(140, { r: -11 }), k(240, 10))],
  sound: [snd('metal', 'body:0-20', { f: 1250, d: 420, g: 0.42, pan: [-0.12, 0.12] })],
});
```

- `p(id, pivot, { s, l, d, f }, kids)` defines a part. Child parts inherit their parent's motion.
- `e(ms, pose, ease)` is an eased segment and `k(stiffness, damping, pose)` is a spring.
- `snd(voice, at, …)` adds a sound event. `at` can reference a motion beat such as `'body:0'` (the end of the body track's first segment).
- Modifier families come from `inner()`, `corner()`, `dotted()` and `off()` in `src/author/compose.ts`. They combine an object's own acknowledgment motion with the glyph's motion.

Drawing grid: 24 × 24, 1.75 stroke, round caps and joins, live area 2–22, container radii 2–3.2. Moving parts get a hairline articulation gap of about 1.25 units.

## Scripts

Run from the repository root:

```sh
pnpm --filter @tarunno/articon run build          # compile icons → src/generated, dist/, dist-data/, svg/
pnpm --filter @tarunno/articon run qa             # automated checks, keyword completeness and size budget (fails on any error)
pnpm --filter @tarunno/articon run test           # vitest: config, audio, motion, SSR, interaction, registry, search, packaging
pnpm --filter @tarunno/articon run keywords       # keyword tool: todo / check / csv (CSV for skimming → qa/out/keywords-<category>.csv)
pnpm --filter @tarunno/articon run search:review  # top 5 per fixture query → qa/out/search-review.csv
pnpm --filter @tarunno/articon run size           # per-icon and bundle sizes → docs/SIZES.md
pnpm --filter @tarunno/articon run sheets         # contact sheets per category (16/24/32 px) → qa/contact-sheets
pnpm --filter @tarunno/articon run gallery        # self-contained gallery → gallery/dist/index.html
pnpm --filter @tarunno/articon exec playwright test   # cross-browser matrix (Chromium, Firefox, WebKit, 360×800 Android) → qa/out/crossbrowser.md
pnpm --filter @tarunno/articon run e2e:report       # rebuild qa/out/crossbrowser.md and the committed copy qa/crossbrowser.md
pnpm --filter @tarunno/articon run sound:measure    # objective sound pass: measure every icon sound, trim outliers → qa/sound-measurements.md
pnpm --filter @tarunno/articon run sound:sheet      # rebuild the listening sheet → qa/sheets/sound-listening.html
```

## Platform notes

- **Browsers.** Rendering, motion and reduced motion are verified in desktop Chromium, desktop Firefox, Playwright's WebKit build and a Chromium 360×800 Android profile; sound unlock with real input is verified in Chromium, Firefox and the Android profile (`qa/crossbrowser.md`). Playwright's WebKit build for Windows has no Web Audio, and it is not Safari: real Safari is not verified. Where the Web Animations API is missing, icons stay static.
- **React Native / Expo.** Not included. The `IconDef` data and renderer logic port to react-native-svg, but Web Audio and the Web Animations API don't exist natively. A native port needs Reanimated and a native audio module; don't expect identical sound behaviour.

## License

MIT for code, artwork and synthesized sound recipes.
