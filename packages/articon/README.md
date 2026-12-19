# Articon

597 original icons that move like the things they draw. Every icon is built from named parts with real pivots: a bell swings from its hanger and its clapper lags behind, a trash lid opens on its hinge, a pin drops onto the map and squashes slightly. Motion settles on springs, plays once and stops. Each icon also has a short synthesized sound tied to its motion. Sound stays off until the person using your product turns it on.

- **Coverage:** every one of the 620 names in the 23-category catalogue resolves to a drawn icon (`qa/COVERAGE.md`).
- **Five variants from one drawing:** `outline`, `solid`, `duotone`, `tonal`, `glass`.
- **Lucide-compatible names:** canonical names follow Lucide 1.89; 62 legacy and catalogue spellings are aliases.
- **No audio files:** 17 Web Audio voices synthesize every sound in a single shared, lazily created context.
- **Accessible by default:** follows `prefers-reduced-motion`, keyboard focus gets the same motion as hover, decorative unless labelled, and the icon never takes the hit target.

All artwork, motion and sound synthesis is original. Lucide is used only for naming interoperability, and JiggIcons was a quality reference only. No icon, motion or audio from either is reused.

## Install

```sh
npm i articon
```

React ≥ 18 is an optional peer dependency (only needed for `articon/react`).

## Usage

### React and Next.js

```tsx
import { Bell, Trash, type IconHandle } from 'articon/react';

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

Each icon is its own module, so bundles only include the icons you import (`sideEffects: false`). `articon/react/bell` also works as a direct path.

The component modules carry `'use client'`, so they work in the Next.js App Router. On the server they render the final static SVG (deterministic, hydration-safe instance ids via `useId`). Motion and sound attach in the browser after hydration. Nothing touches `window`, `matchMedia` or `AudioContext` during server rendering.

**By name**, for CMS-driven or user-configured icons:

```tsx
import { DynamicIcon } from 'articon/react';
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
import { mount, defineArticonElement, setSoundEnabled } from 'articon/dom';
import { loadIcon } from 'articon';
import bell from 'articon/icons/bell';

const icon = mount(document.querySelector('#slot')!, bell, { variant: 'solid', label: 'Alerts' });
icon.play();

defineArticonElement(loadIcon); // enables <articon-icon name="bell" variant="duotone" animate="hover">
```

Static files are under `articon/svg/<variant>/<name>.svg` (2,985 files). They use `currentColor` and need no JavaScript.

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
import { setMotionPreference } from 'articon';
setMotionPreference('system'); // 'reduce' | 'full'
```

## Sound

Sound is off by default. Turn it on only from an explicit control the person uses, such as a “Sound” switch:

```ts
import { setSoundEnabled, setVolume, unlockAudio, configure, subscribe } from 'articon';

// inside the switch's click handler (a user gesture)
setSoundEnabled(true);
unlockAudio();
setVolume(0.5);

configure({ sound: { onHover: false, spatial: true } }); // defaults
subscribe((cfg) => saveToYourSettings(cfg.sound));       // persist only through your own settings and consent model
```

- **When sounds play.** By default, on press and `play()` only. Hover and focus are silent unless you opt in with `onHover` or `sound="always"`.
- **Before first interaction.** Nothing is created or played until the page has had a user interaction. Sounds are dropped, never queued.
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
import { ICONS, CATEGORIES } from 'articon/registry'; // typed metadata, no geometry
import { resolveName, ALIASES, ICON_NAMES } from 'articon';
resolveName('alert-triangle'); // → 'triangle-exclamation-point'
```

| File | Contents |
|---|---|
| `dist-data/registry.json` | Every icon: categories, aliases, family, source, variants, trigger, duration, animated parts, voices, a11y defaults |
| `dist-data/aliases.json` | Legacy and catalogue name → canonical name, with the reason |
| `dist-data/manifest.json` | Full motion spec per icon (parts, pivots, delays, eased and spring segments, symmetry, reduced-motion behaviour) and sound spec (voice, timbre, envelope, pitch, duration, gain, pan, trigger, throttling) |
| `docs/icon-specs.md` | The same specs in readable form, grouped by category |
| `catalogue/checklist.md` / `.csv` | One row per catalogue name: categories, canonical name, component, resolution, variants, motion, sound |
| `qa/COVERAGE.md` | Coverage numbers, name decisions and known exceptions |

## Customizing and adding icons

Icons are authored as data in `src/defs/*.ts` with the kit in `src/author/`:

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

```sh
npm run build    # compile icons → src/generated, dist/, dist-data/, svg/
npm run qa       # automated checks → qa/qa-results.json (fails on any error)
npm test         # vitest: config, audio, motion, SSR, interaction, registry
npm run sheets   # contact sheets per category (16/24/32 px) → qa/contact-sheets
npm run gallery  # self-contained gallery → gallery/dist/index.html
```

## Platform notes

- **Browsers.** Rendering and motion are verified in Chrome. Check Safari and Firefox before release. Where the Web Animations API is missing, icons stay static.
- **React Native / Expo.** Not included. The `IconDef` data and renderer logic port to react-native-svg, but Web Audio and the Web Animations API don't exist natively. A native port needs Reanimated and a native audio module; don't expect identical sound behaviour.

## License

MIT for code, artwork and synthesized sound recipes.
