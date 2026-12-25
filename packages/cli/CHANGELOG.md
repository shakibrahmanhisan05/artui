# @tarunno/artui-cli

## 1.1.0

_2026-12-25_

### Minor Changes

- d98cb9c: New style pack `press-it`; placeholder pictures drawn from Articon; three fixes.
  
  - `style: 'press-it'`: every part has one of five bodies (key, slot, sheet, stamp, toy), drawn by the same hand as the Articon icons. All rules are scoped to `[data-aui-style='press-it']`; `clean-minimal` and the other packs look as before.
  - `ImagePlaceholder` and `ScenePlaceholder` draw solid toys and bright scenes; empty states stand on a small stage in this look.
  - Fixes in every pack: the treemap lays its tiles out by area (squarified), and the Marquee no longer scrolls the page sideways (with the other small fixes listed in the pull requests).
  - New optional pieces only: no name, prop, default, class name, role or keyboard path was removed or renamed.
  - New projects get `press-it`: `artui init` writes it into a new `artui.json`, `artui theme` uses it when neither `--pack` nor `artui.json` names a pack, and the MCP `build_theme` tool uses it when `stylePack` is left out. A project that already has `artui.json` keeps its own pack, and the library's own default (a theme with no `style`) is still `clean-minimal`, so nobody's running app changes.

## 1.0.0

_2026-12-22_

### Major Changes

- 1f77920: First release of `@tarunno/artui-cli` (command `artui`) for Astro, Next.js and Vite projects: `init` writes the ArtUI config and installs `@tarunno/artui` and `@tarunno/articon`; `add` copies component source into your project (aliases work, e.g. `add Autocomplete` adds Combobox); `create` starts a site from a template; `theme` writes a ThemeConfig JSON and a CSS file from a palette, style pack and motion personality (`--tailwind` adds a Tailwind v4 theme); `search` finds icons and components. Every command takes `--registry <url|path>`.
