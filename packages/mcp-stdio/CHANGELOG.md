# @tarunno/artui-mcp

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

- 1f77920: First release of `@tarunno/artui-mcp`: the ArtUI MCP server over stdio (`npx -y @tarunno/artui-mcp`). The same ten tools as the remote server at `https://artui.tarunno.tech/mcp` (search and get icons and components, palettes, templates, `build_theme`, `design_rules`) over a registry snapshot bundled with the package; `--registry <url|path>` reads another registry; `--version` prints the package and registry versions.
