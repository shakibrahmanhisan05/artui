# PHASE 4 — Site icons hub (track: SITE · day 2 of 7 · time box 7 h)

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
**Track dependencies for this phase.** Phase 1 done. Switch to Articon v1.1 search after M1 (Day 2, 18:00); before M1 use the Phase 1 name filter.

## 1. Read first
- `CLAUDE.md`, `AGENTS.md`
- `specs.md` S-03, S-04, S-05, S-35.2, S-35.5 (embedded)
- `design-reference.md` §6, §7 (embedded)
- `SEO-PLAN.md` URL map for icons

## 2. Preconditions
- Phase 1 live.
- After M1: `@tarunno/articon` on `main` exports `searchIcons` and `SEARCH_WEIGHTS`.
- If any check fails: stop and report (do not work around it).

## 3. Goal & scope
**Goal:** The full icons hub: index with search, category filters and states; 24 category pages; 617-ready icon detail pages with every copy and download action.
**In scope:** S-03, S-04, S-05 complete; shared search index for icons (S-35.2); icon thumbnails/screenshots if S-35.5 asks.
**Out of scope:** Draw to find (Phase 8); the site-wide search dialog for other kinds (Phase 7/8 extend it); OG images (Phase 13 checks them).

## 4. Embedded specs (copied here, not just referenced)
_Copied verbatim from the approved files on 15 Dec 2026. If the repo copy differs later, the repo copy wins and you report the difference._

### 4.1 S-03 Icons index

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

### 4.2 S-04 Icon category

#### S-04 Icon category `/icons/category/[slug]` (24)
**Stories:** US-02, US-49 · **Features:** F1, F24
Same layout as S-03 with the category pre-selected, H1 = category title, an intro paragraph (generated from category title + 3 example icon names + count, ≤ 160 chars), breadcrumbs (Icons › {category}), and "Related categories" (3 with most shared icons). All icons of the category are in the HTML (largest category: 103 + BD multi-membership).

| key | en | bn |
|---|---|---|
| iconcat.h1 | {category} icons | {category} আইকন |
| iconcat.intro | {count} animated {category} icons, including {a}, {b} and {c}. Free for any project, with React, SVG and agent-ready code. | {count}টি অ্যানিমেটেড {category} আইকন, যেমন {a}, {b} আর {c}। যেকোনো প্রজেক্টে ফ্রি, React, SVG আর এজেন্ট-রেডি কোডসহ। |
| iconcat.related | Related categories | সম্পর্কিত ক্যাটাগরি |

**Bangladesh category** (`/icons/category/bangladesh`): adds a note `iconcat.bd.note` — "Religious and national symbols are drawn with equal care and only calm motion." / "ধর্মীয় ও জাতীয় প্রতীকগুলো সমান যত্নে আঁকা, আর শুধু শান্ত অ্যানিমেশন।"
**States:** as S-03. **Acceptance:** AC-S04-1 each of 24 pages has a unique title/description/H1. AC-S04-2 breadcrumbs JSON-LD validates.

### 4.3 S-05 Icon detail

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

### 4.4 S-35.2 Search index

**35.2 Search index:** for each icon: name tokens (split on `-`), aliases, tags, keywordsBn, category names; components: name split on camel case, category, family, description words (stop-words removed); palettes: name, group, vibe, best-for words; templates: name, tags, sections. Normalisation: lowercase, NFKC, Bangla digits → Latin digits for numeric tokens, strip diacritics for Latin. Scorer (shared, `packages/registry/src/search.ts`, same as Articon's `searchIcons` weights): exact name 100, name prefix 60, alias exact 80, tag exact 40, keywordsBn exact 40, token prefix 20, category 10; ties broken by kind order (icons, components, palettes, templates) then name. Size budget `search/all.json` ≤ 120 KB gzip ⟦MEASURE: search_index_size⟧. Test: 60 fixture queries (40 icon from Articon v1.1 + 20 component/palette) with expected top-5 members.

### 4.5 S-35.5 Screenshots

**35.5 Screenshots:** components index thumbnails and template screenshots via Playwright at build (Phase 7/11), saved under `apps/web/public/shots/`, regenerated only when the item's source hash changes.


**Acceptance:** AC-S35-1 root `pnpm build` runs the steps in the order above from a clean clone. AC-S35-2 the 60 search fixture queries pass. AC-S35-3 `draw:eval` prints top-1/top-5/top-12 and the result is recorded in `PROGRESS.md` ⟦MEASURE: draw_top5⟧. AC-S35-4 a second build with no source change regenerates no OG image.

### 4.6 design-reference.md §6 Component usage map

#### 6. Component usage map (site page → ArtUI pieces)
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

### 4.7 design-reference.md §7 Anti-slop rules

#### 7. Anti-slop rules (enforced in review by `spec-guardian` and in Chrome QA)
Banned `[FACT COLOR-PALETTES-AI-INSTRUCTIONS]`: purple→blue gradient heroes · neon-on-black identity · glassmorphism everywhere · untouched Tailwind defaults. Also banned on this site `[PROXY PX-058]`: glowing orbs/blobs behind the hero · fake browser chrome around screenshots with fake traffic lights · stock 3D illustrations · emoji as UI icons · more than one CTA colour per view · gradient text · testimonials, logos or numbers that aren't real (§9) · "trusted by" strips · confetti outside the request-done moment · auto-playing sound.
Required: one palette per view (except palette previews), 60-30-10 colour split, AA contrast for text (4.5:1) and UI (3:1), visible focus ring `--aui-focus` 2 px offset 2, real content in every screenshot.

## 5. Tasks (ordered)
- **T1** — `packages/registry/src/search.ts`: shared scorer with the S-35.2 weights, importing `SEARCH_WEIGHTS` from `@tarunno/articon` after M1 (fixture test proves both give the same top-5 for the 40 icon queries).
- **T2** — S-03 `/icons`: search, category chips, style/variant toggles, empty and no-JS states, counts from `meta.json`.
- **T3** — S-04 `/icons/category/[slug]` for all 24 categories (the `bangladesh` category renders once Phase 5 lands at M2; until then it shows S-04's empty state).
- **T4** — S-05 `/icons/[name]` for every icon: all copy formats and downloads in S-05, related icons, counters (`copy`, `download`) via Convex, structured data hooks for Phase 13.
- **T5** — Playwright tests for every AC in S-03/S-04/S-05; axe on one page of each type.

## 6. Claude in Chrome tasks
- At 390×844 and 1440×900: search `rickshaw`, `taka`, `bell`, `ঘণ্টা` (Bangla) on `/icons`; open a category; open an icon; use each copy button; check reduced motion (screenshots to `qa/out`).
- Safety: Hisan signs in himself. Never type passwords, card numbers or 2FA codes.
  No payments, purchases, DNS changes, publishing, posting, account-setting changes
  or deletions without Hisan's explicit OK in chat. Never paste secrets into chat
  or tracked files.
- Captures go to `qa/out/<date>/<phase>/` (gitignored); report paths, not images, in chat.

## 7. Human checkpoints
- None (Hisan merges the PR).

## 8. Acceptance criteria & Definition of Done
- [ ] Every AC-S03-*, AC-S04-*, AC-S05-* passes (list them in the report with pass/fail).
- [ ] Shared scorer and Articon `searchIcons` give the same top-5 on the 40 fixture queries.
- [ ] No count, rating or number appears unless computed from the registry or Convex.
- [ ] axe: 0 serious/critical on `/icons`, one category, one icon page; CI green.

## 9. Verify
```bash
pnpm registry:build && pnpm --filter web build
pnpm --filter registry test
pnpm --filter web exec playwright test qa/e2e/icons*.spec.ts
```

## 10. Commit & deploy
- Worktree: the main checkout (repo root) on branch `track/site`, created at the start of Phase 0.
- Commits: Conventional Commits (`feat(scope): …`, `fix(scope): …`, `test(scope): …`, `docs(scope): …`), small and frequent; add a Changeset for any published package change (`pnpm changeset`).
- PR: open a PR to `main` titled `PHASE <n>: <name>`; CI must be green; `spec-guardian` reviews the diff against the embedded specs; Hisan merges (or enables auto-merge for that PR).
- Deploy: merge to `main` deploys (still noindex).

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
