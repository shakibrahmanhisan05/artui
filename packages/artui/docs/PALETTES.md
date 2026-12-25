# Palettes

ArtUI ships 68 curated palettes, taken from the palette pack supplied for this project (`catalogue/palettes/palettes.json`, with its usage rules in `catalogue/palettes/COLOR-PALETTES-AI-INSTRUCTIONS.md`). Each is a complete role set for its native mode. `withPalette(theme, slug)` applies one; `PALETTES` lists them; `PalettePicker` lets people choose.

How they are used, following the pack's own rules:

- **One palette per product.** Roles map to tokens, never raw hexes in components (the colour lint enforces this for ArtUI's CSS).
- **One CTA colour.** Primary is for the main action, links and current/selected states. Accent is for highlights and data. Accent 2 is seasoning.
- **Mostly neutral.** Kickers, eyebrows, feature icons and placeholders use the neutrals; placeholders are tone-on-tone with a trace of the primary's warmth.
- **Dark mode is a redesign.** The other mode uses the listed pair where there is one; otherwise it is derived from the palette's primary and accent and contrast-checked.
- **Contrast.** In its native mode every palette is used exactly as given (a test checks bg, surface, text, muted, border, border-strong, primary and selection). Every role pair the engine produces is checked in both modes, under all 16 style packs.

Ratios below are the pack's measured WCAG values against the palette background (on-primary is against primary).

## Top 2026

| # | Palette | Mode | Other mode | Best for | bg · surface · text | primary · accent · accent 2 | Text / muted / primary |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 01 | **Cloud Dancer Persimmon** `cloud-dancer-persimmon` | light | pair: Plum Noir Wasabi | Premium SaaS, agency, editorial landing | `#F0F0EB` `#FFFDF8` `#1D1B16` | `#C23B1E` `#FF5C34` `#315C4D` | 15.05 / 6.0 / 4.66 |
| 02 | **Transformative Teal** `transformative-teal` | light | pair: Monsoon Teal Marigold | Sustainability, wellness, fintech | `#F2F7F5` `#FFFFFF` `#10201E` | `#006D77` `#E9F056` `#C2410C` | 15.55 / 6.27 / 5.62 |
| 03 | **Plum Noir Wasabi** `plum-noir-wasabi` | dark | pair: Cloud Dancer Persimmon | Fashion, beauty, nightlife, Gen-Z brand | `#21141B` `#2E1B25` `#F7EDEA` | `#E9F056` `#FF5C34` `#D7EFFF` | 15.46 / 9.95 / 14.45 |
| 04 | **Cool Blue Jade** `cool-blue-jade` | light | pair: Ocean Trench Coral | Health, wellness, travel, calm tech | `#EEF6FB` `#FFFFFF` `#14242E` | `#0369A1` `#5B7553` `#C2410C` | 14.54 / 6.09 / 5.43 |
| 05 | **Mocha Mousse Cream** `mocha-mousse-cream` | light | pair: Espresso Noir Caramel | Coffee, interiors, boutique commerce | `#F7F1EA` `#FFFDF9` `#2B1D16` | `#7C4A2D` `#A47864` `#33566B` | 14.51 / 6.2 / 6.51 |
| 06 | **Universal Khaki Ink** `universal-khaki-ink` | light | derived | Architecture, menswear, heritage brand | `#F2EFE6` `#FFFDF6` `#20201A` | `#4F6128` `#B7791F` `#9A3412` | 14.24 / 6.23 / 5.94 |
| 07 | **Clubroom Noir Gold** `clubroom-noir-gold` | dark | pair: Champagne Charcoal | Luxury, hospitality, finance, watches | `#11100E` `#1C1A16` `#F5EFE3` | `#C9A227` `#F5EFE3` `#9A4A2F` | 16.61 / 10.83 / 7.86 |
| 08 | **Banana Editorial** `banana-editorial` | light | derived | Creator tools, education, playful editorial | `#FFF8DB` `#FFFFF4` `#211D0E` | `#7A4A08` `#F2C811` `#0F766E` | 15.8 / 6.8 / 7.01 |
| 09 | **Mermaid Lagoon** `mermaid-lagoon` | dark | derived | Beauty, wellness app, lifestyle | `#0C1F22` `#14333A` `#EAF7F5` | `#5EEAD4` `#F2B8C6` `#FDBA74` | 15.49 / 10.84 / 11.5 |
| 10 | **Warm Grounded Neutrals** `warm-grounded-neutrals` | light | derived | Real estate, lifestyle, slow commerce | `#F5F0E8` `#FFFFFB` `#26221C` | `#9A3412` `#61764B` `#A87C1F` | 13.94 / 6.2 / 6.44 |
| 11 | **Persimmon Wasabi Pop** `persimmon-wasabi-pop` | light | derived | Campaigns, events, food, youth brand | `#FFF7ED` `#FFFFFF` `#241611` | `#C2410C` `#DCE94A` `#164E63` | 16.51 / 7.95 / 4.88 |
| 12 | **Jade Plum Editorial** `jade-plum-editorial` | light | derived | Magazine, culture, portfolio | `#F3F4EE` `#FFFFFF` `#2A1B22` | `#6D213C` `#AEB8A0` `#B45309` | 14.85 / 7.17 / 9.82 |

## Elegant

| # | Palette | Mode | Other mode | Best for | bg · surface · text | primary · accent · accent 2 | Text / muted / primary |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 13 | **Ivory Bordeaux** `ivory-bordeaux` | light | derived | Law, wine, premium services | `#FAF6EF` `#FFFFFF` `#241619` | `#7F1D2D` `#B08D3E` `#315C4D` | 16.19 / 6.73 / 9.21 |
| 14 | **Champagne Charcoal** `champagne-charcoal` | light | pair: Clubroom Noir Gold | Wedding, hotel, jewellery | `#F8F3E8` `#FFFDF7` `#22201C` | `#3F3B33` `#A8842C` `#8A5A44` | 14.69 / 6.0 / 10.07 |
| 15 | **Porcelain Cobalt** `porcelain-cobalt` | light | pair: Midnight Ink Sky | Museum, architecture, SaaS with taste | `#F7F8FA` `#FFFFFF` `#141A26` | `#1E40AF` `#C05621` `#0F766E` | 16.39 / 6.58 / 8.21 |
| 16 | **Blush Espresso** `blush-espresso` | light | derived | Beauty, skincare, boutique | `#FBF1EC` `#FFF9F6` `#2A1B16` | `#5B3428` `#C4744E` `#7A7A52` | 14.92 / 6.16 / 9.61 |
| 17 | **Sage Silk** `sage-silk` | light | pair: Deep Forest Brass | Spa, organic brand, calm commerce | `#F1F4EC` `#FCFDF8` `#1E2A20` | `#3F6212` `#8FA382` `#B45309` | 13.42 / 6.01 / 6.37 |
| 18 | **Pearl Aubergine** `pearl-aubergine` | light | derived | Fashion e-commerce, editorial | `#F6F3F7` `#FFFFFF` `#241826` | `#5B21B6` `#B7791F` `#0F766E` | 15.47 / 6.78 / 8.16 |
| 19 | **Sandstone Olive** `sandstone-olive` | light | derived | Interiors, travel, craft brand | `#F6EFE3` `#FFFDF8` `#29241A` | `#556B2F` `#B45309` `#7C4A2D` | 13.5 / 5.96 / 5.2 |
| 20 | **Rosewood Cream** `rosewood-cream` | light | derived | Bakery, florist, romantic brand | `#FBF4EC` `#FFFFFF` `#2B1A1A` | `#8A3324` `#C98A7D` `#5B7553` | 15.22 / 6.74 / 7.46 |
| 21 | **Buttercream Navy** `buttercream-navy` | light | derived | Finance with warmth, education | `#FFF9E8` `#FFFFFF` `#17233B` | `#1E3A5F` `#D97706` `#0F766E` | 14.9 / 6.04 / 10.94 |
| 22 | **Terracotta Linen** `terracotta-linen` | light | derived | Restaurant, homeware, travel | `#F8F1E7` `#FFFDF9` `#2B2118` | `#A64B2A` `#61764B` `#C19A3D` | 14.04 / 6.35 / 5.11 |

## Minimal White

| # | Palette | Mode | Other mode | Best for | bg · surface · text | primary · accent · accent 2 | Text / muted / primary |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 23 | **Paper Ink Red** `paper-ink-red` | light | derived | Blog, news, portfolio, docs | `#FFFFFF` `#FAFAF8` `#111111` | `#B91C1C` `#111111` `#B7791F` | 18.88 / 7.46 / 6.47 |
| 24 | **Soft Slate Teal** `soft-slate-teal` | light | pair: Midnight Ink Sky | Dashboard, B2B SaaS, admin | `#F8FAFC` `#FFFFFF` `#0F172A` | `#0F766E` `#0369A1` `#B45309` | 17.06 / 7.24 / 5.23 |
| 25 | **Nordic Mist** `nordic-mist` | light | derived | Scandi brand, health, productivity | `#F4F7F7` `#FFFFFF` `#1C2B2B` | `#2F5D5A` `#8FB3AD` `#C05621` | 13.63 / 5.82 / 6.88 |
| 26 | **Gallery Mono Yellow** `gallery-mono-yellow` | light | derived | Art, design studio, exhibition | `#FFFFFF` `#F7F7F2` `#141414` | `#141414` `#EAB308` `#B91C1C` | 18.42 / 7.63 / 18.42 |
| 27 | **Swiss Grid** `swiss-grid` | light | derived | Design agency, type-led brand | `#FFFFFF` `#FFFFFF` `#0A0A0A` | `#D92323` `#0A0A0A` `#1D4ED8` | 19.8 / 7.81 / 4.98 |
| 28 | **Quiet Stone Green** `quiet-stone-green` | light | derived | Architecture, minimal commerce | `#F5F5F4` `#FFFFFF` `#1C1917` | `#3F6212` `#A8A29E` `#9A3412` | 16.03 / 6.99 / 6.49 |
| 29 | **White Cobalt Coral** `white-cobalt-coral` | light | derived | Consumer app, marketplace | `#FFFFFF` `#F8FAFC` `#172033` | `#1D4ED8` `#E4572E` `#0F766E` | 16.27 / 6.34 / 6.7 |
| 30 | **Stone Minimal** `stone-minimal` | light | derived | Premium minimal product, furniture | `#F4F1EC` `#FFFFFF` `#211D19` | `#44403C` `#A8842C` `#7C4A2D` | 14.86 / 6.19 / 9.12 |

## Vibrant

| # | Palette | Mode | Other mode | Best for | bg · surface · text | primary · accent · accent 2 | Text / muted / primary |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 31 | **Coral Reef Pop** `coral-reef-pop` | light | pair: Charcoal Ember | Food delivery, events, social app | `#FFF7F0` `#FFFFFF` `#26160F` | `#BE3E0C` `#0E7490` `#E9C46A` | 16.46 / 7.43 / 5.1 |
| 32 | **Electric Lime Ink** `electric-lime-ink` | dark | derived | Sports, gaming, streetwear | `#101410` `#1A201A` `#F4F7EE` | `#B7E332` `#FF5C34` `#7DD3FC` | 17.16 / 10.24 / 12.44 |
| 33 | **Tangerine Teal** `tangerine-teal` | light | derived | Travel, marketplace, kids-adjacent brand | `#FFF8F0` `#FFFFFF` `#1E2A2A` | `#C2410C` `#0F766E` `#EAB308` | 14.04 / 5.79 / 4.92 |
| 34 | **Magenta Marigold Night** `magenta-marigold-night` | dark | derived | Music, festival, entertainment | `#1D0F1E` `#2A1830` `#FFF4E5` | `#F471B5` `#FBBF24` `#67E8F9` | 16.96 / 10.82 / 6.91 |
| 35 | **Cobalt Citrus** `cobalt-citrus` | light | derived | Edtech, fintech for youth | `#F7FAFF` `#FFFFFF` `#14213D` | `#1D4ED8` `#EAB308` `#E4572E` | 15.27 / 6.64 / 6.41 |
| 36 | **Cherry Sky Cream** `cherry-sky-cream` | light | derived | Diner, retail, playful brand | `#FFF8EC` `#FFFFFF` `#2A1717` | `#B91C1C` `#0284C7` `#E9C46A` | 16.13 / 6.87 / 6.13 |
| 37 | **Ultraviolet Apricot** `ultraviolet-apricot` | dark | derived | Creative tool, AI product done tastefully | `#1B1230` `#281B45` `#F6F0FF` | `#FDBA74` `#A78BFA` `#5EEAD4` | 16.01 / 10.07 / 10.59 |
| 38 | **Emerald Coral Sand** `emerald-coral-sand` | light | pair: Obsidian Mint | Fintech, community, health | `#F7F3EA` `#FFFFFF` `#14261F` | `#047857` `#E4572E` `#B7791F` | 14.29 / 5.82 / 4.95 |
| 39 | **Indigo Raspberry** `indigo-raspberry` | light | derived | Creator platform, beauty-tech | `#F8F7FC` `#FFFFFF` `#1E1B3A` | `#4338CA` `#BE185D` `#0F766E` | 15.48 / 6.88 / 7.41 |
| 40 | **Festival Poster** `festival-poster` | light | derived | Festival, culture, campaign site | `#FBF3DF` `#FFFDF4` `#26200F` | `#B3341F` `#14635D` `#D9A404` | 14.65 / 6.17 / 5.54 |

## Dark Premium

| # | Palette | Mode | Other mode | Best for | bg · surface · text | primary · accent · accent 2 | Text / muted / primary |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 41 | **Midnight Ink Sky** `midnight-ink-sky` | dark | pair: Porcelain Cobalt | Developer tool, SaaS dark mode | `#0D1117` `#161B22` `#E6EDF3` | `#58A6FF` `#3FB950` `#D29922` | 16.02 / 8.5 / 7.49 |
| 42 | **Charcoal Ember** `charcoal-ember` | dark | pair: Coral Reef Pop | Restaurant, automotive, bold brand | `#161311` `#221D1A` `#F7EFE8` | `#F97316` `#FACC15` `#E4572E` | 16.27 / 9.65 / 6.6 |
| 43 | **Deep Forest Brass** `deep-forest-brass` | dark | pair: Sage Silk | Luxury eco, hotel, finance | `#0E1A14` `#16261D` `#F0EDE2` | `#C9A227` `#7FB069` `#E4572E` | 15.23 / 9.67 / 7.38 |
| 44 | **Aubergine Night** `aubergine-night` | dark | pair: Travel Atlas Sand Sea | Beauty, fashion, premium app | `#1C1224` `#291A36` `#F4EEFA` | `#C4B5FD` `#E9C46A` `#F2B8C6` | 15.89 / 9.77 / 9.79 |
| 45 | **Velvet Nocturne** `velvet-nocturne` | dark | derived | Creative app, music, community | `#282A36` `#343746` `#F8F8F2` | `#FF79C6` `#50FA7B` `#8BE9FD` | 13.36 / 8.47 / 5.97 |
| 46 | **Arctic Slate** `arctic-slate` | dark | derived | Dev tool, winter brand, calm dark UI | `#2E3440` `#3B4252` `#ECEFF4` | `#88C0D0` `#A3BE8C` `#EBCB8B` | 10.84 / 7.86 / 6.24 |
| 47 | **Pastel Mocha Night** `pastel-mocha-night` | dark | derived | Cozy app, journaling, soft dark mode | `#1E1E2E` `#313244` `#CDD6F4` | `#F5C2E7` `#FAB387` `#89DCEB` | 11.34 / 7.37 / 10.74 |
| 48 | **Retro Terminal Warm** `retro-terminal-warm` | dark | derived | Indie dev, retro brand, terminal UI | `#282828` `#3C3836` `#EBDBB2` | `#FE8019` `#8EC07C` `#FABD2F` | 10.75 / 7.65 / 5.84 |
| 49 | **Deep Teal Paper** `deep-teal-paper` | dark | derived | Reading app, docs, calm pro tool | `#002B36` `#073642` `#EEE8D5` | `#2AA198` `#B58900` `#CB4B16` | 12.25 / 8.52 / 4.75 |
| 50 | **Obsidian Mint** `obsidian-mint` | dark | pair: Emerald Coral Sand | Fintech, crypto-adjacent, sports tech | `#0A0F0D` `#141B18` `#F2F7F4` | `#34D399` `#E9F056` `#7DD3FC` | 17.83 / 10.31 / 10.05 |
| 51 | **Espresso Noir Caramel** `espresso-noir-caramel` | dark | pair: Mocha Mousse Cream | Coffee, hospitality, premium food | `#17100C` `#241812` `#F7EBDD` | `#D9A05B` `#E4572E` `#8FA382` | 16.03 / 10.22 / 8.18 |
| 52 | **Ocean Trench Coral** `ocean-trench-coral` | dark | pair: Cool Blue Jade | Travel, marine, adventure brand | `#081C2C` `#0E2C42` `#EAF4F8` | `#FF7A59` `#5EEAD4` `#F2C811` | 15.5 / 10.02 / 6.74 |

## Industry

| # | Palette | Mode | Other mode | Best for | bg · surface · text | primary · accent · accent 2 | Text / muted / primary |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 53 | **Fintech Emerald Trust** `fintech-emerald-trust` | light | derived | Banking, payments, investing | `#F7FAF8` `#FFFFFF` `#10201A` | `#047857` `#0E7490` `#B7791F` | 16.07 / 6.25 / 5.22 |
| 54 | **Health Calm Teal Cream** `health-calm-teal-cream` | light | derived | Healthcare, therapy, wellness | `#FBF7EF` `#FFFFFF` `#1C2B28` | `#0F766E` `#E88CA0` `#7FB069` | 13.79 / 5.74 / 5.12 |
| 55 | **Education Cobalt Sunshine** `education-cobalt-sunshine` | light | derived | Edtech, kids learning, courses | `#F7FAFF` `#FFFFFF` `#16233F` | `#1D4ED8` `#F2C811` `#E4572E` | 14.91 / 6.15 / 6.41 |
| 56 | **Food Market Tomato Basil** `food-market-tomato-basil` | light | derived | Grocery, restaurant, recipe app | `#FFF9EE` `#FFFFFF` `#2A1E12` | `#C0392B` `#3F7A2E` `#D9A404` | 15.5 / 6.9 / 5.19 |
| 57 | **Travel Atlas Sand Sea** `travel-atlas-sand-sea` | light | pair: Aubergine Night | Travel, maps, booking | `#F8F3E6` `#FFFDF6` `#1E2E33` | `#14635D` `#C05621` `#D9A404` | 12.69 / 5.42 / 6.38 |
| 58 | **Music Club Neon Noir** `music-club-neon-noir` | dark | derived | Music, nightlife, gaming | `#0B0B12` `#171724` `#F4F4FA` | `#22D3EE` `#F471B5` `#E9F056` | 17.9 / 10.19 / 10.85 |
| 59 | **Beauty Pearl Rose** `beauty-pearl-rose` | light | derived | Skincare, beauty commerce | `#FDF6F2` `#FFFFFF` `#2E1E1E` | `#9D4E5A` `#C98A7D` `#8FA382` | 14.87 / 6.42 / 5.35 |
| 60 | **Playful Primary Soft** `playful-primary-soft` | light | derived | Kids, family, learning games | `#FFFBF2` `#FFFFFF` `#232323` | `#2563EB` `#E4572E` `#EAB308` | 15.22 / 6.52 / 5.0 |

## Bangladesh

| # | Palette | Mode | Other mode | Best for | bg · surface · text | primary · accent · accent 2 | Text / muted / primary |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 61 | **Dhaka Rickshaw Art** `dhaka-rickshaw-art` | light | pair: Monsoon Teal Marigold | Local brand, culture, festival, food | `#FFF6E5` `#FFFDF6` `#2B1608` | `#C1272D` `#0E7C6B` `#F2A900` | 16.02 / 7.4 / 5.44 |
| 62 | **Monsoon Teal Marigold** `monsoon-teal-marigold` | dark | pair: Transformative Teal | Premium local tech, travel, monsoon campaign | `#0C2422` `#14332F` `#F5EFE0` | `#F2A900` `#4ECDC4` `#FF5C34` | 14.18 / 10.28 / 8.09 |
| 63 | **Jamdani Ivory Indigo** `jamdani-ivory-indigo` | light | derived | Fashion, heritage, craft commerce | `#FAF5E9` `#FFFDF6` `#1B2340` | `#27356B` `#B08D3E` `#9D4E5A` | 14.18 / 5.89 / 10.68 |
| 64 | **Sundarbans Mangrove** `sundarbans-mangrove` | light | derived | Eco, NGO, nature, sustainable brand | `#F2F5EC` `#FCFDF7` `#1C2A1E` | `#2E5E3A` `#C98A1B` `#14635D` | 13.61 / 6.1 / 6.86 |
| 65 | **Dhaka Rickshaw Night** `dhaka-rickshaw-night` | dark | derived | Local nightlife, food, festival campaign | `#17110B` `#241A10` `#FFF3DF` | `#F2A900` `#E4572E` `#2EC4B6` | 17.07 / 10.94 / 9.32 |
| 66 | **Jamdani Neelambari Night** `jamdani-neelambari-night` | dark | derived | Heritage fashion, premium craft, Eid collection | `#10182E` `#1A2440` `#F2ECDC` | `#D9B45B` `#C8CFE0` `#E07A8A` | 14.94 / 10.4 / 8.92 |
| 67 | **Alpana on Earth** `alpana-on-earth` | dark | derived | Boishakh campaign, culture, restaurant | `#2A1712` `#3A2018` `#FFF6EA` | `#F2E3C9` `#E4572E` `#E8A812` | 15.96 / 10.3 / 13.5 |
| 68 | **Eid Emerald Gold** `eid-emerald-gold` | dark | derived | Eid campaign, premium local finance, hospitality | `#0B211A` `#123128` `#F4EFE2` | `#C9A227` `#5FBF97` `#E8DCC0` | 14.67 / 10.61 / 6.96 |

## Using them

```ts
import { withPalette, getPalette, PALETTES, partnerOf } from '@tarunno/artui';

const theme = withPalette({ style: 'swiss-modernist' }, 'swiss-grid');      // native mode: light
const dark = withPalette(theme, 'plum-noir-wasabi');                         // native mode: dark; light from its pair
const same = { style: 'editorial', paletteId: 'jade-plum-editorial' };       // resolveTheme expands paletteId
partnerOf(getPalette('swiss-grid')!);                                         // { how: 'derived' }
```
