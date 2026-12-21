# Accessibility

Target: WCAG 2.2 level AA, with the WAI-ARIA Authoring Practices (APG) patterns for every composite widget. Native elements come first: `<button>`, `<a href>`, `<input>`, `<dialog>`, `<table>` and `<fieldset>`. ARIA is added only where HTML has no equivalent.

## Guarantees built into the system

| Area | What ArtUI does |
| --- | --- |
| Colour contrast | Body text reaches at least 7:1. Muted, semantic and link text reach 4.5:1 on every neutral surface. Tinted cards switch muted text to the tone's own checked text colour. Controls, focus rings and graphical marks reach 3:1. A brand too pale or too dark for a mark falls back to its ink. This is enforced at derivation time and tested across 11 palette classes × 15 packs × 2 modes. |
| Focus | Visible focus on every interactive element (four recipes: ring, offset, thick, glow). Modals trap Tab, and focus returns to the invoker on close. Escape closes only the top-most layer. |
| Keyboard | Every pointer interaction has a keyboard path: lift-and-move in sortable lists and the kanban board, arrow keys on chart points, a button on drop zones, keys on sliders and dividers. |
| Names | Icon-only buttons require a `label`. Toggle buttons keep a constant name and report state with `aria-pressed`. Visible text is always part of the accessible name. |
| Announcements | One polite and one assertive live region per theme root (`useAnnounce`). Toasts, uploads, sorting, selection counts and streaming completion are announced once, not per token. |
| Targets | Interactive targets are at least 24 × 24 px (WCAG 2.5.8). Dots, legend items, tree and JSON toggles are padded to meet it. |
| Motion | `prefers-reduced-motion` is always respected. A product setting can only reduce motion. Reduced motion keeps short fades so state changes remain visible. |
| Sound | Off by default and never the only signal. |
| Forced colours | Current-page and selected states add a `Highlight` outline under `forced-colors: active`. |
| Server rendering | Live regions, labels and ids render on the server. `useId` keeps ids stable through hydration. |

## Patterns by family

| Family | Pattern | Keyboard |
| --- | --- | --- |
| Buttons | Native `<button>`/`<a>`; `aria-pressed` toggles; `aria-busy` while loading | Enter/Space; stays focusable while busy |
| Fields | Native inputs in `FormField`; label, hint and error linked; `aria-invalid` | Native editing; NumberField ↑↓ PageUp/PageDown Home End |
| Choices | Native checkbox/radio (`role=switch` for switches) in fieldset/legend | Space; arrows in radio groups; roving tabindex in segmented controls |
| Pickers | APG combobox + listbox, date grid, slider | ↓ opens, ↑↓ Home End move, Enter selects, Esc closes; grid arrows/PageUp/PageDown |
| Navigation | `<nav>` with a label; `aria-current="page"`; disclosure (not menu) for dropdown nav | Tab between links; Enter/Space/↓ open; Esc closes and returns focus |
| Tabs | APG tabs; `aria-controls` only points at panels that exist | ←/→ (↑/↓ vertical), Home/End; automatic or manual activation |
| Overlays | `<dialog>.showModal()`; dialog/alertdialog; APG menus; tooltips via `aria-describedby` | Focus moves in; Tab trapped; Esc closes top layer; focus returns |
| Feedback | `role=status` or `role=alert` only for dynamic changes; tone stated in words | Alt+T focuses the toast region |
| Data | Native table semantics, `aria-sort`, row headers, APG tree | Sort buttons; row checkboxes; tree arrows; kanban Space-lift + arrows |
| Charts | Figure + caption; the plot is a labelled group with a text summary; “Show table” | Focus the plot; arrows step through values |
| Media | Carousel per APG (roledescription, “n of N” slide labels); scrubbers are sliders | Carousel arrows and buttons |
| Social and AI | `role=log` conversations; toggles with names; streaming announced at completion | Enter sends, Shift+Enter newline; Stop replaces Send |

The registry (`artui/registry`) stores the pattern, keyboard model, motion, reduced-motion fallback and sound policy for every built name. See `docs/COMPONENTS.md`.

## How it is checked

All of this runs from the repository (see `qa/README.md`). Results of the last run are in `qa/out/`.

**axe-core 4.14, WCAG 2.0/2.1/2.2 A and AA rules**, scoped to the gallery's main area (every catalogue name's demo page, the theme lab, the palettes page, the coverage table and the eight showcases):

| Theme | Routes | Violations |
| --- | ---: | --- |
| Light, default palette (Cloud Dancer + Persimmon) | 931 | none |
| Dark mode, same palette | 931 | none |
| neo-brutalist + Banana Editorial, light | 29 (sample) | none |
| dark-cinematic + Clubroom Noir Gold, dark | 29 (sample) | none |
| playful-colorful + Dhaka Rickshaw Art, light | 29 (sample) | none |
| technical-industrial + Electric Lime Ink, dark | 29 (sample) | none |
| swiss-modernist + Swiss Grid, dark | 29 (sample) | none |
| organic-botanical + Mermaid Lagoon, light | 29 (sample) | none |
| editorial + Eid Emerald Gold, dark | 29 (sample) | none |
| soft-friendly + Plum Noir Wasabi, dark | 29 (sample) | none |

The first runs found real problems, and they are fixed: contrast of muted, placeholder and semantic text on sunken surfaces; treemap and heatmap labels; trace-viewer duration labels; small carousel dots and JSON toggles; accessible names that did not contain the visible text (cart, wishlist, user menu, locale switchers, document-viewer thumbnails, the video captions button); a chart plot that was focusable inside `role=img`; a tab pointing at a panel that did not exist; tab ids built from values with spaces; code-comment colour on sunken code blocks; toasts marked up as list items with a status role; dimmed out-of-month days in the week picker; `<dl>` markup in price breakdowns; and an invalid `aria-valuemin` on the quantity input.

**Behaviour tests (vitest + Testing Library, jsdom)**: 389 tests in `tests/behaviour.test.tsx` (292, written for the 60 components the site and templates use most: keyboard, ARIA, controlled and uncontrolled use, focus return), `tests/components.test.tsx`, `tests/components2.test.tsx`, `tests/components3.test.tsx` and `tests/rtl.test.tsx` (704 tests in the whole suite, 22 Dec). They cover keyboard models and ARIA state for tabs, menus, dialogs (focus in, Escape, focus return), drawers and sheets, select, combobox, multi-select, listbox, calendar, date picker, sliders, segmented controls, tree view, accordion, data table sorting, paging, selection and column menu, kanban and sortable keyboard moves, carousel, lightbox, toasts, command palette, site header and footer, bottom navigation, pagination, composers, toggles, masked input, cascader, week picker, reorderable grid, editable table, resizable panels, data grid, palette picker and more.

**Browsers (Playwright, `qa/e2e`)**: all 958 gallery routes at 320 px in Chromium and Firefox (22 Dec, local): no runtime errors, no horizontal overflow. WebKit runs the same pass in CI on every ArtUI change (`.github/workflows/artui-e2e.yml`, one job per engine). axe-core (WCAG 2.0–2.2 A/AA) on every route in light and in dark, in Chromium, measured after finite animations and transitions finish: 0 violations of any impact.

**Right to left**: every route rendered with `dir="rtl"` (no errors, no overflow), and a 40-route sample of direction-sensitive components checked with axe in light and dark (0 serious or critical) and screenshotted at 1280 and 390 px for review. Layout uses logical properties; arrow keys, swipes and drags follow the reading direction; horizontal arrows mirror; drawers open from the reading edge (`side="end"` by default). Code, JSON, diffs, config editors, keyboard keys, one-time codes, media timelines and charts stay left to right on purpose. `tests/rtl.test.tsx` checks the key handling.

**Server rendering**: every gallery demo (670) and all eight showcases render with `renderToString` and hydrate with no recoverable errors.

**Layout**: every route (931) at 1280 px and 320 px has no runtime errors, no controls rendered at zero size and no horizontal page overflow. Every demo inside a 320 px frame is also checked for content spilling out of its container. The showcases were screenshotted at 1280, 390 and 320 px (`qa/out/sheets/`).

**Contrast**: all 68 curated palettes × 15 packs × 2 modes (every role pair, over 40,000 checks), plus white, black and neon single-colour brands, run in `tests/theme.test.ts`. The contact sheets in `qa/out/sheets/` show the same specimen under every pack and mode and under eight brand colours.

## Known gaps

- No session with real assistive technology (VoiceOver, NVDA, JAWS, TalkBack) is recorded yet. `qa/MANUAL-SR-CHECKLIST.md` is a 30-minute VoiceOver/TalkBack script over 10 key flows for a person to run. The automated checks above find structural problems; they do not prove that a screen-reader session is pleasant.
- Right-to-left has been checked by automated tests and screenshots only, with English text in a right-to-left page; no Arabic, Hebrew or Urdu reader has reviewed it.
- Every one of the 926 catalogue names has a gallery page and was scanned, but the 274 aliases render their target component's demo, so an alias is only as tested as its target. `docs/COVERAGE.md` lists the per-item checks.
- `VoiceInput` needs a microphone. Where the page cannot have one (for example, inside a sandboxed frame), it says the microphone is unavailable. It is meant to sit beside a text input, never to replace it.
- Colour contrast of user content placed inside components (images, custom colours passed through `style`) is the author's responsibility.
