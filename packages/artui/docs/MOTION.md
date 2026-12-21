# Motion

Motion explains change: where a menu came from, which tab is now selected, that an item was added. Nothing moves on its own except progress, streaming and loading indicators, and those stop when they are done.

## Personalities

`calm`, `precise`, `playful`, `energetic`, `luxurious`, `mechanical`, `organic` and `editorial`. Each sets durations, easing curves, enter and exit curves, spring stiffness and damping, travel distance and stagger. `intensity` (`subtle | standard | expressive`) scales distance and duration. `durationScale` is clamped so tokens stay inside the spec ranges.

| Token | Range (ms) | Used for |
| --- | --- | --- |
| `--aui-d-press` | 70–160 | press feedback |
| `--aui-d-micro` | 100–220 | hover, colour, small state |
| `--aui-d-control` | 160–280 | switches, indicators, accordions |
| `--aui-d-menu` | 160–300 | menus, popovers, tooltips |
| `--aui-d-dialog` | 200–380 | dialogs, drawers, sheets |
| `--aui-d-spatial` | 250–500 | page-level, layout, FLIP |

Springs are sampled into a CSS `linear()` easing (`--aui-ease-spring`) so they run on the compositor without JavaScript. Tests check every personality and intensity against these ranges.

## Preference model

`motion.preference` is `auto` (follow the OS), `reduced` or `none`. It can only take motion away. If the OS asks for reduced motion, `auto` is reduced and a product setting can't override it. `motionLevel(el)` combines the closest `data-aui-motion` with `prefers-reduced-motion`.

In base CSS, reduced or none sets travel, scale and spatial durations to zero and keeps short opacity fades, so state changes stay perceptible. `none` removes the fades too. The WAAPI helper `play()` is a no-op under `none` and drops transforms under `reduced`.

## Mechanics

- Enter and exit of dialogs, drawers, sheets and popovers use native `<dialog>`, CSS `@starting-style` and `transition-behavior: allow-discrete`. Interrupting mid-animation reverses from the current state.
- Indicators (tabs, segmented controls, nav lists, bottom bars) are one element that glides between measured positions (`useIndicator` writes `--ind-x/y/w/h`).
- Lists that reorder use FLIP (`flipFrom`). Toasts stack with transforms only.
- Only `transform`, `opacity`, `clip-path` and colour are animated. Layout properties are not.

## Per-family concepts

The registry records a motion concept and a reduced-motion fallback for every family. For example, overlays scale and fade in from their anchor and only fade when reduced. Navigation indicators glide and jump when reduced. Charts draw lines once on mount and show the final state when reduced. Progress bars animate their fill. Indeterminate bars and rings fade in place when reduced and stand still when motion is `none`.

## Marketing motion (v1.1)

Six components for landing pages, in `components/marketing.tsx`, plus `ScrollProgress` from `components/layout.tsx`, the other scroll-linked effect. The rules they share:

- **Rest state first.** The server render is the finished page: full text, the final number, a static list, every story step. Nothing needs JavaScript to be readable.
- **Motion only at the full level.** Each effect runs only when `motionLevel()` is full: no OS reduce setting, and no `data-aui-motion="reduced|none"` on the root. They watch both, so a Display-menu toggle mid-session takes effect at once: the marquee becomes its static list, the sticky story its static list, the progress bar stops.
- **Once, forwards.** Reveals, the ticker and the text entrance run once, on first view, and never reverse. Content that is already on screen when the page mounts is not hidden and replayed, unless you pass `animateOnMount`. That avoids a flash of content and keeps layout shift at zero.

| Component | Motion | Interruption | Reduced motion |
| --- | --- | --- | --- |
| `ScrollReveal` | Rises or fades in when it enters the viewport | Focus moving into a hidden block reveals it at once | Static, always visible |
| `NumberTicker` | Counts from `from` to `value` once | Final value is in a visually hidden span from the start; the moving digits are `aria-hidden` | Static final value |
| `TextReveal` | Words enter one by one | Full text in a visually hidden span while the words move; afterwards a plain text node | Plain text |
| `Marquee` | The only loop in ArtUI | Pauses on hover, on focus inside, and with a visible Pause button (WCAG 2.2.2); the loop copy is `aria-hidden` and `inert` | Wrapping static list, no duplicate |
| `SpotlightCard` | A soft tint follows a mouse or pen | Leaves with the pointer; no tint on touch | Tint sits in the centre while hovered or focused |
| `StickyStorySection` | Sticky stage beside the steps on wide screens, with a progress rail that follows the scroll | Steps are a real ordered list; keyboard and screen readers read it in order | Two-column static list, each step with its media inline (also on the server and on narrow screens) |
| `ScrollProgress` | A 3 px bar scales with the scroll position, no transition | Decorative (`aria-hidden`); never announced, never focusable | Scroll listener stops and the bar is hidden; its box stays, so nothing shifts |

Every row has a reduced-motion test in `tests/marketing.test.tsx`; `Marquee`, `StickyStorySection` and `ScrollProgress` also have a test for the mid-session toggle. Content still waiting for its entrance prints in full (`@media print`). The templates in `src/templates/` use these components and are screenshot under `prefers-reduced-motion: reduce` by `qa/template_shots.mjs`.
