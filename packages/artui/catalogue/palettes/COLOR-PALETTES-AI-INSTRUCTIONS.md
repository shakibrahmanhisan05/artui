# Colour Palette System for Websites & Apps — AI Instruction File

**68 curated, production-ready palettes** for elegant, vibrant, minimal, cool, audience-engaging websites and apps — light/white and dark themes — designed to **not look like AI slop**.

Research basis (12 Dec 2026, ~23,000 words of notes across 8 research files): Pinterest Palette 2026 (Persimmon `#FF5C34`, Cool Blue `#D7EFFF`, Jade `#AEB8A0`, Plum Noir `#351E28`, Wasabi `#E9F056`), Pantone Cloud Dancer + Mocha Mousse, WGSN/Coloro Transformative Teal, paint-authority 2026 picks, Adobe/Canva/Behance/Dribbble/Awwwards trend reporting; palette-curation sites (Coolors, Color Hunt, Adobe Color, Canva Colors, Muzli, Huemint, Colormind, ColorSpace, Paletton, Happy Hues, BrandColors, COLOURlovers, Design Seeds, uiGradients); GitHub/open-source design systems (Primer, Radix, Tailwind v4, shadcn/ui, Material 3, Carbon, Polaris, Atlassian, Catppuccin, Dracula, Nord, Gruvbox, Solarized, Open Color, Rosé Pine, Tokyo Night, One Dark); admired real products (Linear, Stripe, Airbnb, Spotify, Notion, Arc, Raycast, Vercel, Figma, Duolingo, Headspace, Monzo, Revolut, Aesop/luxury) and a 541-site award corpus; WCAG/APCA/OKLCH/HCT accessibility science; industry-by-industry expectations; and Bangladeshi colour identity (rickshaw art, Jamdani, nakshi kantha, alpana, terracotta, natural dyes, monsoon/mangrove, Boishakh/Eid). Palettes below are original curations built from those signals, not copied catalogues or copied brand hexes.

---

## 0. Instructions for the AI using this file (read first)

1. **Pick ONE palette per product/brand.** Never mix primaries from two palettes. If the user has not chosen, recommend from the selection matrix in §2 and state the palette name you used.
2. **Use semantic roles, not raw hexes in components.** Map the palette to tokens: `--color-bg, --color-surface, --color-text, --color-muted, --color-border, --color-primary, --color-on-primary, --color-accent, --color-accent2, --color-success, --color-warning, --color-danger, --color-info`.
3. **Follow the 60-30-10 ratio:** ~60% background/surface neutrals, ~30% text/structure/secondary surfaces, ~10% primary+accent. Accent2 is a seasoning (badges, chart series, tiny highlights) — never a second CTA colour competing with primary.
4. **One CTA colour.** Primary is the only colour for the main action. Accent is for highlights, selected states, and data. If everything is colourful, nothing is.
5. **Contrast is non-negotiable:** body text ≥ 4.5:1, large text/UI ≥ 3:1 (WCAG AA). Every palette below lists measured ratios for text/muted/primary. Accent colours marked as highlights must not carry small text unless their ratio passes.
6. **Dark mode is a redesign, not an inversion.** Use the paired dark palette (or the same family dark entry), raise surfaces in steps (bg → surface → raised), desaturate large colour fields, keep borders visible, and re-check contrast. Never put pure `#000` behind long-form text; these dark bgs are tinted on purpose.
7. **Light mode warmth:** prefer the warm/off-white backgrounds given over pure `#FFFFFF` for large areas; keep pure white for cards/surfaces where listed. Stark white + default blue is the fastest route to a template look.
8. **Typography carries elegance:** pair with a characterful display face (editorial serif or tight grotesque) + a clean text sans. Colour cannot rescue generic type, spacing, or layout.
9. **Texture over gradients:** if depth is needed, use flat colour fields, hairline borders, subtle grain, or one restrained radial glow in the accent at low opacity. No multi-stop rainbow gradients.
10. **States:** hover = primary darkened/lightened ~8% (or accent wash at 10% opacity), focus = 2px outline in primary with offset, disabled = muted text on surface with border, selected = accent wash + primary text/border.

## 1. Anti-AI-slop rules (hard bans unless the user explicitly asks)

- ❌ Default purple→blue gradient heroes, gradient text, gradient buttons.
- ❌ Neon cyan/magenta on pure black as the whole identity (one neon accent on a tinted dark is fine).
- ❌ Random pastel soup: 5+ unrelated pastels with no dominant neutral.
- ❌ Glassmorphism everywhere, glowing orbs/blobs, blur cards over gradient meshes.
- ❌ Tailwind default palette untouched (slate-900 + indigo-600 + emerald-400 reads as a template).
- ❌ Every section a different background colour; every icon a different hue.
- ❌ Low-contrast grey body text (`#9CA3AF` on white) and white text on bright yellow/lime.
- ❌ Colour used as decoration with no job. Every colour must answer: structure, action, state, or data?
- ✅ Instead: one dominant neutral world, one primary voice, one accent, hairline borders, generous whitespace, real photography/illustration in the palette's temperature, and type with character.

## 2. Selection matrix — which palette for what

| Need | First choices |
|---|---|
| Premium SaaS / agency (light) | #01 Cloud Dancer Persimmon, #03→dark pair Plum Noir Wasabi, #15 Porcelain Cobalt |
| Sustainability / wellness | #02 Transformative Teal, #17 Sage Silk, #64 Sundarbans Mangrove |
| Luxury / hospitality / finance | #07 Clubroom Noir Gold, #13 Ivory Bordeaux, #43 Deep Forest Brass |
| Minimal blog / docs / portfolio | #23 Paper Ink Red, #27 Swiss Grid, #24 Soft Slate Teal |
| Dashboard / admin (light + dark) | #24 Soft Slate Teal + #41 Midnight Ink Sky |
| Youth / campaign / events | #11 Persimmon Wasabi Pop, #31 Coral Reef Pop, #40 Festival Poster |
| Food / restaurant / grocery | #56 Food Market Tomato Basil, #22 Terracotta Linen, #51 Espresso Noir Caramel |
| Beauty / fashion | #03 Plum Noir Wasabi, #57 Beauty Pearl Rose, #44 Aubergine Night |
| Developer tool dark | #41 Midnight Ink Sky, #46 Arctic Slate, #49 Deep Teal Paper |
| Cozy consumer app dark | #47 Pastel Mocha Night, #45 Velvet Nocturne |
| Bangladesh-rooted brand | #61 Dhaka Rickshaw Art, #62 Monsoon Teal Marigold, #63 Jamdani Ivory Indigo, #65 Rickshaw Night, #68 Eid Emerald Gold |
| Kids / education | #58 Playful Primary Soft, #55 Education Cobalt Sunshine |

**Light↔dark pairing suggestions:** 01↔03, 02↔62, 04↔52, 05↔51, 07 is dark-native (pair 14), 15↔41, 17↔43, 24↔41, 31↔42, 38↔50, 57↔44, 61↔62.

## 3. Implementation snippets

### CSS variables (example: palette #01)
```css
:root{
  --color-bg:#F0F0EB; --color-surface:#FFFDF8; --color-text:#1D1B16;
  --color-muted:#5F5A4E; --color-border:#DDD8CC; --color-primary:#C23B1E;
  --color-on-primary:#FFFFFF; --color-accent:#FF5C34; --color-accent2:#315C4D;
  --color-success:#15803D; --color-warning:#B45309; --color-danger:#B91C1C; --color-info:#0369A1;
}
```
Full token sets for all 68 palettes are in `palettes.css` (scoped by `[data-palette="slug"]`) and `palettes.json`.

### Tailwind (v4 `@theme` sketch)
```css
@theme{
  --color-bg: var(--color-bg); --color-surface: var(--color-surface);
  --color-ink: var(--color-text); --color-muted: var(--color-muted);
  --color-line: var(--color-border); --color-primary: var(--color-primary);
  --color-accent: var(--color-accent);
}
```
Then use `bg-bg text-ink border-line bg-primary text-on-primary` style utilities; never hard-code hex in components.

### Prompt template to give any AI builder
> Use palette **#NN NAME** from the palette system file. Map its roles to CSS variables exactly as listed; do not invent new colours. 60-30-10 ratio, one CTA colour (primary), accent only for highlights/data, hairline borders, warm off-white/dark tinted background as specified, no purple-blue gradients, no glassmorphism, no glowing orbs. Body text must pass WCAG AA. Pair with [display font] + [text font]. Before finishing, list every colour you used and its role.

## 3A. What the research actually found (evidence → rules)

1. **Tinted neutrals are the #1 anti-slop lever.** Cream/ivory/linen/greige light fields and espresso/plum/forest/ink-navy dark anchors recur across Coolors/Color Hunt saves, award sites, and admired products (Stripe navy ink `#0A2540`, Notion warm greys, Arc cream, Linear blue-cast near-black). Untinted zinc/slate + unrelated accent is the named AI tell.
2. **Beloved products are 85–95% neutral.** Airbnb ≈90% white+ink, Spotify green ≈5–8%, Monzo coral <5%, luxury accent <5%. Vibrance = saturation contrast against a quiet field, rationed — never five saturated colours at equal area. (The 60-30-10 rule is the ceiling; premium usually runs closer to 90-8-2.)
3. **One chromatic voice, one job.** Primary = the action, accent = highlight/data, accent2 = seasoning. Colour often lives in *content* (photography, album art, mascots, product output) inside near-monochrome chrome.
4. **2026's split:** warm-mineral earth (mocha, khaki, clay, moss, sand, Cloud Dancer whites) vs cool digital saturation (Cool Blue, Transformative Teal) with persimmon/wasabi punctuation. Trend colour goes *inside* a brand palette (80/20), never replaces it; texture/imperfection (grain, paper, handwork) is the credibility marker against polished AI sameness.
5. **Crowd-popular ≠ UI-ready.** Most-saved Coolors/Color Hunt/Canva sets are 4–5 mid-lightness swatches lacking a bg extreme and a text ink, with unchecked contrast. Token-ready test: tinted bg at a lightness extreme + ink ≥7:1 + surface/border steps + primary with a passing on-primary + one accent ≤10%. Every palette here passes that test by construction.
6. **Design systems agree:** three token layers (primitives → semantic roles → components), roles named by job not hue, dark mode as a surface ladder (bg → surface → raised → overlay, ~3–6% lightness steps, hairline borders), contrast engineered into pairs, OKLCH/HCT authoring with hex as export. Editor themes (Dracula/Nord/Catppuccin…) are categorical-colour exceptions — copying them wholesale makes consumer sites look like code editors.
7. **Dark ≠ premium, light ≠ boring.** Award corpus skews ~69% light. Commitment, ladder, and accent discipline decide. Dark palettes here are tinted, never pure `#000` fields with a neon trio; light palettes commit to warm off-white or deliberate pure white.
8. **Bangladesh identity has two poles:** maximalist folk saturation (rickshaw art, Boishakh) vs restrained woven luxury (Jamdani ivory/indigo, kantha on undyed cotton, dusty natural dyes). Pick one pole per product, borrow only structure from the other, ration heritage accents (red-white Boishakh, green-gold Eid), never use flag red-green as generic decoration, and don't copy incumbent fintech hues (bKash pink, Nagad orange) — differentiation is the lesson.

## 3B. Accessibility numeric cheat-sheet (hard numbers)

| Rule | Number |
|---|---|
| Body / muted / placeholder / caption text | ≥4.5:1 WCAG AA (this library: text ≥10:1, muted ≥5.4:1 measured); aim APCA Lc ≥75 small text, ≥90 preferred |
| Large text (≥24px, or ≥18.66px bold) | ≥3:1 (dark mode aim 5:1; Lc ≥60) |
| UI boundaries, meaningful icons, chart marks, focus, selected marks | ≥3:1 vs adjacent colour |
| Focus ring | 2–3px solid + 2–3px offset, ≥3:1 on every surface it can land on |
| Lightest grey passing on white | ≈`#767676` (4.54:1) — muted tokens must be darker than intuition; `#999`/`#9CA3AF` on white fail |
| Colour alone | Never the only signal: links underlined, status = icon+text, selected = bar/weight/icon too |
| Categorical chart colours | 3–5 sweet spot, ≤7, 8 hard ceiling; no red-green diverging; check colour-vision deficiency |
| Dark body text | Off-white on tinted near-black, weight ≥400 (500+ preferred) to fight halation |
| Opacity trap | Check the composited colour, not the token (black 40% on white ≈2.9:1, fails) |

APCA is a perceptual second opinion only — it is in no W3C standard; WCAG 2.x AA is the conformance floor. OKLCH is the modern authoring space for extending any palette here into a 50–950 ramp; keep hex as the interchange format.

## 3C. Industry quick map

Fintech/banking: white/ink trust + emerald or cobalt, tabular numerals, restraint = credibility. Health/wellness: cream + teal/sage, soft coral reassurance, never clinical cold blue alone. Education/kids: cobalt focus + sunshine encouragement, softened primaries. Food/grocery: market cream, tomato/basil, appetite warmth. Travel: sand + sea teal + stamp red. Beauty/fashion: pearl/rose/cocoa or plum-noir, type-led. Luxury/hospitality: tinted near-black or ivory + brass, accent <5%, tracked-caps labels, 0px-radius/no-shadow discipline. Gaming/music: noir stage, one or two stage-light accents used sparingly. SaaS/dev: slate/ink structure, one signal colour, hairlines, mono data. E-commerce: white/cream + ink + one action colour, photography carries colour. NGO/eco: mangrove/moss/earth, avoid greenwashing pastels. (Full per-industry notes in the research files; §2 matrix maps each need to palette numbers.)


## 4. The 68 palettes

Ratios are measured WCAG contrast against the palette background (on-primary is against primary). Accent/accent2 are highlight colours — check before using for small text.


### Top 2026

#### 01. Cloud Dancer Persimmon — light

*Calm warm white, one confident warm-orange voice.* Best for: Premium SaaS, agency, editorial landing. Type: Editorial serif or tight grotesque display (-0.02em) + clean text sans; tracked-caps labels.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#F0F0EB` | primary | `#C23B1E` |
| surface | `#FFFDF8` | on-primary | `#FFFFFF` |
| text | `#1D1B16` | accent | `#FF5C34` |
| muted | `#5F5A4E` | accent2 | `#315C4D` |
| border | `#DDD8CC` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F8F6F1` | border-strong / focus / selection | `#87837A` / `#C23B1E` / `#F5BCAB` |

Contrast: text 15.05:1 · muted 6.0:1 · primary 4.66:1 · on-primary 5.33:1

#### 02. Transformative Teal — light

*Deep blue-green renewal on quiet mist.* Best for: Sustainability, wellness, fintech. Type: Editorial serif or tight grotesque display (-0.02em) + clean text sans; tracked-caps labels.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#F2F7F5` | primary | `#006D77` |
| surface | `#FFFFFF` | on-primary | `#FFFFFF` |
| text | `#10201E` | accent | `#E9F056` |
| muted | `#47605B` | accent2 | `#C2410C` |
| border | `#CFE0DA` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F8F8F8` | border-strong / focus / selection | `#798A85` / `#006D77` / `#EFF5BD` |

Contrast: text 15.55:1 · muted 6.27:1 · primary 5.62:1 · on-primary 6.08:1

#### 03. Plum Noir Wasabi — dark

*Dark plum-brown luxury cut with electric chartreuse.* Best for: Fashion, beauty, nightlife, Gen-Z brand. Type: Editorial serif or tight grotesque display (-0.02em) + clean text sans; tracked-caps labels.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#21141B` | primary | `#E9F056` |
| surface | `#2E1B25` | on-primary | `#111111` |
| text | `#F7EDEA` | accent | `#FF5C34` |
| muted | `#D3BCC2` | accent2 | `#D7EFFF` |
| border | `#4A303C` | success / warning / danger / info | `#4ADE80` / `#FBBF24` / `#F87171` / `#38BDF8` |
| surface-raised | `#3A2831` | border-strong / focus / selection | `#98858A` / `#E9F056` / `#6F2D24` |

Contrast: text 15.46:1 · muted 9.95:1 · primary 14.45:1 · on-primary 15.34:1

#### 04. Cool Blue Jade — light

*Glacial blue calm with mossy jade depth.* Best for: Health, wellness, travel, calm tech. Type: Editorial serif or tight grotesque display (-0.02em) + clean text sans; tracked-caps labels.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#EEF6FB` | primary | `#0369A1` |
| surface | `#FFFFFF` | on-primary | `#FFFFFF` |
| text | `#14242E` | accent | `#5B7553` |
| muted | `#45606F` | accent2 | `#C2410C` |
| border | `#CFE1EC` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F8F8F9` | border-strong / focus / selection | `#7B8C96` / `#0369A1` / `#BBC9C0` |

Contrast: text 14.54:1 · muted 6.09:1 · primary 5.43:1 · on-primary 5.93:1

#### 05. Mocha Mousse Cream — light

*Milk-chocolate warmth, quiet sophistication.* Best for: Coffee, interiors, boutique commerce. Type: Editorial serif or tight grotesque display (-0.02em) + clean text sans; tracked-caps labels.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#F7F1EA` | primary | `#7C4A2D` |
| surface | `#FFFDF9` | on-primary | `#FFFFFF` |
| text | `#2B1D16` | accent | `#A47864` |
| muted | `#6B5548` | accent2 | `#33566B` |
| border | `#E2D3C5` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F9F6F2` | border-strong / focus / selection | `#908176` / `#7C4A2D` / `#DAC7BB` |

Contrast: text 14.51:1 · muted 6.2:1 · primary 6.51:1 · on-primary 7.31:1

#### 06. Universal Khaki Ink — light

*Grounded khaki, ink, and antique gold.* Best for: Architecture, menswear, heritage brand. Type: Editorial serif or tight grotesque display (-0.02em) + clean text sans; tracked-caps labels.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#F2EFE6` | primary | `#4F6128` |
| surface | `#FFFDF6` | on-primary | `#FFFFFF` |
| text | `#20201A` | accent | `#B7791F` |
| muted | `#5A584A` | accent2 | `#9A3412` |
| border | `#DCD6C4` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F8F6EF` | border-strong / focus / selection | `#878478` / `#4F6128` / `#DDC6A0` |

Contrast: text 14.24:1 · muted 6.23:1 · primary 5.94:1 · on-primary 6.83:1

#### 07. Clubroom Noir Gold — dark

*Matte black and metallic gold, members-club restraint.* Best for: Luxury, hospitality, finance, watches. Type: Editorial serif or tight grotesque display (-0.02em) + clean text sans; tracked-caps labels.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#11100E` | primary | `#C9A227` |
| surface | `#1C1A16` | on-primary | `#111111` |
| text | `#F5EFE3` | accent | `#F5EFE3` |
| muted | `#CFC2AB` | accent2 | `#9A4A2F` |
| border | `#3A3428` | success / warning / danger / info | `#4ADE80` / `#FBBF24` / `#F87171` / `#38BDF8` |
| surface-raised | `#292722` | border-strong / focus / selection | `#8E887C` / `#C9A227` / `#615E59` |

Contrast: text 16.61:1 · muted 10.83:1 · primary 7.86:1 · on-primary 7.81:1

#### 08. Banana Editorial — light

*Soft banana yellow with ink and deep teal punctuation.* Best for: Creator tools, education, playful editorial. Type: Editorial serif or tight grotesque display (-0.02em) + clean text sans; tracked-caps labels.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#FFF8DB` | primary | `#7A4A08` |
| surface | `#FFFFF4` | on-primary | `#FFFFFF` |
| text | `#211D0E` | accent | `#F2C811` |
| muted | `#5F5734` | accent2 | `#0F766E` |
| border | `#EDE3B3` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F8F8ED` | border-strong / focus / selection | `#918A69` / `#7A4A08` / `#FAE794` |

Contrast: text 15.8:1 · muted 6.8:1 · primary 7.01:1 · on-primary 7.47:1

#### 09. Mermaid Lagoon — dark

*Deep lagoon, sea-glass aqua, shell pink — flat, no gradient soup.* Best for: Beauty, wellness app, lifestyle. Type: Editorial serif or tight grotesque display (-0.02em) + clean text sans; tracked-caps labels.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#0C1F22` | primary | `#5EEAD4` |
| surface | `#14333A` | on-primary | `#111111` |
| text | `#EAF7F5` | accent | `#F2B8C6` |
| muted | `#B9D4CF` | accent2 | `#FDBA74` |
| border | `#28505A` | success / warning / danger / info | `#4ADE80` / `#FBBF24` / `#F87171` / `#38BDF8` |
| surface-raised | `#213F45` | border-strong / focus / selection | `#7F9BA0` / `#5EEAD4` / `#5C555B` |

Contrast: text 15.49:1 · muted 10.84:1 · primary 11.5:1 · on-primary 12.76:1

#### 10. Warm Grounded Neutrals — light

*Ivory, taupe, clay, and olive in balance.* Best for: Real estate, lifestyle, slow commerce. Type: Editorial serif or tight grotesque display (-0.02em) + clean text sans; tracked-caps labels.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#F5F0E8` | primary | `#9A3412` |
| surface | `#FFFFFB` | on-primary | `#FFFFFF` |
| text | `#26221C` | accent | `#61764B` |
| muted | `#5F584C` | accent2 | `#A87C1F` |
| border | `#DDD3C3` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F8F8F4` | border-strong / focus / selection | `#8B8378` / `#9A3412` / `#C1C5B1` |

Contrast: text 13.94:1 · muted 6.2:1 · primary 6.44:1 · on-primary 7.31:1

#### 11. Persimmon Wasabi Pop — light

*Warm cream stage, persimmon CTA, wasabi highlight chips.* Best for: Campaigns, events, food, youth brand. Type: Editorial serif or tight grotesque display (-0.02em) + clean text sans; tracked-caps labels.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#FFF7ED` | primary | `#C2410C` |
| surface | `#FFFFFF` | on-primary | `#FFFFFF` |
| text | `#241611` | accent | `#DCE94A` |
| muted | `#654638` | accent2 | `#164E63` |
| border | `#F0D9C8` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F8F8F8` | border-strong / focus / selection | `#948176` / `#C2410C` / `#F3F2B4` |

Contrast: text 16.51:1 · muted 7.95:1 · primary 4.88:1 · on-primary 5.18:1

#### 12. Jade Plum Editorial — light

*Muted jade fields with plum headlines and ochre marks.* Best for: Magazine, culture, portfolio. Type: Editorial serif or tight grotesque display (-0.02em) + clean text sans; tracked-caps labels.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#F3F4EE` | primary | `#6D213C` |
| surface | `#FFFFFF` | on-primary | `#FFFFFF` |
| text | `#2A1B22` | accent | `#AEB8A0` |
| muted | `#5C4D55` | accent2 | `#B45309` |
| border | `#D9DCCB` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F9F8F8` | border-strong / focus / selection | `#8A857F` / `#6D213C` / `#DBDFD3` |

Contrast: text 14.85:1 · muted 7.17:1 · primary 9.82:1 · on-primary 10.86:1


### Elegant

#### 13. Ivory Bordeaux — light

*Ivory paper, wine-red authority, brass detail.* Best for: Law, wine, premium services. Type: High-contrast serif display + humanist sans; +0.08-0.20em tracked caps for luxury labels.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#FAF6EF` | primary | `#7F1D2D` |
| surface | `#FFFFFF` | on-primary | `#FFFFFF` |
| text | `#241619` | accent | `#B08D3E` |
| muted | `#655257` | accent2 | `#315C4D` |
| border | `#E7DAD2` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F8F8F8` | border-strong / focus / selection | `#8F827F` / `#7F1D2D` / `#E0D1B1` |

Contrast: text 16.19:1 · muted 6.73:1 · primary 9.21:1 · on-primary 9.92:1

#### 14. Champagne Charcoal — light

*Champagne surfaces, charcoal type, muted gold.* Best for: Wedding, hotel, jewellery. Type: High-contrast serif display + humanist sans; +0.08-0.20em tracked caps for luxury labels.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#F8F3E8` | primary | `#3F3B33` |
| surface | `#FFFDF7` | on-primary | `#FFFFFF` |
| text | `#22201C` | accent | `#A8842C` |
| muted | `#625C4F` | accent2 | `#8A5A44` |
| border | `#E4DAC6` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F8F6F0` | border-strong / focus / selection | `#8D867A` / `#3F3B33` / `#DCCCA6` |

Contrast: text 14.69:1 · muted 6.0:1 · primary 10.07:1 · on-primary 11.14:1

#### 15. Porcelain Cobalt — light

*Porcelain white and true cobalt, gallery-like.* Best for: Museum, architecture, SaaS with taste. Type: High-contrast serif display + humanist sans; +0.08-0.20em tracked caps for luxury labels.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#F7F8FA` | primary | `#1E40AF` |
| surface | `#FFFFFF` | on-primary | `#FFFFFF` |
| text | `#141A26` | accent | `#C05621` |
| muted | `#4D5A6E` | accent2 | `#0F766E` |
| border | `#D8DEE8` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F8F8F8` | border-strong / focus / selection | `#808691` / `#1E40AF` / `#E4BFAE` |

Contrast: text 16.39:1 · muted 6.58:1 · primary 8.21:1 · on-primary 8.72:1

#### 16. Blush Espresso — light

*Blush silk against espresso brown.* Best for: Beauty, skincare, boutique. Type: High-contrast serif display + humanist sans; +0.08-0.20em tracked caps for luxury labels.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#FBF1EC` | primary | `#5B3428` |
| surface | `#FFF9F6` | on-primary | `#FFFFFF` |
| text | `#2A1B16` | accent | `#C4744E` |
| muted | `#6E554C` | accent2 | `#7A7A52` |
| border | `#EDD8CF` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F9F2EF` | border-strong / focus / selection | `#95837C` / `#5B3428` / `#E8C5B5` |

Contrast: text 14.92:1 · muted 6.16:1 · primary 9.61:1 · on-primary 10.68:1

#### 17. Sage Silk — light

*Sage and silk ivory with deep forest ink.* Best for: Spa, organic brand, calm commerce. Type: High-contrast serif display + humanist sans; +0.08-0.20em tracked caps for luxury labels.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#F1F4EC` | primary | `#3F6212` |
| surface | `#FCFDF8` | on-primary | `#FFFFFF` |
| text | `#1E2A20` | accent | `#8FA382` |
| muted | `#52604F` | accent2 | `#B45309` |
| border | `#D8E0CC` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F5F7F2` | border-strong / focus / selection | `#848E7F` / `#3F6212` / `#CFD8C7` |

Contrast: text 13.42:1 · muted 6.01:1 · primary 6.37:1 · on-primary 7.08:1

#### 18. Pearl Aubergine — light

*Pearl grey-lilac with aubergine depth.* Best for: Fashion e-commerce, editorial. Type: High-contrast serif display + humanist sans; +0.08-0.20em tracked caps for luxury labels.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#F6F3F7` | primary | `#5B21B6` |
| surface | `#FFFFFF` | on-primary | `#FFFFFF` |
| text | `#241826` | accent | `#B7791F` |
| muted | `#5E5066` | accent2 | `#0F766E` |
| border | `#E0D6E4` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F8F8F8` | border-strong / focus / selection | `#8B808E` / `#5B21B6` / `#E0C8AB` |

Contrast: text 15.47:1 · muted 6.78:1 · primary 8.16:1 · on-primary 8.98:1

#### 19. Sandstone Olive — light

*Sandstone warmth, olive, and clay.* Best for: Interiors, travel, craft brand. Type: High-contrast serif display + humanist sans; +0.08-0.20em tracked caps for luxury labels.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#F6EFE3` | primary | `#556B2F` |
| surface | `#FFFDF8` | on-primary | `#FFFFFF` |
| text | `#29241A` | accent | `#B45309` |
| muted | `#635A46` | accent2 | `#7C4A2D` |
| border | `#E3D5BC` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F9F6F1` | border-strong / focus / selection | `#8F8573` / `#556B2F` / `#DFB897` |

Contrast: text 13.5:1 · muted 5.96:1 · primary 5.2:1 · on-primary 5.95:1

#### 20. Rosewood Cream — light

*Cream and rosewood with antique rose.* Best for: Bakery, florist, romantic brand. Type: High-contrast serif display + humanist sans; +0.08-0.20em tracked caps for luxury labels.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#FBF4EC` | primary | `#8A3324` |
| surface | `#FFFFFF` | on-primary | `#FFFFFF` |
| text | `#2B1A1A` | accent | `#C98A7D` |
| muted | `#6B4F4F` | accent2 | `#5B7553` |
| border | `#ECD9D2` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F9F8F8` | border-strong / focus / selection | `#95837F` / `#8A3324` / `#EACFC5` |

Contrast: text 15.22:1 · muted 6.74:1 · primary 7.46:1 · on-primary 8.14:1

#### 21. Buttercream Navy — light

*Buttercream softness held by navy structure.* Best for: Finance with warmth, education. Type: High-contrast serif display + humanist sans; +0.08-0.20em tracked caps for luxury labels.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#FFF9E8` | primary | `#1E3A5F` |
| surface | `#FFFFFF` | on-primary | `#FFFFFF` |
| text | `#17233B` | accent | `#D97706` |
| muted | `#51607A` | accent2 | `#0F766E` |
| border | `#EADFC0` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F8F8F9` | border-strong / focus / selection | `#8B8A84` / `#1E3A5F` / `#F2CC99` |

Contrast: text 14.9:1 · muted 6.04:1 · primary 10.94:1 · on-primary 11.5:1

#### 22. Terracotta Linen — light

*Linen, terracotta, and olive — Mediterranean calm.* Best for: Restaurant, homeware, travel. Type: High-contrast serif display + humanist sans; +0.08-0.20em tracked caps for luxury labels.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#F8F1E7` | primary | `#A64B2A` |
| surface | `#FFFDF9` | on-primary | `#FFFFFF` |
| text | `#2B2118` | accent | `#61764B` |
| muted | `#665545` | accent2 | `#C19A3D` |
| border | `#E6D6C2` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F9F6F2` | border-strong / focus / selection | `#928576` / `#A64B2A` / `#C3C6B0` |

Contrast: text 14.04:1 · muted 6.35:1 · primary 5.11:1 · on-primary 5.74:1


### Minimal White

#### 23. Paper Ink Red — light

*Newsprint white, black ink, one editorial red.* Best for: Blog, news, portfolio, docs. Type: Neo-grotesque throughout, weight/size hierarchy only; mono for data/labels.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#FFFFFF` | primary | `#B91C1C` |
| surface | `#FAFAF8` | on-primary | `#FFFFFF` |
| text | `#111111` | accent | `#111111` |
| muted | `#555555` | accent2 | `#B7791F` |
| border | `#E5E2DA` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F3F3F1` | border-strong / focus / selection | `#868480` / `#B91C1C` / `#ACACAC` |

Contrast: text 18.88:1 · muted 7.46:1 · primary 6.47:1 · on-primary 6.47:1

#### 24. Soft Slate Teal — light

*Slate structure with a single teal signal.* Best for: Dashboard, B2B SaaS, admin. Type: Neo-grotesque throughout, weight/size hierarchy only; mono for data/labels.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#F8FAFC` | primary | `#0F766E` |
| surface | `#FFFFFF` | on-primary | `#FFFFFF` |
| text | `#0F172A` | accent | `#0369A1` |
| muted | `#475569` | accent2 | `#B45309` |
| border | `#E2E8F0` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F8F8F9` | border-strong / focus / selection | `#838A97` / `#0F766E` / `#A2C7DC` |

Contrast: text 17.06:1 · muted 7.24:1 · primary 5.23:1 · on-primary 5.47:1

#### 25. Nordic Mist — light

*Mist blue-grey, pine, and pale birch.* Best for: Scandi brand, health, productivity. Type: Neo-grotesque throughout, weight/size hierarchy only; mono for data/labels.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#F4F7F7` | primary | `#2F5D5A` |
| surface | `#FFFFFF` | on-primary | `#FFFFFF` |
| text | `#1C2B2B` | accent | `#8FB3AD` |
| muted | `#506464` | accent2 | `#C05621` |
| border | `#D9E4E2` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F8F9F9` | border-strong / focus / selection | `#849190` / `#2F5D5A` / `#D1DFDD` |

Contrast: text 13.63:1 · muted 5.82:1 · primary 6.88:1 · on-primary 7.41:1

#### 26. Gallery Mono Yellow — light

*Gallery white, black frames, signal yellow.* Best for: Art, design studio, exhibition. Type: Neo-grotesque throughout, weight/size hierarchy only; mono for data/labels.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#FFFFFF` | primary | `#141414` |
| surface | `#F7F7F2` | on-primary | `#FFFFFF` |
| text | `#141414` | accent | `#EAB308` |
| muted | `#57534E` | accent2 | `#B91C1C` |
| border | `#E7E5E0` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F0F0EB` | border-strong / focus / selection | `#888784` / `#141414` / `#F8E4A9` |

Contrast: text 18.42:1 · muted 7.63:1 · primary 18.42:1 · on-primary 18.42:1

#### 27. Swiss Grid — light

*Strict white grid, black type, Swiss red.* Best for: Design agency, type-led brand. Type: Neo-grotesque throughout, weight/size hierarchy only; mono for data/labels.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#FFFFFF` | primary | `#D92323` |
| surface | `#FFFFFF` | on-primary | `#FFFFFF` |
| text | `#0A0A0A` | accent | `#0A0A0A` |
| muted | `#525252` | accent2 | `#1D4ED8` |
| border | `#E5E5E5` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F8F8F8` | border-strong / focus / selection | `#828282` / `#D92323` / `#A9A9A9` |

Contrast: text 19.8:1 · muted 7.81:1 · primary 4.98:1 · on-primary 4.98:1

#### 28. Quiet Stone Green — light

*Stone neutrals with a whisper of green.* Best for: Architecture, minimal commerce. Type: Neo-grotesque throughout, weight/size hierarchy only; mono for data/labels.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#F5F5F4` | primary | `#3F6212` |
| surface | `#FFFFFF` | on-primary | `#FFFFFF` |
| text | `#1C1917` | accent | `#A8A29E` |
| muted | `#57534E` | accent2 | `#9A3412` |
| border | `#E7E5E4` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F8F8F8` | border-strong / focus / selection | `#8C8988` / `#3F6212` / `#DAD8D6` |

Contrast: text 16.03:1 · muted 6.99:1 · primary 6.49:1 · on-primary 7.08:1

#### 29. White Cobalt Coral — light

*Crisp white, cobalt links, coral only for action.* Best for: Consumer app, marketplace. Type: Neo-grotesque throughout, weight/size hierarchy only; mono for data/labels.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#FFFFFF` | primary | `#1D4ED8` |
| surface | `#F8FAFC` | on-primary | `#FFFFFF` |
| text | `#172033` | accent | `#E4572E` |
| muted | `#52607A` | accent2 | `#0F766E` |
| border | `#DFE6F0` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F1F3F6` | border-strong / focus / selection | `#858D9B` / `#1D4ED8` / `#F6C4B6` |

Contrast: text 16.27:1 · muted 6.34:1 · primary 6.7:1 · on-primary 6.7:1

#### 30. Stone Minimal — light

*Warm stone, charcoal, and bronze.* Best for: Premium minimal product, furniture. Type: Neo-grotesque throughout, weight/size hierarchy only; mono for data/labels.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#F4F1EC` | primary | `#44403C` |
| surface | `#FFFFFF` | on-primary | `#FFFFFF` |
| text | `#211D19` | accent | `#A8842C` |
| muted | `#605850` | accent2 | `#7C4A2D` |
| border | `#E0D8CC` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F8F8F8` | border-strong / focus / selection | `#8A847B` / `#44403C` / `#D9CBA9` |

Contrast: text 14.86:1 · muted 6.19:1 · primary 9.12:1 · on-primary 10.27:1


### Vibrant

#### 31. Coral Reef Pop — light

*Cream stage, coral CTA, deep-sea teal support.* Best for: Food delivery, events, social app. Type: Bold grotesque/display, tight tracking; never thin weights on saturated fields.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#FFF7F0` | primary | `#BE3E0C` |
| surface | `#FFFFFF` | on-primary | `#FFFFFF` |
| text | `#26160F` | accent | `#0E7490` |
| muted | `#6B4A3A` | accent2 | `#E9C46A` |
| border | `#F3DCCB` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F8F8F8` | border-strong / focus / selection | `#978376` / `#BE3E0C` / `#ABC9CE` |

Contrast: text 16.46:1 · muted 7.43:1 · primary 5.1:1 · on-primary 5.41:1

#### 32. Electric Lime Ink — dark

*Near-black ink with electric lime and white.* Best for: Sports, gaming, streetwear. Type: Bold grotesque/display, tight tracking; never thin weights on saturated fields.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#101410` | primary | `#B7E332` |
| surface | `#1A201A` | on-primary | `#111111` |
| text | `#F4F7EE` | accent | `#FF5C34` |
| muted | `#B9C4AE` | accent2 | `#7DD3FC` |
| border | `#2E3A2E` | success / warning / danger / info | `#4ADE80` / `#FBBF24` / `#F87171` / `#38BDF8` |
| surface-raised | `#272D27` | border-strong / focus / selection | `#878F84` / `#B7E332` / `#642D1D` |

Contrast: text 17.16:1 · muted 10.24:1 · primary 12.44:1 · on-primary 12.63:1

#### 33. Tangerine Teal — light

*Tangerine energy balanced by teal trust.* Best for: Travel, marketplace, kids-adjacent brand. Type: Bold grotesque/display, tight tracking; never thin weights on saturated fields.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#FFF8F0` | primary | `#C2410C` |
| surface | `#FFFFFF` | on-primary | `#FFFFFF` |
| text | `#1E2A2A` | accent | `#0F766E` |
| muted | `#526664` | accent2 | `#EAB308` |
| border | `#F0DFCE` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F8F9F9` | border-strong / focus / selection | `#928E84` / `#C2410C` / `#ABCAC2` |

Contrast: text 14.04:1 · muted 5.79:1 · primary 4.92:1 · on-primary 5.18:1

#### 34. Magenta Marigold Night — dark

*Plum-black stage, magenta and marigold lights.* Best for: Music, festival, entertainment. Type: Bold grotesque/display, tight tracking; never thin weights on saturated fields.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#1D0F1E` | primary | `#F471B5` |
| surface | `#2A1830` | on-primary | `#111111` |
| text | `#FFF4E5` | accent | `#FBBF24` |
| muted | `#D8BFD4` | accent2 | `#67E8F9` |
| border | `#47264E` | success / warning / danger / info | `#4ADE80` / `#FBBF24` / `#F87171` / `#38BDF8` |
| surface-raised | `#37253B` | border-strong / focus / selection | `#9A8392` / `#F471B5` / `#6B4D20` |

Contrast: text 16.96:1 · muted 10.82:1 · primary 6.91:1 · on-primary 7.08:1

#### 35. Cobalt Citrus — light

*Cobalt structure, citrus highlights, white air.* Best for: Edtech, fintech for youth. Type: Bold grotesque/display, tight tracking; never thin weights on saturated fields.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#F7FAFF` | primary | `#1D4ED8` |
| surface | `#FFFFFF` | on-primary | `#FFFFFF` |
| text | `#14213D` | accent | `#EAB308` |
| muted | `#4A5A78` | accent2 | `#E4572E` |
| border | `#D7E3F5` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F8F8F9` | border-strong / focus / selection | `#7F8CA2` / `#1D4ED8` / `#F2E1A9` |

Contrast: text 15.27:1 · muted 6.64:1 · primary 6.41:1 · on-primary 6.7:1

#### 36. Cherry Sky Cream — light

*Cherry red and sky blue on cream — retro, not neon.* Best for: Diner, retail, playful brand. Type: Bold grotesque/display, tight tracking; never thin weights on saturated fields.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#FFF8EC` | primary | `#B91C1C` |
| surface | `#FFFFFF` | on-primary | `#FFFFFF` |
| text | `#2A1717` | accent | `#0284C7` |
| muted | `#6E4F4F` | accent2 | `#E9C46A` |
| border | `#F0DCC8` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F9F8F8` | border-strong / focus / selection | `#978378` / `#B91C1C` / `#A6CFDF` |

Contrast: text 16.13:1 · muted 6.87:1 · primary 6.13:1 · on-primary 6.47:1

#### 37. Ultraviolet Apricot — dark

*Deep violet room, apricot warmth, mint detail.* Best for: Creative tool, AI product done tastefully. Type: Bold grotesque/display, tight tracking; never thin weights on saturated fields.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#1B1230` | primary | `#FDBA74` |
| surface | `#281B45` | on-primary | `#111111` |
| text | `#F6F0FF` | accent | `#A78BFA` |
| muted | `#C9BCE8` | accent2 | `#5EEAD4` |
| border | `#3D2C63` | success / warning / danger / info | `#4ADE80` / `#FBBF24` / `#F87171` / `#38BDF8` |
| surface-raised | `#342850` | border-strong / focus / selection | `#9084A9` / `#FDBA74` / `#4C3C77` |

Contrast: text 16.01:1 · muted 10.07:1 · primary 10.59:1 · on-primary 11.2:1

#### 38. Emerald Coral Sand — light

*Emerald authority, coral invitation, sand calm.* Best for: Fintech, community, health. Type: Bold grotesque/display, tight tracking; never thin weights on saturated fields.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#F7F3EA` | primary | `#047857` |
| surface | `#FFFFFF` | on-primary | `#FFFFFF` |
| text | `#14261F` | accent | `#E4572E` |
| muted | `#4E635A` | accent2 | `#B7791F` |
| border | `#E0D8C4` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F8F8F8` | border-strong / focus / selection | `#84887A` / `#047857` / `#F0BCA8` |

Contrast: text 14.29:1 · muted 5.82:1 · primary 4.95:1 · on-primary 5.48:1

#### 39. Indigo Raspberry — light

*Indigo ink, raspberry action, lilac wash.* Best for: Creator platform, beauty-tech. Type: Bold grotesque/display, tight tracking; never thin weights on saturated fields.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#F8F7FC` | primary | `#4338CA` |
| surface | `#FFFFFF` | on-primary | `#FFFFFF` |
| text | `#1E1B3A` | accent | `#BE185D` |
| muted | `#57517A` | accent2 | `#0F766E` |
| border | `#DEDAEE` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F8F8F9` | border-strong / focus / selection | `#88849D` / `#4338CA` / `#E4A9C4` |

Contrast: text 15.48:1 · muted 6.88:1 · primary 7.41:1 · on-primary 7.9:1

#### 40. Festival Poster — light

*Poster cream, brick red, teal, mustard — print energy.* Best for: Festival, culture, campaign site. Type: Bold grotesque/display, tight tracking; never thin weights on saturated fields.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#FBF3DF` | primary | `#B3341F` |
| surface | `#FFFDF4` | on-primary | `#FFFFFF` |
| text | `#26200F` | accent | `#14635D` |
| muted | `#655A3A` | accent2 | `#D9A404` |
| border | `#EAD9AE` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F8F6ED` | border-strong / focus / selection | `#928666` / `#B3341F` / `#AAC1B2` |

Contrast: text 14.65:1 · muted 6.17:1 · primary 5.54:1 · on-primary 6.13:1


### Dark Premium

#### 41. Midnight Ink Sky — dark

*Deep ink-navy, arctic sky links, green success.* Best for: Developer tool, SaaS dark mode. Type: Grotesque 500+ for body (halation), off-white text; mono accents for dev/data.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#0D1117` | primary | `#58A6FF` |
| surface | `#161B22` | on-primary | `#111111` |
| text | `#E6EDF3` | accent | `#3FB950` |
| muted | `#9FB0BE` | accent2 | `#D29922` |
| border | `#2A3440` | success / warning / danger / info | `#4ADE80` / `#FBBF24` / `#F87171` / `#38BDF8` |
| surface-raised | `#22282F` | border-strong / focus / selection | `#7F8791` / `#58A6FF` / `#1E4C2B` |

Contrast: text 16.02:1 · muted 8.5:1 · primary 7.49:1 · on-primary 7.48:1

#### 42. Charcoal Ember — dark

*Charcoal room warmed by ember orange.* Best for: Restaurant, automotive, bold brand. Type: Grotesque 500+ for body (halation), off-white text; mono accents for dev/data.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#161311` | primary | `#F97316` |
| surface | `#221D1A` | on-primary | `#111111` |
| text | `#F7EFE8` | accent | `#FACC15` |
| muted | `#CBB8A8` | accent2 | `#E4572E` |
| border | `#3B322C` | success / warning / danger / info | `#4ADE80` / `#FBBF24` / `#F87171` / `#38BDF8` |
| surface-raised | `#2F2A26` | border-strong / focus / selection | `#908781` / `#F97316` / `#665412` |

Contrast: text 16.27:1 · muted 9.65:1 · primary 6.6:1 · on-primary 6.74:1

#### 43. Deep Forest Brass — dark

*Forest green-black with brass and cream.* Best for: Luxury eco, hotel, finance. Type: Grotesque 500+ for body (halation), off-white text; mono accents for dev/data.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#0E1A14` | primary | `#C9A227` |
| surface | `#16261D` | on-primary | `#111111` |
| text | `#F0EDE2` | accent | `#7FB069` |
| muted | `#B7C2B2` | accent2 | `#E4572E` |
| border | `#2A3D31` | success / warning / danger / info | `#4ADE80` / `#FBBF24` / `#F87171` / `#38BDF8` |
| surface-raised | `#233229` | border-strong / focus / selection | `#838C81` / `#C9A227` / `#364E32` |

Contrast: text 15.23:1 · muted 9.67:1 · primary 7.38:1 · on-primary 7.81:1

#### 44. Aubergine Night — dark

*Aubergine depths, lilac text, gold marks.* Best for: Beauty, fashion, premium app. Type: Grotesque 500+ for body (halation), off-white text; mono accents for dev/data.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#1C1224` | primary | `#C4B5FD` |
| surface | `#291A36` | on-primary | `#111111` |
| text | `#F4EEFA` | accent | `#E9C46A` |
| muted | `#C8B8DC` | accent2 | `#F2B8C6` |
| border | `#3E2A52` | success / warning / danger / info | `#4ADE80` / `#FBBF24` / `#F87171` / `#38BDF8` |
| surface-raised | `#352742` | border-strong / focus / selection | `#90829E` / `#C4B5FD` / `#64503C` |

Contrast: text 15.89:1 · muted 9.77:1 · primary 9.79:1 · on-primary 10.23:1

#### 45. Velvet Nocturne — dark

*Velvet purple-grey, pink and mint accents, soft contrast.* Best for: Creative app, music, community. Type: Grotesque 500+ for body (halation), off-white text; mono accents for dev/data.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#282A36` | primary | `#FF79C6` |
| surface | `#343746` | on-primary | `#111111` |
| text | `#F8F8F2` | accent | `#50FA7B` |
| muted | `#C3C7D9` | accent2 | `#8BE9FD` |
| border | `#44475A` | success / warning / danger / info | `#4ADE80` / `#FBBF24` / `#F87171` / `#38BDF8` |
| surface-raised | `#404350` | border-strong / focus / selection | `#95979E` / `#FF79C6` / `#36734E` |

Contrast: text 13.36:1 · muted 8.47:1 · primary 5.97:1 · on-primary 7.92:1

#### 46. Arctic Slate — dark

*Arctic blue-grey calm, frost and aurora accents.* Best for: Dev tool, winter brand, calm dark UI. Type: Grotesque 500+ for body (halation), off-white text; mono accents for dev/data.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#2E3440` | primary | `#88C0D0` |
| surface | `#3B4252` | on-primary | `#111111` |
| text | `#ECEFF4` | accent | `#A3BE8C` |
| muted | `#C4CEDD` | accent2 | `#EBCB8B` |
| border | `#4C566A` | success / warning / danger / info | `#4ADE80` / `#FBBF24` / `#F87171` / `#38BDF8` |
| surface-raised | `#464C5C` | border-strong / focus / selection | `#949BA8` / `#88C0D0` / `#57645B` |

Contrast: text 10.84:1 · muted 7.86:1 · primary 6.24:1 · on-primary 9.44:1

#### 47. Pastel Mocha Night — dark

*Mocha dark with pastel peach, mauve, and sky.* Best for: Cozy app, journaling, soft dark mode. Type: Grotesque 500+ for body (halation), off-white text; mono accents for dev/data.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#1E1E2E` | primary | `#F5C2E7` |
| surface | `#313244` | on-primary | `#111111` |
| text | `#CDD6F4` | accent | `#FAB387` |
| muted | `#A6ADC8` | accent2 | `#89DCEB` |
| border | `#45475A` | success / warning / danger / info | `#4ADE80` / `#FBBF24` / `#F87171` / `#38BDF8` |
| surface-raised | `#3A3C4F` | border-strong / focus / selection | `#82879F` / `#F5C2E7` / `#6B524D` |

Contrast: text 11.34:1 · muted 7.37:1 · primary 10.74:1 · on-primary 12.37:1

#### 48. Retro Terminal Warm — dark

*Warm retro brown-black, cream, orange, aqua.* Best for: Indie dev, retro brand, terminal UI. Type: Grotesque 500+ for body (halation), off-white text; mono accents for dev/data.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#282828` | primary | `#FE8019` |
| surface | `#3C3836` | on-primary | `#111111` |
| text | `#EBDBB2` | accent | `#8EC07C` |
| muted | `#C9B99A` | accent2 | `#FABD2F` |
| border | `#504945` | success / warning / danger / info | `#4ADE80` / `#FBBF24` / `#F87171` / `#38BDF8` |
| surface-raised | `#46423D` | border-strong / focus / selection | `#968B76` / `#FE8019` / `#4C5D45` |

Contrast: text 10.75:1 · muted 7.65:1 · primary 5.84:1 · on-primary 7.48:1

#### 49. Deep Teal Paper — dark

*Deep teal-black, paper cream, muted cyan and amber.* Best for: Reading app, docs, calm pro tool. Type: Grotesque 500+ for body (halation), off-white text; mono accents for dev/data.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#002B36` | primary | `#2AA198` |
| surface | `#073642` | on-primary | `#111111` |
| text | `#EEE8D5` | accent | `#B58900` |
| muted | `#B9C6C2` | accent2 | `#CB4B16` |
| border | `#14505E` | success / warning / danger / info | `#4ADE80` / `#FBBF24` / `#F87171` / `#38BDF8` |
| surface-raised | `#15414B` | border-strong / focus / selection | `#769494` / `#2AA198` / `#3F4C23` |

Contrast: text 12.25:1 · muted 8.52:1 · primary 4.75:1 · on-primary 5.98:1

#### 50. Obsidian Mint — dark

*Obsidian black, mint signal, white type.* Best for: Fintech, crypto-adjacent, sports tech. Type: Grotesque 500+ for body (halation), off-white text; mono accents for dev/data.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#0A0F0D` | primary | `#34D399` |
| surface | `#141B18` | on-primary | `#111111` |
| text | `#F2F7F4` | accent | `#E9F056` |
| muted | `#AEC2B8` | accent2 | `#7DD3FC` |
| border | `#26332D` | success / warning / danger / info | `#4ADE80` / `#FBBF24` / `#F87171` / `#38BDF8` |
| surface-raised | `#212825` | border-strong / focus / selection | `#828B87` / `#34D399` / `#585E27` |

Contrast: text 17.83:1 · muted 10.31:1 · primary 10.05:1 · on-primary 9.82:1

#### 51. Espresso Noir Caramel — dark

*Espresso black, caramel, cream — café at night.* Best for: Coffee, hospitality, premium food. Type: Grotesque 500+ for body (halation), off-white text; mono accents for dev/data.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#17100C` | primary | `#D9A05B` |
| surface | `#241812` | on-primary | `#111111` |
| text | `#F7EBDD` | accent | `#E4572E` |
| muted | `#D2BBA6` | accent2 | `#8FA382` |
| border | `#3E2C20` | success / warning / danger / info | `#4ADE80` / `#FBBF24` / `#F87171` / `#38BDF8` |
| surface-raised | `#31251E` | border-strong / focus / selection | `#918275` / `#D9A05B` / `#5F2918` |

Contrast: text 16.03:1 · muted 10.22:1 · primary 8.18:1 · on-primary 8.21:1

#### 52. Ocean Trench Coral — dark

*Trench navy, coral life, seafoam detail.* Best for: Travel, marine, adventure brand. Type: Grotesque 500+ for body (halation), off-white text; mono accents for dev/data.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#081C2C` | primary | `#FF7A59` |
| surface | `#0E2C42` | on-primary | `#111111` |
| text | `#EAF4F8` | accent | `#5EEAD4` |
| muted | `#AFC9D6` | accent2 | `#F2C811` |
| border | `#1D4258` | success / warning / danger / info | `#4ADE80` / `#FBBF24` / `#F87171` / `#38BDF8` |
| surface-raised | `#1B384D` | border-strong / focus / selection | `#7992A0` / `#FF7A59` / `#266467` |

Contrast: text 15.5:1 · muted 10.02:1 · primary 6.74:1 · on-primary 7.36:1


### Industry

#### 53. Fintech Emerald Trust — light

*White trust, emerald growth, ink numbers.* Best for: Banking, payments, investing. Type: Trustworthy grotesque; tabular numerals for money/data; clear 16px+ body.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#F7FAF8` | primary | `#047857` |
| surface | `#FFFFFF` | on-primary | `#FFFFFF` |
| text | `#10201A` | accent | `#0E7490` |
| muted | `#4C6258` | accent2 | `#B7791F` |
| border | `#D8E6DE` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F8F8F8` | border-strong / focus / selection | `#7E8D86` / `#047857` / `#A5CBD4` |

Contrast: text 16.07:1 · muted 6.25:1 · primary 5.22:1 · on-primary 5.48:1

#### 54. Health Calm Teal Cream — light

*Cream calm, teal care, soft coral reassurance.* Best for: Healthcare, therapy, wellness. Type: Trustworthy grotesque; tabular numerals for money/data; clear 16px+ body.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#FBF7EF` | primary | `#0F766E` |
| surface | `#FFFFFF` | on-primary | `#FFFFFF` |
| text | `#1C2B28` | accent | `#E88CA0` |
| muted | `#52665F` | accent2 | `#7FB069` |
| border | `#E4DCCB` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F8F9F9` | border-strong / focus / selection | `#8A8C82` / `#0F766E` / `#F4D2D3` |

Contrast: text 13.79:1 · muted 5.74:1 · primary 5.12:1 · on-primary 5.47:1

#### 55. Education Cobalt Sunshine — light

*Cobalt focus with sunshine encouragement.* Best for: Edtech, kids learning, courses. Type: Trustworthy grotesque; tabular numerals for money/data; clear 16px+ body.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#F7FAFF` | primary | `#1D4ED8` |
| surface | `#FFFFFF` | on-primary | `#FFFFFF` |
| text | `#16233F` | accent | `#F2C811` |
| muted | `#4E5F7E` | accent2 | `#E4572E` |
| border | `#D9E4F5` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F8F8F9` | border-strong / focus / selection | `#818DA3` / `#1D4ED8` / `#F5E8AC` |

Contrast: text 14.91:1 · muted 6.15:1 · primary 6.41:1 · on-primary 6.7:1

#### 56. Food Market Tomato Basil — light

*Market cream, tomato, basil, olive oil gold.* Best for: Grocery, restaurant, recipe app. Type: Trustworthy grotesque; tabular numerals for money/data; clear 16px+ body.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#FFF9EE` | primary | `#C0392B` |
| surface | `#FFFFFF` | on-primary | `#FFFFFF` |
| text | `#2A1E12` | accent | `#3F7A2E` |
| muted | `#66543E` | accent2 | `#D9A404` |
| border | `#EFE0C2` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F9F8F8` | border-strong / focus / selection | `#968973` / `#C0392B` / `#BCCDAB` |

Contrast: text 15.5:1 · muted 6.9:1 · primary 5.19:1 · on-primary 5.44:1

#### 57. Travel Atlas Sand Sea — light

*Atlas sand, sea teal, stamp red.* Best for: Travel, maps, booking. Type: Trustworthy grotesque; tabular numerals for money/data; clear 16px+ body.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#F8F3E6` | primary | `#14635D` |
| surface | `#FFFDF6` | on-primary | `#FFFFFF` |
| text | `#1E2E33` | accent | `#C05621` |
| muted | `#55666B` | accent2 | `#D9A404` |
| border | `#E4D9BE` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F8F7F0` | border-strong / focus / selection | `#8B8C7F` / `#14635D` / `#E4BCA1` |

Contrast: text 12.69:1 · muted 5.42:1 · primary 6.38:1 · on-primary 7.06:1

#### 58. Music Club Neon Noir — dark

*Noir stage, cyan and magenta used like stage lights — sparingly.* Best for: Music, nightlife, gaming. Type: Trustworthy grotesque; tabular numerals for money/data; clear 16px+ body.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#0B0B12` | primary | `#22D3EE` |
| surface | `#171724` | on-primary | `#111111` |
| text | `#F4F4FA` | accent | `#F471B5` |
| muted | `#B9B9D0` | accent2 | `#E9F056` |
| border | `#2C2C40` | success / warning / danger / info | `#4ADE80` / `#FBBF24` / `#F87171` / `#38BDF8` |
| surface-raised | `#242431` | border-strong / focus / selection | `#868694` / `#22D3EE` / `#5D2F4B` |

Contrast: text 17.9:1 · muted 10.19:1 · primary 10.85:1 · on-primary 10.45:1

#### 59. Beauty Pearl Rose — light

*Pearl, rose, and cocoa — soft but grown-up.* Best for: Skincare, beauty commerce. Type: Trustworthy grotesque; tabular numerals for money/data; clear 16px+ body.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#FDF6F2` | primary | `#9D4E5A` |
| surface | `#FFFFFF` | on-primary | `#FFFFFF` |
| text | `#2E1E1E` | accent | `#C98A7D` |
| muted | `#6E5454` | accent2 | `#8FA382` |
| border | `#F0DCD2` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F9F8F8` | border-strong / focus / selection | `#998681` / `#9D4E5A` / `#EBD0C9` |

Contrast: text 14.87:1 · muted 6.42:1 · primary 5.35:1 · on-primary 5.72:1

#### 60. Playful Primary Soft — light

*Softened primaries on warm white, friendly not garish.* Best for: Kids, family, learning games. Type: Trustworthy grotesque; tabular numerals for money/data; clear 16px+ body.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#FFFBF2` | primary | `#2563EB` |
| surface | `#FFFFFF` | on-primary | `#FFFFFF` |
| text | `#232323` | accent | `#E4572E` |
| muted | `#5C5C55` | accent2 | `#EAB308` |
| border | `#EDE4D2` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F8F8F8` | border-strong / focus / selection | `#928D83` / `#2563EB` / `#F6C2AD` |

Contrast: text 15.22:1 · muted 6.52:1 · primary 5.0:1 · on-primary 5.17:1


### Bangladesh

#### 61. Dhaka Rickshaw Art — light

*Rickshaw-art red, teal, marigold on warm cream.* Best for: Local brand, culture, festival, food. Type: Latin grotesque/serif + quality Bengali face (e.g. Hind Siliguri/Noto Serif Bengali), matched weights.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#FFF6E5` | primary | `#C1272D` |
| surface | `#FFFDF6` | on-primary | `#FFFFFF` |
| text | `#2B1608` | accent | `#0E7C6B` |
| muted | `#6B4A2E` | accent2 | `#F2A900` |
| border | `#F0DDB8` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F9F6EF` | border-strong / focus / selection | `#978369` / `#C1272D` / `#ABCBBA` |

Contrast: text 16.02:1 · muted 7.4:1 · primary 5.44:1 · on-primary 5.84:1

#### 62. Monsoon Teal Marigold — dark

*Monsoon-deep teal, marigold light, rain-cream text.* Best for: Premium local tech, travel, monsoon campaign. Type: Latin grotesque/serif + quality Bengali face (e.g. Hind Siliguri/Noto Serif Bengali), matched weights.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#0C2422` | primary | `#F2A900` |
| surface | `#14332F` | on-primary | `#111111` |
| text | `#F5EFE0` | accent | `#4ECDC4` |
| muted | `#BFD2C8` | accent2 | `#FF5C34` |
| border | `#27504A` | success / warning / danger / info | `#4ADE80` / `#FBBF24` / `#F87171` / `#38BDF8` |
| surface-raised | `#223E3A` | border-strong / focus / selection | `#84988E` / `#F2A900` / `#235F5B` |

Contrast: text 14.18:1 · muted 10.28:1 · primary 8.09:1 · on-primary 9.4:1

#### 63. Jamdani Ivory Indigo — light

*Jamdani ivory, indigo motif, antique gold thread.* Best for: Fashion, heritage, craft commerce. Type: Latin grotesque/serif + quality Bengali face (e.g. Hind Siliguri/Noto Serif Bengali), matched weights.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#FAF5E9` | primary | `#27356B` |
| surface | `#FFFDF6` | on-primary | `#FFFFFF` |
| text | `#1B2340` | accent | `#B08D3E` |
| muted | `#545E7E` | accent2 | `#9D4E5A` |
| border | `#E4D9BE` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F8F6F1` | border-strong / focus / selection | `#8A8785` / `#27356B` / `#E0D1AD` |

Contrast: text 14.18:1 · muted 5.89:1 · primary 10.68:1 · on-primary 11.62:1

#### 64. Sundarbans Mangrove — light

*Mangrove green, river silt, honey amber.* Best for: Eco, NGO, nature, sustainable brand. Type: Latin grotesque/serif + quality Bengali face (e.g. Hind Siliguri/Noto Serif Bengali), matched weights.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#F2F5EC` | primary | `#2E5E3A` |
| surface | `#FCFDF7` | on-primary | `#FFFFFF` |
| text | `#1C2A1E` | accent | `#C98A1B` |
| muted | `#50604E` | accent2 | `#14635D` |
| border | `#DCE4CC` | success / warning / danger / info | `#15803D` / `#B45309` / `#B91C1C` / `#0369A1` |
| surface-raised | `#F5F7F0` | border-strong / focus / selection | `#86907E` / `#2E5E3A` / `#E4D0A3` |

Contrast: text 13.61:1 · muted 6.1:1 · primary 6.86:1 · on-primary 7.56:1

#### 65. Dhaka Rickshaw Night — dark

*Rickshaw marigold and vermilion rationed on warm night brown.* Best for: Local nightlife, food, festival campaign. Type: Latin grotesque/serif + quality Bengali face (e.g. Hind Siliguri/Noto Serif Bengali), matched weights.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#17110B` | primary | `#F2A900` |
| surface | `#241A10` | on-primary | `#111111` |
| text | `#FFF3DF` | accent | `#E4572E` |
| muted | `#D8C3A5` | accent2 | `#2EC4B6` |
| border | `#43301E` | success / warning / danger / info | `#4ADE80` / `#FBBF24` / `#F87171` / `#38BDF8` |
| surface-raised | `#31271C` | border-strong / focus / selection | `#988875` / `#F2A900` / `#5F2A17` |

Contrast: text 17.07:1 · muted 10.94:1 · primary 9.32:1 · on-primary 9.4:1

#### 66. Jamdani Neelambari Night — dark

*Indigo night with zari gold thread and madder punctuation.* Best for: Heritage fashion, premium craft, Eid collection. Type: Latin grotesque/serif + quality Bengali face (e.g. Hind Siliguri/Noto Serif Bengali), matched weights.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#10182E` | primary | `#D9B45B` |
| surface | `#1A2440` | on-primary | `#111111` |
| text | `#F2ECDC` | accent | `#C8CFE0` |
| muted | `#BFC7DA` | accent2 | `#E07A8A` |
| border | `#33436B` | success / warning / danger / info | `#4ADE80` / `#FBBF24` / `#F87171` / `#38BDF8` |
| surface-raised | `#273049` | border-strong / focus / selection | `#898F9E` / `#D9B45B` / `#50586C` |

Contrast: text 14.94:1 · muted 10.4:1 · primary 8.92:1 · on-primary 9.56:1

#### 67. Alpana on Earth — dark

*Rice-paste white on fired earth, vermilion and turmeric marks.* Best for: Boishakh campaign, culture, restaurant. Type: Latin grotesque/serif + quality Bengali face (e.g. Hind Siliguri/Noto Serif Bengali), matched weights.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#2A1712` | primary | `#F2E3C9` |
| surface | `#3A2018` | on-primary | `#111111` |
| text | `#FFF6EA` | accent | `#E4572E` |
| muted | `#E0C4AC` | accent2 | `#E8A812` |
| border | `#5A3828` | success / warning / danger / info | `#4ADE80` / `#FBBF24` / `#F87171` / `#38BDF8` |
| surface-raised | `#462D25` | border-strong / focus / selection | `#A48E7F` / `#F2E3C9` / `#6B2D1C` |

Contrast: text 15.96:1 · muted 10.3:1 · primary 13.5:1 · on-primary 14.93:1

#### 68. Eid Emerald Gold — dark

*Deep emerald room, antique gold, cream — festive restraint.* Best for: Eid campaign, premium local finance, hospitality. Type: Latin grotesque/serif + quality Bengali face (e.g. Hind Siliguri/Noto Serif Bengali), matched weights.

| Role | Hex | Role | Hex |
|---|---|---|---|
| bg | `#0B211A` | primary | `#C9A227` |
| surface | `#123128` | on-primary | `#111111` |
| text | `#F4EFE2` | accent | `#5FBF97` |
| muted | `#BFD2C4` | accent2 | `#E8DCC0` |
| border | `#2A4A3C` | success / warning / danger / info | `#4ADE80` / `#FBBF24` / `#F87171` / `#38BDF8` |
| surface-raised | `#203C33` | border-strong / focus / selection | `#859487` / `#C9A227` / `#285846` |

Contrast: text 14.67:1 · muted 10.61:1 · primary 6.96:1 · on-primary 7.81:1


---

## 5. Quality checklist before shipping any design from this file

- [ ] Exactly one palette, named in the handoff; no stray hexes outside its roles + semantics.
- [ ] 60-30-10 holds on every screen; primary appears only on the main action + links/active states.
- [ ] Text/muted/primary ratios ≥ AA for their sizes; accent never carries small text unchecked.
- [ ] Dark and light both checked (not inverted); borders visible in both; focus states visible in both.
- [ ] No banned slop patterns from §1; depth comes from borders, spacing, type, and imagery.
- [ ] Charts/data use primary → accent → accent2 → semantic order, colourblind-checked for red/green pairs.
- [ ] Print/OG/social images reuse the same bg + primary + accent trio so the brand is recognisable off-site.
