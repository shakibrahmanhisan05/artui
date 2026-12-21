---
"@tarunno/artui": minor
---

Right-to-left support, and fixes found by the new behaviour tests.

- **RTL.** Layout uses logical properties (margins, padding, borders, insets, text alignment, corner radii) and follows `dir` on any ancestor. Arrow keys follow the reading direction in tabs, toolbars, menus, trees, grids, the calendar, sliders, splitters, carousels and horizontal scrollers. Swipes and drags in carousels, lightboxes, resizable panes and swipe actions also follow it. Horizontal arrow glyphs mirror (`data-aui-flip`), and popovers aligned `-start`/`-end` line up with the reading edge. Code blocks, JSON viewers, diffs, config editors and `<kbd>` keys stay left to right. One-time-code inputs, media timelines and charts are not mirrored either.
- **Drawers follow the reading edge.** `Drawer` and `Dialog variant="drawer"` take `side: 'start' | 'end'` as well as `'left' | 'right'`. The default is now `'end'`, which is the right edge in left-to-right and the left edge in right-to-left. `SiteHeader`'s `menuSide` defaults to `'end'`, and `MobileNavigationDrawer` opens from `'start'`. In left-to-right nothing moves. If your CSS targets `[data-side='right']` on a default drawer, target `[data-side='end']` instead.
- **External links are announced.** `NavLink`, so also `BottomNavigationBar`, `SiteHeader` and the sidebars, plus `SiteFooter` and `SocialLinks`, now tell screen readers that a link opens a new tab. Before, the label sat on an icon hidden from assistive technology. A structural glyph given an `aria-label` is now a labelled image instead of being hidden.
- **Calendar keeps up with quick keys.** Focus moves to the new day as soon as it renders, not a frame later, so Enter right after an arrow picks the day you moved to.
- **Pagination keeps its width.** `pageRange` now always returns the same number of slots (`2 × siblings + 5`). The row no longer changes width as you page, and a gap always stands for two or more pages: with 5 pages, all five show.
