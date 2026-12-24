# BRAND.md: the site changes clothes

ArtUI has four logos. The site wears one of them at a time and changes by itself. This file is the rule for that; `PRESS-IT.md` stays the rule for everything else (layout, pages, type sizes, copy, Bangla). A brand **dresses** the site. It never moves, adds or removes anything.

## 1. The four

| Id | Name | Idea | Keys | Moves like |
|---|---|---|---|---|
| `line` | One line | a pencil line pulled tight into an A | soft squares, a gloss line | a plucked string |
| `folded` | Folded | one strip of paper, folded | sharp squares, a hard diagonal crease, no gloss | stop motion |
| `balloon` | Balloon | an A blown up like a balloon | fat round squares, one bright shine | rubber, it overshoots |
| `ride` | The ride | a rollercoaster A with a ball | round keys, wide ones are pills | a ball with weight |

`line` is the site as it was, colour for colour. It is the default, it is what you see without JavaScript, and it costs no extra bytes.

## 2. What a brand may change

- The colour roles, light and dark: `apps/web/src/theme/brands.ts`. Same names as in the kits: canvas, surface, surfaceElevated, text, muted, border, borderStrong, brand, accent, accent2, hero, end, each with its ink.
- ArtUI's own corner and movement scales (`radius`, `personality`).
- The key's shape, by tokens in `styles/keys.css`: `--key-r`, `--key-sheen`, `--key-a`, `--key-b`, `--key-gloss`, `--key-gloss-l/-r/-h`, `--key-sx`, `--key-sy`, `--key-release`.
- The face of one headline, "Press it." (`--brand-poster`). Its line height is fixed, so nothing below it moves.
- The logo, the tab icon and the browser's own bar.

It may not change: the footer's watermark (Hisan's own lettering, `assets/footer-mark.svg`, stays in every brand; it takes the brand's text and accent2 colours as it takes a tried palette's; Hisan, 24 Dec 2026), sizes, spacing, the order of anything, body and heading type (Mona Sans in all four, because another width would move the text someone is reading), copy, `/draw`'s paper and pencils, `/bn`, or the pictures of components and templates.

A brand nobody can read fails the build: `readable()` in `theme/brands.ts` checks 15 pairs in light and dark.

## 3. How it gets on the page

1. Every page is built as `line`. Its colours are in the page.
2. The other three are files, `/theme/brand/{id}.css` (about 8 to 14 KB, 2 to 5 KB zipped). A page never links them. `lib/brand.ts` fetches one when its turn is near.
3. The brand that is on is kept in `localStorage`: `artui:brand` (`{ id, keep, used }`), `artui:brand-css`, and the next one in `artui:brand-next`. The head script in `Shell.astro` puts it on before the first paint, in the same way as a tried palette, so no page shows one brand and then another.
4. The show, the moving logos, the sounds and the toys are separate files that load when they are needed.

| File | What it does |
|---|---|
| `config/brand.ts` | the order, the names and **`BRAND_EVERY_SECONDS`** |
| `theme/brands.ts`, `theme/brand-art.ts` | the colours, shapes and still logos. Build time only |
| `pages/theme/brand/[id].css.ts` | one CSS file per brand |
| `lib/brand.ts` | which brand is on, the clock, the keys |
| `lib/brand-show.ts`, `styles/brand.css` | the four ways the page changes, and the small line that says so |
| `lib/brand-logos.ts` | the moving logos |
| `lib/brand-sound.ts` | each brand's key click and arrival, made from tones, no files |
| `lib/brand-toy.ts`, `lib/brand-toys/` | the big logo on the home page |
| `components/site/BrandLogo.astro`, `BrandKeys.astro` | the logo in the header and footer, and the four keys |
| `public/brand/{id}/` | tab icon, logos and headline face |

## 4. When it changes

**Every 60 seconds** of the page being looked at (`BRAND_EVERY_SECONDS`; `0` turns it off). When the time is up it waits for a break:

- On the home page it changes in front of the visitor, but only while the board or the last section fills more than half the screen and nobody has touched, typed, scrolled, copied or selected anything for 3 seconds, with no field in use and nothing open.
- Everywhere else, and in the rest of the home page, it comes with the next page that opens. The clock starts again there.

**Who wins:** a tried palette or a Theme Lab theme, then a brand the visitor chose, then the clock, then `line`. A tried palette takes the brand's style off and shows the One line logo in the palette's own text colour; taking the palette off brings the brand back. Dark mode is a separate choice: every brand has both.

**The visitor's own say** (WCAG 2.2.2): a brand key, "Keep it" on the line under the header, or Display → Look keeps a brand. "Let it change" or Display → "Change by itself" starts the clock again.

**Quiet modes:** with reduced motion it changes only with the next page, and a pressed key swaps it with no show. With low data it never changes by itself. On `/bn` never: that page keeps its own palettes and fonts and shows One line.

## 5. The show

About a second, over the page, moving nothing in it: a pencil scribbles the page over (`line`), a strip of paper folds its way across (`folded`), a balloon is blown up until it bursts (`balloon`), a ball bounces through and pulls the page behind it (`ride`). Presses go through to the page, and any press, key or scroll ends it at once. Then the header logo makes its entrance. Sound only if sound is on.

## 6. What you can press

- **The four brand keys** at the end of the home page.
- **The big logo** beside them is a toy, and each plays differently: the line becomes a heart, a rocket, a cursor; the paper folds a star; the balloon grows while you hold it and bursts; every press sends another ball.
- **The logo in the header**, on the home page only, where a link home would do nothing: it brings the next brand. Everywhere else it goes home.

## 7. What never changes

Share pictures (`/og`), `/favicon.ico`, the phone and app icons, the web manifest, npm, GitHub and the social profiles can't change per visit. They use **One line** (`BRAND_FIXED`). That is a default, and Hisan can choose another.

## 8. Tests

`qa/e2e/brands.spec.ts`. Every other spec runs with One line kept (`storageState` in `playwright.config.ts`), so the clock can't change a page under a test.
