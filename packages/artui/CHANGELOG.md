# @tarunno/artui

## 1.2.0

_2026-12-25_

### Minor Changes

- d98cb9c: New style pack `press-it`; placeholder pictures drawn from Articon; three fixes.
  
  - `style: 'press-it'`: every part has one of five bodies (key, slot, sheet, stamp, toy), drawn by the same hand as the Articon icons. All rules are scoped to `[data-aui-style='press-it']`; `clean-minimal` and the other packs look as before.
  - `ImagePlaceholder` and `ScenePlaceholder` draw solid toys and bright scenes; empty states stand on a small stage in this look.
  - Fixes in every pack: the treemap lays its tiles out by area (squarified), and the Marquee no longer scrolls the page sideways (with the other small fixes listed in the pull requests).
  - New optional pieces only: no name, prop, default, class name, role or keyboard path was removed or renamed.
  - New projects get `press-it`: `artui init` writes it into a new `artui.json`, `artui theme` uses it when neither `--pack` nor `artui.json` names a pack, and the MCP `build_theme` tool uses it when `stylePack` is left out. A project that already has `artui.json` keeps its own pack, and the library's own default (a theme with no `style`) is still `clean-minimal`, so nobody's running app changes.

## 1.1.0

_2026-12-23_

### Minor Changes

- a7c1b5c: Charts and dashboard parts have a new look (new optional props: `trend` and `previous` on StatCard, `hideBelow` on DataTable columns, `ssrWidth` on charts).
- e76f5a8: New theme role `accent2Fg`, emitted as `--aui-c-accent2-fg`: the text colour on an `accent2` fill, worked out with `onColor` (palettes that set `accent2` get it too).
  
  The `bd-cod-storefront` and `coaching-centre` templates take an optional `locale` prop, `'en'` (the default) or `'bn'`. They now open in English; pass `locale="bn"` for the Bangla copy, which is unchanged. The add-to-bag button's name now starts with its visible text ("Add to bag: Jute shopping bag").

### Patch Changes

- ba2a3ff: CodeBlock's highlighter no longer greys out the `//` in an address (`https://…`) or the `#` in a link as a comment: a comment must start a line or follow a space, and `highlight(code, language)` reads `#` comments only for shell-like languages and `//` comments everywhere else.

## 1.0.0

_2026-12-22_

### Major Changes

- 6521627: First stable release as `@tarunno/artui`. Adds machine-readable docs for every component, preset and alias (`@tarunno/artui/docs/*`, props and defaults extracted from TypeScript), a shadcn-compatible copy-paste registry served by the site, package metadata and npm provenance. `ThemeRoot` moved to its own module so components that only read the theme no longer pull in the theme engine (public API unchanged).

### Minor Changes

- dcf2e67: Bangla and Bangladesh support:
  - **Bangla script:** `typography.script` (`latin`, `auto` or `bengali`) gives Bangla text its own font stack and line height.
  - **Formatters:** Bangla digits (`toBanglaDigits`, `localizeDigits`), numbers and dates (`formatNumber`, `formatDate`), BDT amounts (`formatBDT`) and Bangladesh phone numbers (`formatBDPhone`, `isValidBDPhone`).
  - **Six Bangladesh components:** `BDPhoneField`, `BDAddressFields` (division, district and upazila), `DeliveryZonePicker`, `MobileWalletPicker`, `CODNotice` and `CashOnDeliveryCheckout`.
- c58b6c4: Right-to-left support, and fixes found by the new behaviour tests.
  
  - **RTL.** Layout uses logical properties (margins, padding, borders, insets, text alignment, corner radii) and follows `dir` on any ancestor. Arrow keys follow the reading direction in tabs, toolbars, menus, trees, grids, the calendar, sliders, splitters, carousels and horizontal scrollers. Swipes and drags in carousels, lightboxes, resizable panes and swipe actions also follow it. Horizontal arrow glyphs mirror (`data-aui-flip`), and popovers aligned `-start`/`-end` line up with the reading edge. Code blocks, JSON viewers, diffs, config editors and `<kbd>` keys stay left to right. One-time-code inputs, media timelines and charts are not mirrored either.
  - **Drawers follow the reading edge.** `Drawer` and `Dialog variant="drawer"` take `side: 'start' | 'end'` as well as `'left' | 'right'`. The default is now `'end'`, which is the right edge in left-to-right and the left edge in right-to-left. `SiteHeader`'s `menuSide` defaults to `'end'`, and `MobileNavigationDrawer` opens from `'start'`. In left-to-right nothing moves. If your CSS targets `[data-side='right']` on a default drawer, target `[data-side='end']` instead.
  - **External links are announced.** `NavLink`, so also `BottomNavigationBar`, `SiteHeader` and the sidebars, plus `SiteFooter` and `SocialLinks`, now tell screen readers that a link opens a new tab. Before, the label sat on an icon hidden from assistive technology. A structural glyph given an `aria-label` is now a labelled image instead of being hidden.
  - **Calendar keeps up with quick keys.** Focus moves to the new day as soon as it renders, not a frame later, so Enter right after an arrow picks the day you moved to.
  - **Pagination keeps its width.** `pageRange` now always returns the same number of slots (`2 × siblings + 5`). The row no longer changes width as you page, and a gap always stands for two or more pages: with 5 pages, all five show.
- 157d110: `SiteHeader` and `NavList` take `moreLabels` to translate the overflow menu ("More", its accessible name, "Current page"). `CommandPalette` can show your own search results: pass `query`, `onQueryChange` and `filter={false}`. Its `labels` translate the list name and the result count, and `empty` can hold any element.
- a3bc11b: Templates, illustrations and marketing motion:
  - **14 templates** at `@tarunno/artui/templates/<slug>` (page component plus `meta`), with a lazy loader at `@tarunno/artui/templates`: SaaS landing page, SaaS dashboard, AI workspace, agency, portfolio, editorial, storefront, Bangladeshi cash-on-delivery storefront (Bangla), restaurant, healthcare, university, coaching centre (Bangla), NGO donation and mobile app. All sample content is labelled as demo content.
  - **Starter export:** `template:export <slug> --target vite|next|astro` writes a runnable project. `templates:build` writes the same starters as JSON for `artui create` and the site.
  - **`ScenePlaceholder`:** 12 original flat illustration scenes drawn with theme tokens only, so they follow every palette in light and dark.
  - **Marketing motion:** `ScrollReveal`, `NumberTicker`, `TextReveal`, `Marquee`, `SpotlightCard` and `StickyStorySection`. Each has a static rest state in the server render and a reduced-motion path. `Marquee`, `StickyStorySection` and `ScrollProgress` also follow a `data-aui-motion` change mid-session (for example a Display-menu toggle).
  - **`labels` prop** on `LearningPath`, `LessonList`, `QuizQuestion` and `CertificatePreview`, so these components can show text in other languages, such as Bangla (including the certificate's Print button). English stays the default.
  - **`formatNumber` prop** on `LessonList`, `LearningPath` and `LegalBar` (default Latin digits), for example `toBanglaDigits` on a Bangla page. `LegalBar` also takes a `label` for its links list.
  - **Fix:** a `ScenePlaceholder` inside card media now fills the box instead of leaving an empty band below the art.
  - **Fix:** `ScrollProgress` now has a reduced-motion path: under OS reduced motion or `data-aui-motion="reduced|none"` it stops listening to scroll and hides the bar (its space is kept).
  - **Fix:** content waiting for a `ScrollReveal` or `TextReveal` entrance is shown when motion is turned down mid-session and when the page is printed.

### Patch Changes

- a3bc11b: `Pagination`: a disabled Previous or Next keeps its role. Without `hrefFor` it is a disabled button; with `hrefFor` it is a link marked `aria-disabled` with no `href`. Before, it was a `<span>` with an `aria-label`, which ARIA does not allow, and axe reported it as serious.
- Updated dependencies [469c666]
  - @tarunno/articon@1.0.0
