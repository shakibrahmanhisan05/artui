# PRESS-IT.md: the v2 site design ("Press it")

**Status:** in force from 22 Dec 2026. Hisan replaced the v1 look with this design (decisions-log, 22 Dec 2026).
**Source:** Hisan's polish pack (`incoming/polish/`, not tracked: this file, `FINDINGS.md` and screenshots of the v1 site).
**Authority:** Hisan's own messages, then this file, then the other specs. `design-reference.md`, `CLAUDE.md` §7,
`specs.md` (S-01 to S-09, S-12) and `BRAND-VOICE.md` were rewritten on 22 Dec 2026 to agree with it; where an
older line still disagrees, this file wins.

Work log, plan and screenshots for each phase: `qa/out/polish/` (gitignored). Progress: `PROGRESS.md`.

---

## 1. Your job

You are redesigning the live site https://artui.tarunno.tech in this repo. It works, but the owner, Hisan, does not like it. In Hisan's words:

> "i didn't like the overall homepage ui concept and structure, its not breathtaking and client attracting as your last made video. also the ui components page looked horrible in mobile and desktop view and still using old components set-up, i want that as new dashboard style components like the video you made."

> "i want the website should look like hand made, perfect aminated, and ready for mobile and pc view in the same time featuring extra ordinary features to attract audience. also in the polish, Bangla language shouldn't be in default anywhere in the website. only when /bn."

Hisan has also said "no ai slop", "i didn't like the brown theme", "keep that new design of dashboards", "we will implement this system in our system too", and "sound matters most" (said about the films).

"The video" is one of two short films that Hisan loves. Visitors will arrive from them, mostly on phones, from Facebook and Instagram:

- **Film 1, "Press it".** Every icon is a glossy physical key. A dead grey keyboard, one yellow key that says PRESS THIS ONE, then colour spreads key by key. It ends on a dashboard that rises tile by tile and changes colours on the beat.
- **Film 2, "Draw it badly".** A terrible pencil sketch snaps into the clean icon. It ends on "Draw something terrible. artui.tarunno.tech/draw".

The site must feel like the place those films were shot. If the MP4s are in `incoming/polish/`, pull one frame per second with `ffmpeg` into `qa/out/films/` and look at them before you design anything. If they are missing, the numbers in this file are enough.

**Order of authority.** Hisan's own messages, then this file, then the repo's specs. Where this file and a spec disagree, this file wins, and Phase 0 has you rewrite those spec lines so that no later session puts the old look back. Everything this file does not mention stays as the specs have it.

## 2. Read first

1. `CLAUDE.md`, `AGENTS.md`, `design-reference.md`, and in `specs.md`: S-00, S-01, S-02, S-03, S-05, S-06, S-07, S-08, S-09, S-10 to S-17, S-20, S-38.
2. `incoming/polish/FINDINGS.md` with its pictures. It lists 23 problems seen on the live site. Each one must be fixed or answered in your last report.
3. These files, because most of the work lands in them:
   - Theme: `apps/web/src/theme/site-theme.ts`, `apps/web/src/lib/site-palette.ts`, `apps/web/src/lib/home-theme.ts`, `packages/artui/src/core/theme/{palettes,derive,resolve}.ts`
   - Shell: `apps/web/src/layouts/Shell.astro`, `apps/web/src/components/{Header.tsx,Footer.astro}`
   - Home: `apps/web/src/pages/index.astro`, `apps/web/src/lib/{home,home-icons}.ts`, `apps/web/src/styles/landing.css`
   - Draw: `apps/web/src/pages/draw.astro`, `apps/web/src/components/DrawFind.tsx`, `apps/web/src/lib/draw-pad.ts`
   - Components: `apps/web/src/pages/components/**`, `apps/web/src/components/{ComponentFilters,ComponentDemo,DemoFrame,ComponentInstall}.tsx`, `apps/web/src/components/site/ComponentCards.astro`, `scripts/shots-components.mjs`
   - Package: `packages/artui/src/components/{charts,surfaces,data,more-data,layout,navbars}.tsx`, `packages/artui/src/styles/{charts,surfaces,data,nav,more}.css`, `packages/artui/src/templates/saas-dashboard.tsx`
   - Tests: `qa/e2e/*.spec.ts`, `scripts/{check-budgets,check-css-layers}.mjs`, `lighthouserc.cjs`

## 3. The idea

**Everything you can use on this site is a key. You press it and something real happens.**

That is the only idea. It decides every question:

- Things that **do** something are keys: buttons, icons, palette choices, tabs. They go down when pressed.
- Things you **read** are sheets lying on the desk: text, code, charts, tables. A sheet is a thin slab, never a key (4.3a).
- Each page shows one real trick within the first screen, without asking the visitor to read first.

`/draw` is the one page with a second look: graph paper, pink pencil, fat glossy icons and flat floods of colour, straight from film 2.

## 4. Look

### 4.1 Colour

Set these in `site-theme.ts`. That file and `design-reference.md` are the only places for hex values, because `pnpm lint` refuses hex in site CSS.

**Light, the default palette:** ArtUI's own `cobalt-citrus`, with the accent raised to the film's yellow for the site theme only.

| Role | Value |
|---|---|
| canvas | `#F7FAFF` |
| surface | `#FFFFFF` |
| text | `#14213D` |
| muted | `#4A5A78` |
| border / strong | `#D7E3F5` / `#7F8CA2` |
| primary (cobalt) | `#1D4ED8`, white on it |
| accent (citrus) | `#F2C811`, navy `#14213D` on it. The palette's own `#EAB308` looks brown in large areas |
| accent2 (coral) | `#E4572E`, near-black `#111418` on it. White fails contrast here |

**Dark:** `cobalt-citrus` has no dark partner, and the derived one is almost black. Give the site its own `darkPalette` and `darkColors`:

| Role | Value |
|---|---|
| canvas | `#0B1430` |
| surface / raised | `#131F45` / `#1B2A5A` |
| text / muted | `#F4F7FF` / `#AEBCE0` |
| border / strong | `#2B3B70` / `#7186C4` |
| primary | `#8FB0FF`, `#0B1430` on it |
| accent | `#F2C811` |
| accent2 | `#FF7A59` |

**Floors.** Each home section has its own flat floor: cobalt, white, graph paper, citrus, navy. Two neighbours never share one. The hero floor is `#1D4ED8` in light and `#1B3FA8` in dark, so the first screen is blue for everyone. When a visitor tries another palette, the floor becomes that palette's primary (light) or its canvas mixed with 12 % primary (dark).

**No** beige, brown, persimmon-on-cream or plum anywhere on English pages. `/bn` keeps its own palettes.

**Shuffle and "Try on this site"** must visibly change the whole page:

- In light mode shuffle through the 44 light palettes. In dark mode, the 24 dark ones. Today a light palette in dark mode changes only the buttons.
- `site-palette.ts` stores a palette's full CSS, fonts included, under `artui:theme-css`, and it beats the new build. Rename the key to `artui:theme-css:v2`, change it in `Shell.astro` too, and delete the old key. Without this, everyone who ever tried a palette keeps the old serif font.

### 4.2 Type

| Use | Font | Size on phone / desktop |
|---|---|---|
| Home H1 | Mona Sans Variable 800, tracking -0.03em | 64/60 / 128/116 |
| Other H1 | Mona Sans Variable 760, tracking -0.02em | 36/40 / 56/60 |
| H2 | Mona Sans Variable 740 | 30/34 / 44/48 |
| Body, UI | Mona Sans Variable 450 to 640 | 16/25, never below 16 for reading text |
| Code, numbers on keys | Martian Mono Variable 450 to 640 | 13/21 / 14/22 |
| `/draw` headings only | Bricolage Grotesque Variable 800 | 40/40 / 72/70 |

Packages: `@fontsource-variable/mona-sans`, `@fontsource-variable/martian-mono`, `@fontsource-variable/bricolage-grotesque` (all OFL-1.1). Adding them is part of this job. Add their notices to `THIRD_PARTY.md`. Latin subset, weight axis only, preload at most two files per page. Remove Fraunces and Instrument Sans from the site shell. Keep any font that a template or style pack still uses.

Labels stay in sentence case. No tiny upper-case label above every heading. Headings have five words or fewer and at most one line under them.

### 4.3 The key

Build it once, for the whole site: `apps/web/src/components/site/Key.astro` for static HTML, a thin React twin for islands, and `apps/web/src/styles/keys.css`. Keep it local to the site, because a new package component would change the published counts.

- Shape: a rounded square, radius 22 % of its size. Wide keys keep the same radius in pixels.
- Three layers: the **side** (12 % of the size, visible below), the **top** (slightly lighter towards the upper left), and one **gloss** line along the top edge. One light for the whole site, from the top left.
- Pressed: the top moves down by 9 % of the size, the side shrinks to match, the gloss dims. Down in 55 ms, held about 100 ms, back in 160 ms with one small overshoot. Move only `transform` and `opacity`.
- Gap between keys: 12 % of the size.
- Real `<button>` or `<a>`, focus ring outside the key, at least 44 × 44 px to tap.
- No soft floating shadow, no glow, no glass, no gradient mesh.

Start from this and tune it by eye against the film:

```css
.key {
  --size: 64px;
  --top: var(--aui-c-surface);
  --ink: var(--aui-c-brand);
  --side: color-mix(in oklab, var(--top) 74%, var(--aui-c-text));
  --depth: calc(var(--size) * 0.12);
  --travel: calc(var(--size) * 0.09);
  position: relative; display: inline-grid; min-inline-size: var(--size); block-size: calc(var(--size) + var(--depth));
  border: 0; padding: 0 0 var(--depth); border-radius: calc(var(--size) * 0.22);
  background: var(--side); color: var(--ink); outline-offset: 4px;
  box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--side) 80%, var(--aui-c-border-strong));
}
.key__top { display: grid; place-items: center; border-radius: inherit; background: var(--top); transition: transform 160ms var(--key-release); }
.key:active .key__top, .key[data-down] .key__top { transform: translateY(var(--travel)); transition: transform 55ms ease-in; }
```

**Which colours a board of keys uses**, for any palette:

- Light: about 55 % surface keys (primary or text ink), 15 % primary, 12 % accent, 8 % accent2, 10 % text-coloured keys with accent ink.
- Dark: about 60 % raised keys (primary, text or accent ink), 15 % primary, 12 % accent, 8 % accent2, 5 % text.
- Lay them out in drifting diagonal bands, not confetti.
- `accent2` has no matching text colour today. Add an `accent2Fg` role in `derive.ts`, worked out with `onColor`, and expose it as a token.
- 23 palettes have near-black grounds where a dark side disappears, so every key keeps its thin `border-strong` edge.

### 4.3a Every part has a body (components pack, 25 Dec)

The library's parts are cut from the same board as the icons, and the thickness says what a part is for. Ask: do you press it, fill it, read it, or is it a fact? Nothing has two bodies. This replaces "sheets are flat".

| Body | What it means | How it is drawn |
|---|---|---|
| **Key** | You press it | Lit from the upper left, one gloss line, a thick lower side. It goes down when pressed. A chosen key **stays down** and turns primary |
| **Slot** | You put something in it | Sunk into the page, shaded along the top edge. Fields, tracks, segmented controls, progress |
| **Sheet** | You read it | A thin slab with a cut edge and a 4 px lower side. No grey outline box, no soft shadow, **never a sheet inside a sheet** |
| **Stamp** | A fact | Solid ink with a sign (✓ ! ✕ clock). Never a pastel pill with a dot |
| **Toy** | The picture | A solid Articon icon cut from thick board, standing on a coloured floor |

Code, logs and notice bars are dark ink sheets in both modes. The `press-it` style pack in `packages/artui` draws all five (`docs/THEMING.md`).

### 4.4 Motion

1. Things move because someone pressed, drew, typed or arrived. Nothing fades up just because it scrolled into view.
2. A press answers within one frame. A colour spread travels about 14 keys per second from the pressed key.
3. A dashboard draws itself once, the first time it is seen: tiles rise 90 ms apart, numbers count up in 1.1 s, lines draw in 1.5 s, bars grow 70 ms apart with one small overshoot, table rows arrive 90 ms apart.
4. Icons play their own authored animation. Never replace it with a generic wobble. At most 12 icons animate at once.
5. Shared elements morph between an index and its detail page with view transitions: the icon, the component picture, the palette strip.
6. Reduced motion or low-data: end states at once, colour changes as a fade of 150 ms or less, no spread, no drawing.
7. 60 fps on a mid-range Android phone. If an effect cannot hold it, make the effect smaller.

### 4.5 Sound

Sound is off until the visitor asks, and browsers require that anyway. Today the switch is buried in a menu. Put a **sound key** in the header of every page and a labelled one in the home hero: "Turn sound on". It is one tap, remembered, with a clear on state. When it is on, icon keys play the icon's own Articon sound and other keys play a short, quiet click. Load `lib/sound-engine.ts` only then, as it does now. Never play two voices of the same icon on top of each other.

### 4.6 What would make it look machine-made. Do not do these

- Rows of equal cards with an icon, a title and two grey lines.
- A small label, a heading and a grey sentence at the top of every section.
- "Bento" grids of rounded boxes that do nothing.
- Everything rounded and glossy. Only keys are glossy, and the big icons on `/draw`.
- Charts with four smooth points. Use 20 or more uneven points and a small "Sample data" note.
- Fake wobbly borders, handwriting fonts, sparkles, blobs, gradient text, fake browser windows.
- Two neighbouring sections with the same layout.
- Filler text. If a line only repeats the heading, delete it.

Last test for each page: cover the logo. If the screen could belong to another library, it is not done.

## 5. The dashboard style in `packages/artui`

This is the part Hisan asked for most directly. Rebuild the look of the existing components, so that the site, the templates, the demos and everyone who installs the package get it.

**Licence rule.** The film's layout was inspired by a GPL template, `cruip/tailwind-dashboard-template`. Never open, copy or translate its code, class names, icons, sample names or data arrays. ArtUI is MIT. Draw everything from the description below with ArtUI's own code, and write new sample data with invented product names.

**API rule.** No export, prop or component name is removed or renamed. New props are optional. No new components, so the counts stay as they are.

### 5.1 The picture

Separate tiles float on a coloured ground with 16 px gaps. No joined strip, no hairline grid of boxes. Tiles: white (surface), radius 16, no border on a coloured ground and a 1 px border on a plain one, one short hard shadow.

**Desktop, drawn at 1600 × 1000:**

- **Sidebar**, 220 wide: 40 px logo tile in primary, group label, rows 44 high with radius 12 and 8 px between them, a 23 px icon and 17 px label. The active row is filled with primary. At the bottom, one card in accent2 with a switch.
- **Top bar**, 72 high: search pill 330 × 40 on the left. Mail, bell with a red dot, workspace name and round avatar on the right.
- **Title row**, 72 high: page name at 34 px / 780, a date range button, and a primary button "Add view" with a plus.
- **Three line cards**, 444 × 330 each: name 21 / 700, a small "Sales" label, the value 38 / 780 with a change pill beside it (its colour at 16 %), then a line that runs **edge to edge** to the tile's left, right and bottom. Main line 4 px in the first data colour, over a fill that fades from 40 % to 3 %. A second line of 2.5 px in accent2 for the period before. 26 uneven points. A dot travels along the line while it draws. No axes, no grid.
- **Grouped bars**, 510 × 478: two totals as the legend, four quiet grid lines, six months, two bars each, radius 6 on top.
- **Ring**, 318 × 478: three slices with small gaps, inner radius 66 %, the main share in the middle at 40 px, a legend with percentages below.
- **Table**, 504 × 478: a header strip with radius 10, five rows, a 38 px round icon chip per row, right-aligned tabular numbers, money in the success colour, conversion in primary.

**Phone, drawn at 1000 × 1500 and scaled to the screen:** top bar, title row, one full-width line card, two half-width line cards, bars beside the ring, full-width table. At 390 px the bars and ring stack if a label would drop below 11 px. The sidebar becomes a drawer. The table keeps source, visitors and revenue, and shows the rest when a row is tapped.

### 5.2 What to change

| Piece | Change |
|---|---|
| `KpiGrid` (`more.css`, `.aui-kpigrid`) | Separate tiles with a gap. Never an empty cell: the last tile stretches |
| `StatCard`, `KpiCard`, `MetricCard` | New optional `trend` and `previous` number lists that draw the edge-to-edge line. Without them, a good plain number tile |
| `LineChart`, `AreaChart` | 4 px main line, faded fill, thinner comparison line, travelling dot, quiet grid. Keep arrow-key reading and the tooltip |
| `BarChart` family | Rounded tops, two-colour groups, totals as legend, staggered growth |
| `DonutChart`, `PieChart` | Gaps, 66 % ring, big centre number, legend with percentages |
| `DataTable` and `.aui-table` | Header strip, icon chip cell, tabular numbers, row arrival once |
| `DashboardShell`, sidebar parts, `DashboardTopbar` | As above, with a drawer on phones |
| `ChartContainer` | "Show table" becomes one small table icon button with a label for screen readers. The table view stays |
| `AnalyticsDashboard` and the `saas-dashboard` template | Rebuilt from these pieces as the full picture in 5.1 |
| Numbers | The UI font with tabular figures. No serif numbers |

**Keep yellow yellow.** `derive.ts` forces every chart colour to 3:1 against the card, which turns citrus into `#b98c00`, a brown. Keep `--aui-c-data-N` as it is for lines and text. Add `--aui-c-data-N-fill` with the palette's raw colour for bars, slices and areas, each with a 1.5 px edge in `--aui-c-data-N`, so contrast still passes.

**Charts without JavaScript.** `charts.tsx` assumes 600 px on the server, so labels shrink to almost half on a phone. Add an optional `ssrWidth`, or render a phone and a desktop version and show the right one with CSS.

The pieces must look right in all 16 style packs and in any palette. Check at least `clean-minimal`, `neo-brutalist` and `dark-cinematic`.

Add a changeset (minor) for `@tarunno/artui`, with one plain line that says charts and dashboard parts have a new look. **Do not version or publish.** The site uses the workspace package, so it shows the new look before any npm release. Say in your report that people who install from npm get the old look until Hisan approves a release.

## 6. Pages

Design each page at 390 px first, then at 1440 px. They are two layouts, not one layout squeezed.

### 6.1 Every page: header, menu, footer

- **Desktop header:** the logo of the brand that is on (`BRAND.md`; first version: five small keys). Links: Icons, Components, Templates, Palettes, Draw, For agents. Theme Lab moves into the Palettes page and the footer. Right side: search, sound key, display menu, one primary key "Add to my agent".
- **Phone header:** logo, sound key, search, menu. Nothing fixed to the bottom of the screen, because Instagram's own browser already has a bar there and `/draw` needs the space.
- **Phone menu:** the six links as large rows with their animated icons, then "Add to my agent", then display settings folded under one row.
- **Footer:** no build number. Counts and versions belong on `/changelog`. Language link reads "Bangla", in Latin letters.
- Page titles are smaller than today, and each page opens with its own trick, not with a giant title and a sentence.

### 6.2 Home `/`

One H1, "Press it.", in the HTML from the first paint. It never changes. The page title and description keep their search words ("free animated icons, UI components & templates").

**Phone, about six screens:**

1. **Press it.** (100svh, cobalt floor.) H1 and one line: "597 icons that move and make sounds. 650+ components. Free forever." Below it a board of icon keys, five across, running off both sides. One yellow key, 168 px, says "Press me". The eight keys around it are already in colour, the rest are grey. If nobody presses within 1.5 s, the yellow key dips once by itself. Under the board: "See the icons" and "Send this to my computer" (native share, or copy the link with a clear message). The hero also has the labelled sound key.
   - On press: colour spreads key by key to the edges, about 12 visible icons play once, the sound plays if sound is on. After that every key is live: tap plays the icon, and its name appears with a link to its page.
   - Returning visitors see the board already in colour.
2. **Looks like yours.** (White floor.) The phone dashboard from 5.1, real components, drawing itself once. Under it a row of five palette keys and a sixth, "All 68". A palette key re-skins **the whole page**, not just the box.
3. **Draw something terrible.** (Graph paper.) Not a live canvas here, because a full-width canvas traps the scrolling thumb. A bad rocket sketch draws itself, then snaps into the clean icon, once, and again on tap. One big key: "Draw your own", to `/draw`.
4. **Every icon has a sound.** (Citrus floor.) Four large keys: package, hammer, camera, bell. They are the drum kit from the film. With sound off, the first tap asks "Turn sound on?" in place.
5. **Two templates,** as tall real phone pictures, stacked, with a link to all 14.
6. **Tell your AI agent.** (Navy floor.) The Claude Code command from `packages/registry/src/install.ts` on three lines, a Copy key, and "Send this to my computer" again. A small row switches to Codex, Cursor, any MCP client and local. Then the big logo, which is a toy, the four brand keys that change the whole site (`BRAND.md` §6), and "Handcrafted once. Free forever. One command away."

**Desktop:**

1. The board fills the full width and height under the header. H1 and one line sit on a flat sheet at the lower left, never centred, with the command, a Copy key and "Browse components". The board is a toolbar with one tab stop and arrow keys, as the icon field is now. Hovering a live key lifts it by 2 px at most. Pressing it is the real event.
2. The full dashboard at 1200 px with its sidebar. Palette keys stand in a column beside it.
3. The live drawing pad, 480 px, on the left. Matches on the right, already showing the result of a sample sketch until the visitor draws.
4. Agent command and the four sound keys in one row, split 7 to 5.
5. Three templates: one large, two small.
6. The big logo beside the last line and the four brand keys (`BRAND.md` §6).

**Leaves the home page:** "Prompting vs. copying", the five command cards, the scrolling template row, the style-pack form with the taka order card, the Bangladesh band, the Bangla tea line, and the big "Refill my tokens" button. Support stays as a normal link in the last section and the footer.

**Live numbers:** keep the code, but show the section only when copies and MCP calls have each passed 1,000. The live page showed 2, 0 and 0, which tells visitors that nobody uses it. Never fake or round up. One constant sets the limit, so Hisan can change it.

### 6.3 Draw `/draw`

Film 2 sends people straight here, so treat it as a second home page.

**Look:** paper `#F6F8FB` with a fine graph grid, ink `#17171D`, pencil `#FF4FA0`, cherry `#E3221A`, bubblegum `#FFA3D1`, acid yellow `#F4F13B`, sky `#8BE0FF`, orange `#FF5B2E`. Emit them as a `draw` token set in `site-theme.ts`. If the visitor has chosen a palette, use that instead.

**Phone, all inside the first screen, nothing to scroll:**

1. One line, the dare: "Draw a fish. Badly." with a small key for another word.
2. The pad: a square, `min(100vw - 32px, 44svh)`.
3. **Directly under the pad,** a row of matches that updates while the finger is still moving: the best one large, the next ones to swipe through.
4. Tools in one row: undo, clear, thin or bold.

Text search and "Request this icon" go below that.

**Desktop:** the pad on the left at up to 640 px, matches on the right in a 4 × 3 grid with the best one large, the dare across the top.

**The snap.** When the visitor stops for 900 ms and there is a best match, the sketch fades to a quarter, the real icon draws itself over it in fat glossy lines, and one flat colour floods the pad from the centre. A new stroke brings the sketch straight back. Tapping a match does the same with that icon. Keep the matching code, because it works very well.

**After the snap,** three keys: "Get this icon" (its page), "Draw another", and "Share my drawing". Sharing makes a 1080 × 1350 picture **on the device**: the bad drawing with "I drew this.", the icon with "ArtUI found this.", and the address. Use the native share with a file where it works. Inside Instagram's browser it may not, so always also show the picture as a normal image that can be saved with a long press, plus Download. Nothing is uploaded. The "share this sketch to improve matching" tick box stays separate, unticked, and reworded so nobody confuses the two.

Dares come from a fixed list of about 40 simple icon names, each one tested to appear in the top 12 for a rough sketch. `/draw?dare=rocket` opens with that word.

### 6.4 Components `/components`

Today it is 665 cards on one page, with cut-off pictures, no category menu on phones, and the dullest parts first. It becomes a shop window: eight shelves.

**Group the 18 categories.** The numbers are today's, components plus presets. Build them from the registry, never by hand.

| Shelf | Categories | Now |
|---|---|---|
| Dashboards | Charts, Lists and tables, Developer tools | 68 + 10 |
| AI and chat | AI product and agent, Social and messaging | 48 + 12 |
| Shop and accounts | E-commerce, Authentication | 51 + 12 |
| Forms and buttons | Form fields, Buttons | 85 + 41 |
| Menus and pop-ups | Bars and navigation, Overlays, Mobile-first | 83 + 37 |
| Content and media | Content, Media, Cards | 80 + 19 |
| Industry packs | Industry-specific | 47 + 5 |
| Messages and layout | Feedback, Page structure | 56 + 11 |

- **`/components`:** a search field, the eight shelf names, then eight shelves of six hand-picked tiles, 48 in all. Dashboards first, page structure last. Pick tiles that look good and do something. Keep the picks in one small data file.
- **"See all" on a shelf** opens `/components/group/<slug>`: every item of that group in static HTML, under its category headings, with lazy pictures and `content-visibility: auto`. No pagination.
- **The 18 category pages keep their URLs** and use the same tiles.
- **`/components/all`:** a plain A to Z list of names, text only, so nothing is ever more than two clicks away and search engines still find every page.
- **Presets are not separate tiles.** A preset is a named chip on its parent's tile, wherever the parent lives. 28 presets have a parent in another category. 22 point to a parent that is not in the catalogue (`Badge`, `NoticeBar`, `TabsRoot`, `Dialog`, `LocaleSwitcher`, `Recorder`, `Toolbar`, `AddressForm`): show those presets as their own tiles. Search finds every preset by name.
- The new pages (`/components/group/*`, `/components/all`) get their own titles, descriptions, breadcrumbs and sitemap entries, as the other pages have.
- **One number everywhere:** "650+ components". The exact split belongs in the docs.

**A tile** is a picture, a name and its variant chips. No description, no status badge. Tapping always opens the component's page.

**Pictures.** Change `scripts/shots-components.mjs` to capture each component at its own natural width, not in a wide window that cuts charts on the right. Three tile heights: 160, 240 and 360 px, chosen by the component's shape. Whole component visible, never cropped, never washed out. Render them again in the new light and dark palettes. They do not follow Shuffle, and that is fine.

**Phone:** shelf names as a sticky row that scrolls sideways, one full-width tile per row, search always reachable from the header. **Desktop:** four columns with tiles spanning one or two, shelf names in a left column without its own scroll bar.

**One live moment, desktop only:** after the page is idle, the Dashboards shelf swaps its pictures for real components in **one** shared frame. `DemoFrame.tsx` already has `?sheet=1`. Extend it to named sets. Never one frame per tile.

**Filters:** drop the sheet. Keep "Only behaviour-tested" as a small switch on group pages.

### 6.5 Component page `/components/[name]`

- First screen, desktop: a large stage on the left, 7 columns, with palette keys, light or dark, and phone or desktop width. On the right, 5 columns: name, one real sentence, **one** install line, the code, Copy.
- First screen, phone: name, stage at full width, palette keys, then the install line and code.
- **No grey block while loading.** Show the static picture at the exact size and swap in the live demo on the same pixels. `demo-heights.json` already has the heights.
- Variants as chips that change the stage. States as chips that work, or not at all.
- Props in one table with a description for each. Below it one folded section holds keyboard, screen reader, motion and sound notes.
- **One CSS import.** Today one component asks for up to five. Show the single line `import '@tarunno/artui/styles.css';`, which the package already exports, and keep the separate files under "Smaller bundle".
- `packages/artui/scripts/docs-json.ts` writes filler such as "X is a component in the Y category". Write one true, useful sentence for the 48 shop-window components and all of the Dashboards group. Where there is none yet, show nothing.
- The status badge leaves the page header. Tested or not is one line in the folded section.

### 6.6 Icons `/icons`, category pages and `/icons/[name]`

- **Index:** a keyboard you scroll. Phone: 4 keys per row. Desktop: 10 to 12. Open with about 60 icons people love (heart, bell, rocket, camera, gift, trash, lock, sun), not with arrows in alphabetical order. The full list follows by category.
- Tap plays the icon and opens a small sheet with its name, variants, Copy and "Open page". Hover plays on desktop.
- One slim sticky row: search and a single "Style" key that opens variant, size, stroke and colour. Today three rows cover much of a phone screen.
- Search placeholder: "Search 597 icons". Typing Bangla still finds icons.
- **Category "Bangladesh & South Asia" is empty.** Hide it from every menu, list and sitemap until it has icons. Keep the URL, `noindex`.
- **Icon page:** the icon is one huge key, 280 px on a phone and about 480 px on desktop. Press it to play it, with sound if sound is on. The five variants are five keys. Size, stroke and colour wrap onto new lines and never scroll sideways. Copy and Download sit directly below. Remove the "Also found by" line. Fold motion and accessibility facts.
- Load the hero and index icons in lazy packs, not one file per icon.

### 6.7 Palettes, Theme Lab, Templates, For agents

- **Palettes:** each palette is a strip of its real keys plus a tiny dashboard tile in those colours, so people see what it does. One tap tries it on the whole site. On group pages fix the heading, which screen readers now hear as "Top 202612". The Bangladesh group has English text only.
- **Theme Lab** (`/theme-lab`, linked from Palettes): the preview fills the screen. Controls are keys and chips with human names, never slugs like `clean-minimal`. One scroll bar. The export row never covers the preview. Phone: preview on top, one row of chips below, each opening a short sheet.
- **Templates:** real pictures from the first paint, never blank or grey. Two or three large ones on top, the rest smaller. Phone pictures on phones. Render them again after the dashboard change.
- **For agents:** the command first, large, wrapped on phones and never cut off. The highlighter must stop treating `//` inside an address as a comment. The first tab is in the HTML, not an empty box. Then three short proofs of what the agent can do. The long tool list is folded.

### 6.8 The rest

- **Support:** Hisan has not filled in the donation details, by choice. Leave `support.ts` alone and keep the page honest and calm. Nothing on the site sends people there with a loud button until the details exist.
- **Supporters and Requests:** no grey blocks. Server-rendered text first, live items added when they arrive.
- **About, Docs, Changelog, Privacy, Licence, Hire:** new type and colours, a comfortable text width, no new layout. "Handcrafted" is fine for the icons. Do not use the film's line "Not generated" on the site, because About says that AI agents help to write the code.
- **404:** a grey board with one missing key, and the closest real pages as keys.
- **`/bn` pages:** same key, layout and dashboard, keeping their own palettes, Bengali fonts and low-data default. Bangla copy changes only where the English structure changed. Mark new Bangla lines for Hisan to proofread.
- **Share pictures (`pnpm og:build`):** new type and colours. The home picture is the lit keyboard with "Press it."

## 7. The Bangla rule

**No Bangla letters or digits on any page outside `/bn`.** The taka sign ৳ is allowed only where the price really is in taka, such as `/support` and the taka budget on `/hire`.

Fix all of these, in `specs.md` first where the copy is generated, then `pnpm copy:gen`:

| Where | What |
|---|---|
| `i18n/pending.ts` `shell.lang.bn` | Header link removed. Menu and footer link reads "Bangla" |
| `i18n/en.ts` `home.bd.title`, `home.support.bn` | Removed with their sections |
| `i18n/en.ts` `icons.search.placeholder` | "Search 597 icons" (count from the registry) |
| `i18n/en.ts` `icon.bn.keywords` and the icon page line | Not shown. The keywords stay in the search data |
| `i18n/en.ts` `support.tea`, `support.bkash.step3` | English, Latin digits |
| `i18n/en.ts` `bn.bdcomp.demo` | Used only under `/bn` |
| `i18n/pending.ts` `palgroup.intro.bn`, `pages/palettes/group/[slug].astro` | English intro only |
| `content/docs/{icons,theming}.mdx` | Bangla samples move to `/bn/guide`. The docs link there |
| Templates `bd-cod-storefront`, `coaching-centre` | English by default through a `locale` prop. Bangla with `locale="bn"`, shown under `/bn` |
| `gallery/demos-bd.tsx`, `demos-motion.tsx`, `demo-code.ts`, `components/bd.tsx` defaults | English by default. Bangla only after the visitor presses "Show in Bangla" |
| Component pictures and share pictures | Rendered again from the English defaults |

Never redirect by country or browser language. The `hreflang` links stay.

**Guard:** add `scripts/check-bangla.mjs` to CI. It reads every built HTML file outside `/bn`, checks text, attributes and JSON-LD, and fails on any character in U+0980 to U+09FF except U+09F3. Also add a browser test that opens each page type, waits for its islands and frames, and checks the same.

## 8. Limits that stay

- Per page: 40 KB CSS and 120 KB JS, both gzip, checked by `pnpm budgets`. Home was last recorded at 110.5 KB of JS, so replace code, don't add to it. `client:visible` islands count. Render the dashboard and the key board as static HTML and add behaviour with small scripts or a lazy `import()`.
- CSS is close to the limit as well. Split the `/bn` styles out of `landing.css`. Import page sheets after `Base`, or `check-css-layers.mjs` fails.
- Phone Lighthouse: performance 0.9, accessibility 1.0, best practices 0.95, SEO 1.0, LCP 2.2 s, layout shift 0.055, blocking time 220 ms. Add `/draw` and `/components` to `lighthouserc.cjs`.
- WCAG 2.2 AA, axe with no serious or critical issue, full keyboard use, visible focus.
- Every page readable and every link working without JavaScript.
- Every number true and read from the registry. No testimonials, no other companies' logos.
- No change to the MCP server, CLI, registry format, Convex functions, security headers beyond new script hashes, or any existing URL.

If a limit and this design collide, make the effect smaller. Do not raise a limit.

## 9. Spec lines this file replaces

Do this in Phase 0, or a later session will rebuild the old site, because `CLAUDE.md` says that specs are law.

| File | Old | New |
|---|---|---|
| `CLAUDE.md` §7 | Persimmon light, plum dark, serif display, quiet chrome, flat depth, precise motion | Sections 3 and 4 here, in short form |
| `design-reference.md` §1, §2 | Same, plus the type table | 4.1, 4.2 |
| `design-reference.md` §3 cards | 1 px border and hover lift on all cards | 4.3: only keys have depth |
| `design-reference.md` §4 rules 1 and 2 | Decoration limits, `precise` | 4.4 |
| `design-reference.md` §5 | Ten-row home blueprint | 6.2 |
| `design-reference.md` §7 | Banned list | Keep it and add 4.6. "One CTA colour per view" now applies to primary actions, not to icon keys |
| `design-reference.md` §8, §9 | Fraunces share pictures, two check sizes | New type, and section 11 here |
| `specs.md` S-01 | Header, `বাংলা` link | 6.1, 7 |
| `specs.md` S-02 | Sections, copy, "0 honestly", acceptance list | 6.2 |
| `specs.md` S-03 to S-06 | Icon tiles, "Also found by", draw layout | 6.3, 6.6 |
| `specs.md` S-07 to S-09 | One page with all cards, badges, filter sheet | 6.4, 6.5 |
| `specs.md` S-12 | Bangla and English intro | 7 |
| `BRAND-VOICE.md` | Home copy, tea line | New copy from 6.2 |

Add one line to `decisions-log.md`: "22 Dec 2026: Hisan replaced the v1 look. Source: polish prompt." Put Hisan's quotes from section 1 beside it.

**Tests.** `home.spec.ts` checks the old headline, five command cards, live numbers and Shuffle. `components.spec.ts` checks that all 665 cards are on one page. `icons.spec.ts` and `bangla.spec.ts` check fonts and the empty Bangladesh category. Rewrite each test to check the new behaviour with the same strictness. Never delete, skip or loosen one to get a green run.

## 10. Order of work

One phase at a time. Finish and check it before you start the next. Work on the branch `polish/press-it`, with small commits. Use the repo's own track rules only where they do not block this: this job may edit both `apps/web` and `packages/artui`.

| Phase | Do | Done when |
|---|---|---|
| **0. Ground** | Install, build, run the full test suite and note the starting results. Look at the films and findings. Rewrite the spec lines in section 9. Write a one-page plan in `qa/out/polish/PLAN.md` | Specs and this file agree. **Show Hisan the plan in ten lines or fewer** |
| **1. Skin** | Theme, fonts, key, header, menu, footer, sound key, Bangla rule with its guard, new storage key | Every old page works in the new skin, no Bangla outside `/bn`. **Stop: show Hisan the header, one board of keys and the type, at 390 and 1440, light and dark** |
| **2. Dashboard parts** | Section 5 in `packages/artui`, then the `saas-dashboard` template | The template beside a film frame reads as the same design. Package tests pass |
| **3. Draw** | 6.3 | On a 390 × 844 screen, drawing, matches and the snap are all visible without scrolling |
| **4. Home** | 6.2 | Both layouts done, LCP within the limit. **Stop: show Hisan a short screen recording or six pictures** |
| **5. Components** | 6.4, 6.5, new pictures | Any component is two taps away on a phone. No picture is cut |
| **6. Other pages** | 6.6, 6.7, 6.8 | Every page type is in the new design |
| **7. Final check** | Section 11 on every page type, all findings closed | Report as in section 12 |

**Not now:** a small sequencer, four icon sounds by eight steps with the pattern stored in the link. It is a good next step. Build it only when Hisan asks.

## 11. Check yourself in a real browser

A phase is not done because the code compiles. Look at it.

1. Run the built site (`pnpm build`, then the Worker on port 8788), not only the dev server.
2. Open every page you touched at **360 × 740, 390 × 844, 430 × 932, 768 × 1024 and 1440 × 900.** The review of the live site could not go below 500 px, so the narrow phones have not been looked at yet.
3. For each: light and dark. Then once with reduced motion, once with JavaScript off, once with low-data, and once after Shuffle with six palettes, including one very pale and one near-black.
4. Take screenshots into `qa/out/polish/<phase>/`, and **open and look at each one.** Compare it with the film frame or the description. Write down what is wrong, fix it, and take it again. Do at least two rounds per page.
5. Use it as a visitor: press, draw with touch emulation, scroll with a thumb over the pad, tab through with the keyboard, turn sound on, share, copy, go back.
6. Record the hero press and the dashboard drawing with the performance panel at 4 × CPU slowdown. No long task over 50 ms after the press, no dropped spread.
7. Ask, for every screen: Is anything cut, overlapping, empty, grey or scrolling sideways? Can I tell what to press? Would this fit another library with the logo covered?
8. Then run `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm copy:check`, `pnpm css:check`, `pnpm links:check`, `pnpm seo:check`, `pnpm budgets`, the full Playwright suite, and `pnpm lhci autorun`. Have the repo's `spec-guardian` and `chrome-qa` agents review before you call Phase 7 done. Their base is now the rewritten specs.

If you cannot run or see something, say so. Never write "done" for a page that you have not looked at.

## 12. Ask Hisan first, and report

**Ask, and wait for a clear yes, before you:** push the branch or open a pull request (the repo is public), merge to `main` (that deploys the live site), version or publish any npm package, change anything in Cloudflare, Convex, GitHub settings or DNS, add a package other than the three fonts, use a paid service, or delete content that this file does not remove.

**Never:** edit `apps/web/src/config/support.ts`, submit a real form on the live site, or put secrets in the repo.

**After each phase, report in under 120 words:** what changed, where the pictures are, what failed or was not checked, and the one thing you need from Hisan, if anything. After Phase 7 add a table of the 23 findings with "fixed" or the reason it is not, the before and after size of `/` and `/components`, and the Lighthouse numbers you measured.

**Start now with Phase 0.**
