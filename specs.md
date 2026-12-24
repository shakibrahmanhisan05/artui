# specs.md — True specifications, ArtUI v1.0 (artui.tarunno.tech)
**Status:** APPROVED (Step 6, 15 Dec 2026). Source of truth for builders. Upstream: `PRD.md` (F1–F25), `ADRs.md` (ADR-01–18), `user-stories.md` (US-01–57).
**Markers:** `⟦ASK: key⟧` = Hisan decides (interim default stated; all keys in `OPEN-QUESTIONS.md`). `⟦MEASURE: key⟧` = a value that must be measured before it is shown or relied on. There is no bare "TBD" in this file.
**Copy rule:** every user-facing string has a key (`area.part.name`). The `en` text is final; the `bn` text is final pending Hisan's proofread ⟦ASK: bangla_proofread⟧. `BRAND-VOICE.md` is generated from these tables plus the voice rules; if the two ever differ, this file wins and `BRAND-VOICE.md` is regenerated.

## Contents
S-00 Conventions · S-01 Global shell · S-02 Home · S-03 Icons index · S-04 Icon category · S-05 Icon detail · S-06 Draw to find · S-07 Components index · S-08 Component detail · S-09 Component category · S-10 Palettes index · S-11 Palette detail · S-12 Palette group · S-13 Templates index · S-14 Template detail · S-15 Template preview · S-16 Theme Lab · S-17 Agents (install) · S-18 Docs · S-19 Benchmark · S-20 Support (en + bn) · S-21 /bn landing · S-22 /bn/guide · S-23 Hire · S-24 Requests board · S-25 Supporters wall · S-26 Changelog · S-27 Legal pages (privacy, licence, about) · S-28 Admin · S-29 404 / 500 / offline · S-30 Convex data model · S-31 Convex API · S-32 MCP server · S-33 CLI · S-34 Registry schema · S-35 Build pipelines · S-36 SEO · S-37 Validation catalogue · S-38 Non-functional requirements · S-39 Analytics events · S-40 Security & config · S-41 Integrations (install formats) · S-42 llms.txt

---

## Route inventory
Counts: icons 617 = 597 (Articon 0.1.0) + 20 (Bangladesh pack, Articon v1.1) `[FACT ASSET-DIGEST, ENHANCE-ARTICON §3]`; icon categories 24 = 23 + "Bangladesh & South Asia"; component pages = registry non-alias items (652 at 0.1.0 + 13 v1.1 additions: BDPhoneField, BDAddressFields, DeliveryZonePicker, MobileWalletPicker, CODNotice, CashOnDeliveryCheckout, ScenePlaceholder, ScrollReveal, NumberTicker, TextReveal, Marquee, SpotlightCard, StickyStorySection → **665 expected**; the build uses the registry count); component aliases 274 → 301 redirects; component categories 18; palettes 68; palette groups 7; templates ≥ 14 (8 upgraded showcases + ≥ 6 new; launch those that pass QA).

| Route | Type | Count | Spec | Index? |
|---|---|---:|---|---|
| `/` | static | 1 | S-02 | yes |
| `/icons` | static | 1 | S-03 | yes |
| `/icons/category/[slug]` | programmatic | 24 | S-04 | yes |
| `/icons/[name]` | programmatic | 617 | S-05 | yes |
| `/icons/[alias]` | redirect 301 → `/icons/[name]` | 65 (62 + 3 BD aliases) | S-05 | no |
| `/draw` | static | 1 | S-06 | yes |
| `/components` | static | 1 | S-07 | yes |
| `/components/[name]` | programmatic | 665 expected | S-08 | yes |
| `/components/[alias]` | redirect 301 → target | 274 | S-08 | no |
| `/components/category/[slug]` | programmatic | 18 | S-09 | yes |
| `/palettes` | static | 1 | S-10 | yes |
| `/palettes/[slug]` | programmatic | 68 | S-11 | yes |
| `/palettes/group/[slug]` | programmatic | 7 | S-12 | yes |
| `/templates` | static | 1 | S-13 | yes |
| `/templates/[slug]` | programmatic | ≥ 14 | S-14 | yes |
| `/templates/[slug]/preview` | programmatic | ≥ 14 | S-15 | **noindex** (canonical → detail) |
| `/theme-lab` | static | 1 | S-16 | yes |
| `/agents` | static | 1 | S-17 | yes |
| `/docs`, `/docs/[slug]` | static (MDX) | 1 + 9 | S-18 | yes |
| `/benchmark` | static | 1 | S-19 | yes (cut C-05 → 302 to `/` removed from sitemap) |
| `/support` | static | 1 | S-20 | yes |
| `/bn`, `/bn/support`, `/bn/guide`, `/bn/privacy` | static | 4 | S-21, S-20, S-22, S-27 | yes |
| `/hire` | static | 1 | S-23 | yes |
| `/requests` | static + live data | 1 | S-24 | yes |
| `/supporters` | static + live data | 1 | S-25 | yes |
| `/changelog` | static | 1 | S-26 | yes |
| `/privacy`, `/license`, `/about` | static | 3 | S-27 | yes |
| `/admin` | static, Access-protected | 1 | S-28 | **noindex**, disallowed |
| `/404` (and 500/offline fallbacks) | static | 1 + 2 | S-29 | no |
| `/r/[name].json` | data (shadcn registry items) | = component pages | S-34 | no (robots allow) |
| `/data/registry/*` | data | ≈ 4,500 files incl. 3,085 SVGs ⟦MEASURE: asset_file_count⟧ | S-34 | no |
| `/llms.txt`, `/llms-full.txt` | data | 2 | S-42 | — |
| `/sitemap-index.xml` + 8 section sitemaps | data | 9 | S-36 | — |
| `/robots.txt`, `/manifest.webmanifest`, `/sw.js`, `/og/*.png` | data | — | S-36, S-06 | — |
| `/mcp` | Worker endpoint (POST/GET/DELETE) | 1 | S-32 | disallowed |

Docs slugs (S-18): `getting-started`, `icons`, `components`, `theming`, `palettes`, `templates`, `mcp`, `cli`, `contributing`.
Template slugs (S-13): upgraded showcases `ai-workspace`, `editorial`, `healthcare`, `mobile-app`, `portfolio`, `saas-dashboard`, `storefront`, `university`; new `saas-landing`, `agency`, `restaurant`, `bd-cod-storefront`, `ngo-donation`, `coaching-centre` `[FACT ENHANCE-ARTUI §4]` + `[PROXY]` PX-052 (slugs).
Palette group slugs: `top-2026`, `dark-premium`, `elegant`, `vibrant`, `minimal-white`, `industry`, `bangladesh`.
Icon category slugs: kebab-case of the category title, shortened: `universal`, `accounts`, `communication`, `ecommerce`, `saas-dashboards`, `content-cms`, `search-maps`, `education`, `medical`, `food`, `real-estate`, `travel`, `social`, `jobs-hr`, `finance`, `technology`, `ai-automation`, `creative`, `security`, `events`, `charity`, `gaming`, `mobile-app`, `bangladesh` (PX-052).
Component category slugs: `forms`, `navigation`, `industry`, `feedback`, `content`, `ecommerce`, `ai`, `buttons`, `charts`, `overlays`, `media`, `social`, `layout`, `auth`, `cards`, `data`, `developer`, `mobile` (PX-052; the 18 manifest categories in that order of size).
**Total HTML pages at launch:** ≈ 1,465 (617 + 24 + 665 + 18 + 68 + 7 + 28 + ~38 static) ⟦MEASURE: asset_file_count⟧.

---

## S-00 Conventions (apply to every page)
**Breakpoints:** mobile-first. Specs describe **390 px** (phone, one column, 16 px gutters) and **1440 px** (desktop, 12-column grid, max content width 1200 px, 32 px gutters). In between, layouts reflow at 768 px (2 columns where noted) and 1024 px (desktop header).
**State vocabulary** (every page lists what each looks like; "n/a" is allowed only when the page has no such moment):
- **loading** — skeletons use ArtUI `Skeleton`; never spinners for > 300 ms content; static HTML is never "loading".
- **empty** — a sentence and a next action; never a blank area.
- **error** — what happened + what to do; inline, not modal; retry where it makes sense.
- **success** — inline confirmation (`Toast` for copy, inline text for forms); announced via `aria-live="polite"`.
- **offline** — `navigator.onLine === false` or a failed fetch with `TypeError`: show `common.offline.banner`; static content keeps working; forms keep their input and show `forms.offline`.
- **reduced-motion** — `prefers-reduced-motion: reduce` **or** the site "Reduce motion" toggle: no scroll-linked motion, no marquee movement, icons don't animate on hover (they still respond to click with an instant state), View Transitions use a 0 ms crossfade, Lenis off.
- **sound-on** — after the user turns on the global Sound toggle: icon hover/focus/press sounds play per Articon/ArtUI policy; never on page load; never the only feedback.
- **low-data** — `/bn*` pages by default, `navigator.connection.saveData`, or the toggle: no autoplay, no Lenis, no decorative icon fields, system fonts, images at smallest size, islands load on interaction only.
**Preferences** (stored in `localStorage` key `artui:prefs`, JSON `{ sound:boolean, motion:'auto'|'reduce', lowData:boolean|null, theme:{palette, mode:'light'|'dark'|'system'} }`): exposed in the header "Display" menu (S-01).
**Copy actions:** every "Copy" button uses the Clipboard API with a `textarea` fallback; success → `Toast` `common.copy.done`; failure → `common.copy.fail` and the text is selected in a visible field so the user can copy manually.
**Language:** English pages `lang="en"`, Bangla pages `lang="bn"`. Bengali text: no `letter-spacing`, line-height +0.12, word-level splitting only, no faux italic.
**Accessibility:** WCAG 2.2 AA; targets ≥ 24×24 CSS px (2.5.8), visible focus (`--aui-focus`), skip link, landmarks, one H1, `aria-current="page"` in nav.

### Common copy
| key | en | bn |
|---|---|---|
| common.skip | Skip to content | মূল অংশে যান |
| common.copy.done | Copied | কপি হয়েছে |
| common.copy.fail | Couldn't copy. The text is selected — press Ctrl+C or ⌘C. | কপি করা যায়নি। লেখাটি সিলেক্ট করা আছে — Ctrl+C বা ⌘C চাপুন। |
| common.offline.banner | You're offline. Everything you've opened still works; live counts and forms will wait. | আপনি অফলাইনে আছেন। যা খুলেছেন সব চলবে; লাইভ সংখ্যা আর ফর্ম অপেক্ষা করবে। |
| common.retry | Try again | আবার চেষ্টা করুন |
| common.loading | Loading… | লোড হচ্ছে… |
| common.live.unavailable | Live numbers are resting right now. Everything else works. | লাইভ সংখ্যা এখন বিশ্রামে আছে। বাকি সব চলছে। |
| common.disclaimer.vendors | Not affiliated with Anthropic, OpenAI, Cursor or any agent vendor. Product names are trademarks of their owners. | Anthropic, OpenAI, Cursor বা কোনো এজেন্ট কোম্পানির সঙ্গে আমাদের সম্পর্ক নেই। পণ্যের নাম তাদের মালিকদের ট্রেডমার্ক। |
| common.made_in_bd | Made in Bangladesh, for every screen in the world. | বাংলাদেশে তৈরি, পৃথিবীর প্রতিটি স্ক্রিনের জন্য। |
| forms.offline | You're offline. We kept what you typed — send it when you're back. | আপনি অফলাইনে। আপনার লেখা রাখা আছে — নেট ফিরলে পাঠান। |
| forms.sending | Sending… | পাঠানো হচ্ছে… |
| forms.turnstile.fail | We couldn't confirm you're human. Reload the check and try again. | আপনি মানুষ কিনা নিশ্চিত করা যায়নি। যাচাইটি আবার চালিয়ে চেষ্টা করুন। |
| forms.ratelimited | That's a lot in a short time. Please wait a minute and try again. | খুব অল্প সময়ে অনেকবার হয়েছে। এক মিনিট পর আবার চেষ্টা করুন। |
| forms.server | Something went wrong on our side. Your text is still here — try again in a moment. | আমাদের দিকে সমস্যা হয়েছে। আপনার লেখা রাখা আছে — একটু পরে আবার চেষ্টা করুন। |

---

## S-01 Global shell (header, footer, preferences, search, transitions)
> **v2 (22 Dec 2026, `PRESS-IT.md` §6.1, §4.5, §7) replaces this section where they differ:** Desktop header: the logo of the brand that is on (`BRAND.md`); links Icons, Components, Templates, Palettes, Draw, For agents (Theme Lab moves into Palettes and the footer); right side search, **sound key**, Display menu, one primary key "Add to my agent". **No `বাংলা` link in the header.** Phone header: logo, sound key, search, menu; nothing fixed to the bottom of the screen. Phone menu: the six links as large rows with their animated icons, then "Add to my agent", then display settings folded under one row. Footer: no build number (counts and versions live on `/changelog`); the language link reads "Bangla" in Latin letters. Shuffle/"Try on this site" store under `artui:theme-css:v2`. Copy rows below change in the phase that rebuilds this page (then `pnpm copy:gen`); until then they describe the v1 site.
**Stories:** US-30, US-32, US-53, US-47 · **Features:** F9, F19, F20 · **ADRs:** 01, 03, 04, 05, 17
**Components:** ArtUI `SiteHeader`, `MegaMenu` (desktop "Library"), `MobileNavigationDrawer`, `CommandPalette` (search), `DropdownMenu` (Display menu), `Switch`, `SegmentedControl`, `SiteFooter`, `Toast`; Articon `Search`, `Volume2`/`VolumeX`, `Sun`/`Moon`, `Menu`.
**Header @1440:** 64 px, sticky, surface `--aui-surface` with 1 px bottom border. Left: wordmark "ArtUI" (Fraunces 22 px) + small "by Tarunno" (Instrument Sans 12 px, muted). Centre nav: Icons · Draw · Components · Palettes · Templates · Theme Lab · For agents. Right: search button (shows `⌘K`/`Ctrl K` hint), Display menu, `বাংলা` link (to `/bn`), primary button "Add to my AI agent" → `/agents`.
**Header @390:** 56 px. Left wordmark; right: search icon button, menu button. The drawer holds nav links, the Display controls inline, `বাংলা`, the agent CTA (full width), Support link.
**Display menu:** Sound (Switch, off by default) · Volume (Slider 0–100, shown only when Sound is on) · Motion (SegmentedControl: Auto / Reduce) · Theme (SegmentedControl: Light / Dark / System) · Low-data (Switch; default on for `/bn*`).
**Search (`CommandPalette`):** opens on click, `⌘K`/`Ctrl K`, or `/`. Lazy-loads `search/all.json` (ADR-05) on first open. Groups: Icons (with live icon glyph), Components, Palettes (swatch), Templates, Pages. Max 8 per group, "See all N icons" row → `/icons?q=`. Enter opens; `↑↓` move; `Esc` closes and restores focus.
**Footer @1440:** 4 columns — Library (Icons, Components, Palettes, Templates, Draw), Build (For agents, Docs, CLI, Changelog, GitHub repo), Tarunno (Hire the team, About, Support, Supporters, Requests), Legal (Privacy, Licence, `বাংলা`). Below: `common.made_in_bd`, `common.disclaimer.vendors`, registry version line, sponsor slot area (empty at launch — not rendered).
**Footer @390:** accordion sections (ArtUI `Accordion`), then the three lines.
**View Transitions:** `@view-transition { navigation: auto; }`; named transitions: `icon-glyph` (grid tile → detail hero glyph), `palette-swatch`, `template-thumb`. Disabled in reduced-motion.

| key | en | bn |
|---|---|---|
| shell.nav.icons | Icons | আইকন |
| shell.nav.draw | Draw | এঁকে খুঁজুন |
| shell.nav.components | Components | কম্পোনেন্ট |
| shell.nav.palettes | Palettes | প্যালেট |
| shell.nav.templates | Templates | টেমপ্লেট |
| shell.nav.themelab | Theme Lab | থিম ল্যাব |
| shell.nav.agents | For agents | এজেন্টের জন্য |
| shell.cta.agent | Add to my agent | আমার এজেন্টে যোগ করুন |
| shell.star | Give a star | স্টার দিন |
| shell.star.name | Give a star on GitHub | GitHub-এ স্টার দিন |
| shell.search.button | Search | খুঁজুন |
| shell.search.placeholder | Search icons, components, palettes, templates… | আইকন, কম্পোনেন্ট, প্যালেট, টেমপ্লেট খুঁজুন… |
| shell.search.empty | Nothing matches "{q}". Try a simpler word, or draw it. | "{q}" এর সঙ্গে কিছু মেলেনি। সহজ শব্দ দিন, অথবা এঁকে দেখুন। |
| shell.search.empty.draw | Draw it instead | বরং এঁকে খুঁজুন |
| shell.search.error | Search couldn't load. Check your connection and try again. | সার্চ লোড হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন। |
| shell.display.title | Display | প্রদর্শন |
| shell.display.sound | Sound | শব্দ |
| shell.display.sound.hint | Off by default. Icons and controls make small sounds when you use them. | শুরুতে বন্ধ। চালু করলে আইকন আর বাটন ছোট শব্দ করে। |
| shell.display.volume | Volume | ভলিউম |
| shell.display.motion | Motion | অ্যানিমেশন |
| shell.display.motion.auto | Auto | স্বয়ংক্রিয় |
| shell.display.motion.reduce | Reduce | কমান |
| shell.display.theme | Theme | থিম |
| shell.display.theme.light | Light | লাইট |
| shell.display.theme.dark | Dark | ডার্ক |
| shell.display.theme.system | System | সিস্টেম |
| shell.display.lowdata | Low-data mode | কম ডেটা মোড |
| shell.display.lowdata.hint | Fewer animations and lighter fonts. On by default on Bangla pages. | কম অ্যানিমেশন, হালকা ফন্ট। বাংলা পাতায় শুরু থেকেই চালু। |
| shell.footer.version | Registry {registryVersion} · Articon {articonVersion} · ArtUI {artuiVersion} | রেজিস্ট্রি {registryVersion} · Articon {articonVersion} · ArtUI {artuiVersion} |
| shell.footer.bylinе | ArtUI is a free product by Tarunno. | ArtUI তারুণ্যের একটি ফ্রি প্রোডাক্ট। |

**States:** loading — search shows 6 skeleton rows until the index loads (≤ 300 ms target ⟦MEASURE: search_latency⟧); empty — `shell.search.empty` + "Draw it instead" button (→ `/draw`); error — `shell.search.error` + `common.retry`; success — n/a; offline — search still works if the index was cached by the service worker, else `shell.search.error`; reduced-motion — drawer slides become fades; sound-on — `open`/`close` cues on drawer and palette.
**Acceptance:** AC-S01-1 every page has the header, footer, skip link and one H1. AC-S01-2 `⌘K` opens search on any page and "bell" returns the `bell` icon first. AC-S01-3 Display choices persist across reloads and pages. AC-S01-4 Sound never plays before the user turns it on. AC-S01-5 footer shows the vendor disclaimer and registry version.

---

## S-02 Home `/`
> **v2 (22 Dec 2026, `PRESS-IT.md` §6.2) replaces this section where they differ:** Home is "Press it": one H1 "Press it." from the first paint, a board of icon keys with one yellow "Press me" key on a cobalt floor, then the phone dashboard, a self-drawing sketch-to-icon snap, four sound keys, two templates, and the agent command on a navy floor (design-reference §5). The prompt-vs-copy story, the five command cards, the templates marquee, the style-pack form, the Bangladesh band, the Bangla tea line and the big "Refill my tokens" button leave the home page. **Live numbers** show only when copies and MCP calls have each passed 1,000 (one constant); below that the section is not rendered (this replaces "counters show 0 honestly"). The copy rows below are the v2 words (Home phase, 23 Dec 2026; new Bangla lines await Hisan's proofread). **v2 acceptance** (replaces AC-S02-1..6 below): AC-S02-1 one H1 "Press it." in the HTML from the first paint, the line's counts from the registry, no sideways scroll from 360 to 1440 px, axe 0 serious/critical. AC-S02-2 pressing "Press me" (or any key) lights every key on the board outwards from the pressed key; a returning visitor sees the board lit from the first paint; with reduced motion it lights at once. AC-S02-3 a palette key sets `data-palette` on `<html>`, re-skins the page and announces `home.looks.live` politely; "ArtUI's own" removes it. AC-S02-4 each Copy key copies the exact S-41 command. AC-S02-5 with reduced motion nothing moves on scroll; the dashboard and the sketch show their end states. AC-S02-6 Lighthouse mobile ≥ 90 performance ⟦MEASURE: lighthouse_mobile⟧.
**Stories:** US-01, US-08, US-15, US-19, US-23, US-33, US-37, US-41, US-43 · **Features:** F1, F2, F4, F6, F7, F10, F11, F13, F15 · **Blueprint:** `design-reference.md §4`
Sections in order (all ArtUI components; islands lazy-loaded with `client:visible` except the hero controls `client:idle`):
1. **Hero** — eyebrow, H1, subhead, two CTAs, Shuffle palette control, palette name chip; behind it an **icon field**: 7×4 (1440) / 4×5 (390) grid of real Articon icons at 32 px, muted colour, each animates on hover/focus; arrow keys move focus within the field (roving tabindex), the field has `aria-label="Sample icons"`. Low-data / reduced-motion: static SVG sprite, no animation. Shuffle cycles through all 68 palettes in a random order without repeats; the chip names the palette and links to `/palettes/[slug]`.
2. **Prompt vs. copy story** — ArtUI `StickyStorySection`, 4 steps. Left column "Prompting from scratch", right column "With ArtUI". Step values use the benchmark (S-19). Until measured, the step text is the no-number variant (below). Ends on a live `PricingCard` demo. Reduced motion → the accessible step list, no stickiness.
3. **Draw-to-find teaser** — 280×280 canvas (390: full width, 1:1) + 6 live results; "Open full draw" → `/draw`.
4. **Agent install strip** — 5 cards: Claude Code, Cursor, Codex, VS Code, Any MCP client. Each: client name in text (no logos unless allowed, ADR/LEGAL), one command or button, "Copy". VS Code card shows only after Phase 0 verification; otherwise the generic JSON card replaces it.
5. **Templates marquee** — ArtUI `Marquee` of template thumbnails (WebP 480×300), pauses on hover/focus; static row in reduced-motion and low-data.
6. **Theme Lab teaser** — 3 palette chips + style-pack select + a mini card stack that re-themes live; "Open Theme Lab".
7. **Made in Bangladesh band** — themed `data-palette="dhaka-rickshaw-art"` (dark mode: `monsoon-teal-marigold`); Bangla line large, English below; 8 BD-pack icons; links: `/palettes/group/bangladesh`, `/icons/category/bangladesh`, `/bn`.
8. **Live numbers** — Convex counters: "copies", "installs copied", "MCP calls" (real totals, `NumberTicker` counts once) + "Tokens saved (estimate)" with "How we estimate" link (S-19 §method). Hidden entirely if Convex is unreachable (`common.live.unavailable` small line instead). Cut C-04 removes the tokens card only.
9. **Support band** — "Refill my tokens" button → `/support`, sub-line, Bangla tea line.
10. Footer.
@390: one column; hero H1 40/44 px Fraunces; CTAs stacked full width; icon field sits **below** the CTAs (not behind) to keep LCP text-first. @1440: hero H1 72/76 px, left-aligned in 7 columns; icon field occupies columns 8–12 and extends behind with low opacity (no overlap with text contrast < 4.5:1).

**Hero count rule (PX-057):** the §4.3 copy said "900+ components"; the registry has 926 entries, but 274 are alias names that point to other components. Real components and presets: 652 (665 after v1.1), so the copy says "650+" ⟦ASK: component_count_wording⟧. The number is read from `meta.json` at build; the build fails if the shown floor is higher than the real count.

| key | en | bn |
|---|---|---|
| home.hero.h1 | Press it. | চাপ দিন। |
| home.hero.line | {iconCount} icons that move and make sounds. 650+ components. Free forever. | {iconCount}টি আইকন, যেগুলো নড়ে আর শব্দ করে। ৬৫০+ কম্পোনেন্ট। চিরকাল ফ্রি। |
| home.press | Press me | আমাকে চাপুন |
| home.board.label | Icon keys | আইকনের কি |
| home.board.open | {name}: open its page | {name}: এর পাতা খুলুন |
| home.see | See the icons | আইকনগুলো দেখুন |
| home.send | Send this to my computer | এটা আমার কম্পিউটারে পাঠান |
| home.send.copied | Link copied. Paste it into a message to yourself. | লিংক কপি হয়েছে। নিজেকে একটা মেসেজে পেস্ট করে পাঠান। |
| home.send.fail | Couldn't copy. The address is {url} | কপি করা গেল না। ঠিকানা: {url} |
| home.browse | Browse components | কম্পোনেন্ট দেখুন |
| home.looks.title | Looks like yours. | আপনার মতো দেখতে। |
| home.looks.caption | A dashboard made only of ArtUI components. Press a palette to re-skin the whole page. | শুধু ArtUI কম্পোনেন্ট দিয়ে বানানো একটা ড্যাশবোর্ড। একটা প্যালেট চাপুন, পুরো পাতার রং বদলে যাবে। |
| home.looks.palettes | Palettes | প্যালেট |
| home.looks.site | ArtUI's own | ArtUI-এর নিজের |
| home.looks.all | All {n} | সব {n}টি |
| home.looks.live | Now showing {paletteName} | এখন দেখাচ্ছে {paletteName} |
| home.draw.title | Draw something terrible. | যা-তা কিছু আঁকুন। |
| home.draw.cta | Draw your own | নিজে আঁকুন |
| home.draw.sample | A rocket, drawn badly, snapping into the {name} icon | যেমন-তেমন করে আঁকা একটা রকেট, যা {name} আইকনে বদলে যায় |
| home.draw.again | Snap it again | আবার দেখুন |
| home.draw.sampleNote | Matches for a sample rocket. Draw on the pad to find yours. | একটা নমুনা রকেটের মিল। নিজেরটা খুঁজতে প্যাডে আঁকুন। |
| home.draw.yours | Matches for your drawing | আপনার আঁকার মিল |
| home.draw.error | Shapes couldn't load. Check your connection and reload. | আকারগুলো লোড হয়নি। ইন্টারনেট দেখে রিলোড করুন। |
| home.draw.worker | Your browser blocked the matching engine. | আপনার ব্রাউজার ম্যাচিং ইঞ্জিন চালাতে দেয়নি। |
| home.sound.title | Every icon has a sound. | প্রতিটি আইকনের নিজের শব্দ আছে। |
| home.sound.ask | Turn sound on? | শব্দ চালু করবেন? |
| home.sound.yes | Turn it on | চালু করুন |
| home.sound.no | Not now | এখন না |
| home.templates.title | Whole pages, ready to ship | পুরো পাতা, ব্যবহারের জন্য তৈরি |
| home.templates.cta | See all {n} templates | সব {n}টি টেমপ্লেট দেখুন |
| home.agent.title | Tell your AI agent. | আপনার AI এজেন্টকে বলুন। |
| home.agent.clients | Choose your agent | এজেন্ট বাছুন |
| home.agent.generic | Any MCP client | যেকোনো MCP ক্লায়েন্ট |
| home.agent.more | All install options | সব ইনস্টল অপশন |
| home.live.title | Real numbers, counted live | আসল সংখ্যা, লাইভ গোনা |
| home.live.copies | copies | কপি |
| home.live.installs | install commands copied | ইনস্টল কমান্ড কপি |
| home.live.mcp | MCP tool calls | MCP টুল কল |
| home.end | Handcrafted once. Free forever. One command away. | একবার হাতে বানানো। চিরকাল ফ্রি। মাত্র এক কমান্ড দূরে। |
| home.support | Support ArtUI | ArtUI-কে সমর্থন করুন |

**Hero copy rule:** `home.hero.sub.measured` and `home.story.s4.left.measured` are used **only** when `apps/web/src/content/benchmark.json` has `status: "measured"` (S-19); otherwise the `.unmeasured` keys. If the benchmark page is cut (C-05), H1 switches to `home.hero.h1.alt` (PX-053, BRAND-VOICE §1.2).
**States:** loading — live numbers show skeleton figures; draw teaser shows the canvas immediately and "Loading shapes…" (`draw.loading`) until features load. empty — counters show "0" honestly (no hiding small numbers). error — Convex unreachable → live section collapses to `common.live.unavailable`; draw feature load fails → `draw.error.features`. success — copy toasts. offline — `common.offline.banner`; counters hidden; shuffle still works. reduced-motion — static icon field, no sticky story, marquee static, NumberTicker shows the final value. sound-on — icon field plays each icon's sound on hover/focus (debounced 120 ms; max 1 sound at a time).
**Performance:** LCP element = H1 text; hero JS ≤ 35 KB gzip; total page JS ≤ 120 KB gzip after all islands (ADR-01) ⟦MEASURE: page_js_kb⟧.
**Acceptance:** AC-S02-1 hero shows no unmeasured number. AC-S02-2 Shuffle changes `data-palette` on `<html>` and announces `home.hero.shuffle.live` politely. AC-S02-3 drawing a bell in the teaser shows `bell` in the 6 results ⟦MEASURE: draw_top5⟧. AC-S02-4 each agent card copy button copies the exact command from S-41. AC-S02-5 with reduced motion on, nothing moves on scroll. AC-S02-6 Lighthouse mobile ≥ 90 performance ⟦MEASURE: lighthouse_mobile⟧.

---

## S-03 Icons index `/icons`
> **v2 (22 Dec 2026, `PRESS-IT.md` §6.6) replaces this section where they differ:** The index is a keyboard you scroll (4 keys per row on phones, 10–12 on desktop), opening with about 60 well-loved icons, then the full list by category. Tap plays the icon and opens a small sheet (name, variants, Copy, "Open page"). One slim sticky row: search and a single "Style" key (variant, size, stroke, colour). Search placeholder "Search 597 icons" (count from the registry); typing Bangla still finds icons. Icons load in lazy packs. The copy rows below are the v2 page's (Polish Phase 6, 23 Dec 2026): `icons.filters`, `icons.categories` and the `icons.animate*` rows are no longer shown; every icon is in the HTML once (the loved ones first, then each under its first category), so the v1 windowing and skeleton tiles are gone.
**Stories:** US-01, US-02, US-03, US-04, US-29, US-32 · **Features:** F1, F8, F9
**Layout @1440:** H1 + count line; left rail (240 px) with category list (24, counts) and filters; main: control bar (search input, Variant `SegmentedControl` outline/solid/duotone/tonal/glass, Size `Slider` 16–64 step 4 default 32, Stroke `Slider` 1–3 step 0.25 default 2 (outline/duotone only), Colour picker: "Theme" / custom hex, Animate on `Select` hover/click/off), then a virtualised grid of tiles (tile 112×112, icon + name). **@390:** H1, search, a "Filters" button opening a `BottomSheet` with all controls + categories; grid 4 columns of 84×96 tiles.
**Grid:** renders the first 96 tiles in HTML (SEO + no-JS), virtualises the rest (`content-visibility: auto` + windowing island) ⟦MEASURE: icons_grid_longtask⟧ ≤ 50 ms long tasks. Tile = link to `/icons/[name]` plus a hover "Copy" mini-button (copies the React import line). Keyboard: grid is a list of links; `Tab` reaches each; the copy mini-button is reachable via `Tab` after its link.
**URL state:** `?q=`, `?variant=`, `?category=` mirror controls (shareable). Controls persist in `sessionStorage` per tab.

| key | en | bn |
|---|---|---|
| icons.h1 | Animated icons | অ্যানিমেটেড আইকন |
| icons.count | {n} hand-drawn icons in 5 variants. Press one to play it. | {n}টি হাতে আঁকা আইকন, ৫টি ভ্যারিয়েন্টে। চালাতে যেকোনোটি চাপুন। |
| icons.search.placeholder | Search {iconCount} icons | ইংরেজি বা বাংলায় আইকন খুঁজুন |
| icons.filters | Filters | ফিল্টার |
| icons.variant | Variant | ভ্যারিয়েন্ট |
| icons.size | Size | সাইজ |
| icons.stroke | Stroke | স্ট্রোক |
| icons.colour | Colour | রং |
| icons.colour.theme | Theme colour | থিমের রং |
| icons.animate | Animate on | কখন নড়বে |
| icons.animate.hover | Hover and focus | হোভার ও ফোকাসে |
| icons.animate.click | Click | ক্লিকে |
| icons.animate.off | Off | বন্ধ |
| icons.all | All icons | সব আইকন |
| icons.results | {n} results for "{q}" | "{q}" এর জন্য {n}টি ফল |
| icons.empty | No icon matches "{q}" yet. | "{q}" এর সঙ্গে মেলে এমন আইকন এখনো নেই। |
| icons.empty.draw | Try drawing it | এঁকে দেখুন |
| icons.empty.request | Request this icon | এই আইকনটি চান |
| icons.tile.copy | Copy React import | React ইমপোর্ট কপি করুন |
| icons.stroke.na | Stroke width applies to outline and duotone only. | স্ট্রোক শুধু আউটলাইন আর ডুয়োটোনে কাজ করে। |
| icons.loved | Most loved | সবচেয়ে প্রিয় |
| icons.style | Style | স্টাইল |
| icons.style.title | Icon style | আইকনের স্টাইল |
| icons.style.done | Done | হয়ে গেছে |
| icons.seeall | See all {n} | সব {n}টি দেখুন |
| icons.seeall.label | See all {n} {category} icons | সব {n}টি {category} আইকন দেখুন |
| icons.jump | Jump to a category | কোনো ক্যাটাগরিতে যান |
| icons.sheet.open | Open page | পেজ খুলুন |
| icons.sheet.close | Close | বন্ধ করুন |

**States:** loading — first 96 tiles are static HTML; the rest skeleton tiles until the island mounts. empty — `icons.empty` + buttons "Try drawing it" (`/draw`) and "Request this icon" (`/requests?type=icon&q=`). error — island fails → static first 96 remain + "See every icon by category" links. success — copy toast. offline — works fully once loaded (grid data cached). reduced-motion — icons don't animate on hover; click shows the end pose instantly. sound-on — hover/focus sound per icon; at most one sound per 120 ms.
**Acceptance:** AC-S03-1 search "টাকা" puts `taka-sign` in the top 5. AC-S03-2 changing variant re-renders all visible tiles in ≤ 100 ms. AC-S03-3 `?q=bell&variant=solid` opens pre-filtered. AC-S03-4 grid has no horizontal overflow at 320 px.
**Acceptance (v2, PRESS-IT §6.6):** AC-S03-5 every icon is a key in the HTML of `/icons` exactly once, about 60 loved ones first; 4 keys a row at 390 px, 10 to 12 at 1440 px. AC-S03-6 a press plays the icon and opens the sheet with its name, five variants, Copy (the React import line) and "Open page"; Escape closes it and returns to the key; without JS the key is a link to the icon's page. AC-S03-7 the sticky row is search and one Style key (variant, size, stroke, colour), kept in this tab across the icon pages. AC-S03-8 a category with no icons is in no list, menu or sitemap; its page stays, `noindex`. AC-S03-9 the animations load in packs (one per index section), never one file per icon.

---

## S-04 Icon category `/icons/category/[slug]` (24)
> **v2 (22 Dec 2026, `PRESS-IT.md` §6.6) replaces this section where they differ:** A category with 0 icons ("Bangladesh & South Asia" today) is hidden from every menu, list and sitemap until it has icons; its URL stays, `noindex`. Copy rows below change in the phase that rebuilds this page (then `pnpm copy:gen`); until then they describe the v1 site.
**Stories:** US-02, US-49 · **Features:** F1, F24
Same layout as S-03 with the category pre-selected, H1 = category title, an intro paragraph (generated from category title + 3 example icon names + count, ≤ 160 chars), breadcrumbs (Icons › {category}), and "Related categories" (3 with most shared icons). All icons of the category are in the HTML (largest category: 103 + BD multi-membership).

| key | en | bn |
|---|---|---|
| iconcat.h1 | {category} icons | {category} আইকন |
| iconcat.intro | {count} animated {category} icons, including {a}, {b} and {c}. Free for any project, with React, SVG and agent-ready code. | {count}টি অ্যানিমেটেড {category} আইকন, যেমন {a}, {b} আর {c}। যেকোনো প্রজেক্টে ফ্রি, React, SVG আর এজেন্ট-রেডি কোডসহ। |
| iconcat.related | Related categories | সম্পর্কিত ক্যাটাগরি |

**Bangladesh category** (`/icons/category/bangladesh`): adds a note `iconcat.bd.note` — "Religious and national symbols are drawn with equal care and only calm motion." / "ধর্মীয় ও জাতীয় প্রতীকগুলো সমান যত্নে আঁকা, আর শুধু শান্ত অ্যানিমেশন।"
**States:** as S-03. **Acceptance:** AC-S04-1 each of 24 pages has a unique title/description/H1. AC-S04-2 breadcrumbs JSON-LD validates.

---

## S-05 Icon detail `/icons/[name]` (617)
> **v2 (22 Dec 2026, `PRESS-IT.md` §6.6) replaces this section where they differ:** The icon is one huge key (280 px phone, ~480 px desktop); press it to play (sound if on). Five variants are five keys. Size, stroke and colour wrap, never scroll sideways. Copy and Download directly below. **The "Also found by" line is removed** (Bangla keywords stay in the search data). Motion and accessibility facts are folded. Copy rows below change in the phase that rebuilds this page (then `pnpm copy:gen`); until then they describe the v1 site.
**Stories:** US-03, US-04, US-05, US-06, US-07, US-29, US-31 · **Features:** F1, F8, F20
**Layout @1440:** breadcrumbs; two columns. Left (5 cols): large preview 240×240 on a checker-free surface, "Play" button, variant switcher (5), size/stroke/colour controls (same as S-03), Sound preview button (`icon.sound.preview`, plays once even when global Sound is off, because it is an explicit user action; label says so). Right (7 cols): H1 (display name), description (Articon v1.1 `description`), tags as chips (link to `/icons?q=tag`), Bangla keywords line, then **Copy tabs**: React · JSX · SVG · HTML (web component) · Vue · Agent prompt; each with code block + Copy; "Download SVG" button (current variant); "Install" line `npm i @tarunno/articon`. Below: **Motion & sound** spec table (trigger, duration ms, animated parts, voice, reduced-motion behaviour), **Accessibility** note (decorative by default; `label` prop to name it; suggested label), **Related icons** (8: same family first, then shared categories), **Used in templates** (template thumbnails that import it; hidden if none), **Variants strip** (5 static SVGs).
**@390:** preview 200×200 full width, controls in a horizontal scroller, copy tabs become a `Select` + code block, sections stack.
**Copy formats (exact templates):**
- React: `import { {Component} } from '@tarunno/articon/react';\n\n<{Component} variant="{variant}" size={{size}} animate="hover" />`
- JSX (inline SVG, static): the variant SVG with `className` instead of `class`.
- SVG: the static SVG file contents (`currentColor`).
- HTML: `<script type="module" src="https://cdn.jsdelivr.net/npm/@tarunno/articon@{version}/dist/element.js"></script>\n<articon-icon name="{name}" variant="{variant}" animate="hover"></articon-icon>` (verify the element entry file name after Articon packaging, Phase 2).
- Vue: `<articon-icon name="{name}" variant="{variant}" animate="hover" />` with a one-line note to register the element.
- Agent prompt: `Use the Articon icon "{name}" ({displayName}) from @tarunno/articon. React: import { {Component} } from '@tarunno/articon/react'. Variant: {variant}. It animates on hover/focus ({durationMs} ms, parts: {animatedParts}); respect prefers-reduced-motion (built in). If it's decorative, leave label unset; otherwise pass label="{suggestedLabel}". Docs: https://artui.tarunno.tech/icons/{name}`

| key | en | bn |
|---|---|---|
| icon.play | Play animation | অ্যানিমেশন চালান |
| icon.sound.preview | Preview sound | শব্দ শুনুন |
| icon.sound.preview.hint | Plays once, even with Sound off. | Sound বন্ধ থাকলেও একবার বাজবে। |
| icon.copy.react | React | React |
| icon.copy.jsx | JSX | JSX |
| icon.copy.svg | SVG | SVG |
| icon.copy.html | HTML | HTML |
| icon.copy.vue | Vue | Vue |
| icon.copy.agent | Agent prompt | এজেন্ট প্রম্পট |
| icon.copy.button | Copy | কপি |
| icon.download.svg | Download SVG | SVG ডাউনলোড |
| icon.install | Install | ইনস্টল |
| icon.motion.title | Motion and sound | মোশন ও শব্দ |
| icon.motion.trigger | Trigger | কখন চলে |
| icon.motion.duration | Duration | সময় |
| icon.motion.parts | Moving parts | নড়ে যে অংশগুলো |
| icon.motion.voice | Sound voice | শব্দের ধরন |
| icon.motion.reduced | Reduced motion | রিডিউসড মোশনে |
| icon.motion.reduced.value | Shows the final pose instantly. | সঙ্গে সঙ্গে শেষ অবস্থা দেখায়। |
| icon.a11y.title | Accessibility | অ্যাক্সেসিবিলিটি |
| icon.a11y.body | Decorative by default (hidden from screen readers). Pass label="{suggestedLabel}" when the icon carries meaning on its own. | শুরুতে এটি সাজসজ্জা (স্ক্রিন রিডার এড়িয়ে যায়)। আইকন নিজেই অর্থ বহন করলে label="{suggestedLabel}" দিন। |
| icon.related | Related icons | সম্পর্কিত আইকন |
| icon.usedin | Used in templates | যে টেমপ্লেটে আছে |
| icon.variants | All variants | সব ভ্যারিয়েন্ট |
| icon.bn.keywords | Also found by: {keywordsBn} | এই শব্দেও পাবেন: {keywordsBn} |

**States:** loading — static HTML complete; controls island hydrates on idle. empty — "Used in templates" hidden when none; tags row hidden if no tags (should not happen after v1.1). error — clipboard failure → `common.copy.fail`; download failure → `icon.download.fail` "Download didn't start. Right-click the preview and save it, or copy the SVG." / "ডাউনলোড শুরু হয়নি। প্রিভিউতে রাইট-ক্লিক করে সেভ করুন, অথবা SVG কপি করুন।". success — toast; copy event counted (S-39). offline — page works; counter events queue in `localStorage` and flush later (S-31). reduced-motion — Play shows end pose with a 150 ms opacity fade only. sound-on — hover/focus plays the icon's voice.
**SEO:** title `{displayName} animated icon — free SVG & React | ArtUI`; description = icon description (≤ 155) else generated; JSON-LD `ImageObject` + `SoftwareSourceCode` + `BreadcrumbList` (S-36). OG image per icon (ADR-11).
**Acceptance:** AC-S05-1 each Copy tab copies exactly the template above with real values. AC-S05-2 Download SVG saves `{name}-{variant}.svg` byte-equal to the package file. AC-S05-3 `/icons/bdt` 301 → `/icons/taka-sign`. AC-S05-4 a copy increments the icon's counter within 30 s (batched).

---

## S-06 Draw to find `/draw`
> **v2 (22 Dec 2026, `PRESS-IT.md` §6.3) replaces this section where they differ:** `/draw` is a second home page in its own look (graph paper, pink pencil). Phone, all in the first screen: the dare ("Draw a fish. Badly." + a key for another word), the pad `min(100vw - 32px, 44svh)`, matches **directly under the pad** updating while drawing (best large, the rest to swipe), tools in one row. Desktop: pad left up to 640 px, matches right in 4 × 3 with the best large. **The snap** after 900 ms still: sketch fades to a quarter, the icon draws itself over it in fat glossy lines, a flat colour floods the pad. After the snap: "Get this icon", "Draw another", "Share my drawing" (a 1080 × 1350 picture made on the device, native share with a file, plus a long-press image and Download; nothing uploaded). The "share this sketch to improve matching" tick box stays separate, unticked, reworded. Dares: ~40 tested names; `/draw?dare=rocket`. Text search and "Request this icon" go below. The copy rows below are the v2 page's (Polish Phase 3, 22 Dec 2026); `draw.h1` and `draw.hint` stay as the page title and description, the visible H1 is the dare. Dares: `packages/registry/src/draw-dares.ts`, checked by `pnpm draw:dares`.
**Stories:** US-08, US-09, US-10, US-11, US-54 · **Feature:** F2 · **ADR:** 06 · **Pipeline:** S-35.3
**Layout @1440:** H1 + one-line hint; two columns. Left: canvas 480×480 (CSS px; backing store × devicePixelRatio), toolbar below (Undo, Clear, stroke-width toggle Thin/Bold), "Share this sketch to improve matching" opt-in checkbox (unchecked) + "Send sketch" button (visible only when checked). Right: results grid 4×3 (top 12), each tile: icon at 48 px, name, similarity bar + percentage, link to detail; above results: "Searching by text instead?" input (text alternative, WCAG 2.5.7).
**@390:** canvas full width (square, max 358 px), toolbar sticky under it, results 3×4 below; text alternative input above the canvas.
**Input:** Pointer Events (mouse, touch, pen); `touch-action: none` on the canvas only; strokes stored as arrays of points (no pixels); undo = pop last stroke; clear = empty. Matching runs in a Web Worker on each stroke end and every 150 ms while drawing (throttled), with the latest request cancelling earlier ones. Debounce disabled under 3 points.
**Scores:** similarity `0–100%` = `round(100 × (1 − d / dMax))` where `d` is the combined distance (S-35.3) and `dMax` the 99th-percentile distance on the eval set; the bar is labelled "match" not "accuracy".
**Offline:** the service worker (`/sw.js`, scope `/draw`) precaches the page, the worker script, `draw/features.bin` and `draw/names.json` keyed by `registryVersion`; after first load the page works without network.
**Privacy:** sketches never leave the device unless the person ticks the opt-in and presses "Send sketch" (Turnstile + mutation `sketches.submit`, S-31).
**Accessibility:** canvas has `role="img"` with `aria-label` `draw.canvas.label`; results list is an `aria-live="polite"` region announcing "{n} matches, top: {name}"; the text alternative gives full function without drawing; Undo `⌘Z`/`Ctrl Z`, Clear `Shift+Delete`.

| key | en | bn |
|---|---|---|
| draw.h1 | Draw an icon to find it | আইকন এঁকে খুঁজে নিন |
| draw.hint | Sketch roughly — a few lines are enough. Matches update while you draw. | মোটামুটি আঁকুন — কয়েকটা রেখাই যথেষ্ট। আঁকার সঙ্গে সঙ্গে মিল বদলাবে। |
| draw.canvas.label | Drawing area. Draw with mouse, finger or stylus. | আঁকার জায়গা। মাউস, আঙুল বা স্টাইলাস দিয়ে আঁকুন। |
| draw.undo | Undo | আগের ধাপে |
| draw.clear | Clear | মুছুন |
| draw.stroke.thin | Thin | পাতলা |
| draw.stroke.bold | Bold | মোটা |
| draw.text.label | Searching by text instead? | লিখে খুঁজবেন? |
| draw.results.title | Best matches | সবচেয়ে কাছের মিল |
| draw.results.match | {pct}% match | {pct}% মিল |
| draw.empty | Start drawing — your matches will appear here. | আঁকা শুরু করুন — মিলগুলো এখানে দেখাবে। |
| draw.weak | These are loose matches. Add a detail, or search by name. | মিলগুলো খুব কাছের নয়। আরেকটু আঁকুন, অথবা নাম দিয়ে খুঁজুন। |
| draw.none | None of these? | এগুলোর কোনোটা নয়? |
| draw.request | Request this icon | এই আইকনটি চান |
| draw.loading | Loading shapes… | আকারগুলো লোড হচ্ছে… |
| draw.error.features | Shapes couldn't load. Check your connection and reload — or search by text above. | আকারগুলো লোড হয়নি। ইন্টারনেট দেখে রিলোড করুন — অথবা ওপরে লিখে খুঁজুন। |
| draw.error.worker | Your browser blocked the matching engine. Search by text above instead. | আপনার ব্রাউজার ম্যাচিং ইঞ্জিন চালাতে দেয়নি। ওপরে লিখে খুঁজুন। |
| draw.offline.ready | Ready offline. Drawing works without internet now. | অফলাইনে তৈরি। এখন ইন্টারনেট ছাড়াও আঁকা চলবে। |
| draw.share.optin | Help improve matching: send this sketch to ArtUI (stored without your name) | ম্যাচিং উন্নত করতে সাহায্য করুন: আঁকাটি ArtUI-তে পাঠান (আপনার নাম ছাড়া রাখা হবে) |
| draw.share.send | Send sketch | আঁকাটি পাঠান |
| draw.share.done | Thanks — sketch received. | ধন্যবাদ — আঁকাটি পেয়েছি। |
| draw.share.empty | Draw something first, then send it. | আগে কিছু আঁকুন, তারপর পাঠান। |
| draw.dare | Draw a {word}. Badly. | একটা {word} আঁকুন। যেমন-তেমন করে। |
| draw.dare.an | Draw an {word}. Badly. | একটা {word} আঁকুন। যেমন-তেমন করে। |
| draw.dare.another | Another word | আরেকটা শব্দ |
| draw.best | Best match | সবচেয়ে কাছের মিল |
| draw.snap.get | Get this icon | আইকনটি নিন |
| draw.snap.again | Draw another | আরেকটা আঁকুন |
| draw.snap.share | Share my drawing | আমার আঁকা শেয়ার করুন |
| draw.snap.live | Found it: {name} | পাওয়া গেছে: {name} |
| draw.picture.title | Your picture | আপনার ছবি |
| draw.picture.drew | I drew this. | এটা আমি এঁকেছি। |
| draw.picture.found | ArtUI found this. | ArtUI এটা খুঁজে দিয়েছে। |
| draw.picture.alt | Your drawing next to the {name} icon ArtUI found | আপনার আঁকা, পাশে ArtUI-এর খুঁজে পাওয়া {name} আইকন |
| draw.picture.hold | Press and hold the picture to save it, or download it. | ছবিটি সেভ করতে চেপে ধরুন, অথবা ডাউনলোড করুন। |
| draw.picture.local | Made on your device. Nothing is uploaded. | ছবিটি আপনার ডিভাইসেই তৈরি। কিছুই আপলোড হয় না। |
| draw.picture.share | Share | শেয়ার |
| draw.picture.download | Download | ডাউনলোড |
| draw.more | Can't draw it? | আঁকতে পারছেন না? |
| draw.nojs | Drawing needs JavaScript. Every icon is also listed by name: | আঁকতে JavaScript লাগে। সব আইকন নাম ধরেও দেখা যায়: |
| draw.nojs.link | Browse the icons | আইকনগুলো দেখুন |
| draw.picture.close | Close | বন্ধ করুন |

**States:** loading — `draw.loading` over results until features arrive (target ≤ 1 s on 4G) ⟦MEASURE: draw_features_size⟧. empty — `draw.empty`. error — `draw.error.features` / `draw.error.worker`. success — results + live announcement; if the best score < 35%, show `draw.weak` above results. offline — after first load, toast `draw.offline.ready` once; share button disabled with `forms.offline`. reduced-motion — result tiles appear without fade; icons static. sound-on — `select` cue when results first appear per drawing (not per update).
**Performance:** match latency p95 ≤ 200 ms on a mid-range Android ⟦MEASURE: draw_latency_p95⟧; main-thread work per update ≤ 16 ms ⟦MEASURE: draw_main_thread⟧.
**Acceptance:** AC-S06-1 drawing a circle with a vertical line through it returns at least one icon from the `clock`/`circle`/`target` family in top 12. AC-S06-2 eval script reports top-5 accuracy on Hisan's 50-sketch set ⟦MEASURE: draw_top5⟧ and the number is printed on `/docs/icons#draw` with the date. AC-S06-3 airplane mode after first visit: drawing still returns results. AC-S06-4 no network request contains stroke data unless "Send sketch" was pressed. AC-S06-5 text alternative returns the same icons as global search.

---

## S-07 Components index `/components`
> **v2 (22 Dec 2026, `PRESS-IT.md` §6.4) replaces this section where they differ:** `/components` is a shop window: a search field, eight shelf names, then eight shelves of six hand-picked tiles (48), Dashboards first, page structure last; picks in one small data file. Shelves group the 18 categories (Dashboards, AI and chat, Shop and accounts, Forms and buttons, Menus and pop-ups, Content and media, Industry packs, Messages and layout), built from the registry. "See all" → `/components/group/<slug>` (every item under its category headings, static HTML, lazy pictures, `content-visibility: auto`, no pagination). `/components/all` is a plain A–Z text list. A tile is a picture, a name and its variant chips: no description, no status badge. Presets are chips on their parent tile (presets whose parent is not in the catalogue stay their own tiles); search finds every preset. One number everywhere: "650+ components". Pictures at the component's natural width, tile heights 160/240/360, never cropped. Phone: sticky sideways shelf row, one tile per row. Desktop: four columns, shelf names in a left column without its own scroll bar. The filter sheet goes; "Only behaviour-tested" is a small switch on group pages. Copy rows below change in the phase that rebuilds this page (then `pnpm copy:gen`); until then they describe the v1 site.
**Stories:** US-12, US-13, US-14, US-32 · **Features:** F3, F9
**Layout @1440:** H1, count line, search input, kind filter (`SegmentedControl` All / Components / Presets), status filter (`Checkbox` "Only behaviour-tested"), category rail (18 with counts). Main: sections per category, each a grid of cards (live mini-preview rendered as a static screenshot WebP 320×200 generated at build, name, one-line description, status badge). **@390:** search + "Filters" BottomSheet; one-column card list with 160 px thumbnails.
**Status badges (honest, PX-027):** `Tested` (behaviour tests pass in CI) · `Documented` · `Implemented` — values from the registry, never edited by hand.

| key | en | bn |
|---|---|---|
| comps.h1 | UI components | UI কম্পোনেন্ট |
| comps.count | 650+ components, each themed by one config. Press one to open it. | ৬৫০+ কম্পোনেন্ট, প্রতিটি একটি কনফিগে থিম করা। যেকোনোটি চাপলে খুলবে। |
| comps.search.placeholder | Search components | কম্পোনেন্ট খুঁজুন |
| comps.tested.only | Only behaviour-tested | শুধু টেস্ট করা |
| comps.empty | No component called "{q}". Try a shorter word or a category. | "{q}" নামে কোনো কম্পোনেন্ট নেই। ছোট শব্দ বা ক্যাটাগরি দিয়ে চেষ্টা করুন। |
| comps.empty.request | Request this component | এই কম্পোনেন্টটি চান |
| comps.az | Every component, A to Z | সব কম্পোনেন্ট, A থেকে Z |
| comps.az.intro | Every component and preset by name. Each one opens its own page. | প্রতিটি কম্পোনেন্ট আর প্রিসেট, নাম ধরে। প্রতিটি নিজের পেজ খোলে। |
| comps.shelves | Groups | গ্রুপ |
| shelf.dashboards | Dashboards | ড্যাশবোর্ড |
| shelf.ai-and-chat | AI and chat | AI আর চ্যাট |
| shelf.shop-and-accounts | Shop and accounts | শপ আর অ্যাকাউন্ট |
| shelf.forms-and-buttons | Forms and buttons | ফর্ম আর বাটন |
| shelf.menus-and-pop-ups | Menus and pop-ups | মেনু আর পপ-আপ |
| shelf.content-and-media | Content and media | কনটেন্ট আর মিডিয়া |
| shelf.industry-packs | Industry packs | ইন্ডাস্ট্রি প্যাক |
| shelf.messages-and-layout | Messages and layout | মেসেজ আর লেআউট |
| comps.seeall | See all | সব দেখুন |
| comps.seeall.label | See all {shelf} components | {shelf}-এর সব কম্পোনেন্ট দেখুন |
| comps.variants | Variants of {Name} | {Name}-এর ভ্যারিয়েন্ট |
| comps.chips.more | +{n} | +{n} |
| comps.chips.more.label | {n} more variants of {Name} | {Name}-এর আরও {n}টি ভ্যারিয়েন্ট |
| comps.search.found | {n} found | {n}টি পাওয়া গেছে |
| comps.live.frame | The Dashboards shelf, live | ড্যাশবোর্ড তাক, লাইভ |

**States:** loading — static HTML; filters island hydrates on idle. empty — `comps.empty` + request link (`/requests?type=component&q=`). error — island fails → full static list still navigable. success — n/a. offline — works if cached. reduced-motion — n/a (thumbnails static). sound-on — n/a.
**Acceptance:** AC-S07-1 counts equal registry counts. AC-S07-2 "Only behaviour-tested" shows exactly the items with `status: tested|documented` and `checks.behaviour: true`.
**Acceptance (v2, PRESS-IT §6.4):** AC-S07-1 the one "650+" number never exceeds the registry count; eight shelves of six tiles, each with "See all". AC-S07-2 on a group page "Only behaviour-tested" leaves exactly the tested items (tiles, and the tested variant chips; a tile stays while one of its variants is tested), kept in the address as `?tested=1`. AC-S07-3 the eight group pages hold every catalogue item exactly once, as a tile or a variant chip; `/components/all` links every component page. AC-S07-4 no shop-window picture is cut, stretched or scaled up. AC-S07-5 the Dashboards shelf goes live in one shared frame on a wide fine-pointer screen only, never with reduced motion, low data or without JS.

---

## S-08 Component detail `/components/[name]` (665 expected)
> **v2 (22 Dec 2026, `PRESS-IT.md` §6.5) replaces this section where they differ:** First screen desktop: a large stage (7 columns) with palette keys, light/dark and phone/desktop width; right (5 columns): name, one real sentence, **one** install line, the code, Copy. Phone: name, stage, palette keys, install line and code. No grey block while loading: the static picture at the exact size, then the live demo on the same pixels. Variants as chips that change the stage. Props in one table with a description each; one folded section for keyboard, screen reader, motion and sound notes (tested-or-not is one line there; the status badge leaves the header). One CSS import (`import '@tarunno/artui/styles.css';`), the separate files under "Smaller bundle". No filler sentences ("X is a component in the Y category"): a true sentence for the shop-window and Dashboards components, otherwise none. Copy rows below change in the phase that rebuilds this page (then `pnpm copy:gen`); until then they describe the v1 site.
**URL rule (PX-059):** `[name]` is the kebab-case of the registry name (`DatePicker` → `/components/date-picker`, `CODNotice` → `/components/cod-notice`); the registry `name` stays PascalCase in code, JSON and MCP. `get_component`, the CLI and `/r/{name}.json` accept either form. A build check fails if two names map to the same slug.
**Stories:** US-12, US-13, US-14, US-50 · **Features:** F3, F25 · **Data:** `dist/docs/<Name>.json` + `r/<name>.json` via the registry (S-34)
**Layout @1440:** breadcrumbs (Components › {category} › {Name}); H1; description; status badge + "Preset of {Base}" chip for presets; **Live demo** panel (ArtUI component mounted as an island `client:visible`, inside a `ThemeProvider` that follows the site theme; toolbar: palette `Select` (68), mode toggle, style-pack `Select` (15), "Reset"); **States playground** (`Tabs` listing the item's `states` from the manifest; each tab renders the demo in that state); **Install** (`Tabs`: Package · Copy source · shadcn · CLI — commands below); **Props** table (name, type, default, description, required); **Anatomy** list; **Keyboard** table; **ARIA** notes; **Motion** (personality used, reduced-motion behaviour); **Sound** (cues used, "off by default"); **Related** (same family). Presets show the base component's props plus the preset's fixed values.
**@390:** demo full width (min-height 240 px), toolbar collapses into a "Theme" `Popover`; install tabs become a `Select`; tables become stacked definition lists.
**Install commands (exact):**
- Package: `npm i @tarunno/artui` then `import { {Name} } from '@tarunno/artui';` and `import '@tarunno/artui/styles/{family}.css';` (family file name from docs JSON).
- Copy source: button "Copy source" copies the item's source files concatenated with file headers; "Download files" zips them client-side (fflate, lazy).
- shadcn: `npx shadcn@latest add https://artui.tarunno.tech/r/{name}.json`
- CLI: `npx @tarunno/artui-cli add {name}`
- Agent: `Ask your agent: "Use the ArtUI component {Name} (get_component name={name})."` with a link to `/agents`.

| key | en | bn |
|---|---|---|
| comp.demo | Live demo | লাইভ ডেমো |
| comp.install | Install | ইনস্টল |
| comp.install.package | Package | প্যাকেজ |
| comp.install.source | Copy source | সোর্স কপি |
| comp.install.source.download | Download files | ফাইল ডাউনলোড |
| comp.install.shadcn | shadcn | shadcn |
| comp.install.cli | CLI | CLI |
| comp.props | Props | প্রপস |
| comp.props.name | Name | নাম |
| comp.props.type | Type | টাইপ |
| comp.props.default | Default | ডিফল্ট |
| comp.props.required | Required | আবশ্যক |
| comp.anatomy | Anatomy | গঠন |
| comp.keyboard | Keyboard | কিবোর্ড |
| comp.aria | Screen readers | স্ক্রিন রিডার |
| comp.motion | Motion | মোশন |
| comp.motion.reduced | With reduced motion: {reducedBehaviour} | রিডিউসড মোশনে: {reducedBehaviour} |
| comp.sound | Sound | শব্দ |
| comp.sound.body | Uses the {cues} cue(s). Silent unless the user turns sound on. | {cues} শব্দ ব্যবহার করে। ব্যবহারকারী চালু না করলে চুপ থাকে। |
| comp.preset.of | Preset of {Base} | {Base}-এর প্রিসেট |
| comp.related | Related components | সম্পর্কিত কম্পোনেন্ট |
| comp.demo.error | This demo couldn't start. The code and docs below are still correct. | ডেমোটি চালু হয়নি। নিচের কোড আর ডক ঠিক আছে। |
| comp.docs.missing | Detailed props for this item are coming in a later release. The source and install commands work today. | এই আইটেমের বিস্তারিত প্রপস পরের রিলিজে আসবে। সোর্স আর ইনস্টল কমান্ড আজই কাজ করে। |
| comp.stage | Try it | চেষ্টা করুন |
| comp.stage.width | Width | প্রস্থ |
| comp.stage.phone | Phone | ফোন |
| comp.stage.desktop | Desktop | ডেস্কটপ |
| comp.variants | Variants | ভ্যারিয়েন্ট |
| comp.code.label | Install and import | ইনস্টল আর ইমপোর্ট |
| comp.code.copy | Copy | কপি |
| comp.css.smaller | Smaller bundle | ছোট বান্ডল |
| comp.css.smaller.body | Instead of the one stylesheet, import only the files this component uses: | একটি স্টাইলশিটের বদলে শুধু এই কম্পোনেন্টের ফাইলগুলো ইমপোর্ট করুন: |
| comp.more | Keyboard, screen readers, motion and sound | কিবোর্ড, স্ক্রিন রিডার, মোশন আর শব্দ |
| comp.tested.yes | Behaviour-tested: its keyboard and ARIA tests pass in CI. | বিহেভিয়ার-টেস্টেড: এর কিবোর্ড আর ARIA টেস্ট CI-তে পাস করে। |
| comp.tested.no | Not behaviour-tested yet: it renders, hydrates and passes axe, without its own keyboard and ARIA tests. | এখনো বিহেভিয়ার-টেস্ট করা হয়নি: এটি রেন্ডার হয়, হাইড্রেট হয় আর axe পাস করে, তবে নিজস্ব কিবোর্ড আর ARIA টেস্ট নেই। |
| comp.install.more | Other ways to install | অন্যভাবে ইনস্টল |

**States:** loading — demo panel shows `Skeleton` sized to the demo's min-height. empty — props table: if docs JSON has no props, `comp.docs.missing` (never invented props). error — demo crash caught by an error boundary → `comp.demo.error`. success — copy toasts; counter events. offline — static content works; demo works if the island chunk was cached. reduced-motion — demo runs with `motion.preference: 'reduced'`. sound-on — demo uses `sound.policy: 'optional'`; otherwise `'silent'`.
**Aliases:** 274 alias names redirect 301 to their target (PX-016), defined in `_redirects` generated by the registry build.
**Acceptance:** AC-S08-1 the shadcn command installs the item into a clean Vite app in CI (one sample item; ENHANCE-ARTUI §2). AC-S08-2 every page's props match its docs JSON. AC-S08-3 `/components/ImageGallery` 301s to its target. AC-S08-4 demo honours palette/mode/style-pack switches.
**Acceptance (v2, PRESS-IT §6.5):** AC-S08-4 the stage's palette and light/dark keys change the live demo, and it starts in the palette the visitor tried on the site. AC-S08-5 the picture holds the live demo's place, so nothing below it moves when the demo swaps in. AC-S08-6 the first screen shows one install line and one stylesheet import, and Copy copies them; the per-family files sit under "Smaller bundle". AC-S08-7 variant chips change the stage without leaving the page, and are plain links without JS. AC-S08-8 no page shows the generated "is a component in the … category" sentence or a status badge in its header.

---

## S-09 Component category `/components/category/[slug]` (18)
> **v2 (22 Dec 2026, `PRESS-IT.md` §6.4) replaces this section where they differ:** The 18 category pages keep their URLs and use the shelf tiles. Copy rows below change in the phase that rebuilds this page (then `pnpm copy:gen`); until then they describe the v1 site.
**Stories:** US-12, US-49 · **Features:** F3, F24
Layout = S-07 filtered to one category, with an intro paragraph (`compcat.intro`: "{count} {category}, each themed by one config and ready to copy, install or hand to your agent." / "{count}টি {category}, প্রতিটি একটি কনফিগে থিম করা, কপি, ইনস্টল বা এজেন্টকে দেওয়ার জন্য তৈরি।"), breadcrumbs, and "Related categories". H1 = category title. States and acceptance as S-07; AC-S09-1 unique metadata per page.

---

## S-10 Palettes index `/palettes`
**Stories:** US-16, US-17 · **Feature:** F5
**Layout @1440:** H1, intro, group tabs (All + 7 groups), mode filter (All/Light/Dark), grid of palette cards (3 columns): 5-swatch strip (bg, surface, primary, accent, accent2), name, group, mode, "best for", contrast badge (text on bg ratio from data, e.g. "AAA 15.1:1"). Bangladesh group shown first after "Top 2026" with a spotlight banner (`data-palette="dhaka-rickshaw-art"`). **@390:** tabs scroll horizontally; one-column cards.
Each card links to `/palettes/[slug]`; a "Try on this site" button sets the site palette (same as Shuffle) without leaving.
**v2 (PRESS-IT §6.7, Polish Phase 6, 23 Dec 2026):** each card is a strip of the palette's real keys (surface, primary, accent, accent2, text) and a tiny dashboard tile in its colours, drawn on its own background; pressing that picture tries the palette on the whole site (`pal.try.label`, which starts with the visible `pal.try` words so speech input finds it). The name links to the palette page. Group tabs and the mode filter are keys (they wrap; nothing scrolls sideways). Group headings name the group only; the count sits outside the heading.

| key | en | bn |
|---|---|---|
| pal.h1 | Colour palettes | রঙের প্যালেট |
| pal.intro | 68 tested palettes with contrast numbers, ready as CSS variables, Tailwind, shadcn tokens or JSON. | ৬৮টি পরীক্ষিত প্যালেট, কনট্রাস্ট সংখ্যাসহ — CSS ভ্যারিয়েবল, Tailwind, shadcn টোকেন বা JSON হিসেবে তৈরি। |
| pal.group.all | All | সব |
| pal.mode.light | Light | লাইট |
| pal.mode.dark | Dark | ডার্ক |
| pal.try | Try on this site | এই সাইটে দেখুন |
| pal.try.done | This site now uses {name}. | সাইটটি এখন {name} ব্যবহার করছে। |
| pal.try.label | Try on this site: {name} | এই সাইটে দেখুন: {name} |
| pal.bd.spotlight | Palettes from Bangladesh: rickshaw art, monsoon, jamdani and more. | বাংলাদেশের প্যালেট: রিকশা আর্ট, বর্ষা, জামদানি আর আরও অনেক। |
| pal.bestfor | Best for: {bestFor} | যেখানে মানায়: {bestFor} |

(The spotlight line names only Bangladesh-group palettes that exist in `palettes.json`; the builder replaces the three examples with the first three Bangladesh palette names if these words don't match — PX-054.)
**States:** loading — static. empty — filter combination with no results shows "No {mode} palettes in this group." / "এই গ্রুপে কোনো {mode} প্যালেট নেই।". error — n/a (static). success — `pal.try.done` polite announcement. offline — works. reduced-motion — swatch hover lift disabled. sound-on — `select` cue on "Try".
**Acceptance:** AC-S10-1 68 cards; group counts match S-34 data. AC-S10-2 "Try" persists the palette in prefs.
AC-S10-3 (v2) each card shows five keys and a dashboard tile in the palette's own colours; a group heading's accessible name is the group title alone.

---

## S-11 Palette detail `/palettes/[slug]` (68)
**Stories:** US-16, US-17, US-18 · **Features:** F4, F5
**Layout @1440:** H1 (palette name), vibe line, group + mode chips, "best for". **Swatches** (17 colour roles from `colors{}`, each tile with role name, hex, copy-hex on click). **Preview** — a fixed composition rendered with this palette: SiteHeader, Hero, PricingCard, TextField, Alert set (success/warning/danger/info), DataTable (5 rows), Toast; mode follows the palette's own mode with a toggle to preview its pairing if the palette data names one. **Contrast table** — from `contrast{}` (text on bg, muted on bg, primary on bg, on-primary) with WCAG level per row (AA ≥ 4.5, AAA ≥ 7; large-text AA ≥ 3 noted). **Type pairing** (from data, text only). **Export tabs**: CSS vars (`[data-palette]` block) · Tailwind v4 `@theme` · shadcn vars · Design Tokens JSON · ArtUI ThemeConfig · raw JSON — each copyable; "Download all (.zip)". **Use in Theme Lab** button (`/theme-lab?palette={slug}`). **Similar palettes** (4 nearest by primary/accent hue distance, same mode).
**@390:** swatches 2 columns; preview stacks; export tabs as `Select`.

| key | en | bn |
|---|---|---|
| pald.swatches | Colours | রং |
| pald.preview | Preview | প্রিভিউ |
| pald.contrast | Contrast | কনট্রাস্ট |
| pald.contrast.pass | Passes {level} | {level} পাস করে |
| pald.contrast.fail | Below AA for body text — use for large text or decoration only | বডি টেক্সটের জন্য AA-এর নিচে — শুধু বড় লেখা বা সাজে ব্যবহার করুন |
| pald.type | Type pairing | ফন্ট জুটি |
| pald.export | Use it | ব্যবহার করুন |
| pald.export.zip | Download all (.zip) | সব ডাউনলোড (.zip) |
| pald.themelab | Open in Theme Lab | থিম ল্যাবে খুলুন |
| pald.similar | Similar palettes | কাছাকাছি প্যালেট |
| pald.copy.hex | Copy {hex} | {hex} কপি করুন |

**States:** loading — static; preview island `client:visible` with skeleton. empty — n/a. error — preview fails → static screenshot fallback (build-time WebP). success — copy toasts, `palette_copy` event. offline — works. reduced-motion — preview components static. sound-on — preview components use optional sound.
**Acceptance:** AC-S11-1 every exported format equals the palettes package's generated output byte-for-byte (shared generator). AC-S11-2 contrast values shown are the data values (not recalculated differently); a CI check recomputes them and fails on > 0.05 difference.

---

## S-12 Palette group `/palettes/group/[slug]` (7)
> **v2 (22 Dec 2026, `PRESS-IT.md` §6.7, §7) replaces this section where they differ:** English pages carry the English intro only (no Bangla intro before it, also on the Bangladesh group). The heading and its count are separate so screen readers do not hear "Top 202612". Copy rows below change in the phase that rebuilds this page (then `pnpm copy:gen`); until then they describe the v1 site.
**Stories:** US-16, US-49 · **Features:** F5, F24
S-10 filtered to one group, H1 `{group} palettes` / `{group} প্যালেট`, intro sentence per group (from `palettes.json` group names + count: "{count} palettes in the {group} group, each with contrast numbers and ready-to-copy tokens." / "{group} গ্রুপে {count}টি প্যালেট, প্রতিটির কনট্রাস্ট সংখ্যা আর কপি-রেডি টোকেনসহ।"). Bangladesh group page has the Bangla intro shown first and `hreflang` pointing to `/bn` for the Bangla landing. States/acceptance as S-10; AC-S12-1 unique metadata per group.

---

## S-13 Templates index `/templates`
**Stories:** US-19, US-20, US-21, US-22 · **Feature:** F6 · **Source:** ArtUI v1.1 template modules (metadata `name, slug, description, recommendedPalettes[], stylePack, sections[], componentsUsed[]`) `[FACT ENHANCE-ARTUI §4]`
**Layout @1440:** H1, intro, filter chips (All · Business · Commerce · Bangladesh · Education · Health · Personal — derived from a `tags` field the registry adds per template, PX-055), grid of template cards (2 columns): desktop screenshot WebP 1280×800 shown at 560×350 with a phone screenshot 390×844 overlapping the bottom-right corner at 120×260, name, description, style pack chip, recommended palette swatches (max 3), "Preview" and "Use template" buttons. **@390:** one column, desktop shot only (phone shot hidden), buttons full width.
Only templates that passed QA (axe 0, both screenshots exist, standalone export builds) are listed; the registry carries `qa: "pass"` (C-09).

| key | en | bn |
|---|---|---|
| tpl.h1 | Templates | টেমপ্লেট |
| tpl.intro | Complete pages built only from ArtUI and Articon. Preview them in any palette, then start a project with one command. | শুধু ArtUI আর Articon দিয়ে বানানো পূর্ণ পাতা। যেকোনো প্যালেটে প্রিভিউ দেখুন, তারপর এক কমান্ডে প্রজেক্ট শুরু করুন। |
| tpl.filter.all | All | সব |
| tpl.filter.business | Business | ব্যবসা |
| tpl.filter.commerce | Commerce | কমার্স |
| tpl.filter.bangladesh | Bangladesh | বাংলাদেশ |
| tpl.filter.education | Education | শিক্ষা |
| tpl.filter.health | Health | স্বাস্থ্য |
| tpl.filter.personal | Personal | ব্যক্তিগত |
| tpl.preview | Preview | প্রিভিউ |
| tpl.use | Use template | টেমপ্লেট ব্যবহার করুন |
| tpl.demo.label | All names, prices and images are demo content. | সব নাম, দাম আর ছবি ডেমো কনটেন্ট। |
| tpl.empty | No templates in this group yet. | এই গ্রুপে এখনো কোনো টেমপ্লেট নেই। |

**States:** loading — static; screenshots `loading="lazy"` except the first two. empty — `tpl.empty` + link to `/requests?type=template`. error — missing screenshot → `ScenePlaceholder scene="devices"` with the template name. success — n/a. offline — works if cached. reduced-motion — card hover lift off. sound-on — n/a.
**Acceptance:** AC-S13-1 every listed template has both screenshots and passes axe. AC-S13-2 the count line equals the number of `qa: "pass"` templates.

---

## S-14 Template detail `/templates/[slug]` (≥ 14)
**Stories:** US-19, US-20, US-21, US-22, US-50 · **Features:** F6, F25
**Layout @1440:** breadcrumbs; H1 (template name); description; `tpl.demo.label`; **Live preview** frame (an `<iframe src="/templates/{slug}/preview?palette=…&mode=…&pack=…">`, 1280 wide scaled to fit, height 720) with device toggle (Desktop / Phone 390), palette `Select` (68, recommended first), mode toggle, "Open full preview" link; **Use it** panel with `Tabs` Astro · Next.js · Vite showing the CLI command, "Copy"; "GitHub template" link (repo `templates/{slug}` folder, exists after Phase 11); "Open in StackBlitz" (Nice, cut C-01 → hidden); **Sections** list (from metadata); **Components used** (chips linking to component pages); **Icons used** (chips linking to icon pages); **Recommended palettes** (cards).
**@390:** preview frame shows the phone layout at full width (height 640), toggle hidden; tabs become a `Select`.
**Commands (exact):** `npx @tarunno/artui-cli create {slug} --target astro` (or `next`, `vite`); the CLI prints next steps (S-33).

| key | en | bn |
|---|---|---|
| tpld.preview | Live preview | লাইভ প্রিভিউ |
| tpld.device.desktop | Desktop | ডেস্কটপ |
| tpld.device.phone | Phone | ফোন |
| tpld.open | Open full preview | পূর্ণ প্রিভিউ খুলুন |
| tpld.use | Start a project | প্রজেক্ট শুরু করুন |
| tpld.use.hint | Creates a folder with the page, ArtUI, Articon and your chosen palette. | পাতা, ArtUI, Articon আর আপনার বাছাই করা প্যালেটসহ একটি ফোল্ডার তৈরি করে। |
| tpld.github | Use the GitHub template | GitHub টেমপ্লেট ব্যবহার করুন |
| tpld.sections | Sections | অংশগুলো |
| tpld.components | Components used | ব্যবহৃত কম্পোনেন্ট |
| tpld.icons | Icons used | ব্যবহৃত আইকন |
| tpld.palettes | Recommended palettes | প্রস্তাবিত প্যালেট |
| tpld.frame.error | The preview didn't load. Open the full preview instead. | প্রিভিউ লোড হয়নি। পূর্ণ প্রিভিউ খুলুন। |

**States:** loading — frame area shows the desktop screenshot until the iframe fires `load`. empty — n/a. error — iframe error/timeout 8 s → `tpld.frame.error`. success — copy toast; `template_use` event (S-39). offline — screenshot stays; frame shows `common.offline.banner`. reduced-motion — passes `?motion=reduce` to the frame. sound-on — frame receives `?sound=1`.
**Acceptance:** AC-S14-1 for each target, the copied command creates a project that runs `npm run dev` and `npm run build` without errors (CI matrix, Phase 11). AC-S14-2 palette switch re-themes the frame without reloading the parent.

---

## S-15 Template preview `/templates/[slug]/preview` (≥ 14)
**Stories:** US-20, US-21 · **Feature:** F6
The template page component alone, full viewport, no site chrome except a 40 px floating bar (bottom-centre, dismissible): "← Back to {name}", palette `Select`, mode toggle. Reads `?palette=&mode=&pack=&motion=&sound=`; defaults to the template's first recommended palette. `noindex, follow`; canonical → `/templates/{slug}`. The bar is hidden when embedded (`window.top !== window`).

| key | en | bn |
|---|---|---|
| tplp.back | Back to {name} | {name}-এ ফিরুন |
| tplp.hide | Hide bar | বার লুকান |

**States:** as the template itself (templates own their states per ENHANCE-ARTUI §4); offline works if cached. **Acceptance:** AC-S15-1 axe 0 violations for every template in both modes with its recommended palette.

---

## S-16 Theme Lab `/theme-lab`
**Stories:** US-15, US-18 · **Feature:** F4 · **Data:** ArtUI `ThemeConfig` fields `[FACT ASSET-DIGEST D2]`
**Layout @1440:** left panel 360 px (scrolls): Palette (searchable `Combobox` of 68 with swatches; "Shuffle"), Mode (Light/Dark/System), Style pack (`Select`, 15: clean-minimal, editorial, swiss-modernist, soft-friendly, premium-luxury, neo-brutalist, glass-layered, dark-cinematic, retro-digital, organic-botanical, technical-industrial, playful-colorful, academic-institutional, clinical-trustworthy, commerce-conversion), Motion personality (`Select`, 8: calm, precise, playful, energetic, luxurious, mechanical, organic, editorial) + intensity (subtle/standard/expressive), Density (compact/comfortable/spacious), Typography script (latin/bengali/auto — ArtUI v1.1), Sound (silent/essential/optional + volume). Right: **Preview target** `SegmentedControl` — "Component sheet" (a fixed page of 24 components) / "Template" (`Select` of templates, rendered in an iframe) / "This site" (applies the theme to the whole site and stays applied while browsing, with a "Back to my theme" reset in the Display menu). Bottom bar: Export buttons — ThemeConfig JSON · CSS variables · Tailwind v4 `@theme` · Share link.
**@390:** controls in a `BottomSheet` with a peek height of 120 px; preview fills the screen; export in an overflow menu.
**v2 (PRESS-IT §6.7, Polish Phase 6, 23 Dec 2026):** the preview fills the screen beside the controls (desktop: it stays in view while the controls scroll with the page, so there is one scroll bar; the export keys sit with the controls and never cover the preview). Every control is a key or chip with a human name (style packs use ArtUI's own labels, the rest `lab.v.*`), never a slug. Phone: the preview on top, one row of chips below (`lab.chip.label`), each opening a short sheet with that group's keys.
**Share link:** `/theme-lab?t={base64url(JSON of changed fields only)}`; max 2 KB; invalid → load defaults + `lab.share.invalid`.

| key | en | bn |
|---|---|---|
| lab.h1 | Theme Lab | থিম ল্যাব |
| lab.intro | Pick a palette, a style and a motion personality. Everything re-themes live. | একটি প্যালেট, একটি স্টাইল আর একটি মোশন পার্সোনালিটি বাছুন। সবকিছু সঙ্গে সঙ্গে বদলাবে। |
| lab.palette | Palette | প্যালেট |
| lab.shuffle | Shuffle | এলোমেলো |
| lab.mode | Mode | মোড |
| lab.pack | Style pack | স্টাইল প্যাক |
| lab.motion | Motion | মোশন |
| lab.intensity | Intensity | তীব্রতা |
| lab.density | Density | ঘনত্ব |
| lab.script | Script | লিপি |
| lab.sound | Sound | শব্দ |
| lab.target | Preview on | প্রিভিউ যেখানে |
| lab.target.sheet | Component sheet | কম্পোনেন্ট শিট |
| lab.target.template | Template | টেমপ্লেট |
| lab.target.site | This site | এই সাইট |
| lab.site.applied | The whole site now uses your theme. Reset it any time from Display. | পুরো সাইট এখন আপনার থিম ব্যবহার করছে। Display থেকে যেকোনো সময় রিসেট করুন। |
| lab.site.reset | Back to the ArtUI theme | ArtUI থিমে ফিরুন |
| lab.export.json | Copy ThemeConfig | ThemeConfig কপি |
| lab.export.css | Copy CSS variables | CSS ভ্যারিয়েবল কপি |
| lab.export.tailwind | Copy Tailwind @theme | Tailwind @theme কপি |
| lab.export.share | Copy share link | শেয়ার লিংক কপি |
| lab.share.invalid | That theme link was incomplete, so we opened the default theme. | থিম লিংকটি অসম্পূর্ণ ছিল, তাই ডিফল্ট থিম খোলা হয়েছে। |
| lab.contrast.warn | Text contrast in this mix is {ratio}:1, below AA. Try a different palette or mode. | এই মিশ্রণে লেখার কনট্রাস্ট {ratio}:1, AA-এর নিচে। অন্য প্যালেট বা মোড চেষ্টা করুন। |
| lab.v.calm | Calm | শান্ত |
| lab.v.precise | Precise | নিখুঁত |
| lab.v.playful | Playful | খেলাচ্ছলে |
| lab.v.energetic | Energetic | চনমনে |
| lab.v.luxurious | Luxurious | বিলাসী |
| lab.v.mechanical | Mechanical | যান্ত্রিক |
| lab.v.organic | Organic | প্রাকৃতিক |
| lab.v.editorial | Editorial | সম্পাদকীয় |
| lab.v.subtle | Subtle | মৃদু |
| lab.v.standard | Standard | সাধারণ |
| lab.v.expressive | Expressive | জোরালো |
| lab.v.compact | Compact | ঘন |
| lab.v.comfortable | Comfortable | আরামদায়ক |
| lab.v.spacious | Spacious | খোলামেলা |
| lab.v.silent | Silent | নীরব |
| lab.v.essential | Essential only | শুধু জরুরি |
| lab.v.optional | Every sound | সব শব্দ |
| lab.style.label | Style | স্টাইল |
| lab.chip.label | {group}: {value} | {group}: {value} |
| lab.chip.export | Copy or share | কপি বা শেয়ার |

**States:** loading — sheet renders with the default theme immediately; template iframe shows its screenshot until load. empty — n/a. error — export generation error → `common.copy.fail`; iframe error → `tpld.frame.error`. success — copy toasts; `lab.site.applied` once. offline — fully works (pure client). reduced-motion — previews use reduced motion regardless of the selected personality, with a note "Your device asks for reduced motion, so motion previews are paused." / "আপনার ডিভাইস কম অ্যানিমেশন চায়, তাই মোশন প্রিভিউ থামানো আছে।" (`lab.reduced`). sound-on — preview uses the chosen sound policy only when global Sound is on.
**Acceptance:** AC-S16-1 exported JSON validates against ArtUI's `ThemeConfig` type (tsc in CI on a fixture). AC-S16-2 share link round-trips every control. AC-S16-3 "This site" persists across navigation and is cleared by reset. AC-S16-4 contrast warning appears when text-on-bg < 4.5.

---

## S-17 Agents `/agents`
**Stories:** US-23, US-24, US-25, US-26, US-27, US-28, US-51 · **Feature:** F7 · **Spec:** S-32 (server), S-41 (install formats)
**Layout @1440:** H1, intro, **Endpoint card** (remote URL `https://artui.tarunno.tech/mcp` + Copy; "No key. Read-only. Rate-limited."; registry version), **Client tabs** (`Tabs`, order: Claude Code · Cursor · Codex · VS Code · Claude Desktop · Other clients · Local (npx)); each tab: steps (≤ 3), command/code block + Copy, deeplink button where one exists (Cursor), "Check it works" step with a first prompt to try, fallback JSON. **Tools list** (10 tools with one-line descriptions, input names, example call). **Example prompts** (5). **Agent skill & plugin** (Claude Code marketplace commands). **llms.txt** links. **Limits & privacy** (rate limits, counts only, no prompts stored). **Disclaimer** (`common.disclaimer.vendors`, plus "Client names are used to show compatibility only.").
**@390:** client tabs become a `Select`; code blocks scroll horizontally with a visible scrollbar; Copy buttons stay visible.
**v2 (PRESS-IT §6.7, Polish Phase 6, 23 Dec 2026):** the command comes first, large, and wraps on phones (never cut off; no sideways scroll). The client choice is a row of radio keys at every width (no swap to a `Select`), and every client's steps are in the HTML: without JavaScript they are all shown. Then three short proofs: a prompt, the tools the agent calls and what really comes back (run at build time through the same tool code and argument defaults as the server). The endpoint card follows; the long tool list is folded (`agents.tools.count`). Code blocks are plain text, so nothing inside an address is coloured as a comment.
Tabs whose install format was **not** verified in Phase 0 (VS Code, Claude Desktop — ADR/PRD) are hidden; their users see "Other clients" (C-11).

| key | en | bn |
|---|---|---|
| agents.h1 | Add ArtUI to your AI agent | আপনার AI এজেন্টে ArtUI যোগ করুন |
| agents.intro | Give Claude Code, Cursor, Codex or any MCP client direct access to every icon, component, palette and template. No key, no sign-up. | Claude Code, Cursor, Codex বা যেকোনো MCP ক্লায়েন্টকে সব আইকন, কম্পোনেন্ট, প্যালেট আর টেমপ্লেটে সরাসরি অ্যাক্সেস দিন। কোনো কী নেই, সাইন-আপ নেই। |
| agents.endpoint | Remote MCP endpoint | রিমোট MCP এন্ডপয়েন্ট |
| agents.endpoint.note | No key. Read-only. Rate-limited. Registry {registryVersion}. | কোনো কী নেই। শুধু পড়া যায়। রেট-লিমিটেড। রেজিস্ট্রি {registryVersion}। |
| agents.tab.claudecode | Claude Code | Claude Code |
| agents.tab.cursor | Cursor | Cursor |
| agents.tab.codex | Codex | Codex |
| agents.tab.vscode | VS Code | VS Code |
| agents.tab.desktop | Claude Desktop | Claude Desktop |
| agents.tab.other | Other clients | অন্যান্য ক্লায়েন্ট |
| agents.tab.local | Local (npx) | লোকাল (npx) |
| agents.cursor.button | Add to Cursor | Cursor-এ যোগ করুন |
| agents.cursor.fallback | If the button doesn't open Cursor, paste this into your mcp.json: | বাটনে Cursor না খুললে এটি আপনার mcp.json-এ পেস্ট করুন: |
| agents.check | Check it works | কাজ করছে কিনা দেখুন |
| agents.check.prompt | Ask your agent: "Use ArtUI to find a bell icon and show me the React code." | আপনার এজেন্টকে বলুন: "ArtUI দিয়ে একটা বেল আইকন খুঁজে React কোড দেখাও।" |
| agents.tools | What your agent can do | আপনার এজেন্ট যা করতে পারে |
| agents.copy | Copy | কপি করুন |
| agents.tools.count | {n} tools, with their inputs and an example call | {n}টি টুল, ইনপুট আর একটি উদাহরণ কলসহ |
| agents.proofs | What your agent gets back | আপনার এজেন্ট কী ফেরত পায় |
| agents.proof.calls | Calls | যে টুল ডাকে |
| agents.proof.icon | Find a bell icon and give me the React code. | একটি বেল আইকন খুঁজে React কোড দাও। |
| agents.proof.palettes | Which dark palettes do you have? | তোমাদের কোন কোন ডার্ক প্যালেট আছে? |
| agents.proof.palettes.back | {n} dark palettes, starting with {names}. | {n}টি ডার্ক প্যালেট, শুরুতে {names}। |
| agents.proof.template | Start my site from the saas-landing template with Astro. | Astro দিয়ে saas-landing টেমপ্লেট থেকে আমার সাইট শুরু করো। |
| agents.examples | Try these prompts | এই প্রম্পটগুলো চেষ্টা করুন |
| agents.ex1 | Build a pricing section with ArtUI components in the cloud-dancer-persimmon palette. | cloud-dancer-persimmon প্যালেটে ArtUI কম্পোনেন্ট দিয়ে একটা প্রাইসিং সেকশন বানাও। |
| agents.ex2 | Find icons for a food-delivery app's bottom navigation. | একটি ফুড-ডেলিভারি অ্যাপের নিচের নেভিগেশনের জন্য আইকন খুঁজে দাও। |
| agents.ex3 | Start my site from the ArtUI "saas-landing" template with Astro. | Astro দিয়ে ArtUI-এর "saas-landing" টেমপ্লেট থেকে আমার সাইট শুরু করো। |
| agents.ex4 | Build a theme: editorial style, calm motion, a Bangladesh palette, dark mode. | একটা থিম বানাও: editorial স্টাইল, calm মোশন, একটি বাংলাদেশ প্যালেট, ডার্ক মোড। |
| agents.ex5 | Before you design this page, read ArtUI's design rules. | এই পাতা ডিজাইন করার আগে ArtUI-এর ডিজাইন নিয়মগুলো পড়ো। |
| agents.plugin | Claude Code plugin and skill | Claude Code প্লাগইন ও স্কিল |
| agents.llms | AI-readable docs | AI-পাঠযোগ্য ডক |
| agents.limits | Limits and privacy | সীমা ও গোপনীয়তা |
| agents.limits.body | Each IP can make {perMinute} calls a minute. We count tool calls by tool name only — never your prompts, code or IP address. | প্রতিটি IP মিনিটে {perMinute}টি কল করতে পারে। আমরা শুধু টুলের নাম ধরে কল গুনি — আপনার প্রম্পট, কোড বা IP কখনো রাখি না। |
| agents.compat | Client names show compatibility only; ArtUI isn't endorsed by these companies. | ক্লায়েন্টের নাম শুধু সামঞ্জস্য বোঝাতে; এই কোম্পানিগুলো ArtUI-কে অনুমোদন দেয়নি। |

**States:** loading — static. empty — n/a. error — Cursor deeplink not handled (no blur within 2 s) → show `agents.cursor.fallback` expanded. success — copy toasts; `install_copy` event with `client` label (S-39). offline — page works; copy works. reduced-motion — n/a. sound-on — n/a.
**Acceptance:** AC-S17-1 each command, pasted in its client, adds the server and `search_icons` answers within the install time goal ⟦MEASURE: mcp_install_time⟧ (Phase 8 Chrome/terminal checks). AC-S17-2 hidden tabs stay hidden until their Phase 0 verification line in `PROGRESS.md` says "verified". AC-S17-3 `{perMinute}` comes from the same constant the Worker uses.

---

## S-18 Docs `/docs`, `/docs/[slug]`
**Stories:** US-45, US-50 · **Features:** F17, F25
MDX pages in `apps/web/src/content/docs/`. Layout @1440: left nav (9 pages), content max 720 px, right "On this page" TOC (h2/h3); @390: nav in a `Select` at top, TOC hidden. Code blocks with Copy. Each page ends with "Edit this page on GitHub" (link to the file on `main`).
Pages and required content:
- `getting-started` — what ArtUI is, three ways to use it (copy, install, agent), 5-minute React quick start (Vite), Astro and Next.js notes.
- `icons` — Articon API (React props, `@tarunno/articon/dom`, web component, static SVGs), variants, animation triggers, sound, accessibility, search API (`searchIcons`), draw-to-find method and its measured accuracy with date (`#draw`).
- `components` — install, CSS family files, ThemeProvider, presets vs aliases, status meanings.
- `theming` — ThemeConfig fields, style packs, motion personalities, density, sound policies, Bengali typography.
- `palettes` — package usage, export formats, licence.
- `templates` — CLI create, targets, folder layout after create.
- `mcp` — server URL, transport, tools with schemas (S-32), limits, local server, troubleshooting (5 common errors).
- `cli` — every command (S-33), flags, exit codes.
- `contributing` — repo layout, how to add an icon or component, tests, Changesets, code of conduct link.

| key | en | bn |
|---|---|---|
| docs.h1 | Docs | ডকুমেন্টেশন |
| docs.onpage | On this page | এই পাতায় |
| docs.edit | Edit this page on GitHub | GitHub-এ এই পাতা সম্পাদনা করুন |
| docs.prev | Previous | আগের |
| docs.next | Next | পরের |

**States:** static; offline works if cached; reduced-motion n/a. **Acceptance:** AC-S18-1 every code sample in docs compiles in a CI "docs snippets" test (tsc over extracted blocks tagged `tsx check`). AC-S18-2 no broken internal links (link checker in CI).

---

## S-19 Benchmark `/benchmark` (Should; cut C-05)
**Stories:** US-43 · **Feature:** F15
**Method (fixed):** model, client and version recorded; one fixed prompt asks the agent to build three things from scratch — an animated bell icon, a themed pricing card and a COD checkout form — then the same three with ArtUI (MCP installed). Measure wall-clock time, token cost (from the client's usage report), and correction rounds (each human message that asks for a fix). Three runs each; report the median and every run. Run by Hisan on his own plan ⟦ASK: benchmark_run⟧. Data file `apps/web/src/content/benchmark.json`: `{ status: "unmeasured"|"measured", date, model, client, prompt, runs:[{arm:"scratch"|"artui", timeSec, costUsd, rounds, notes}] }`.
**Layout:** H1, one-paragraph summary, results table (median per arm, 3 metrics), per-run table, the exact prompt (copyable), "How to reproduce" steps, "What this doesn't prove" list, date + model line. **Tokens-saved method** section (`#method`): estimate = Σ over copy/install events of `tokensPerItem[kind]` where `tokensPerItem` is the measured median token cost of building that kind of item from scratch in the benchmark ⟦MEASURE: tokens_per_item⟧; labelled "estimate" everywhere.
**Unmeasured state:** the page exists with method + prompt + "Results coming — we haven't run it yet. We won't show numbers until we have." / "ফলাফল আসছে — এখনো চালানো হয়নি। মাপার আগে কোনো সংখ্যা দেখাব না।" (`bench.pending`) and is `noindex` until measured.

| key | en | bn |
|---|---|---|
| bench.h1 | We timed an AI agent building UI from scratch | আমরা মেপেছি, শূন্য থেকে UI বানাতে AI এজেন্টের কত সময় লাগে |
| bench.summary | Same agent, same prompt: building from scratch took {time} and {rounds} correction rounds; with ArtUI it took {timeArtui}. | একই এজেন্ট, একই প্রম্পট: শূন্য থেকে লেগেছে {time} আর {rounds} দফা সংশোধন; ArtUI দিয়ে লেগেছে {timeArtui}। |
| bench.prompt | The exact prompt | হুবহু প্রম্পট |
| bench.reproduce | Reproduce it yourself | নিজে চালিয়ে দেখুন |
| bench.limits | What this doesn't prove | এটা যা প্রমাণ করে না |
| bench.limits.body | One task, one model, one person. Your results will differ. Token prices change over time. | একটি কাজ, একটি মডেল, একজন মানুষ। আপনার ফল আলাদা হবে। টোকেনের দাম সময়ের সঙ্গে বদলায়। |
| bench.method | How "tokens saved" is estimated | "টোকেন বাঁচানো" কীভাবে আনুমানিক হিসাব হয় |
| bench.pending | Results coming — we haven't run it yet. We won't show numbers until we have. | ফলাফল আসছে — এখনো চালানো হয়নি। মাপার আগে কোনো সংখ্যা দেখাব না। |
| bench.date | Measured on {date} with {model} in {client}. | {date} তারিখে {client}-এ {model} দিয়ে মাপা। |

**States:** static; unmeasured as above. **Acceptance:** AC-S19-1 no number renders unless `status: "measured"` (unit test on the page component). AC-S19-2 hero copy switches automatically (S-02 rule).

---

## S-20 Support `/support` and `/bn/support`
**Stories:** US-33, US-34, US-35, US-36 · **Features:** F10, F11 · **ADR:** 14 · **Legal:** `LEGAL-CHECKLIST.md` crypto record · **Config:** S-40 `support.ts`
**Layout @1440 (both languages, same structure):** H1, intro (where the money goes), **three equal tabs** (`Tabs`, always visible, same width): `Card / Apple Pay / Google Pay` · `Crypto (Binance)` · `bKash (Bangladesh)`. Default tab: Bangladesh visitors (`CF-IPCountry: BD`, injected by the Worker as `<html data-country="BD">` — static page + a 1-line edge transform; fallback: `/bn/support` always opens bKash) open bKash; everyone else opens Card. Below tabs: "Other ways to help" (star the repo, share, request, contribute), "Where the money goes" note, "Supporters" link, and the **Hire** cross-link ("Want a site built with this? Hire the team.").
**Card tab:** text + button to Gumroad product URL from `support.ts` (`gumroad.url`) ⟦ASK: gumroad⟧; what the Supporter Pack contains ⟦ASK: supporter_pack⟧ (interim: "a supporter wallpaper and icon-badge pack, and your name on the supporters wall if you want"); "from $3"; note "Gumroad handles the payment; we never see your card."
**Crypto tab (mandatory, never hidden, never disabled):** Binance Pay ID block (ID + Copy + QR) then one block per entry in `support.ts` `crypto[]`: coin, **network** label (bold), address in monospace with first 6 and last 6 characters bold, Copy, QR (build-time SVG from the same string, 200×200, quiet zone 4), memo/tag field shown only if `memo` is set, and the red warning `support.crypto.network`. Footer line `support.crypto.fees`. If `support.ts` has no crypto entries (Hisan hasn't typed them yet), the tab shows `support.crypto.pending` — the build **fails on `main`** in that case (CI rule S-40), so it can't reach production empty.
**bKash tab:** "Send Money" steps (4), number in large monospace + Copy, presets ৳50 / ৳100 / ৳500 as suggestion chips (they copy the amount), optional QR image if `support.ts` has `bkash.qrImage` (Hisan's file), anti-scam line, reference line ("Write 'ArtUI' in the reference"), personal-account note ⟦ASK: bkash_rules⟧.
**@390:** tabs are full-width segmented control (3 equal segments, labels shortened: "Card" · "Crypto" · "bKash"); QR 180×180; addresses wrap with `overflow-wrap:anywhere`.

| key | en | bn |
|---|---|---|
| support.h1 | Refill my tokens | আমার টোকেন রিফিল করুন |
| support.sub | (a.k.a. buy me a Claude — every new icon here was paid for in tokens.) | (মানে, আমাকে একটা Claude কিনে দিন — এখানকার প্রতিটি নতুন আইকন টোকেন দিয়ে কেনা।) |
| support.intro | ArtUI is free and stays free. Your support pays for the AI tokens, the domain and the tools that make new icons and components. | ArtUI ফ্রি, আর ফ্রিই থাকবে। আপনার সহায়তায় নতুন আইকন আর কম্পোনেন্ট বানানোর AI টোকেন, ডোমেইন আর টুলের খরচ চলে। |
| support.tea | Buy me some tokens for the price of a cup of tea — new icons stay free for everyone. | এক কাপ চায়ের দামে আমাকে কিছু টোকেন কিনে দিন — নতুন আইকন সবার জন্য ফ্রি থাকবে। |
| support.tab.card | Card / Apple Pay / Google Pay | কার্ড / Apple Pay / Google Pay |
| support.tab.card.short | Card | কার্ড |
| support.tab.crypto | Crypto (Binance) | ক্রিপ্টো (Binance) |
| support.tab.crypto.short | Crypto | ক্রিপ্টো |
| support.tab.bkash | bKash (Bangladesh) | বিকাশ (বাংলাদেশ) |
| support.tab.bkash.short | bKash | বিকাশ |
| support.card.body | Pay what you want from $3 and get the Supporter Pack: {packContents}. | $3 থেকে যত খুশি দিন, আর পান সাপোর্টার প্যাক: {packContents}। |
| support.card.button | Support on Gumroad | Gumroad-এ সহায়তা করুন |
| support.card.note | Gumroad handles the payment in your currency. We never see your card. | Gumroad আপনার মুদ্রায় পেমেন্ট নেয়। আমরা আপনার কার্ড কখনো দেখি না। |
| support.card.monthly | Prefer monthly? Choose the membership option on the same page. | মাসিক দিতে চান? একই পাতায় মেম্বারশিপ বেছে নিন। |
| support.crypto.payid | Binance Pay ID | Binance Pay ID |
| support.crypto.payid.hint | In the Binance app: Pay → Send → enter this ID. | Binance অ্যাপে: Pay → Send → এই ID দিন। |
| support.crypto.coin | {coin} on {network} | {network}-এ {coin} |
| support.crypto.network | Send only {coin} on the {network} network to this address. Anything else, or any other network, is lost for good. | এই ঠিকানায় শুধু {network} নেটওয়ার্কে {coin} পাঠান। অন্য কিছু বা অন্য নেটওয়ার্কে পাঠালে চিরতরে হারিয়ে যাবে। |
| support.crypto.check | Check the first and last 6 characters before you send. | পাঠানোর আগে প্রথম আর শেষ ৬টি অক্ষর মিলিয়ে নিন। |
| support.crypto.memo | Memo / tag (required): {memo} | মেমো / ট্যাগ (আবশ্যক): {memo} |
| support.crypto.fees | Network fees apply and are paid by the sender. | নেটওয়ার্ক ফি প্রযোজ্য, প্রেরক দেবেন। |
| support.crypto.qr | QR code for this {network} address | এই {network} ঠিকানার QR কোড |
| support.crypto.pending | Crypto details are being added. Please check back soon. | ক্রিপ্টোর তথ্য যোগ করা হচ্ছে। একটু পরে আবার দেখুন। |
| support.bkash.title | Send Money with bKash | বিকাশে সেন্ড মানি করুন |
| support.bkash.step1 | Open bKash and tap Send Money. | বিকাশ খুলে Send Money চাপুন। |
| support.bkash.step2 | Enter this number: {number} | এই নম্বর দিন: {number} |
| support.bkash.step3 | Choose an amount — ৳50, ৳100, ৳500 or any amount you like. | পরিমাণ বাছুন — ৳৫০, ৳১০০, ৳৫০০ বা আপনার ইচ্ছামতো। |
| support.bkash.step4 | Write "ArtUI" in the reference and confirm with your PIN. | রেফারেন্সে "ArtUI" লিখে আপনার পিন দিয়ে নিশ্চিত করুন। |
| support.bkash.copy | Copy number | নম্বর কপি করুন |
| support.bkash.preset | Copy ৳{amount} | ৳{amount} কপি করুন |
| support.bkash.scam | We will never call or message you to ask for money, a PIN or an OTP. This number only receives Send Money. | আমরা কখনো ফোন বা মেসেজ করে টাকা, পিন বা OTP চাইব না। এই নম্বরে শুধু সেন্ড মানি নেওয়া হয়। |
| support.bkash.personal | This is a personal bKash account for small thank-you gifts. | এটি ছোট উপহারের জন্য একটি ব্যক্তিগত বিকাশ অ্যাকাউন্ট। |
| support.other.title | Other ways to help | সাহায্যের অন্য উপায় |
| support.other.star | Star the GitHub repo | GitHub রিপোতে স্টার দিন |
| support.other.share | Share ArtUI with a friend | বন্ধুর সঙ্গে ArtUI শেয়ার করুন |
| support.other.request | Request an icon or component | আইকন বা কম্পোনেন্ট চান |
| support.where.title | Where the money goes | টাকা কোথায় যায় |
| support.where.body | AI tokens for new icons and components, the domain, and the tools we build with. We don't publish totals. | নতুন আইকন ও কম্পোনেন্টের AI টোকেন, ডোমেইন আর আমাদের টুলের খরচে। আমরা মোট অঙ্ক প্রকাশ করি না। |
| support.hire | Want a site built with this? Hire the team. | এটা দিয়ে সাইট বানাতে চান? আমাদের টিমকে কাজ দিন। |
| support.wall | See the supporters wall | সাপোর্টারদের তালিকা দেখুন |

**States:** loading — static; QR SVGs inline (no loading). empty — crypto pending (see above; blocked on `main`). error — copy failure → `common.copy.fail`. success — toast; event `support_copy` with channel label (no amounts). offline — fully works (static). reduced-motion — tab change without slide. sound-on — `select` cue on tab change.
**Acceptance:** AC-S20-1 all three tabs visible at 320 px without horizontal scroll. AC-S20-2 a Bangladesh request (test header `CF-IPCountry: BD`) opens bKash; others open Card; `/bn/support` opens bKash. AC-S20-3 every QR decodes (CI: `jsqr` over the built SVG rasterised) to exactly the string in `support.ts`. AC-S20-4 CI hash check passes (S-40). AC-S20-5 no address or Pay ID string appears anywhere in the repo except `support.ts` (CI grep).

---

## S-21 Bangla landing `/bn`
**Stories:** US-31, US-37 · **Feature:** F11 · `lang="bn"`, low-data on by default, `hreflang` en ↔ bn with `/`.
**Layout:** Bangla-first hero (palette `dhaka-rickshaw-art`; dark: `monsoon-teal-marigold`), short sections: what ArtUI is, three ways to use it, Bangladesh components (BDPhoneField, BDAddressFields, DeliveryZonePicker, MobileWalletPicker, CODNotice — live demo of `formatBDT`), Bangladesh icon pack (20 icons, static SVG in low-data), Bangladesh palettes (8), templates (`bd-cod-storefront`, `coaching-centre`), guide link, support (bKash first), hire link, "Read in English". @390 one column; @1440 two-column sections, max width 1100 px. No marquee, no Lenis, no icon field.

| key | en | bn |
|---|---|---|
| bn.hero.eyebrow | Free · Open source · Bangla-ready | ফ্রি · ওপেন সোর্স · বাংলা-রেডি |
| bn.hero.h1 | Your AI can build this. We already did. | আপনার AI এটা বানাতে পারে। আমরা আগেই বানিয়ে রেখেছি। |
| bn.hero.sub | Hand-animated icons, ready UI components, palettes and full templates — free for everyone. Bangla fonts, taka formatting and cash-on-delivery checkout included. | হাতে অ্যানিমেট করা আইকন, তৈরি UI কম্পোনেন্ট, প্যালেট আর পূর্ণ টেমপ্লেট — সবার জন্য ফ্রি। বাংলা ফন্ট, টাকার ফরম্যাট আর ক্যাশ-অন-ডেলিভারি চেকআউটসহ। |
| bn.hero.cta1 | Browse icons | আইকন দেখুন |
| bn.hero.cta2 | How to use with Claude Code / Cursor | Claude Code / Cursor দিয়ে কীভাবে ব্যবহার করবেন |
| bn.ways.title | Three ways to use it | ব্যবহারের তিনটি উপায় |
| bn.ways.copy | Copy: pick an icon or component and copy its code. | কপি: আইকন বা কম্পোনেন্ট বেছে কোড কপি করুন। |
| bn.ways.install | Install: npm i @tarunno/artui @tarunno/articon | ইনস্টল: npm i @tarunno/artui @tarunno/articon |
| bn.ways.agent | Agent: add ArtUI to Claude Code, Cursor or Codex and just ask. | এজেন্ট: Claude Code, Cursor বা Codex-এ ArtUI যোগ করুন, তারপর শুধু বলুন। |
| bn.bdcomp.title | Built for Bangladesh | বাংলাদেশের জন্য বানানো |
| bn.bdcomp.body | Phone fields that accept 01XXXXXXXXX, address fields by division and district, delivery zones, a brand-neutral mobile wallet picker and cash on delivery. | 01XXXXXXXXX মানে এমন ফোন ফিল্ড, বিভাগ ও জেলা ধরে ঠিকানা, ডেলিভারি জোন, ব্র্যান্ড-নিরপেক্ষ মোবাইল ওয়ালেট বাছাই আর ক্যাশ অন ডেলিভারি। |
| bn.bdcomp.demo | ৳১,৫০,০০০ — south-asian grouping with Bangla digits | ৳১,৫০,০০০ — বাংলা অঙ্ক আর দক্ষিণ এশীয় গ্রুপিংয়ে |
| bn.icons.title | Bangladesh icon pack | বাংলাদেশ আইকন প্যাক |
| bn.palettes.title | Bangladesh palettes | বাংলাদেশের প্যালেট |
| bn.templates.title | Templates for Bangladeshi businesses | বাংলাদেশি ব্যবসার টেমপ্লেট |
| bn.guide.link | Read the Bangla guide | বাংলা গাইড পড়ুন |
| bn.support.link | Support with bKash | বিকাশে সহায়তা করুন |
| bn.hire.link | Need a website for your business? Talk to Tarunno. | আপনার ব্যবসার জন্য ওয়েবসাইট দরকার? তারুণ্যের সঙ্গে কথা বলুন। |
| bn.english | Read in English | ইংরেজিতে পড়ুন |
| bn.lowdata.note | Low-data mode is on. Turn it off from Display for animations. | কম ডেটা মোড চালু আছে। অ্যানিমেশন দেখতে Display থেকে বন্ধ করুন। |

(The `en` column is for translators and `BRAND-VOICE.md`; the page renders the `bn` column.)
**States:** static; low-data note shown once (dismissible); offline works if cached; reduced-motion n/a; sound-on only after toggle.
**Performance:** first load ≤ 150 KB transferred excluding fonts ⟦MEASURE: bn_first_load_bytes⟧. **Acceptance:** AC-S21-1 `lang="bn"`, no letter-spacing on Bengali text (stylelint rule + computed-style test). AC-S21-2 the conjunct test string "ক্ষ্ম স্ত্র ড়ি" renders without clipping in the hero (Chrome QA screenshot).

---

## S-22 Bangla guide `/bn/guide` (Should; cut C-08)
**Stories:** US-37 · **Feature:** F11
Bangla how-to with screenshots (text in Bangla, code in English): 1) Node.js ইনস্টল; 2) Claude Code-এ ArtUI MCP যোগ (`claude mcp add --transport http artui https://artui.tarunno.tech/mcp`); 3) Cursor-এ যোগ (button + JSON); 4) প্রথম প্রম্পট; 5) টেমপ্লেট দিয়ে প্রজেক্ট শুরু (`npx @tarunno/artui-cli create bd-cod-storefront --target vite`); 6) সমস্যা হলে (৫টি সাধারণ সমস্যা). Layout = docs layout (S-18) in Bangla.

| key | en | bn |
|---|---|---|
| guide.h1 | How to use ArtUI with Claude Code and Cursor | Claude Code আর Cursor দিয়ে ArtUI কীভাবে ব্যবহার করবেন |
| guide.intro | A step-by-step guide in Bangla. Commands stay in English — copy them exactly. | ধাপে ধাপে বাংলা গাইড। কমান্ডগুলো ইংরেজিতেই থাকবে — হুবহু কপি করুন। |
| guide.s1 | Install Node.js (version 20 or newer) from nodejs.org. | nodejs.org থেকে Node.js (২০ বা নতুন সংস্করণ) ইনস্টল করুন। |
| guide.s2 | Add ArtUI to Claude Code | Claude Code-এ ArtUI যোগ করুন |
| guide.s3 | Add ArtUI to Cursor | Cursor-এ ArtUI যোগ করুন |
| guide.s4 | Your first prompt | আপনার প্রথম প্রম্পট |
| guide.s5 | Start a project from a template | টেমপ্লেট থেকে প্রজেক্ট শুরু করুন |
| guide.s6 | If something goes wrong | কোনো সমস্যা হলে |

Troubleshooting entries (bn, with en in BRAND-VOICE): command not found → Node ইনস্টল/টার্মিনাল রিস্টার্ট; MCP connection failed → ইন্টারনেট/URL চেক, লোকাল সার্ভার ব্যবহার; rate limited → এক মিনিট অপেক্ষা বা লোকাল সার্ভার; npm permission error → `npx` ব্যবহার; Cursor button doesn't open → JSON পেস্ট।
**Acceptance:** AC-S22-1 every command on the page equals S-41 strings (shared constants). AC-S22-2 Hisan proofread recorded ⟦ASK: bangla_proofread⟧.

---

## S-23 Hire `/hire`
**Stories:** US-42, US-56, US-57 · **Feature:** F14 · **Data:** S-30 `leads`, S-31 `leads.submit`
**Layout @1440:** H1, offer paragraph, three service cards (Websites and web apps built with ArtUI · Custom icon or template packs · Design systems for your brand), "How it works" (4 steps), proof section (links to this site and templates — no invented client logos or testimonials), **lead form** (right column, sticky), FAQ (`Accordion`, 4 items). **@390:** one column; form after services.
**Form fields:** Name (required, 2–80 chars) · Email (required, valid email, ≤ 254) · Company or project (optional, ≤ 120) · Country (optional `Select`, ISO list, Bangladesh first) · What do you need? (`RadioGroup`: Website or app / Icon pack / Template pack / Design system / Something else; required) · Budget (optional `Select`: Under $500 / $500–$2,000 / $2,000–$10,000 / Over $10,000 / Not sure yet; for Bangladesh: ৳ ranges `hire.budget.bdt.*`) · Timeline (optional `Select`: ASAP / 1–3 months / Later / Not sure) · Message (required, 20–2,000 chars) · Consent checkbox (required): `hire.consent` · Turnstile · Submit.
Offer wording and terms ⟦ASK: hire_offer⟧, commission terms ⟦ASK: commission_terms⟧ — interim wording below.

| key | en | bn |
|---|---|---|
| hire.h1 | Hire the team behind ArtUI | ArtUI-এর পেছনের টিমকে কাজ দিন |
| hire.intro | Tarunno is a web studio in Bangladesh. We build fast, accessible websites and apps with this kit — for clients worldwide. | তারুণ্য বাংলাদেশের একটি ওয়েব স্টুডিও। আমরা এই কিট দিয়ে দ্রুত, অ্যাক্সেসিবল ওয়েবসাইট আর অ্যাপ বানাই — দেশ-বিদেশের ক্লায়েন্টের জন্য। |
| hire.svc.sites | Websites and web apps | ওয়েবসাইট ও ওয়েব অ্যাপ |
| hire.svc.sites.body | Marketing sites, stores with cash on delivery, dashboards — designed and built with ArtUI. | মার্কেটিং সাইট, ক্যাশ-অন-ডেলিভারি স্টোর, ড্যাশবোর্ড — ArtUI দিয়ে ডিজাইন ও তৈরি। |
| hire.svc.packs | Custom icon or template packs | কাস্টম আইকন বা টেমপ্লেট প্যাক |
| hire.svc.packs.body | Commission a pack for your product. It's released free for everyone unless you pay for exclusivity, and it's credited to you. | আপনার প্রোডাক্টের জন্য প্যাক বানিয়ে নিন। এক্সক্লুসিভিটির জন্য আলাদা টাকা না দিলে এটি সবার জন্য ফ্রি প্রকাশ হয়, আর আপনার নামে ক্রেডিট থাকে। |
| hire.svc.system | Design systems | ডিজাইন সিস্টেম |
| hire.svc.system.body | Your brand as an ArtUI theme: palette, type, motion and components, documented. | আপনার ব্র্যান্ড একটি ArtUI থিমে: প্যালেট, টাইপ, মোশন আর কম্পোনেন্ট, ডকুমেন্টসহ। |
| hire.how.title | How it works | কীভাবে কাজ হয় |
| hire.how.1 | Tell us what you need. | আপনার কী দরকার জানান। |
| hire.how.2 | We reply within two working days with questions or a rough plan. | দুই কর্মদিবসের মধ্যে আমরা প্রশ্ন বা একটি খসড়া পরিকল্পনা নিয়ে উত্তর দিই। |
| hire.how.3 | You get a fixed quote and timeline. | আপনি নির্দিষ্ট দাম আর সময়সূচি পান। |
| hire.how.4 | We build, you review, we launch. | আমরা বানাই, আপনি দেখেন, আমরা লঞ্চ করি। |
| hire.proof | See our work: this site and every template here are built by the same team. | আমাদের কাজ দেখুন: এই সাইট আর এখানকার সব টেমপ্লেট একই টিমের বানানো। |
| hire.form.title | Start a conversation | কথা শুরু করুন |
| hire.f.name | Your name | আপনার নাম |
| hire.f.email | Email | ইমেইল |
| hire.f.company | Company or project (optional) | কোম্পানি বা প্রজেক্ট (ঐচ্ছিক) |
| hire.f.country | Country (optional) | দেশ (ঐচ্ছিক) |
| hire.f.need | What do you need? | আপনার কী দরকার? |
| hire.f.need.site | Website or app | ওয়েবসাইট বা অ্যাপ |
| hire.f.need.icons | Icon pack | আইকন প্যাক |
| hire.f.need.templates | Template pack | টেমপ্লেট প্যাক |
| hire.f.need.system | Design system | ডিজাইন সিস্টেম |
| hire.f.need.other | Something else | অন্য কিছু |
| hire.f.budget | Budget (optional) | বাজেট (ঐচ্ছিক) |
| hire.budget.usd.1 | Under $500 | $৫০০-এর কম |
| hire.budget.usd.2 | $500–$2,000 | $৫০০–$২,০০০ |
| hire.budget.usd.3 | $2,000–$10,000 | $২,০০০–$১০,০০০ |
| hire.budget.usd.4 | Over $10,000 | $১০,০০০-এর বেশি |
| hire.budget.bdt.1 | Under ৳25,000 | ৳২৫,০০০-এর কম |
| hire.budget.bdt.2 | ৳25,000–৳1,00,000 | ৳২৫,০০০–৳১,০০,০০০ |
| hire.budget.bdt.3 | Over ৳1,00,000 | ৳১,০০,০০০-এর বেশি |
| hire.budget.unsure | Not sure yet | এখনো নিশ্চিত নই |
| hire.f.timeline | Timeline (optional) | সময়সীমা (ঐচ্ছিক) |
| hire.timeline.asap | As soon as possible | যত দ্রুত সম্ভব |
| hire.timeline.1to3 | In 1–3 months | ১–৩ মাসের মধ্যে |
| hire.timeline.later | Later | পরে |
| hire.f.message | Tell us about the project | প্রজেক্ট সম্পর্কে লিখুন |
| hire.consent | I agree that Tarunno stores these details to reply to me, and deletes them after 12 months. | আমি সম্মত যে তারুণ্য উত্তর দেওয়ার জন্য এই তথ্য রাখবে এবং ১২ মাস পরে মুছে ফেলবে। |
| hire.submit | Send | পাঠান |
| hire.success | Thanks, {name}. We'll reply to {email} within two working days. | ধন্যবাদ, {name}। দুই কর্মদিবসের মধ্যে {email}-এ উত্তর দেব। |
| hire.faq.1.q | Do I have to use ArtUI? | ArtUI ব্যবহার করতেই হবে? |
| hire.faq.1.a | No, but it's why we're fast: we start from tested components instead of a blank page. | না, তবে এজন্যই আমরা দ্রুত: খালি পাতা থেকে নয়, টেস্ট করা কম্পোনেন্ট থেকে শুরু করি। |
| hire.faq.2.q | How do I pay from abroad? | বিদেশ থেকে কীভাবে টাকা দেব? |
| hire.faq.2.a | We invoice internationally by bank transfer through Payoneer. In Bangladesh, bank transfer or bKash. | আন্তর্জাতিক পেমেন্ট Payoneer-এর মাধ্যমে ব্যাংক ট্রান্সফারে নিই। বাংলাদেশে ব্যাংক ট্রান্সফার বা বিকাশ। |
| hire.faq.3.q | Who owns the code? | কোডের মালিক কে? |
| hire.faq.3.a | You own the code we write for you. ArtUI itself stays MIT-licensed. | আমরা আপনার জন্য যে কোড লিখি তার মালিক আপনি। ArtUI নিজে MIT লাইসেন্সেই থাকে। |
| hire.faq.4.q | Can you work in my time zone? | আমার টাইম জোনে কাজ করতে পারবেন? |
| hire.faq.4.a | We schedule calls in your working hours and reply in writing every working day. | আপনার কর্মঘণ্টায় কল রাখি আর প্রতি কর্মদিবসে লিখে উত্তর দিই। |

Validation messages: S-37 `val.*`.
**States:** loading — `forms.sending` on the button (disabled). empty — n/a. error — field errors inline under each field, summary at top (`val.summary`), focus moves to the summary; Turnstile → `forms.turnstile.fail`; rate limit → `forms.ratelimited`; server → `forms.server`. success — form replaced by `hire.success` (focus moves to it); lead stored; e-mail to Hisan if Resend is on (ADR-18). offline — `forms.offline`; submit disabled; input kept in `sessionStorage`. reduced-motion — n/a. sound-on — `success` / `error` cues.
**Acceptance:** AC-S23-1 a valid submission creates one `leads` row and returns success within 3 s. AC-S23-2 each validation rule shows its exact message. AC-S23-3 no invented logos, testimonials or client counts on the page (spec-guardian check).

---

## S-24 Requests board `/requests` (Should; cut C-07)
**Stories:** US-38, US-39, US-52 · **Feature:** F12 · **Data:** `requests`, `requestVotes`
**Layout @1440:** H1, intro, "New request" button opening a `Dialog` form; tabs Top · New · Done; list of approved requests (type chip Icon/Component/Template, title, short description, vote button with count, status "Planned"/"Done" badge, date). Done items link to the shipped icon/component. **@390:** same list, dialog becomes a `BottomSheet`.
**Form:** Type (`RadioGroup` Icon/Component/Template, required) · Title (required, 3–60) · Details (optional, ≤ 500) · Turnstile · Submit. New requests go to `status: "pending"` and appear only after Hisan approves (S-28). Prefill from `?type=&q=`.
**Voting:** one vote per request per `sessionKey`; clicking again removes the vote; Turnstile token obtained once per page view (invisible/managed) and reused.

| key | en | bn |
|---|---|---|
| req.h1 | Requests | অনুরোধ |
| req.intro | Ask for an icon, component or template. Vote for the ones you want — we build the most-wanted first. | আইকন, কম্পোনেন্ট বা টেমপ্লেট চেয়ে নিন। যেগুলো চান সেগুলোয় ভোট দিন — সবচেয়ে বেশি চাওয়াগুলো আগে বানাই। |
| req.new | New request | নতুন অনুরোধ |
| req.tab.top | Top | জনপ্রিয় |
| req.tab.new | New | নতুন |
| req.tab.done | Done | সম্পন্ন |
| req.f.type | What is it? | এটা কী? |
| req.f.type.icon | Icon | আইকন |
| req.f.type.component | Component | কম্পোনেন্ট |
| req.f.type.template | Template | টেমপ্লেট |
| req.f.title | Name it in a few words | কয়েক শব্দে নাম দিন |
| req.f.details | Details (optional) | বিস্তারিত (ঐচ্ছিক) |
| req.submit | Send request | অনুরোধ পাঠান |
| req.success | Thanks! It'll appear here after a quick review. | ধন্যবাদ! একটু দেখে নেওয়ার পর এটি এখানে দেখাবে। |
| req.vote | Vote | ভোট |
| req.voted | Voted | ভোট দিয়েছেন |
| req.votes | {n} votes | {n} ভোট |
| req.status.planned | Planned | পরিকল্পিত |
| req.status.done | Done | সম্পন্ন |
| req.empty | No requests yet. Be the first. | এখনো কোনো অনুরোধ নেই। প্রথম হন। |
| req.duplicate | Someone already asked for something similar: {title}. Vote for it instead? | কেউ আগেই এরকম চেয়েছেন: {title}। বরং ওটায় ভোট দেবেন? |

**States:** loading — 5 skeleton rows (Convex `useQuery` pending). empty — `req.empty` + New request. error — Convex unreachable → `common.live.unavailable`, New request disabled. success — `req.success` in the dialog, then close. offline — list from last cache if any + `common.offline.banner`; votes disabled. reduced-motion — vote count changes without tick animation. sound-on — `select` on vote.
**Duplicate hint:** before submit, the client fuzzy-matches the title against approved titles and the registry (icon/component names); a match shows `req.duplicate` with a link (non-blocking).
**Acceptance:** AC-S24-1 pending requests never appear publicly. AC-S24-2 vote toggles and count is consistent after reload. AC-S24-3 11th request in an hour from one `sessionKey` → `forms.ratelimited`.

---

## S-25 Supporters wall `/supporters` (Should; cut C-03)
**Stories:** US-40 · **Feature:** F12 · **Data:** `supporters`
**Layout:** H1, intro, grid of approved supporters (display name, optional link shown as text + `rel="nofollow ugc"`, optional one-line message, channel chip Card/Crypto/bKash, month) — **no amounts**; "Add my name" form (`Dialog`): Display name (required, 2–40) · Link (optional URL, https only) · Message (optional ≤ 120) · How you supported (`Select` Card/Crypto/bKash) · Proof hint (optional ≤ 120: "last 4 digits of the bKash TrxID, Gumroad order email domain, or the crypto transaction's first 6 characters" — never full IDs) · Turnstile. Pending until Hisan verifies manually (S-28).

| key | en | bn |
|---|---|---|
| sup.h1 | Supporters | সাপোর্টাররা |
| sup.intro | The people who keep ArtUI free. Thank you. | যাঁরা ArtUI-কে ফ্রি রাখছেন। ধন্যবাদ। |
| sup.add | Add my name | আমার নাম যোগ করুন |
| sup.f.name | Name to show | যে নাম দেখাবে |
| sup.f.link | Your website (optional) | আপনার ওয়েবসাইট (ঐচ্ছিক) |
| sup.f.message | A short message (optional) | ছোট একটা বার্তা (ঐচ্ছিক) |
| sup.f.channel | How did you support? | কীভাবে সহায়তা করেছেন? |
| sup.f.proof | Something to help us match it (optional) | মেলাতে সাহায্য করে এমন কিছু (ঐচ্ছিক) |
| sup.f.proof.hint | For example the last 4 characters of your transaction ID. Never share a full ID, PIN or password. | যেমন আপনার ট্রানজ্যাকশন আইডির শেষ ৪টি অক্ষর। পুরো আইডি, পিন বা পাসওয়ার্ড কখনো দেবেন না। |
| sup.submit | Send | পাঠান |
| sup.success | Thank you! Your name appears after we match your support. | ধন্যবাদ! সহায়তা মিলিয়ে দেখার পর আপনার নাম দেখাবে। |
| sup.empty | Be the first name on this wall. | এই দেয়ালে প্রথম নামটি আপনার হোক। |

**States:** loading — skeleton cards; empty — `sup.empty` + link to `/support`; error — `common.live.unavailable`; success — `sup.success`; offline — banner, form disabled; reduced-motion/sound-on as S-24.
**Acceptance:** AC-S25-1 no amounts anywhere. AC-S25-2 links render with `rel="nofollow ugc noopener"`. AC-S25-3 proof field rejects strings longer than 12 characters with `val.proof.long`.

---

## S-26 Changelog `/changelog`
**Stories:** US-44 · **Feature:** F16
Generated at build from the three packages' `CHANGELOG.md` (Changesets) + a site changelog `apps/web/CHANGELOG.md`; one timeline grouped by date, each entry: package chip, version, highlights (first 5 bullets), link to GitHub release. RSS feed `/changelog.xml`. H1 "Changelog" / "পরিবর্তনের তালিকা"; intro "What changed in ArtUI, Articon and the palettes, newest first." / "ArtUI, Articon আর প্যালেটে কী বদলেছে, নতুনটা আগে।". Static; states n/a except offline (works if cached). **Acceptance:** AC-S26-1 1.0.0 entries for all four packages exist at launch.

---

## S-27 Legal pages `/privacy`, `/bn/privacy`, `/license`, `/about`
**Stories:** US-47 · **Feature:** F19 · Source text: `LEGAL-CHECKLIST.md` §privacy, §licences.
- **/privacy** (en) and **/bn/privacy** (bn): plain-language sections — What we collect (per feature: request text, opt-in supporter name/link/message, lead-form fields, opt-in sketches, anonymous counters, Cloudflare Web Analytics without cookies), What we don't collect (no accounts, no ad trackers, no IP addresses stored in raw form, no prompts from MCP calls), How long (leads 12 months, rejected requests 30 days, ipHash 30 days, sketches until you ask), Your choices (ask to delete: e-mail ⟦ASK: admin_email⟧), Third parties (Cloudflare, Convex, Gumroad, Binance, bKash, GitHub, npm), Changes (dated). Bangladesh data-protection review ⟦ASK: bd_privacy⟧ — interim: the page states the practices plainly and makes no legal-compliance claims.
- **/license**: MIT text for code with both copyright lines ("Copyright (c) 2026 Articon contributors", "Copyright (c) 2026 The ArtUI authors") `[FACT]`; palettes licence ⟦ASK: palettes_licence⟧ (interim MIT); fonts SIL OFL list; third-party data (`THIRD_PARTY.md` content); trademarks paragraph (`common.disclaimer.vendors` + "bKash and Binance are trademarks of their owners; we only name them to show how to pay.").
- **/about**: who builds ArtUI (Tarunno, Bangladesh), why (free tools + proof of craft), how it's made (hand-drawn icons, AI-assisted engineering — honest), contact.

| key | en | bn |
|---|---|---|
| legal.privacy.h1 | Privacy | গোপনীয়তা |
| legal.privacy.intro | ArtUI has no accounts and no ad trackers. Here is everything we keep, and why. | ArtUI-তে কোনো অ্যাকাউন্ট নেই, বিজ্ঞাপনের ট্র্যাকার নেই। আমরা যা রাখি আর কেন, সব এখানে। |
| legal.license.h1 | Licences | লাইসেন্স |
| legal.about.h1 | About ArtUI | ArtUI সম্পর্কে |
| legal.updated | Last updated {date} | সর্বশেষ হালনাগাদ {date} |

**Acceptance:** AC-S27-1 the privacy page lists every Convex table's purpose and retention (matches S-30). AC-S27-2 the MIT text keeps both copyright lines.

---

## S-28 Admin `/admin` (noindex; Cloudflare Access)
**Stories:** US-46 · **Feature:** F18 · **ADR:** 16
Static page; on load asks for the admin token (stored in `sessionStorage`). Tabs: **Requests** (pending first: approve / reject / mark planned / mark done + link field), **Supporters** (pending: approve / reject), **Leads** (list, newest first, mark "replied", delete), **Sketches** (count + delete all), **Counters** (top 20 items by copies this week), **Health** (Convex reachable, last deploy registryVersion). Every action is a Convex admin mutation requiring the token (S-31). English only.

| key | en |
|---|---|
| admin.token | Admin token |
| admin.token.bad | That token didn't work. |
| admin.approve | Approve |
| admin.reject | Reject |
| admin.planned | Mark planned |
| admin.done | Mark done |
| admin.replied | Mark replied |
| admin.delete | Delete |
| admin.delete.confirm | Delete this for good? This can't be undone. |
| admin.empty | Nothing waiting. |

**States:** loading — skeleton rows; empty — `admin.empty`; error — `admin.token.bad` or `forms.server`; success — row leaves the pending list; offline — banner, actions disabled. **Acceptance:** AC-S28-1 without Access, `/admin` returns the Access login page (not the app). AC-S28-2 admin mutations without the token throw `UNAUTHORIZED`.

---

## S-29 404, 500 and offline fallbacks
**Stories:** US-30, US-53 · **Feature:** F20
> **v2 (22 Dec 2026, `PRESS-IT.md` §7) replaces this section where they differ:** one file per language. `/404`, `/500`, `/offline` are English only; `/bn/404`, `/bn/500`, `/bn/offline` are Bangla. The assets binding serves the nearest `404.html`, so a missing `/bn/*` address gets the Bangla one; the Worker's catch-all picks `/bn/500` for `/bn/*`; `/sw.js` stores both offline pages and answers `/bn/*` with the Bangla one. No hidden second language in any file.
- **404** (`/404.html`, served by `not_found_handling: "404-page"`): H1 + search box (opens global search with the path words as the query) + links (Icons, Components, Palettes, Home); if the path starts with `/icons/` or `/components/`, suggests the 3 closest names by edit distance (client-side, from the search index).
- **500** (Worker error for `/mcp` returns JSON — S-32; for pages there is no server, so a 500 page only exists as `/500.html` used by the Worker's catch-all).
- **Offline fallback** (`/offline.html`, precached by `/sw.js`): shown when a navigation fails offline; lists cached pages (Draw, last 5 visited).

| key | en | bn |
|---|---|---|
| err.404.h1 | This page doesn't exist | এই পাতাটি নেই |
| err.404.body | The link may be old or mistyped. Search for what you wanted: | লিংকটি পুরোনো বা ভুল হতে পারে। যা খুঁজছিলেন তা সার্চ করুন: |
| err.404.suggest | Did you mean | আপনি কি এটা খুঁজছিলেন |
| err.500.h1 | Something broke on our side | আমাদের দিকে কিছু ভেঙে গেছে |
| err.500.body | It's not you. Try again in a minute; the icons and components pages still work. | আপনার দোষ নেই। এক মিনিট পর আবার চেষ্টা করুন; আইকন আর কম্পোনেন্টের পাতা চলছে। |
| err.offline.h1 | You're offline | আপনি অফলাইনে আছেন |
| err.offline.body | These pages are saved on your device and still work: | এই পাতাগুলো আপনার ডিভাইসে রাখা আছে আর চলবে: |

**Acceptance:** AC-S29-1 `/icons/belll` shows 404 with `bell` suggested. AC-S29-2 404 responses have status 404 (not 200).

---

## S-30 Convex data model (`convex/schema.ts`)
**ADR:** 09 · **Stories:** US-38–41, US-42, US-52, US-54 · Retention is enforced by a daily cron (`convex/crons.ts`, 03:00 Asia/Dhaka).
```ts
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // Sharded counters: key = `${kind}:${item}:${event}` e.g. "icon:bell:copy"; 16 shards per key.
  counterShards: defineTable({
    key: v.string(),            // ≤ 120 chars
    shard: v.number(),          // 0..15
    count: v.number(),
    day: v.string(),            // "2026-12-22" (UTC) — daily buckets for "this week"
  }).index("by_key_day_shard", ["key", "day", "shard"])
    .index("by_day", ["day"]),

  // Totals rolled up every 10 minutes by a cron (cheap reads for the home page).
  counterTotals: defineTable({
    key: v.string(),            // e.g. "all:copy", "all:install_copy", "all:mcp_call", "icon:bell:copy"
    count: v.number(),
    updatedAt: v.number(),
  }).index("by_key", ["key"]),

  requests: defineTable({
    type: v.union(v.literal("icon"), v.literal("component"), v.literal("template")),
    title: v.string(),          // 3–60
    details: v.optional(v.string()), // ≤ 500
    status: v.union(v.literal("pending"), v.literal("approved"), v.literal("planned"),
                    v.literal("done"), v.literal("rejected")),
    votes: v.number(),
    doneUrl: v.optional(v.string()),
    sessionKey: v.string(),     // random per browser; never shown
    createdAt: v.number(),
    reviewedAt: v.optional(v.number()),
  }).index("by_status_votes", ["status", "votes"])
    .index("by_status_created", ["status", "createdAt"]),

  requestVotes: defineTable({
    requestId: v.id("requests"),
    sessionKey: v.string(),
    createdAt: v.number(),
  }).index("by_request_session", ["requestId", "sessionKey"]),

  supporters: defineTable({
    displayName: v.string(),    // 2–40
    link: v.optional(v.string()),   // https URL ≤ 200
    message: v.optional(v.string()),// ≤ 120
    channel: v.union(v.literal("card"), v.literal("crypto"), v.literal("bkash")),
    proofHint: v.optional(v.string()), // ≤ 12; deleted on approve/reject
    status: v.union(v.literal("pending"), v.literal("approved"), v.literal("rejected")),
    month: v.string(),          // "2026-12"
    createdAt: v.number(),
  }).index("by_status_created", ["status", "createdAt"]),

  leads: defineTable({
    name: v.string(), email: v.string(),
    company: v.optional(v.string()), country: v.optional(v.string()),
    need: v.union(v.literal("site"), v.literal("icons"), v.literal("templates"),
                  v.literal("system"), v.literal("other")),
    budget: v.optional(v.string()), timeline: v.optional(v.string()),
    message: v.string(),
    lang: v.union(v.literal("en"), v.literal("bn")),
    status: v.union(v.literal("new"), v.literal("replied")),
    createdAt: v.number(),      // deleted 12 months after createdAt (PX-028)
    emailed: v.boolean(),       // Resend notification sent?
  }).index("by_created", ["createdAt"]),

  sketches: defineTable({       // opt-in only (F2)
    strokes: v.string(),        // JSON of normalised points, ≤ 16 KB
    topResult: v.optional(v.string()),
    intended: v.optional(v.string()), // name the user clicked after drawing, if any
    registryVersion: v.string(),
    createdAt: v.number(),
  }).index("by_created", ["createdAt"]),

  abuseLog: defineTable({       // rate-limit hits for admin Health; ipHash optional (ADR-10)
    action: v.string(), sessionKey: v.string(),
    ipHash: v.optional(v.string()), createdAt: v.number(),   // deleted after 30 days
  }).index("by_created", ["createdAt"]),
});
```
Plus the `@convex-dev/rate-limiter` component's own tables (installed via `convex.config.ts`).
**Retention cron:** delete `leads` older than 365 days; `requests` with `status: "rejected"` older than 30 days; `abuseLog` older than 30 days; `counterShards` older than 60 days after their totals are rolled up (totals keep the lifetime counts); `sketches` are kept until deleted by admin (privacy page says so).
**Limits:** ⟦MEASURE: convex_limits⟧ — Phase 1 records the free plan's function-call and storage caps in `PROGRESS.md`; the client batching (S-31) is sized so launch traffic stays under them.


**Acceptance:** AC-S30-1 `npx convex dev` deploys the schema with no type errors. AC-S30-2 the retention cron deletes a seeded 366-day-old lead and a 31-day-old abuseLog row in a test run, and keeps a 364-day-old lead.

---

## S-31 Convex API (`convex/*.ts`)
All public mutations that accept user text are **actions** that verify Turnstile first, then call an internal mutation. All inputs validated with `v.*` and the S-37 rules (shared `packages/validation` module used by both client and Convex).

| Function | Kind | Args | Returns / effect | Limits (rate-limiter) | Errors (ConvexError `code`) |
|---|---|---|---|---|---|
| `counters.track` | mutation | `{ sessionKey, events: [{ key, n }] }` (≤ 20 events, n 1–20, key matches `^(icon\|component\|palette\|template\|install\|support\|all):[a-z0-9-]{1,64}:(copy\|download\|install_copy\|template_use\|palette_copy\|support_copy)$`) | increments a random shard per key/day; returns `{ ok: true }` | 30 calls/min per sessionKey; 2,000/min global token bucket | `INVALID`, `RATE_LIMITED` |
| `counters.totals` | query | `{ keys: string[] }` (≤ 10) | `{ [key]: number }` from `counterTotals` | — | — |
| `counters.item` | query | `{ key }` | number | — | — |
| `counters.rollup` | internal mutation (cron 10 min) | — | sums shards → `counterTotals` | — | — |
| `mcpStats.flush` | internal HTTP action `POST /mcp-stats` (called by the Worker with `MCP_STATS_SECRET` header, batched every 60 s via `ctx.waitUntil`) | `{ counts: { [tool]: n } }` | adds to `all:mcp_call` and `mcp:{tool}:call` | 10/min | `UNAUTHORIZED` |
| `requests.submit` | action | `{ sessionKey, turnstileToken, type, title, details? }` | creates `pending` row; returns `{ ok: true }` | 10/hour per sessionKey | `TURNSTILE`, `INVALID`, `RATE_LIMITED` |
| `requests.list` | query | `{ tab: "top"\|"new"\|"done", cursor? }` | 20 per page, approved/planned/done only, no sessionKey | — | — |
| `requests.vote` | action | `{ sessionKey, turnstileToken, requestId }` | toggles vote; returns `{ voted, votes }` | 60/hour per sessionKey | `TURNSTILE`, `NOT_FOUND`, `RATE_LIMITED` |
| `supporters.submit` | action | `{ sessionKey, turnstileToken, displayName, link?, message?, channel, proofHint? }` | `pending` row | 3/day per sessionKey | `TURNSTILE`, `INVALID`, `RATE_LIMITED` |
| `supporters.list` | query | `{ cursor? }` | approved only; fields displayName, link, message, channel, month | — | — |
| `leads.submit` | action | `{ sessionKey, turnstileToken, name, email, company?, country?, need, budget?, timeline?, message, consent: true, lang }` | `leads` row; schedules `leads.notify` | 5/day per sessionKey | `TURNSTILE`, `INVALID`, `RATE_LIMITED` |
| `leads.notify` | internal action | `{ leadId }` | Resend e-mail to ⟦ASK: lead_email⟧ if `RESEND_API_KEY` set; sets `emailed` | — | logs only |
| `sketches.submit` | action | `{ sessionKey, turnstileToken, strokes, topResult?, intended?, registryVersion }` | row | 10/day per sessionKey | `TURNSTILE`, `INVALID`, `RATE_LIMITED` |
| `admin.*` (`listPending`, `reviewRequest`, `reviewSupporter`, `listLeads`, `markLead`, `deleteLead`, `deleteSketches`, `topCounters`, `health`) | query/mutation | each takes `{ adminToken, … }` | as S-28 | — | `UNAUTHORIZED` |

**Client batching (counters):** events go to an in-memory queue + `localStorage` (`artui:q`, max 200 events); flushed every 15 s, on `pagehide`/`visibilitychange=hidden` (via `navigator.sendBeacon` to a Convex HTTP action `POST /track` that wraps `counters.track`), or when 20 events accumulate. Offline: queue persists and flushes later; events older than 7 days are dropped.
**Turnstile verify (inside actions):** `POST https://challenges.cloudflare.com/turnstile/v0/siteverify` with `secret=TURNSTILE_SECRET`, `response=token`; require `success === true` and `hostname === "artui.tarunno.tech"` (or the preview host list in `TURNSTILE_HOSTS`).
**Convex-down behaviour (PX-029):** every live UI uses a 5 s timeout and falls back to `common.live.unavailable`; no page depends on Convex to render.


**Acceptance:** AC-S31-1 every action rejects a missing or failed Turnstile token with `TURNSTILE`. AC-S31-2 the 31st `counters.track` call in a minute from one sessionKey returns `RATE_LIMITED`. AC-S31-3 `admin.*` without the right token returns `UNAUTHORIZED`. AC-S31-4 with Convex unreachable, Home renders fully and shows `common.live.unavailable` within 5 s. AC-S31-5 `requests.list` and `supporters.list` never return sessionKey, proofHint or ipHash.

---

## S-32 MCP server (`apps/edge` remote + `packages/mcp-stdio` local; handlers in `packages/mcp-core`)
**ADR:** 07 · **Stories:** US-23–28, US-51 · **Feature:** F7
**Server info:** `name: "artui"`, `version: registryVersion` (e.g. `1.0.0+3fa9c2d1`), `instructions`: "Read-only access to ArtUI: Articon icons, ArtUI components, palettes and templates. Call design_rules before designing a page. Every result includes the registry version and a link to the docs page."
**Transport (remote):** Streamable HTTP at `POST /mcp` (JSON-RPC), stateless — no `Mcp-Session-Id`; `GET /mcp` returns 405 with `Allow: POST` unless the SDK requires SSE for GET (then 405 is still acceptable per spec for servers that don't offer it — verify); `OPTIONS` CORS preflight: `Access-Control-Allow-Origin: *`, methods POST, headers `content-type, mcp-protocol-version, accept`. Body limit 64 KB → 413 JSON-RPC error `-32600`.
**Local:** `npx -y @tarunno/artui-mcp` (stdio), bundles the same registry snapshot as the published version; `--registry <url|path>` flag to point at a newer snapshot.
**Common result shape:** every tool returns `content: [{ type: "text", text: <JSON string> }]` and `structuredContent` with the same object, which always includes `registryVersion` and, per item, `url` (site page). Tools declare `annotations: { readOnlyHint: true, openWorldHint: false }`.
**Errors:** invalid arguments → JSON-RPC `-32602` with message `Invalid arguments: <field> <rule>`; unknown name → tool result `isError: true`, text `No {kind} named "{name}". Try search_{kind}s with "{name}".` plus up to 5 suggestions; rate limited (remote only) → HTTP 429 with `Retry-After: 60` and JSON-RPC error `-32000` message `Rate limit reached (60 calls/min). Wait a minute, or run the local server: npx -y @tarunno/artui-mcp` (PX-012); internal → `-32603` `Internal error; retry later or use the local server.`
**Limits (PX-011):** Workers Rate Limiting binding: 60 calls/min per `CF-Connecting-IP` (constant `MCP_RATE_PER_MIN = 60`, shared with S-17 copy); WAF rule: 300 requests/10 s per IP on `/mcp` (block 60 s); Cache API: responses cached 1 h keyed by `sha256(tool + canonicalJSON(args) + registryVersion)`; output caps per tool below. Usage: in-memory per-isolate tool counts flushed to Convex `mcp-stats` every 60 s (`ctx.waitUntil`); no arguments, prompts or IPs are stored.

| Tool | Input schema (JSON Schema, `additionalProperties: false`) | Output (`structuredContent`) | Caps |
|---|---|---|---|
| `search_icons` | `{ query: string(1–80), limit?: int 1–50 = 12, category?: enum(24 slugs) }` | `{ registryVersion, results: [{ name, displayName, categories[], tags[], score, url }] }` | 50 results |
| `get_icon` | `{ name: string, variant?: "outline"\|"solid"\|"duotone"\|"tonal"\|"glass" = "outline", format?: "react"\|"svg"\|"html"\|"vue"\|"agent" = "react" }` | `{ registryVersion, name, displayName, variant, format, code, install: "npm i @tarunno/articon", motion: { trigger, durationMs, animatedParts[] }, a11y: { decorativeByDefault, suggestedLabel }, url }` | code ≤ 20 KB |
| `search_components` | `{ query: string(1–80), limit?: int 1–50 = 12, category?: enum(18 slugs), kind?: "component"\|"preset"\|"any" = "any" }` | `{ registryVersion, results: [{ name, kind, category, status, description, score, url }] }` | 50 |
| `get_component` | `{ name: string, format?: "import"\|"source" = "import" }` | import: `{ registryVersion, name, kind, status, install, import, css, props[], states[], keyboard[], aria, motion, url }`; source: same + `files: [{ path, content }]`, `dependencies[]` | source ≤ 200 KB, else `isError` with "Too large; use the CLI: npx @tarunno/artui-cli add {name}" |
| `list_palettes` | `{ group?: enum(7 slugs), mode?: "light"\|"dark" }` | `{ registryVersion, palettes: [{ slug, name, group, mode, bestFor, colors: { bg, primary, accent }, contrastTextOnBg, url }] }` | 68 |
| `get_palette` | `{ slug: string, format?: "css"\|"tailwind"\|"shadcn"\|"tokens"\|"themeconfig"\|"json" = "css" }` | `{ registryVersion, slug, name, mode, format, code, contrast, typePairing, url }` | — |
| `list_templates` | `{ tag?: string }` | `{ registryVersion, templates: [{ slug, name, description, stylePack, recommendedPalettes[], sections[], url }] }` | — |
| `get_template` | `{ slug: string, target?: "astro"\|"next"\|"vite" = "vite" }` | `{ registryVersion, slug, target, command: "npx @tarunno/artui-cli create {slug} --target {target}", componentsUsed[], iconsUsed[], sections[], url }` | — |
| `build_theme` | `{ palette: string, stylePack?: enum(15) = "clean-minimal", motion?: enum(8) = "calm", intensity?: "subtle"\|"standard"\|"expressive" = "standard", mode?: "light"\|"dark" = palette mode, density?: "compact"\|"comfortable"\|"spacious" = "comfortable" }` | `{ registryVersion, themeConfig, css, tailwind, contrastWarnings[], url: "/theme-lab?t=…" }` | — |
| `design_rules` | `{ topic?: "all"\|"color"\|"type"\|"motion"\|"layout"\|"accessibility"\|"bangla" = "all" }` | `{ registryVersion, rules: [{ id, rule, why }] }` — from `COLOR-PALETTES-AI-INSTRUCTIONS.md` anti-slop bans + ArtUI composition guidance + Bangla typography rules | ≤ 30 KB |

**Acceptance:** AC-S32-1 MCP Inspector lists 10 tools with these schemas against both transports. AC-S32-2 `search_icons {query:"bell"}` returns `bell` first, remote and local identical (CI contract test over 30 queries, PX-022). AC-S32-3 61st call in a minute from one IP gets 429 with the exact message. AC-S32-4 p95 latency for cached calls ≤ 100 ms at the edge ⟦MEASURE: search_latency⟧. AC-S32-5 no request body is logged.

---

## S-33 CLI `@tarunno/artui-cli` (bin `artui`)
**Stories:** US-50, US-21, US-13 · **Features:** F6, F25 · Node ≥ 20. Reads `https://artui.tarunno.tech/data/registry/meta.json` (pins the registry version it used in `artui.json`); `--registry <url|path>` overrides; works offline from cache `~/.cache/artui/<registryVersion>/`.

| Command | What it does | Flags | Exit codes |
|---|---|---|---|
| `artui init` | Detects framework (astro/next/vite by config files), writes `artui.json` `{ registryVersion, componentsDir: "src/components/artui", palette, stylePack }`, installs `@tarunno/artui @tarunno/articon` with the detected package manager (asks first: "Install 2 packages with {pm}? (Y/n)") | `--yes`, `--pm npm\|pnpm\|yarn\|bun`, `--palette <slug>` | 0 ok, 1 error, 2 user cancelled |
| `artui add <name...>` | Copies source files of each component (from `/r/{name}.json`) into `componentsDir`, resolves registry dependencies, prints import lines; aliases resolve to targets | `--overwrite`, `--dry-run`, `--dir <path>` | 0, 1, 3 not found (prints suggestions) |
| `artui create <template>` | Creates a new project folder from a template | `--target astro\|next\|vite` (required if not interactive), `--dir <name>` (default template slug), `--palette <slug>`, `--pm`, `--no-install` | 0, 1, 3 not found, 4 folder not empty |
| `artui theme` | Writes theme files: `artui.theme.json` + `src/styles/artui-theme.css` (+ Tailwind `@theme` with `--tailwind`) | `--palette`, `--pack`, `--motion`, `--mode`, `--tailwind` | 0, 1, 3 |
| `artui search <query>` | Prints top 10 icons and components with URLs | `--icons`, `--components`, `--json` | 0 |
| `artui --version` | Prints CLI version and registry version | — | 0 |

Messages (English only; exact): not found → `No item named "{name}". Did you mean: {suggestions}?`; folder not empty → `Folder "{dir}" isn't empty. Choose another name with --dir.`; offline with no cache → `Can't reach artui.tarunno.tech and there's no cached registry yet. Connect once, then it works offline.`; success (create) → `Created {dir} with the {template} template.\n  cd {dir}\n  {pm} run dev`.
**Acceptance:** AC-S33-1 `create` for 3 targets × 2 templates builds in CI. AC-S33-2 `add button` in a clean Vite app compiles. AC-S33-3 `--version` shows the registry version of the deployed site.

---

## S-34 Registry schema (`packages/registry/out/` → `/data/registry/`)
**ADR:** 08 · Generated by `pnpm registry:build`; validated by JSON Schemas in `packages/registry/schema/*.schema.json` (CI fails on any violation).
```text
meta.json
  { "registryVersion": "1.0.0+3fa9c2d1",
    "generatedAt": "2026-12-22T10:00:00Z",
    "packages": { "@tarunno/articon": "1.0.0", "@tarunno/artui": "1.0.0",
                  "@tarunno/artui-palettes": "1.0.0", "@tarunno/artui-cli": "1.0.0",
                  "@tarunno/artui-mcp": "1.0.0" },
    "counts": { "icons": 617, "iconCategories": 24, "components": 665, "aliases": 274,
                "palettes": 68, "templates": 14 },
    "files": { "icons": "icons/index.json", "components": "components/index.json",
               "palettes": "palettes/index.json", "templates": "templates/index.json",
               "search": "search/all.json", "draw": "draw/features.bin" } }
icons/index.json        [ { name, displayName, component, categories[], aliases[], family, tags[], keywordsBn[],
                            description, motionSummary, variants[], defaultTrigger, durationMs,
                            animatedParts[], soundVoices[], a11y{decorativeByDefault, suggestedLabel},
                            usedInTemplates[] } ]
icons/{name}.json       index record + svg{ outline, solid, duotone, tonal, glass } (strings)
components/index.json   [ { name, kind: "component"|"preset", category, categorySlug, family, status,
                            description, states[], presetOf?, aliasOf? (only in aliases.json), docs: bool } ]
components/{name}.json  index record + docs (from dist/docs/{Name}.json: props[], anatomy[], keyboard[],
                            aria, motion, sound, examples[]) + install{ package, import, css, shadcn, cli }
components/aliases.json { "<alias>": "<target>" }  (274)
palettes/index.json     palettes.json records + group slug + exports{ css, tailwind, shadcn, tokens, themeconfig }
templates/index.json    [ { slug, name, description, tags[], recommendedPalettes[], stylePack, sections[],
                            componentsUsed[], iconsUsed[], screenshots{ desktop, phone }, qa: "pass"|"fail" } ]
search/all.json         { v: 1, docs: [ { t: "i"|"c"|"p"|"t"|"g", id, n, k: [keywords], bn: [keywords], cat: [..] } ] }
search/icons.json       Articon dist-data/search-index.json (copied)
draw/features.bin       binary, see S-35.3; draw/names.json [ names in feature order ]
svg/{name}-{variant}.svg one static SVG per icon × variant (617 × 5), byte-equal to the package files; used by downloads and JSON-LD `contentUrl`
r/{name}.json           shadcn registry item (from ArtUI dist/registry/r) — served at /r/{name}.json
llms/                   sources for /llms.txt and /llms-full.txt (S-42)
```
`registryVersion = siteSemver + "+" + first8(sha256 of the sorted concatenation of every file in out/ except meta.json)`. Same input → same version (deterministic: sorted keys, no timestamps inside hashed files; `generatedAt` lives only in `meta.json`).


**Acceptance:** AC-S34-1 every file in `out/` validates against its JSON Schema in CI. AC-S34-2 two builds from the same commit give the same `registryVersion`. AC-S34-3 `meta.json` counts equal the counts in the source manifests (617 icons, 68 palettes, ≥ 14 templates).

---

## S-35 Build pipelines
**35.1 Order (root `pnpm build`):** `articon build` → `artui build:lib` + `docs:json` + `registry:copy` → `palettes build` (exports) → `registry:build` (S-34) → `search:build` → `draw:build` → `og:build` (cached by hash) → `web build` (Astro; copies registry to `public/data/registry`, writes `_redirects`, `_headers`, sitemaps, llms) → `mcp-stdio build` (bundles registry) → `edge build` (wrangler dry-run). Time budget ≤ 20 min on CI ⟦MEASURE: build_time⟧.
**35.2 Search index:** for each icon: name tokens (split on `-`), aliases, tags, keywordsBn, category names; components: name split on camel case, category, family, description words (stop-words removed); palettes: name, group, vibe, best-for words; templates: name, tags, sections. Normalisation: lowercase, NFKC, Bangla digits → Latin digits for numeric tokens, strip diacritics for Latin. Scorer (shared, `packages/registry/src/search.ts`, same as Articon's `searchIcons` weights): exact name 100, name prefix 60, alias exact 80, tag exact 40, keywordsBn exact 40, token prefix 20, category 10; ties broken by kind order (icons, components, palettes, templates) then name. Size budget `search/all.json` ≤ 120 KB gzip ⟦MEASURE: search_index_size⟧. Test: 60 fixture queries (40 icon from Articon v1.1 + 20 component/palette) with expected top-5 members.
**35.3 Draw features (`draw:build`):** for each icon's **outline** SVG: render with resvg to 64×64 (stroke width normalised to 2 px at 24 → 5.3 px at 64), threshold → binary; compute (a) Euclidean distance transform downsampled to 32×32, uint8 clamped to 0–31; (b) 7 Hu moments (log-scaled, float32); (c) 8-bin orientation histogram of edge gradients (float32); (d) bounding-box aspect ratio. File layout: header `{magic "ADRW", version 1, count, registryVersion hash}` then `count × (1024 bytes DT + 64 bytes descriptors)` → ≈ 1.1 KB × 617 ≈ 670 KB raw, gzip target ≤ 250 KB ⟦MEASURE: draw_features_size⟧. Query: user strokes → normalise (translate/scale to bounding box with 8 % padding, preserve aspect) → rasterise 64×64 at the same stroke width → edge points (≤ 400 sampled) → chamfer distance against each icon's DT (sample at edge points, mean) both directions (icon edge points precomputed, ≤ 200 per icon stored as uint8 pairs — add 400 bytes/icon) → `d = 0.6·chamfer + 0.25·huDist + 0.15·orientDist` (weights tuned on Hisan's set; record final weights in `PROGRESS.md`) → top 12. Eval: `pnpm draw:eval` prints top-1/top-5/top-12 on `qa/draw/sketches/*.json` (50 sketches with expected names ⟦ASK: draw_testset⟧).
**35.4 OG images:** per page type template (1200×630): wordmark, title, subtitle, visual (icon glyph 360 px / component screenshot / palette swatches / template screenshot), palette background from the item or the site palette. Output `/og/{type}/{slug}.png`; cache dir keyed by `sha256(template + data)` restored between CI runs ⟦MEASURE: og_build_time⟧.
**35.5 Screenshots:** components index thumbnails and template screenshots via Playwright at build (Phase 7/11), saved under `apps/web/public/shots/`, regenerated only when the item's source hash changes.


**Acceptance:** AC-S35-1 root `pnpm build` runs the steps in the order above from a clean clone. AC-S35-2 the 60 search fixture queries pass. AC-S35-3 `draw:eval` prints top-1/top-5/top-12 and the result is recorded in `PROGRESS.md` ⟦MEASURE: draw_top5⟧. AC-S35-4 a second build with no source change regenerates no OG image.

---

## S-36 SEO (details and keyword clusters in `SEO-PLAN.md`)
**Metadata templates:**
| Page | `<title>` (≤ 60) | description (≤ 155) |
|---|---|---|
| Home | ArtUI — free animated icons, UI components & templates | Hand-animated icons, 650+ React components, 68 palettes and templates. Free forever, accessible, and ready for your AI agent over MCP. |
| Icon | {displayName} animated icon — free SVG & React · ArtUI | {description} Free SVG, React and agent-ready code in 5 variants. |
| Icon category | {category} icons — free animated SVG · ArtUI | {count} free animated {category} icons for React and HTML, with SVG downloads and agent-ready code. |
| Component | {Name} — React component · ArtUI | {description} Accessible, themeable, with copy-paste source and shadcn install. |
| Component category | {category} — React components · ArtUI | {count} accessible {category} for React, themed by one config. Copy, install or use via MCP. |
| Palette | {name} colour palette — CSS, Tailwind & tokens · ArtUI | {vibe}. {mode} palette for {bestFor}. Contrast {ratio}:1. Copy as CSS, Tailwind or JSON. |
| Template | {name} template — free, built with ArtUI | {description} Start with one command for Astro, Next.js or Vite. |
| Draw | Draw an icon to find it · ArtUI | Sketch any icon and find it among 617 animated icons. Works offline, right in your browser. |
| Agents | Add ArtUI to Claude Code, Cursor or Codex (MCP) | One remote MCP server, no key: icons, components, palettes and templates for your AI agent. |
| /bn | ArtUI — বাংলা UI কম্পোনেন্ট, আইকন ও টেমপ্লেট | হাতে অ্যানিমেট করা আইকন, বাংলা-রেডি কম্পোনেন্ট, টাকার ফরম্যাট আর ক্যাশ-অন-ডেলিভারি চেকআউট — সবার জন্য ফ্রি। |
Other static pages: `{H1} · ArtUI` and their intro sentence (truncated at a word ≤ 155).
**Head tags (every indexable page):** canonical (absolute, no query), `og:title/description/image/url/type`, `twitter:card=summary_large_image`, `hreflang` (`en`, `bn`, `x-default`) only on the 5 page pairs that exist in both languages (`/`↔`/bn`, `/support`↔`/bn/support`, `/privacy`↔`/bn/privacy`, `/docs/getting-started`↔`/bn/guide`), `theme-color` from the active palette bg.
**JSON-LD:** site-wide `WebSite` + `SearchAction` (`/icons?q={search_term_string}`) + `Organization` (Tarunno, url tarunno.tech) on Home; Icon → `ImageObject` (contentUrl = outline SVG, license = /license, creator = Organization) + `SoftwareSourceCode` (codeRepository, programmingLanguage "TypeScript", runtimePlatform "React"); Component → `SoftwareSourceCode`; Palette → `CreativeWork`; Template → `SoftwareSourceCode` + `CreativeWork`; all detail pages → `BreadcrumbList`; Docs → `TechArticle`. No `AggregateRating`, no review markup (nothing invented).
**Sitemaps:** `/sitemap-index.xml` → `sitemap-pages.xml`, `sitemap-icons.xml`, `sitemap-icon-categories.xml`, `sitemap-components.xml`, `sitemap-component-categories.xml`, `sitemap-palettes.xml`, `sitemap-templates.xml`, `sitemap-docs.xml`; each ≤ 50,000 URLs; `lastmod` = item's source-hash change date (stored in registry), not build time. Excluded: aliases, previews, `/admin`, noindex pages.
**robots.txt:** `User-agent: *` · `Allow: /` · `Disallow: /admin` · `Disallow: /mcp` · `Sitemap: https://artui.tarunno.tech/sitemap-index.xml`. Before launch (`INDEXING=off`, Phase 1–13): `Disallow: /` and `<meta name="robots" content="noindex">` on every page; Phase 14 flips `INDEXING=on`.
**IndexNow:** on deploy with `INDEXING=on`, POST changed URLs (diff of sitemap `lastmod`) to `https://api.indexnow.org/indexnow` with key file `/{INDEXNOW_KEY}.txt`.
**Internal links:** every detail page links to its category, 8 related items and 1 cross-type link (icon → templates using it; component → icons in its demo; palette → templates recommending it).


**Acceptance:** AC-S36-1 every indexable page has a unique title ≤ 60 and description ≤ 155 (CI check over all built HTML). AC-S36-2 JSON-LD on 10 sample pages passes the Schema.org validator. AC-S36-3 with `INDEXING=off` every page is noindex and robots.txt disallows all; with `on`, the reverse. AC-S36-4 no sitemap lists an alias, preview or noindex URL.

---

## S-37 Validation catalogue (shared `packages/validation`, used client + Convex)
| Rule key | Applies to | Rule | en | bn |
|---|---|---|---|---|
| val.required | any required field | non-empty after trim | This field is required. | এই ঘরটি পূরণ করতে হবে। |
| val.name.length | hire name | 2–80 chars | Please enter 2 to 80 characters. | ২ থেকে ৮০ অক্ষর লিখুন। |
| val.email | hire email | RFC-5322 simplified `^[^\s@]+@[^\s@]+\.[^\s@]{2,}$`, ≤ 254 | Enter an email like name@example.com. | name@example.com এর মতো একটি ইমেইল দিন। |
| val.message.short | hire message | ≥ 20 chars | Tell us a little more — at least 20 characters. | আরেকটু লিখুন — অন্তত ২০ অক্ষর। |
| val.message.long | hire message | ≤ 2,000 | Please keep it under 2,000 characters. | ২,০০০ অক্ষরের মধ্যে রাখুন। |
| val.consent | hire consent | must be checked | Please tick the box so we can store your details and reply. | আপনার তথ্য রেখে উত্তর দিতে বক্সটিতে টিক দিন। |
| val.choice | radio groups | one selected | Please choose one option. | একটি অপশন বাছুন। |
| val.req.title | request title | 3–60 chars | Use 3 to 60 characters. | ৩ থেকে ৬০ অক্ষর ব্যবহার করুন। |
| val.req.details | request details | ≤ 500 | Please keep details under 500 characters. | বিস্তারিত ৫০০ অক্ষরের মধ্যে রাখুন। |
| val.sup.name | supporter name | 2–40 chars, no URL in it | Use 2 to 40 characters, without a link. | লিংক ছাড়া ২ থেকে ৪০ অক্ষর ব্যবহার করুন। |
| val.url | supporter link | `https://` URL, ≤ 200, host has a dot | Enter a full link starting with https://. | https:// দিয়ে শুরু পুরো লিংক দিন। |
| val.sup.message | supporter message | ≤ 120 | Please keep it under 120 characters. | ১২০ অক্ষরের মধ্যে রাখুন। |
| val.proof.long | supporter proof | ≤ 12 chars | Just a few characters are enough — never a full ID. | কয়েকটি অক্ষরই যথেষ্ট — কখনো পুরো আইডি নয়। |
| val.links.max | any free text | ≤ 2 URLs | Please include at most 2 links. | সর্বোচ্চ ২টি লিংক দিন। |
| val.summary | any form with errors | — | Please fix {n} field(s) below. | নিচের {n}টি ঘর ঠিক করুন। |

**Keys defined inline in page specs, repeated here so the copy generator finds them:**
| key | en | bn |
|---|---|---|
| icon.download.fail | Download didn't start. Right-click the preview and save it, or copy the SVG. | ডাউনলোড শুরু হয়নি। প্রিভিউতে রাইট-ক্লিক করে সেভ করুন, অথবা SVG কপি করুন। |
| lab.reduced | Your device asks for reduced motion, so motion previews are paused. | আপনার ডিভাইস কম অ্যানিমেশন চায়, তাই মোশন প্রিভিউ থামানো আছে। |
| iconcat.bd.note | Religious and national symbols are drawn with equal care and only calm motion. | ধর্মীয় ও জাতীয় প্রতীকগুলো সমান যত্নে আঁকা, আর শুধু শান্ত অ্যানিমেশন। |
**Rules for all text:** trimmed; control characters removed; stored as plain text and rendered as text (never HTML); Bengali and Latin allowed; profanity filter **not** used (moderation instead).
**BD phone** (used by ArtUI `BDPhoneField` in templates, not by site forms): normalise `+880`/`880`/spaces/Bangla digits, then `^01[3-9]\d{8}$` `[FACT ENHANCE-ARTUI §3]`; message: "Enter an 11-digit mobile number starting with 01." / "০১ দিয়ে শুরু ১১ অঙ্কের মোবাইল নম্বর দিন।".


**Acceptance:** AC-S37-1 client and Convex use the same validation module (one import path). AC-S37-2 every rule has a unit test with one passing and one failing value. AC-S37-3 error messages are linked to their fields with `aria-describedby` and the summary is announced in a live region.

---

## S-38 Non-functional requirements
**Performance (mid-range Android, 4G — Lighthouse "mobile" + WebPageTest Moto G Power class):** LCP ≤ 2.0 s · INP ≤ 200 ms · CLS ≤ 0.05 · JS ≤ 120 KB gzip per content page (home ≤ 120 KB after all islands, first-load ≤ 60 KB) · CSS ≤ 40 KB gzip per page · fonts ≤ 2 families preloaded (display + body Latin subsets, `font-display: swap`) · images WebP/AVIF with width/height · Lighthouse mobile ≥ 90 performance, 100 accessibility, ≥ 95 best practices, 100 SEO on Home, /icons, /icons/bell, /components/button, /templates/saas-landing ⟦MEASURE: lighthouse_mobile⟧ ⟦MEASURE: cwv⟧. CI budgets (Lighthouse CI) fail the build when exceeded by > 10 %.
**Availability:** static assets served by Cloudflare; Convex outage never breaks pages (PX-029); MCP availability = Workers availability; status link to Cloudflare/Convex status pages in the footer "Status".
**Browsers (tested by Playwright + Chrome QA):** Chrome/Edge last 2, Safari iOS 17+ and macOS last 2, Firefox last 2 and ESR, **Samsung Internet** last 2, **Facebook in-app browser** (Android WebView + iOS WKWebView: Chrome QA opens a shared link in each and checks Home, an icon page, Support). Progressive enhancement: View Transitions, scroll-driven animations, `navigator.share` optional.
**Accessibility:** WCAG 2.2 AA; axe 0 violations on every page type sample (CI over 40 URLs) and every template; keyboard-only path tested for search, icon copy, component install, draw text alternative, support tabs, hire form; manual screen-reader pass by Hisan ⟦ASK: sr_check⟧ with `qa/MANUAL-SR-CHECKLIST.md`.
**Motion & sound:** `prefers-reduced-motion` honoured everywhere + site toggle; no autoplaying sound; sound volume default 40 %; sound loudness normalised ⟦MEASURE: sound_loudness⟧.
**Security:** CSP via `_headers`: `default-src 'self'; script-src 'self' https://challenges.cloudflare.com https://static.cloudflareinsights.com; connect-src 'self' https://*.convex.cloud wss://*.convex.cloud https://cloudflareinsights.com; frame-src 'self' https://challenges.cloudflare.com; img-src 'self' data:; style-src 'self' 'unsafe-inline'; font-src 'self'; base-uri 'self'; form-action 'self'` (verify Convex hostnames in Phase 1); `X-Content-Type-Options: nosniff`; `Referrer-Policy: strict-origin-when-cross-origin`; `Permissions-Policy: camera=(), microphone=(), geolocation=()`; HSTS via Cloudflare.
**Data:** budgets per Convex (S-30) and Cloudflare free plan ⟦MEASURE: cf_limits⟧; cost target ৳0/month at launch.
**Maintainability:** TypeScript strict; one registry; ≤ 5 runtime dependencies in `apps/web` islands beyond React/ArtUI/Articon/Convex (Lenis, fflate); weekly maintenance routine (PX-021) in `CLAUDE.md`.


**Acceptance:** AC-S38-1 Lighthouse CI enforces the budgets on the 5 named URLs. AC-S38-2 axe reports 0 violations on the 40-URL sample. AC-S38-3 the Chrome QA report lists every browser above with pass or fail. AC-S38-4 response headers on `/` include the CSP and the 3 security headers.

---

## S-39 Analytics events (anonymous counts only — ADR-12)
| Event | Key pattern | Fired when | Shown where |
|---|---|---|---|
| copy | `icon:{name}:copy`, `component:{name}:copy`, `palette:{slug}:palette_copy` | any Copy action on that item | item page (small "Copied {n} times" line, hidden below 10), home totals |
| download | `icon:{name}:download` | SVG download | totals |
| install_copy | `install:{client}:install_copy` (`claude-code`, `cursor`, `codex`, `vscode`, `desktop`, `generic`, `local`, `cli`, `shadcn`, `npm`) | copying an install command or pressing the Cursor button | home "install commands copied" |
| template_use | `template:{slug}:template_use` | copying a create command | template page |
| support_copy | `support:{channel}:support_copy` (`gumroad-click`, `payid`, `address`, `bkash`) | support copy/click (no amounts) | admin only |
| mcp_call | `mcp:{tool}:call` | server side (S-32) | home "MCP tool calls" |
| totals | `all:copy`, `all:install_copy`, `all:mcp_call` | rolled up | home |
Nothing else is tracked by ArtUI; page views come from Cloudflare Web Analytics only. **Tokens saved (estimate)** = Σ `all:copy` by kind × `tokensPerItem[kind]` ⟦MEASURE: tokens_per_item⟧; hidden (C-04) until the benchmark is measured.


**Acceptance:** AC-S39-1 no event carries a user id, IP, amount or free text. AC-S39-2 the per-item copy count stays hidden below 10. AC-S39-3 the tokens-saved line is hidden while the benchmark status is not `measured`.

---

## S-40 Security & configuration
**Secrets (never in files; set in Cloudflare/Convex/GitHub dashboards by Hisan or via `wrangler secret put` / `npx convex env set` with Hisan present):** Cloudflare: `MCP_STATS_SECRET`, `INDEXNOW_KEY` (public by design — the key file is served; still kept as a var); Convex: `TURNSTILE_SECRET`, `ADMIN_TOKEN`, `IP_SALT` (only used if `ipHash` is obtainable, ADR-10), `MCP_STATS_SECRET`, `RESEND_API_KEY` (optional), `LEAD_EMAIL`, `TURNSTILE_HOSTS`; GitHub Actions: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `CONVEX_DEPLOY_KEY`, `NPM_TOKEN` (only if trusted publishing is unavailable), `SUPPORT_SHA256` (Hisan's address hash list). Public env (build): `PUBLIC_CONVEX_URL`, `PUBLIC_TURNSTILE_SITE_KEY`, `INDEXING` (`off`|`on`).
**`apps/web/src/config/support.ts`** — typed by Hisan himself; agents create the file with this exact shape and **empty strings**, and never fill values:
```ts
// OWNER: Hisan. Agents must not edit values in this file. CODEOWNERS requires Hisan's review.
export const support = {
  gumroad: { url: "" },                       // e.g. https://<name>.gumroad.com/l/<product>
  binance: { payId: "" },                     // Binance Pay ID
  crypto: [] as Array<{ coin: string; network: string; address: string; memo?: string }>,
  bkash: { number: "", qrImage: "" },         // qrImage: path under /public/support/ if Hisan adds one
} as const;
```
**CI hash check (`scripts/check-support.mjs`):** computes `sha256(payId)` and `sha256(address)` for each crypto entry and compares with the newline-separated list in secret `SUPPORT_SHA256`; mismatch, extra or missing entry → fail with "support.ts changed without a matching hash. Ask Hisan." On `main`, an empty `crypto` array or empty `payId` also fails (crypto is mandatory). Until Hisan types the values (Day 5), this empty-value rule is off: it runs only when the GitHub repo variable `SUPPORT_REQUIRED` is `true`, which Hisan sets right after typing them; Phase 14 will not release unless it is `true` `[PROXY]` PX-064. On PR branches from forks the check is skipped (secret unavailable) but `CODEOWNERS` (`/apps/web/src/config/support.ts @<hisan-github>`) blocks merge without Hisan's review. A second CI grep fails if any 26+ char base58/hex/bech32-looking string appears outside `support.ts`.
**Repo hygiene:** `.gitignore` has `incoming/`, `.env*`, `.dev.vars`, `qa/out/`, `**/node_modules`; secret scanning + push protection on in GitHub; Dependabot weekly.


**Acceptance:** AC-S40-1 on `main`, CI fails when `support.ts` has a value whose hash isn't in `SUPPORT_SHA256`, and, once `SUPPORT_REQUIRED` is `true`, when the crypto list or `payId` is empty. AC-S40-2 the address-pattern grep fails on a planted test string outside `support.ts`. AC-S40-3 `git grep` finds no secret value in tracked files. AC-S40-4 agents only ever create `support.ts` with empty strings.

---

## S-41 Integrations — exact install strings (shared constants `packages/registry/src/install.ts`)
Verify each in Phase 0 and record "verified {date}" in `PROGRESS.md`; unverified tabs stay hidden (S-17).
- **Remote URL:** `https://artui.tarunno.tech/mcp`
- **Claude Code (remote):** `claude mcp add --transport http artui https://artui.tarunno.tech/mcp`
- **Claude Code (plugin + skill):** `/plugin marketplace add {github_repo}` then `/plugin install artui@artui` — plugin in `integrations/claude-code/` with `.claude-plugin/marketplace.json`, `plugins/artui/.claude-plugin/plugin.json`, `.mcp.json` (remote server), `skills/artui/SKILL.md` (when to use ArtUI, tool order: design_rules → search → get) ⟦ASK: github_repo⟧.
- **Cursor deeplink:** `cursor://anysphere.cursor-deeplink/mcp/install?name=artui&config={base64(JSON.stringify({"url":"https://artui.tarunno.tech/mcp"}))}`; fallback `mcp.json`: `{ "mcpServers": { "artui": { "url": "https://artui.tarunno.tech/mcp" } } }`.
- **Codex:** `codex mcp add artui --url https://artui.tarunno.tech/mcp`; config: `[mcp_servers.artui]\nurl = "https://artui.tarunno.tech/mcp"`; local: `codex mcp add artui -- npx -y @tarunno/artui-mcp`.
- **VS Code:** format verified in Phase 0 (deeplink or `.vscode/mcp.json` `{ "servers": { "artui": { "type": "http", "url": "https://artui.tarunno.tech/mcp" } } }`) — shown only after verification.
- **Claude Desktop:** extension or config format verified in Phase 0 — shown only after verification; otherwise covered by "Other clients".
- **Other clients (generic):** `{ "mcpServers": { "artui": { "url": "https://artui.tarunno.tech/mcp" } } }`; stdio: `{ "mcpServers": { "artui": { "command": "npx", "args": ["-y", "@tarunno/artui-mcp"] } } }`.
- **Local (npx):** `npx -y @tarunno/artui-mcp`
- **shadcn:** `npx shadcn@latest add https://artui.tarunno.tech/r/{name}.json`
- **CLI:** `npx @tarunno/artui-cli add {name}` · `npx @tarunno/artui-cli create {slug} --target {target}`
- **MCP directories** (listing, Phase 14): official MCP registry (namespace ⟦ASK: mcp_registry_namespace⟧), Smithery, Glama, PulseMCP, mcp.so — each listing uses only the facts on `/agents`.


**Acceptance:** AC-S41-1 each install string on `/agents` comes from `install.ts`, and the page and README are checked against it in CI. AC-S41-2 each tab shown has a "verified {date}" line in `PROGRESS.md`. AC-S41-3 the Cursor deeplink decodes to the exact JSON above.

---

## S-42 llms.txt and llms-full.txt
**`/llms.txt`** (≤ 10 KB): `# ArtUI` + one-paragraph summary + `## Use with agents` (MCP URL, local command, tool list) + `## Docs` (links to the 9 docs pages with one-line descriptions) + `## Catalogues` (links to `/data/registry/icons/index.json`, `components/index.json`, `palettes/index.json`, `templates/index.json`) + `## Optional` (link to `/llms-full.txt`).
**`/llms-full.txt`** (≤ 2 MB): the 9 docs pages as Markdown, then a compact table per catalogue (icons: name, categories, description; components: name, kind, category, description; palettes: slug, mode, best for; templates: slug, description), then the design rules (same text as `design_rules`). Both generated at build from the registry; `registryVersion` in the first line.
**Acceptance:** AC-S42-1 both files exist, are UTF-8 plain text, and every link in them returns 200. AC-S42-2 `llms-full.txt` stays under 2 MB (CI).

---
*End of specs.md. Every `⟦ASK⟧` and `⟦MEASURE⟧` here is listed once in `OPEN-QUESTIONS.md`; every PX id in `decisions-log.md`.*
