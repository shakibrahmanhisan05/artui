---
"@tarunno/artui": minor
"@tarunno/artui-cli": patch
"@tarunno/artui-mcp": patch
---

New style pack `press-it`; placeholder pictures drawn from Articon; three fixes.

- `style: 'press-it'`: every part has one of five bodies (key, slot, sheet, stamp, toy), drawn by the same hand as the Articon icons. All rules are scoped to `[data-aui-style='press-it']`; `clean-minimal` and the other packs look as before.
- `ImagePlaceholder` and `ScenePlaceholder` draw solid toys and bright scenes; empty states stand on a small stage in this look.
- Fixes in every pack: the treemap lays its tiles out by area (squarified), and the Marquee no longer scrolls the page sideways (with the other small fixes listed in the pull requests).
- New optional pieces only: no name, prop, default, class name, role or keyboard path was removed or renamed.
- The CLI and the MCP server list `press-it` with the other packs; their defaults are unchanged.
