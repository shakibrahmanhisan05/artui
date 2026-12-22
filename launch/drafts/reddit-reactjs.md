# r/reactjs — Mon 28 Dec (only if the sub's self-promotion rules allow it that day; otherwise skip)

**Title:** ArtUI: 665 open-source React components and 597 animated icons, with an MCP server for AI agents

**Body:**

I made this. ArtUI is a free, MIT-licensed React 19 library: 665 components (with a props table and an install line on every page), 597 hand-animated SVG icons and 68 palettes driven by CSS variables (`--aui-*` tokens).

A few things I tried to get right:
- every animation has a reduced-motion path, and sound is off unless you turn it on
- keyboard paths and visible focus on every control (axe is clean in CI)
- RTL works, and Bangla typography is first-class

Agents can fetch components over MCP: `claude mcp add --transport http artui https://artui.tarunno.tech/mcp`, or run it locally with `npx -y @tarunno/artui-mcp`.

Docs: https://artui.tarunno.tech/docs/getting-started

Feedback on the API and the component list is very welcome.
