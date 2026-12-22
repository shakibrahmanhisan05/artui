# r/SideProject — Sun 27 Dec

**Title:** I got tired of prompting the same animated components every project, so I built a free library your agent can install

**Body:**

Every new project I found myself asking an AI agent for the same things again: an animated bell icon, a pricing card, a cash-on-delivery checkout. Each time it took several rounds of "no, fix that".

So I built ArtUI (I made this). It's free and MIT-licensed:
- 597 hand-animated icons, 665 React components, 68 palettes and 14 templates
- copy any piece in one click, or `npm i @tarunno/artui @tarunno/articon`
- your agent can pull them over MCP: `claude mcp add --transport http artui https://artui.tarunno.tech/mcp`
- draw-to-find: sketch an icon and it finds it (runs in the browser)
- first-class Bangla/Bangladesh support (I'm from Bangladesh)

[clip]

https://artui.tarunno.tech

I'd really like feedback. Which components are missing, and what feels clunky?
