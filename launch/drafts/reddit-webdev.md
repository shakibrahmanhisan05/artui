# r/webdev — Showoff Saturday, Sat 2 Jan (check the sub's current rules that day)

**Title:** [Showoff Saturday] ArtUI — free animated icons, React components and palettes, plus draw-to-find

**Body:**

I made ArtUI, a free and open-source (MIT) library: 597 hand-animated icons, 665 React components, 68 palettes and 14 templates.

The part I'm proudest of is draw-to-find: sketch an icon and it suggests matches, all in your browser (nothing is uploaded unless you choose to share a sketch, and it works offline): https://artui.tarunno.tech/draw

The site is static (Astro) on one Cloudflare Worker. The page budgets are hard limits in CI (JS ≤ 120 KB gzip per page, Lighthouse mobile ≥ 90).

[draw-to-find clip]

https://artui.tarunno.tech — feedback welcome.
