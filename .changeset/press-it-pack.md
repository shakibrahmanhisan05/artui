---
"@tarunno/artui": minor
"@tarunno/artui-cli": minor
"@tarunno/artui-mcp": minor
---

New style pack `press-it`; placeholder pictures drawn from Articon; three fixes.

- `style: 'press-it'`: every part has one of five bodies (key, slot, sheet, stamp, toy), drawn by the same hand as the Articon icons. All rules are scoped to `[data-aui-style='press-it']`; `clean-minimal` and the other packs look as before.
- `ImagePlaceholder` and `ScenePlaceholder` draw solid toys and bright scenes; empty states stand on a small stage in this look.
- Fixes in every pack: the treemap lays its tiles out by area (squarified), and the Marquee no longer scrolls the page sideways (with the other small fixes listed in the pull requests).
- New optional pieces only: no name, prop, default, class name, role or keyboard path was removed or renamed.
- New projects get `press-it`: `artui init` writes it into a new `artui.json`, `artui theme` uses it when neither `--pack` nor `artui.json` names a pack, and the MCP `build_theme` tool uses it when `stylePack` is left out. A project that already has `artui.json` keeps its own pack, and the library's own default (a theme with no `style`) is still `clean-minimal`, so nobody's running app changes.
