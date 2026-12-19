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
