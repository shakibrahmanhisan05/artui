# PHASE 1 — Walking skeleton (live on Day 1) (track: SITE · day 1 of 7 · time box 6 h)

## 0. Paste-in context
**Product.** **ArtUI** (artui.tarunno.tech, by Tarunno, owner Shakib Rahman Hisan) is a free, open-source library of hand-animated icons (**Articon**, 617 at launch incl. a 20-icon Bangladesh pack), React components (652 components and presets, 665 with v1.1), 68 palettes and ≥ 14 templates, for developers, designers and AI agents. Everything is free forever; agents install it over a remote MCP server (`https://artui.tarunno.tech/mcp`, no key) or `npx -y @tarunno/artui-mcp`. Bangla and Bangladesh support is first-class. npm packages: `@tarunno/articon`, `@tarunno/artui`, `@tarunno/artui-palettes`, `@tarunno/artui-cli` (bin `artui`), `@tarunno/artui-mcp` — all 1.0.0 at launch.
**Deadline.** Build days 1–7 = Wed 16 – Tue 22 Dec 2026 (Asia/Dhaka); public launch on Day 7. Merge points: M1 end of Day 2, M2 end of Day 4, M3 end of Day 5; merge cut-off Day 6 12:00 (later work ships as 1.1.x).
**Licence, trademark and truth rules.**
- Code MIT; root LICENSE keeps both lines "Copyright (c) 2026 The ArtUI authors" and "Copyright (c) 2026 Articon contributors". Palettes licence MIT unless Hisan picks CC0 ⟦ASK: palettes_licence⟧. Fonts keep SIL OFL notices. Third-party items go in `THIRD_PARTY.md`.
- Claude, Anthropic, Cursor, OpenAI, Codex, GitHub, bKash, Binance (and VS Code, Gumroad, Cloudflare…) are third-party marks: names in plain text only, no logos at launch, never imply endorsement. Footer + `/agents` disclaimer: "Not affiliated with Anthropic, OpenAI, Cursor or any agent vendor." "Buy me a Claude" is only a sub-line, never a button, heading or logo.
- Honest numbers: no invented counts, users, ratings, testimonials or logos. Counts come from `meta.json`; anything unmeasured is ⟦MEASURE⟧ and is not shown.
- Crypto (Binance) is a **mandatory, always-visible** support channel. Addresses and the Pay ID live only in `apps/web/src/config/support.ts`, typed by Hisan; agents create that file with empty strings and never type, copy or edit a value (CODEOWNERS + SHA-256 CI check).
**Decisions in force (ADRs.md).**
- **ADR-01 Frontend framework and rendering:** **A — Astro 6, `output: 'static'`**, `@astrojs/react` for islands (`client:visible` / `client:idle` / `client:only` where needed), `@astrojs/mdx` for docs, `@astrojs/sitemap` (or our own sitemap generator, ADR-11/SEO-PLAN), no SSR adapter.
- **ADR-02 Cloudflare deployment shape and custom domain:** **A**, using **Option A DNS move done in Phase 0** with the record table and Hisan's approval; Hisan changes the nameservers himself.
- **ADR-03 Styling:** **A.** Site CSS lives in `apps/web/src/styles/site.css` (layers: `artui.base, artui.components, artui.recipes, site`), uses only `--aui-*` tokens, no hex values outside `design-reference.md` tokens (lint: stylelint `color-no-hex` in `site.css`).
- **ADR-04 Smooth scroll and motion libraries:** **A.** Lenis loads only when `(pointer: fine) and (prefers-reduced-motion: no-preference)` and low-data is off; never on `/bn`; destroyed when the user toggles Reduce motion.
- **ADR-05 Search:** **A**, lazy-loaded on first open of the search dialog; site UI = ArtUI `CommandPalette`.
- **ADR-06 Draw to find:** **A**; C is [POST].
- **ADR-07 MCP server stack:** **A.** Server name `artui`, `serverInfo.version = registryVersion`.
- **ADR-08 Registry: single source of truth:** `packages/registry` (private, not published) has `pnpm registry:build`, which reads `packages/articon/dist-data/*`, `packages/artui/dist/docs/*.json` + `registry/manifest.json` + `dist/registry/r/*.json`, `packages/palettes/palettes.json` and template metadata, then writes …
- **ADR-09 Convex schema scope:** Convex holds only: `counterShards`, `requests`, `requestVotes`, `supporters`, `leads`, `sketches` (+ tables owned by the `@convex-dev/rate-limiter` component).
- **ADR-10 Anti-abuse:** (1) Cloudflare **Turnstile** (managed widget) on every form: request, vote (one token per page view, reused within its validity), supporter claim, lead, sketch share; (2) Convex rate limiter per `sessionKey` and per action (limits in `specs.md § S-31`); (3) **WAF rate-limiting rule** on `/mcp` …
- **ADR-11 OG image generation:** **A**, with templates per page type (icon, component, palette, template, generic).
- **ADR-12 Analytics:** Cloudflare Web Analytics (cookie-less beacon) for traffic; Convex counters for product events (`copy`, `download`, `install_copy`, `mcp_call`, `template_use`, `palette_copy`); anonymous, aggregated per item per day; no cookies, no fingerprinting.
- **ADR-13 CI/CD and releases:** GitHub Actions: `ci.yml` on PR: install (pnpm, frozen lockfile) → lint → typecheck → unit tests → package QA (Articon `qa`, ArtUI tests) → registry build → web build → Playwright smoke (Chromium; WebKit + Firefox on `main`) → axe → Lighthouse CI on 5 URLs (budgets) → support-address hash check.
- **ADR-14 Donations stack:** - **Card / Apple Pay / Google Pay:** a plain link to Hisan's Gumroad "Supporter Pack" (pay what you want, from $3; membership tier) — **no Gumroad script on the site** (performance and privacy).
- **ADR-15 Monorepo tooling:** **pnpm workspaces, Node 24 LTS, no Turborepo at launch** (add only if CI > 15 min).
- **ADR-16 Auth and admin:** no visitor accounts
- **ADR-17 i18n and fonts:** English primary; Bangla for `/bn`, `/bn/support`, `/bn/guide`, `/bn/privacy` and key microcopy
- **ADR-18 Notifications and error tracking:** no Sentry at launch (Workers observability logs + browser console in Chrome QA).
**Pinned stack** (exact versions are recorded in `CLAUDE.md §3` after Phase 0):
| Tool | Constraint | Source |
|---|---|---|
| Node | 24 LTS (verify) | ADR-15 |
| pnpm | 10.x (verify) | ADR-15 |
| TypeScript | ^7.0.2 in packages (from zips); `apps/web` may pin 5.9 if `astro check` needs it | §D1/§D2, DIGEST-FIX-2 |
| React / React DOM | ^19.3.1 (from zips) | §D2 |
| Astro | 6.x (verify) + `@astrojs/react`, `@astrojs/mdx` | ADR-01 |
| esbuild / tsx / vitest | ^0.28.2 / ^4.23.15 / ^5.1.2 (from zips) | §D1 |
| Wrangler | 4.x (verify) | ADR-02 |
| Convex | latest (verify) + `@convex-dev/rate-limiter` | ADR-09 |
| MCP SDK | `@modelcontextprotocol/sdk` latest 1.x (verify) | ADR-07 |
| Satori / resvg-js | latest (verify) | ADR-11 |
| Lenis | latest (verify) | ADR-04 |
| Playwright | latest (Chromium, WebKit, Firefox) | ADR-13 |
| Changesets | latest | ADR-13 |
**Repo layout (target; folders appear as phases create them).**
```
<repo root>  (GitHub ⟦ASK: github_repo⟧, interim tarunno/artui)
├─ CLAUDE.md · AGENTS.md · START-HERE.md · PROGRESS.md · OPEN-QUESTIONS.md · all spec .md files
├─ incoming/                (gitignored) Hisan's zips
├─ apps/web/                Astro 6 static site + React islands (ADR-01)
├─ apps/edge/               Cloudflare Worker "artui": static assets + /mcp (ADR-02, ADR-07)
├─ packages/articon/        @tarunno/articon        (ARTICON track)
├─ packages/artui/          @tarunno/artui          (ARTUI track)
├─ packages/palettes/       @tarunno/artui-palettes (ARTUI track)
├─ packages/registry/       private: registry build → out/ (ADR-08, S-34)
├─ packages/mcp-core/       private: the 10 MCP tool handlers (S-32)
├─ packages/mcp-stdio/      @tarunno/artui-mcp (stdio)
├─ packages/cli/            @tarunno/artui-cli (S-33)
├─ packages/validation/     private: shared validators (S-37)
├─ integrations/claude-code/ plugin marketplace + skill + .mcp.json (S-41)
├─ convex/                  schema + functions (S-30, S-31)
├─ qa/                      tests, sheets, reports (qa/out/ gitignored, never deployed)
├─ scripts/                 check-support.mjs, gen-copy, etc.
└─ .github/                 workflows (ci, deploy, release), CODEOWNERS, FUNDING.yml
```
**Track dependencies for this phase.** Phase 0 merged. Uses Articon 0.1.0 data as unpacked in Phase 0 (v1.1 search arrives at M1).

## 1. Read first
- `CLAUDE.md`, `AGENTS.md`
- `specs.md` S-00, S-01, S-03, S-05, S-30, S-31, S-32, S-34 (embedded below; build the *minimum* parts named in T-list only)
- `design-reference.md` §1–§3, §7 (embedded)
- `BRAND-VOICE.md` (how copy keys work)
- `roadmap.md` §2 (embedded)

## 2. Preconditions
- Phase 0 PR merged; `pnpm install` works on `track/site`.
- The DNS step from Phase 0 has at least started; *Active* is not required — deploy to the `*.workers.dev` URL until it is (PX-063). The GitHub Actions secrets `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `CONVEX_DEPLOY_KEY` exist (Hisan confirms by name).
- Convex project created by Hisan; `PUBLIC_CONVEX_URL` known.
- If any check fails: stop and report (do not work around it).

## 3. Goal & scope
**Goal:** The smallest end-to-end slice really live on Cloudflare: icons grid, one icon page with Copy React, one Convex counter, one remote MCP tool, noindex everywhere, deployed by GitHub Actions.
**In scope:** `apps/web` Astro 6 static scaffold with the site shell (S-01 minimum: header, footer with disclaimer, theme toggle), `/icons` (597 tiles, name filter), `/icons/bell` (preview + Copy React), counter `icon:bell:copy`, `packages/registry` (icons only), `packages/mcp-core` with `search_icons`, `apps/edge` Worker `artui` with `POST /mcp`, `robots.txt` = `Disallow: /`, noindex meta, i18n generator port, custom domain.
**Out of scope:** All other pages and tools; OG images; search dialog; Bangla pages; v1.1 Articon keywords (M1).

## 4. Embedded specs (copied here, not just referenced)
_Copied verbatim from the approved files on 15 Dec 2026. If the repo copy differs later, the repo copy wins and you report the difference._

### 4.1 Phase 1 definition (roadmap.md §2)

#### 2. Phase 1 — walking skeleton (live on Day 1) `[FACT §10.2 S7]`
Smallest end-to-end slice that is really live on Cloudflare: pnpm monorepo (packages unzipped from `incoming/`), registry build (icons only, from Articon 0.1.0 data), `/icons` (grid of 597, client filter by name), **one icon page** `/icons/bell` (preview + Copy React), **copy action** that increments **one Convex counter** (`icon:bell:copy`) and shows the total, **one MCP tool** `search_icons` on remote `POST /mcp` in the `artui` Worker, `robots.txt` = `Disallow: /`, noindex meta, deploy via GitHub Actions. Live URL: `https://artui.tarunno.tech` if Hisan has finished DNS (ADR-02 Option A) ⟦ASK: dns_option⟧, otherwise the Worker's `*.workers.dev` URL until DNS is done `[PROXY PX-063]`. Done = MCP Inspector lists `search_icons` and returns `bell` for "bell" against the live URL; Copy increments the counter in Convex.

### 4.2 S-00 Conventions

#### S-00 Conventions (apply to every page)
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

##### Common copy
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

### 4.3 S-01 Global shell

#### S-01 Global shell (header, footer, preferences, search, transitions)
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
| shell.cta.agent | Add to my AI agent | আমার AI এজেন্টে যোগ করুন |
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

### 4.4 S-03 Icons index

#### S-03 Icons index `/icons`
**Stories:** US-01, US-02, US-03, US-04, US-29, US-32 · **Features:** F1, F8, F9
**Layout @1440:** H1 + count line; left rail (240 px) with category list (24, counts) and filters; main: control bar (search input, Variant `SegmentedControl` outline/solid/duotone/tonal/glass, Size `Slider` 16–64 step 4 default 32, Stroke `Slider` 1–3 step 0.25 default 2 (outline/duotone only), Colour picker: "Theme" / custom hex, Animate on `Select` hover/click/off), then a virtualised grid of tiles (tile 112×112, icon + name). **@390:** H1, search, a "Filters" button opening a `BottomSheet` with all controls + categories; grid 4 columns of 84×96 tiles.
**Grid:** renders the first 96 tiles in HTML (SEO + no-JS), virtualises the rest (`content-visibility: auto` + windowing island) ⟦MEASURE: icons_grid_longtask⟧ ≤ 50 ms long tasks. Tile = link to `/icons/[name]` plus a hover "Copy" mini-button (copies the React import line). Keyboard: grid is a list of links; `Tab` reaches each; the copy mini-button is reachable via `Tab` after its link.
**URL state:** `?q=`, `?variant=`, `?category=` mirror controls (shareable). Controls persist in `sessionStorage` per tab.

| key | en | bn |
|---|---|---|
| icons.h1 | Animated icons | অ্যানিমেটেড আইকন |
| icons.count | {n} hand-drawn icons in 5 variants. Hover, tap or focus to see them move. | {n}টি হাতে আঁকা আইকন, ৫টি ভ্যারিয়েন্টে। নড়াচড়া দেখতে হোভার, ট্যাপ বা ফোকাস করুন। |
| icons.search.placeholder | Search icons in English or বাংলা | ইংরেজি বা বাংলায় আইকন খুঁজুন |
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

**States:** loading — first 96 tiles are static HTML; the rest skeleton tiles until the island mounts. empty — `icons.empty` + buttons "Try drawing it" (`/draw`) and "Request this icon" (`/requests?type=icon&q=`). error — island fails → static first 96 remain + "See every icon by category" links. success — copy toast. offline — works fully once loaded (grid data cached). reduced-motion — icons don't animate on hover; click shows the end pose instantly. sound-on — hover/focus sound per icon; at most one sound per 120 ms.
**Acceptance:** AC-S03-1 search "টাকা" puts `taka-sign` in the top 5. AC-S03-2 changing variant re-renders all visible tiles in ≤ 100 ms. AC-S03-3 `?q=bell&variant=solid` opens pre-filtered. AC-S03-4 grid has no horizontal overflow at 320 px.

### 4.5 S-05 Icon detail

#### S-05 Icon detail `/icons/[name]` (617)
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

### 4.6 S-30 Convex data model (build only `counterShards` now)

#### S-30 Convex data model (`convex/schema.ts`)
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

### 4.7 S-31 Convex API (build only the counter increment/read now)

#### S-31 Convex API (`convex/*.ts`)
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

### 4.8 S-32 MCP server (build only `search_icons` now)

#### S-32 MCP server (`apps/edge` remote + `packages/mcp-stdio` local; handlers in `packages/mcp-core`)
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

### 4.9 S-34 Registry schema (icons part only now)

#### S-34 Registry schema (`packages/registry/out/` → `/data/registry/`)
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

### 4.10 design-reference.md §1 Theme

#### 1. Theme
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

### 4.11 design-reference.md §2 Type

#### 2. Type
| Role | Latin | Bangla | Size @390 / @1440 | Notes |
|---|---|---|---|---|
| Display (H1, hero, big numbers) | **Fraunces** (variable, opsz on, wght 500–600) | **Noto Serif Bengali** 600 | H1 40/44 → 72/76 px | `font-variation-settings: "SOFT" 50` off; no italic in headings |
| H2 / H3 | Fraunces 500 | Noto Serif Bengali 600 | 28/32 → 44/48; 20/26 → 24/30 | — |
| Body / UI | **Instrument Sans** 400/500/600 | **Hind Siliguri** 400/500/600 | 16/24 body (never below 16 on mobile); UI 14/20 | Bangla body line-height 1.7 (S-00) |
| Code | **IBM Plex Mono** 400/500 | — | 13/20 → 14/22 | Copy blocks, install strings |
Fonts are self-hosted via `@fontsource` Latin / Bengali subsets (ADR-17); preload only display + body Latin on English pages, body Bangla on `/bn`. Low-data mode → system stacks (`ui-serif`, `system-ui`, `ui-monospace`). Numerals: tabular in tables and counters (`font-variant-numeric: tabular-nums`); Bangla numerals only on `/bn` and BD components.
**Measure:** body text 60–75 characters; docs prose max 70 ch.

### 4.12 design-reference.md §3 Layout grid

#### 3. Layout grid
- 12 columns @1440 (content max 1200 px, gutter 24, margins 120); 4 columns @390 (margins 16, gutter 16).
- Vertical rhythm: section padding 96 px @1440 / 56 px @390; component gaps from ArtUI spacing scale (`--aui-space-*`) only.
- Cards: 1 px `--aui-border`, radius from pack, hover = border-strong + 2 px translate (reduced motion: border only).

### 4.13 design-reference.md §7 Anti-slop rules

#### 7. Anti-slop rules (enforced in review by `spec-guardian` and in Chrome QA)
Banned `[FACT COLOR-PALETTES-AI-INSTRUCTIONS]`: purple→blue gradient heroes · neon-on-black identity · glassmorphism everywhere · untouched Tailwind defaults. Also banned on this site `[PROXY PX-058]`: glowing orbs/blobs behind the hero · fake browser chrome around screenshots with fake traffic lights · stock 3D illustrations · emoji as UI icons · more than one CTA colour per view · gradient text · testimonials, logos or numbers that aren't real (§9) · "trusted by" strips · confetti outside the request-done moment · auto-playing sound.
Required: one palette per view (except palette previews), 60-30-10 colour split, AA contrast for text (4.5:1) and UI (3:1), visible focus ring `--aui-focus` 2 px offset 2, real content in every screenshot.

## 5. Tasks (ordered)
- **T1** — Scaffold `apps/web` (Astro 6, `output: 'static'`, `@astrojs/react`, `@astrojs/mdx`), `site.css` with the layer order from ADR-03, fonts via `@fontsource` with the `unicode-range` split (ADR-17), theme tokens from design-reference §1.
- **T2** — Port `work/scripts/gen_brand_voice.py` to `scripts/gen-copy.mjs`: read the `| key | en | bn |` tables in `specs.md` and write `apps/web/src/i18n/en.ts`, `bn.ts` and `BRAND-VOICE.md`'s tables; CI fails when they disagree (`pnpm copy:check`). Use keys, never inline strings, in components.
- **T3** — `packages/registry`: `pnpm registry:build` → `out/icons/index.json` and `out/icons/{name}.json` from `packages/articon/dist-data/*` (S-34 fields that exist today; missing fields empty, not invented), `out/meta.json` with counts **computed** from the data, `registryVersion`.
- **T4** — Site shell (S-01 minimum): `SiteHeader`, `SiteFooter` with the vendor disclaimer and `registryVersion`, `SkipLink`, theme toggle; noindex `<meta name="robots" content="noindex, nofollow">` on every page while `INDEXING=off`; `public/robots.txt` = `User-agent: *` / `Disallow: /`.
- **T5** — `/icons`: grid of all icons from the registry with a client-side name filter (substring, debounced 100 ms); count line from `meta.json`.
- **T6** — `/icons/bell` (and the dynamic route for every icon, but only `bell` must be polished): preview (static + animated with reduced-motion fallback), **Copy React** (`import { Bell } from "@tarunno/articon/react"` per S-41 constants), copy toast.
- **T7** — Convex: `counterShards` table + `counters.increment({key})` + `counters.get({key})` with sharding as S-30/S-31; Copy calls increment with key `icon:bell:copy` and the page shows the live total (no number shown until it loads; never a fake number).
- **T8** — `packages/mcp-core`: `search_icons` handler per S-32 schema using the registry; `apps/edge`: Worker `artui`, `wrangler.jsonc` per ADR-02 consequences, `POST /mcp` with the official MCP SDK (stateless Streamable HTTP), `GET /mcp` → 405 (PX-056); everything else from static assets.
- **T9** — Deploy via `deploy.yml`: build → `wrangler deploy` → `npx convex deploy`. Attach `artui.tarunno.tech` as the Worker custom domain once DNS is active (Hisan clicks *Add* if the dashboard asks for confirmation); until then use the `*.workers.dev` URL (PX-063).
- **T10** — Add Playwright smoke (`qa/e2e/skeleton.spec.ts`): `/icons` shows ≥ 597 tiles; `/icons/bell` Copy puts the import line on the clipboard; and an MCP contract test calling `tools/list` and `search_icons({query:"bell"})` against the deployed URL.

## 6. Claude in Chrome tasks
- Open the live URL at 390×844 and 1440×900: `/icons`, `/icons/bell`; click Copy React twice; reload and confirm the counter rose by 2 (screenshot).
- Open MCP Inspector (`npx @modelcontextprotocol/inspector`) in Chrome, connect to `<live>/mcp` (Streamable HTTP), list tools and run `search_icons` for `bell` (screenshot).
- Cloudflare dashboard (Hisan signed in): Workers → `artui` → Domains: confirm `artui.tarunno.tech` (adding it needs Hisan's OK).
- Safety: Hisan signs in himself. Never type passwords, card numbers or 2FA codes.
  No payments, purchases, DNS changes, publishing, posting, account-setting changes
  or deletions without Hisan's explicit OK in chat. Never paste secrets into chat
  or tracked files.
- Captures go to `qa/out/<date>/<phase>/` (gitignored); report paths, not images, in chat.

## 7. Human checkpoints
- Confirm the secrets exist (names only) and approve attaching the custom domain.
- Look at the live skeleton URL (2 minutes).

## 8. Acceptance criteria & Definition of Done
- [ ] Live URL serves `/icons` with all icons and `/icons/bell` (S-05 minimum) at both viewports without console errors.
- [ ] Copy increments `icon:bell:copy` in Convex; the shown total matches the Convex dashboard.
- [ ] MCP Inspector lists `search_icons` and gets `bell` first for the query `bell` against the live URL; `GET /mcp` returns 405.
- [ ] Every HTML page has `noindex`; `robots.txt` disallows all.
- [ ] `pnpm copy:check` passes; no hard-coded user-facing English string in `apps/web/src` outside `i18n/`.
- [ ] `meta.json` icon count equals the number of icon files (no typed number anywhere).
- [ ] CI green; deploy workflow green; `PROGRESS.md` row for Phase 1 updated with the live URL.

## 9. Verify
```bash
pnpm registry:build && pnpm --filter web build
pnpm copy:check
pnpm --filter web exec playwright test qa/e2e/skeleton.spec.ts
curl -s -o /dev/null -w '%{http_code}\n' <live>/mcp   # 405
curl -s <live>/robots.txt
```

## 10. Commit & deploy
- Worktree: the main checkout (repo root) on branch `track/site`, created at the start of Phase 0.
- Commits: Conventional Commits (`feat(scope): …`, `fix(scope): …`, `test(scope): …`, `docs(scope): …`), small and frequent; add a Changeset for any published package change (`pnpm changeset`).
- PR: open a PR to `main` titled `PHASE <n>: <name>`; CI must be green; `spec-guardian` reviews the diff against the embedded specs; Hisan merges (or enables auto-merge for that PR).
- Deploy: merge to `main` → `deploy.yml` deploys the Worker and Convex functions.

## 11. Report back (fixed format)
Reply in exactly this format, then update `PROGRESS.md` (phase row: status, actual hours, URLs, notes):
```
PHASE <n> — <name> — <DONE | PARTIAL | BLOCKED>
Done: …
Not done: …
Deviations (with reason): …
New ASK/MEASURE items (also appended to OPEN-QUESTIONS.md): …
URLs: …
Screenshots: qa/out/…
Actual hours: …
Next phase: …
```

## 12. Guardrails
- Specs are law. Don't change scope or make product decisions — log them as ⟦ASK⟧ in `OPEN-QUESTIONS.md` and continue with the stated interim default.
- Never show unmeasured numbers; never invent counts, users, testimonials, logos, prices or legal claims.
- Only edit spec files `PROGRESS.md` and `OPEN-QUESTIONS.md` (all other .md specs are read-only; propose changes in your report).
- Stay inside your track's folders (roadmap §4). Root files belong to SITE.
- Never commit secrets; never put a secret in chat; never type, copy or edit crypto addresses, Pay IDs, bKash numbers or bank details.
- No new runtime dependency without a one-line reason in the PR.
- Reduced motion and sound-off are defaults everywhere; performance budgets (S-38) are hard limits.
- If blocked for more than 20 minutes, stop and report.
