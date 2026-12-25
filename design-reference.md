# design-reference.md — ArtUI site design system
**Owner:** SPECPILOT · **Applies to:** `apps/web` (the site), OG images, launch assets · **Sources:** ADR-03 (styling), ADR-04 (motion), ADR-17 (fonts), specs S-00–S-29, `COLOR-PALETTES-AI-INSTRUCTIONS.md` `[FACT ASSET-DIGEST §palettes]`
**Rule zero:** the site is built **with ArtUI** — same `ThemeConfig`, same `--aui-*` tokens, same components people install. If the site needs something ArtUI lacks, it becomes an ArtUI component (or an `ENHANCE-ARTUI` `CHANGED:` line), not a one-off (v2 exception: the site's **key**, §3, stays site-local so the published counts don't change). No hex values in `site.css` (stylelint `color-no-hex`); hex appears only in this file, `apps/web/src/theme/site-theme.ts` and palette data.
**v2:** the site design is "Press it" (`PRESS-IT.md`, 22 Dec 2026). Where this file and `PRESS-IT.md` disagree, `PRESS-IT.md` wins.

---

## 1. Theme (v2 "Press it", PRESS-IT.md §4.1; replaces the v1 persimmon/plum look, 22 Dec 2026)
| Setting | Value | Why |
|---|---|---|
| Light palette (default) | ArtUI `cobalt-citrus`, accent raised to the film's yellow for the site only: canvas `#F7FAFF`, surface `#FFFFFF`, text `#14213D`, muted `#4A5A78`, border `#D7E3F5` / strong `#7F8CA2`, primary `#1D4ED8` (white on it), accent `#F2C811` (navy `#14213D` on it; the palette's own `#EAB308` reads brown in large areas), accent2 `#E4572E` (`#111418` on it; white fails) | Hisan: "i didn't like the brown theme"; the films are cobalt and citrus |
| Dark palette (site's own `darkPalette`/`darkColors`) | canvas `#0B1430`, surface `#131F45` / raised `#1B2A5A`, text `#F4F7FF` / muted `#AEBCE0`, border `#2B3B70` / strong `#7186C4`, primary `#8FB0FF` (`#0B1430` on it), accent `#F2C811`, accent2 `#FF7A59` | `cobalt-citrus` has no dark partner and the derived one is almost black |
| `/bn` light / dark | `dhaka-rickshaw-art` / `monsoon-teal-marigold` (unchanged) | `/bn` keeps its own palettes |
| Floors (home) | Each home section has its own flat floor: cobalt, white, graph paper, citrus, navy; two neighbours never share one. Hero floor `#1D4ED8` light, `#1B3FA8` dark. With a tried palette: its primary (light) or its canvas mixed with 12 % primary (dark) | The first screen is blue for everyone |
| `/draw` set | paper `#F6F8FB` + fine graph grid, ink `#17171D`, pencil `#FF4FA0`, cherry `#E3221A`, bubblegum `#FFA3D1`, acid yellow `#F4F13B`, sky `#8BE0FF`, orange `#FF5B2E` (emitted as a `draw` token set in `site-theme.ts`; a chosen palette replaces it) | Film 2 |
| Style pack | `clean-minimal` with the v2 type (§2) | — |
| Depth | Every part has one of five bodies (PRESS-IT.md 4.3a): **key** (you press it; thick side, goes down), **slot** (you fill it; sunk), **sheet** (you read it; thin slab, 4 px side, never a sheet in a sheet), **stamp** (a fact; solid ink with a sign), **toy** (the picture; solid icon on a coloured floor). Shadow only on overlays | "Everything you can use is a key"; components pack, 25 Dec |
| Density | comfortable (site), compact (admin) | — |
| Motion | press-driven (§4) | — |
| Sound | off until the visitor asks; a **sound key** in the header of every page and a labelled one in the home hero ("Turn sound on"); one tap, remembered | Hisan: "sound matters most" |
| Low-data | on by default on `/bn*`; user toggle everywhere (S-00) | §4.6 |
**No** beige, brown, persimmon-on-cream or plum anywhere on English pages. Hex values live only in `site-theme.ts`, palette data and this file.
**Shuffle and "Try on this site"** visibly change the whole page: in light mode Shuffle goes through the light palettes, in dark mode through the dark ones. A tried palette is stored under `artui:theme-css:v2` (the old `artui:theme-css` is deleted on sight, or old visitors would keep the v1 fonts). Chrome QA samples 6 palettes per release, including one very pale and one near-black.

## 2. Type (PRESS-IT.md §4.2)
| Use | Latin | Bangla (`/bn` only) | Size @390 / @1440 |
|---|---|---|---|
| Home H1 | **Mona Sans Variable** 800, tracking -0.03em | Noto Serif Bengali 600 | 64/60 → 128/116 |
| Other H1 | Mona Sans Variable 760, tracking -0.02em | Noto Serif Bengali 600 | 36/40 → 56/60 |
| H2 | Mona Sans Variable 740 | Noto Serif Bengali 600 | 30/34 → 44/48 |
| Body, UI | Mona Sans Variable 450–640 | Hind Siliguri 400/500/600 | 16/25; never below 16 for reading text |
| Code, numbers on keys | **Martian Mono Variable** 450–640 | — | 13/21 → 14/22 |
| `/draw` headings only | **Bricolage Grotesque Variable** 800 | — | 40/40 → 72/70 |
Packages `@fontsource-variable/mona-sans`, `@fontsource-variable/martian-mono`, `@fontsource-variable/bricolage-grotesque` (OFL-1.1, in `THIRD_PARTY.md`): Latin subset, weight axis only, at most two preloads per page. Fraunces and Instrument Sans leave the site shell (templates and style packs that use them keep them). Low-data → system stacks. Numbers: tabular in tables, counters and charts; no serif numbers. Labels in sentence case; no small upper-case label above every heading; headings five words or fewer with at most one line under them.
**Measure:** body text 60–75 characters; docs prose max 70 ch.

## 3. Layout and the key (PRESS-IT.md §4.3)
- 12 columns @1440 (content max 1200 px, gutter 24); 4 columns @390 (margins 16, gutter 16). Each page is designed at 390 first, then 1440: two layouts, not one squeezed.
- **The key** (`apps/web/src/components/site/Key.astro`, a thin React twin for islands, `apps/web/src/styles/keys.css`; site-local, not a package component): rounded square, radius 22 % of its size (wide keys keep the radius in px); three layers: side (12 % of the size, below), top (lighter to the upper left), one gloss line on the top edge; one light from the top left. Pressed: top moves down 9 %, side shrinks to match, gloss dims; down 55 ms, held ~100 ms, back 160 ms with one small overshoot; `transform` and `opacity` only. Gap between keys 12 % of the size. A real `<button>` or `<a>`, focus ring outside the key, ≥ 44 × 44 px. Every key keeps a thin `border-strong` edge (near-black grounds).
- Board colours: light ≈ 55 % surface keys, 15 % primary, 12 % accent, 8 % accent2, 10 % text keys with accent ink; dark ≈ 60 % raised, 15 % primary, 12 % accent, 8 % accent2, 5 % text; drifting diagonal bands, not confetti. `accent2Fg` is a derived role (`derive.ts`, `onColor`).
- **Sheets** (text, code, charts, tables) lie flat: no hover lift, no soft floating shadow, no glow, no glass, no gradient mesh. Cards are not keys.

## 4. Motion rules (PRESS-IT.md §4.4)
1. Things move because someone pressed, drew, typed or arrived. Nothing fades up just because it scrolled into view.
2. A press answers within one frame. A colour spread travels about 14 keys per second from the pressed key.
3. A dashboard draws itself once, the first time it is seen: tiles rise 90 ms apart, numbers count up in 1.1 s, lines draw in 1.5 s, bars grow 70 ms apart with one small overshoot, table rows arrive 90 ms apart.
4. Icons play their own authored animation, never a generic wobble; at most 12 icons animate at once.
5. Cross-page: View Transitions morph the icon, the component picture and the palette strip between index and detail; none on `/bn` with low-data.
6. Reduced motion or low-data: end states at once, colour changes as a fade ≤ 150 ms, no spread, no drawing; no scroll-linked motion.
7. 60 fps on a mid-range Android phone; if an effect cannot hold it, make the effect smaller.
8. Lenis only on fine pointer + no reduced motion + low-data off (ADR-04); never on `/bn`. No autoplay video; never block input during animation.

## 5. Homepage blueprint (PRESS-IT.md §6.2 is the full brief)
One H1, **"Press it."**, in the HTML from the first paint; page title and description keep the search words.
| # | Phone (about six screens) | Desktop |
|---|---|---|
| 1 | **Press it.** 100svh cobalt floor: H1 + one line ("597 icons that move and make sounds. 650+ components. Free forever."), a board of icon keys five across running off both sides, one 168 px yellow key "Press me" with its eight neighbours already in colour; it dips once by itself after 1.5 s. Press → colour spreads key by key, ~12 icons play, sound if on; then every key is live. "See the icons" + "Send this to my computer"; labelled sound key. Returning visitors see the board in colour | The board fills the width and height under the header; H1 and line on a flat sheet at the lower left with the command, Copy and "Browse components"; the board is one toolbar tab stop with arrow keys; hover lifts ≤ 2 px |
| 2 | **Looks like yours.** White floor: the phone dashboard (PRESS-IT §5.1) drawing itself once; five palette keys + "All 68" re-skin the whole page | Full dashboard at 1200 px with sidebar; palette keys in a column beside it |
| 3 | **Draw something terrible.** Graph paper: a bad rocket sketch draws itself and snaps into the clean icon (again on tap); key "Draw your own" → `/draw`. No live canvas on phones | Live pad 480 px left; matches right, showing a sample sketch's result until the visitor draws |
| 4 | **Every icon has a sound.** Citrus floor: four large keys (package, hammer, camera, bell); with sound off the first tap asks "Turn sound on?" in place | Agent command and the four sound keys in one row, 7 to 5 |
| 5 | Two templates as tall phone pictures, link to all 14 | Three templates: one large, two small |
| 6 | **Tell your AI agent.** Navy floor: the S-41 Claude Code command on three lines, Copy, "Send this to my computer"; row for Codex, Cursor, any MCP client, local; the big logo as a toy and the four brand keys (`BRAND.md` §6); "Handcrafted once. Free forever. One command away." | The logo keys and the last line |
Leaves the home page: "Prompting vs. copying", the five command cards, the templates marquee, the style-pack form, the Bangladesh band, the Bangla tea line, the big "Refill my tokens" button (Support stays a normal link in the last section and the footer). **Live numbers** show only when copies and MCP calls have each passed 1,000 (one constant); never faked or rounded up.

## 6. Component usage map (site page → ArtUI pieces)
| Page | Main pieces |
|---|---|
| Shell (S-01) | `SiteHeader` pattern, `CommandPalette` (search), `DropdownMenu` (Display), `SegmentedControl` (light/dark/system — replaces "ModeSwitcher", DIGEST-FIX-1), `Toast`, `SkipLink` |
| Icons index/category (S-03/04) | `SearchField`, `FilterChips`, virtualised grid (site island), `EmptyState` |
| Icon detail (S-05) | `Tabs` (code formats), `CodeBlock`, `Button`, variant `SegmentedControl`, `Breadcrumbs` |
| Draw (S-06) | site canvas island, `Card` results, `Alert` for opt-in note |
| Components (S-07/08/09) | `Tabs`, `CodeBlock`, `DataTable` (props), `StatusBadge` (status: honest labels), live demo frame |
| Palettes (S-10/11/12) | swatch tiles, `DataTable` (contrast), `Tabs` (exports) |
| Templates (S-13/14/15) | `Card`, iframe preview, `SegmentedControl` (target), `CodeBlock` |
| Theme Lab (S-16) | `Combobox`, `Select`, `Slider`, `Switch`, `ThemePicker` (DIGEST-FIX-1), `BottomSheet` on mobile |
| Agents (S-17) | `Tabs`, `CodeBlock`, `Button` (Cursor deeplink), `Alert` |
| Support (S-20) | `Tabs` (3 equal tabs), `CodeBlock` (address with first/last 6 bold), build-time QR image, `Alert` (network warning) |
| Hire / Requests / Supporters (S-23–25) | ArtUI form fields + validation messages (S-37), Turnstile widget, `Toast` |
| Admin (S-28) | `DataTable`, `ConfirmDialog` (replaces "Dialog", DIGEST-FIX-1) |
Checked against the registry on 15 Dec 2026: all names above exist except the motion components `StickyStorySection`, `NumberTicker`, `Marquee` and `ScrollReveal`, which ENHANCE-ARTUI v1.1 §5 adds (Phase 9; until then the site uses static fallbacks). Names are checked again against `dist/registry/manifest.json` in Phase 3; any name not in the registry is either a site-local wrapper (`apps/web/src/components/site/`) or an `ENHANCE-ARTUI` addition — never invented silently.

## 7. Anti-slop rules (enforced in review by `spec-guardian` and in Chrome QA)
Banned `[FACT COLOR-PALETTES-AI-INSTRUCTIONS]`: purple→blue gradient heroes · neon-on-black identity · glassmorphism everywhere · untouched Tailwind defaults. Also banned on this site `[PROXY PX-058]`: glowing orbs/blobs behind the hero · fake browser chrome around screenshots with fake traffic lights · stock 3D illustrations · emoji as UI icons · more than one colour for **primary actions** per view (icon keys on a board are not primary actions) · gradient text · testimonials, logos or numbers that aren't real (§9) · "trusted by" strips · confetti outside the request-done moment · auto-playing sound.
**v2 additions (PRESS-IT.md §4.6), what makes a page look machine-made:** rows of equal cards with an icon, a title and two grey lines · a small label, a heading and a grey sentence at the top of every section · bento grids of rounded boxes that do nothing · everything rounded and glossy (only keys, and the big icons on `/draw`, are glossy) · charts with four smooth points (use 20+ uneven points and a small "Sample data" note) · fake wobbly borders, handwriting fonts, sparkles, blobs, fake browser windows · two neighbouring sections with the same layout · filler text that repeats the heading. Last test for each page: cover the logo; if the screen could belong to another library, it is not done.
Required: AA contrast for text (4.5:1) and UI (3:1), visible focus ring outside keys, real content in every picture, every number read from the registry.

## 8. Imagery
- Screenshots: real ArtUI components/templates, captured by Playwright (S-35.5) at the component's own natural width, never cropped or washed out; tiles 160, 240 or 360 px high by shape; light and dark sets. No device frames.
- Illustrations: only ArtUI `ScenePlaceholder` scenes and Articon icons; no AI-generated images on the site.
- OG images (`pnpm og:build`): v2 type (Mona Sans) and colours; the home picture is the lit keyboard with "Press it.".
- Brand marks of other companies: names in text only (LEGAL-CHECKLIST §3).

## 9. Chrome visual QA checklist (PRESS-IT.md §11)
Viewports **360×740, 390×844, 430×932, 768×1024, 1440×900**; each light and dark, then once with reduced motion, JavaScript off, low-data, and after Shuffle with six palettes (one very pale, one near-black). Pages: `/`, `/icons`, `/icons/bell`, `/draw`, `/components`, a component group page, `/components/button`, `/palettes`, `/palettes/dhaka-rickshaw-art`, `/templates`, `/templates/saas-dashboard`, `/theme-lab`, `/agents`, `/support`, `/bn`, `/bn/support`, `/hire`, `/404`.
1. No horizontal scroll; nothing cut, overlapping, empty or grey; tap targets ≥ 44 px.
2. The page's own trick is visible in the first screen; LCP element is text or a sized image.
3. Focus ring visible on every interactive element by keyboard (Tab through the first 15 stops).
4. Dark mode: no element keeps a light-mode colour.
5. Reduced motion / low-data: end states, fades ≤ 150 ms, no spread, no drawing.
6. No Bangla letters or digits outside `/bn` (৳ only where a price is in taka); `/bn`: no broken conjuncts, comfortable line height.
7. Shuffle 6 palettes on `/`: the whole page changes; text and keys stay readable.
8. Copy buttons put the exact S-41 / S-05 string on the clipboard; the toast is announced.
9. Hero press and dashboard drawing recorded at 4× CPU slowdown: no long task over 50 ms after the press.
10. Cover the logo: could the screen belong to another library?
Screenshots in `qa/out/polish/<phase>/` (gitignored); open and look at each one, at least two rounds per page.
