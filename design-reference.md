# design-reference.md — ArtUI site design system
**Owner:** SPECPILOT · **Applies to:** `apps/web` (the site), OG images, launch assets · **Sources:** ADR-03 (styling), ADR-04 (motion), ADR-17 (fonts), specs S-00–S-29, `COLOR-PALETTES-AI-INSTRUCTIONS.md` `[FACT ASSET-DIGEST §palettes]`
**Rule zero:** the site is built **with ArtUI** — same `ThemeConfig`, same `--aui-*` tokens, same components people install. If the site needs something ArtUI lacks, it becomes an ArtUI component (or an `ENHANCE-ARTUI` `CHANGED:` line), not a one-off. No hex values in `site.css` (stylelint `color-no-hex`); hex appears only in this file and in palette data.

---

## 1. Theme
| Setting | Value | Why |
|---|---|---|
| Light palette (default) | `cloud-dancer-persimmon` — bg `#F0F0EB`, primary `#C23B1E`, accent `#FF5C34` `[FACT ASSET-DIGEST #1]` | Top-2026 group, "premium SaaS, agency, editorial landing"; warm off-white reads calm, persimmon gives one clear CTA colour |
| Dark palette | `plum-noir-wasabi` — bg `#21141B`, primary `#E9F056`, accent `#FF5C34` `[FACT ASSET-DIGEST #3]` | Dark is a redesign, not an inversion (palette rules); shares the persimmon accent so the brand holds across modes |
| Bangladesh band + `/bn` light | `dhaka-rickshaw-art` — bg `#FFF6E5`, primary `#C1272D`, accent `#0E7C6B` `[FACT ASSET-DIGEST #61]` | Local, warm, festive without kitsch |
| Bangladesh band + `/bn` dark | `monsoon-teal-marigold` — bg `#0C2422`, primary `#F2A900`, accent `#4ECDC4` `[FACT ASSET-DIGEST #62]` | Premium local tech |
| Style pack | `clean-minimal` with a typography override (display serif) | Content (icons, components, palettes) must be the colour; the chrome stays quiet |
| Shape | ArtUI default radius scale of `clean-minimal` (no override) | — |
| Depth | flat + 1 px borders; shadow only on overlays (popover, sheet, command palette) | Anti-slop: no glow, no glass |
| Density | comfortable (site), compact (admin) | — |
| Motion | personality `precise`, intensity `standard` (site chrome); icons keep their own authored motion | Feels engineered, not bouncy; contrasts with the playful icons |
| Sound | off by default; Display menu toggle; ArtUI sound policy `on-interaction` | §4.5 "sound only after opt-in" |
| Low-data | on by default on `/bn*`; user toggle everywhere (S-00) | §4.6 |
`[PROXY]` PX-058 (site palettes, style pack, motion personality). Contrast figures for these four palettes are read from `palettes.json` `contrast{}` at build and shown on their palette pages; this file does not restate numbers.
**Shuffle:** changes `data-palette` only (mode, pack, motion stay). The site must stay legible on all 68 palettes because ArtUI's semantic tokens carry it; Chrome QA samples 6 palettes (2 light, 2 dark, 2 Bangladesh) per release.

## 2. Type
| Role | Latin | Bangla | Size @390 / @1440 | Notes |
|---|---|---|---|---|
| Display (H1, hero, big numbers) | **Fraunces** (variable, opsz on, wght 500–600) | **Noto Serif Bengali** 600 | H1 40/44 → 72/76 px | `font-variation-settings: "SOFT" 50` off; no italic in headings |
| H2 / H3 | Fraunces 500 | Noto Serif Bengali 600 | 28/32 → 44/48; 20/26 → 24/30 | — |
| Body / UI | **Instrument Sans** 400/500/600 | **Hind Siliguri** 400/500/600 | 16/24 body (never below 16 on mobile); UI 14/20 | Bangla body line-height 1.7 (S-00) |
| Code | **IBM Plex Mono** 400/500 | — | 13/20 → 14/22 | Copy blocks, install strings |
Fonts are self-hosted via `@fontsource` Latin / Bengali subsets (ADR-17); preload only display + body Latin on English pages, body Bangla on `/bn`. Low-data mode → system stacks (`ui-serif`, `system-ui`, `ui-monospace`). Numerals: tabular in tables and counters (`font-variant-numeric: tabular-nums`); Bangla numerals only on `/bn` and BD components.
**Measure:** body text 60–75 characters; docs prose max 70 ch.

## 3. Layout grid
- 12 columns @1440 (content max 1200 px, gutter 24, margins 120); 4 columns @390 (margins 16, gutter 16).
- Vertical rhythm: section padding 96 px @1440 / 56 px @390; component gaps from ArtUI spacing scale (`--aui-space-*`) only.
- Cards: 1 px `--aui-border`, radius from pack, hover = border-strong + 2 px translate (reduced motion: border only).

## 4. Motion rules
1. Motion explains something (where you are, what changed, what to try). Decoration is limited to the hero icon field and the templates marquee.
2. Durations: micro 120–180 ms; UI transitions 200–280 ms; scroll stories follow scroll position (no time). Easing from the `precise` personality (`linear()` springs from ArtUI).
3. Cross-page: View Transitions on `<main>` (fade 160 ms) and on the item glyph/screenshot (morph) between index and detail pages; none on `/bn` with low-data.
4. Scroll-driven (`animation-timeline: view()`) only inside `@supports`; every effect has a static end state.
5. Lenis only on fine pointer + no reduced motion + low-data off (ADR-04); never on `/bn`.
6. Reduced motion (OS or toggle): no scroll-linked motion, no marquee movement, icons show end pose, VT becomes a 100 ms fade or none.
7. Never animate layout properties for more than one element at a time; never block input during animation.
8. No autoplay video anywhere; GIFs only in docs/launch posts, never above the fold.

## 5. Homepage blueprint (S-02 is the source of truth; this is the visual brief)
| # | Section | Visual | ArtUI pieces | Motion | @390 |
|---|---|---|---|---|---|
| 1 | Hero | Left: eyebrow, Fraunces H1, subhead, CTAs (primary persimmon "Browse icons", secondary outline "Add to my AI agent"), Shuffle chip with palette name. Right/behind: quiet icon field, muted colour, 32 px | `Button`, `Tag`, Articon icons | icons animate on hover/focus only; Shuffle crossfades tokens 200 ms | icon field below CTAs |
| 2 | Prompt vs copy | Two columns: left a "prompt loop" timeline (rounds, time, cost — ⟦MEASURE⟧ or the method text), right a single "1 click" step that lands on a live pricing card | `StickyStorySection`, `Timeline`, pricing card recipe | scroll-linked progress; static two-column under reduced motion | stacked, left then right |
| 3 | Draw teaser | Canvas 320×320 with dashed border, 6 result tiles | draw island (S-06) | results fade in 120 ms | canvas full width |
| 4 | Agent strip | 5 cards: client name in text, 1-line command, Copy/Install | `Card`, `CopyButton`/copy action, `Tabs` on mobile | none | horizontal scroll with snap |
| 5 | Templates marquee | Screenshots 16:10 in a slow row | `Marquee` (new, ENHANCE-ARTUI §5) | 40 s loop; pause on hover/focus; static grid under reduced motion | 2 visible, swipe |
| 6 | Theme Lab teaser | One component set re-themed by 4 palette chips | `SegmentedControl`, sample components | token crossfade | chips scroll |
| 7 | Made in Bangladesh | Band in `dhaka-rickshaw-art`; large Bangla line (Noto Serif Bengali), English under it, 8 BD icons | Articon BD pack | icons animate on hover | 4 icons per row |
| 8 | Live numbers | 3 numbers (copies, installs copied, MCP calls) when Convex answers; otherwise hidden | `NumberTicker` | ticks once on view; reduced: static | stacked |
| 9 | Support band | "Refill my tokens" button, tea line in Bangla | `Button` | none | full-width button |
| 10 | Footer | 4 link columns, disclaimer line, BD line | `SiteFooter` pattern | none | accordion columns |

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
Banned `[FACT COLOR-PALETTES-AI-INSTRUCTIONS]`: purple→blue gradient heroes · neon-on-black identity · glassmorphism everywhere · untouched Tailwind defaults. Also banned on this site `[PROXY PX-058]`: glowing orbs/blobs behind the hero · fake browser chrome around screenshots with fake traffic lights · stock 3D illustrations · emoji as UI icons · more than one CTA colour per view · gradient text · testimonials, logos or numbers that aren't real (§9) · "trusted by" strips · confetti outside the request-done moment · auto-playing sound.
Required: one palette per view (except palette previews), 60-30-10 colour split, AA contrast for text (4.5:1) and UI (3:1), visible focus ring `--aui-focus` 2 px offset 2, real content in every screenshot.

## 8. Imagery
- Screenshots: real ArtUI components/templates, captured by Playwright (S-35.5), 16:10, no device frames.
- Illustrations: only ArtUI `ScenePlaceholder` scenes and Articon icons (ENHANCE-ARTUI); no AI-generated images on the site.
- OG images: S-35.4 layout; wordmark top-left, title Fraunces 64 px, subtitle Instrument Sans 28 px, visual right half.
- Brand marks of other companies: names in text only; logos only where the vendor's brand rules allow (LEGAL-CHECKLIST §3).

## 9. Chrome visual QA checklist (run by `chrome-qa` at 390×844 and 1440×900, plus reduced motion and dark)
For each of: `/`, `/icons`, `/icons/bell`, `/icons/category/bangladesh`, `/draw`, `/components`, `/components/button`, `/palettes`, `/palettes/dhaka-rickshaw-art`, `/templates`, `/templates/bd-cod-storefront`, `/theme-lab`, `/agents`, `/support`, `/bn`, `/bn/support`, `/hire`, `/404`:
1. No horizontal scroll at 390; nothing clipped; tap targets ≥ 44 px.
2. H1 visible without scrolling; LCP element is text or a sized image.
3. Focus ring visible on every interactive element by keyboard (Tab through the first 15 stops).
4. Dark mode: no element keeps a light-mode colour; images/screenshots switch where a dark version exists.
5. Reduced motion (DevTools emulation + site toggle): no movement except ≤ 150 ms fades; marquee static; hero icons at end pose.
6. Bangla text: no broken conjuncts, line-height comfortable, no Latin fallback glyphs in headings (compare with Hind Siliguri / Noto Serif Bengali samples).
7. Shuffle 6 palettes on `/`: text and buttons stay readable; screenshot each.
8. Copy buttons: clipboard gets the exact string from S-41 / S-05; toast appears and is announced.
9. Support page: three tabs equal width; crypto tab one tap away; address shows first/last 6 bold; network warning visible before the address.
10. Compare against the previous release's screenshots; list visual diffs in the QA report (`qa/out/` — never deployed).
Report format: `qa/out/{date}/report.md` with pass/fail per URL × check and screenshot paths.
