# PHASE 7 — Site components, palettes and Theme Lab (track: SITE · day 2–4 of 7 · time box 13 h)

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
**Track dependencies for this phase.** M1 merged (ArtUI docs JSON, aliases, registry items, palettes package). New BD components appear after M2 automatically through the registry.

## 1. Read first
- `CLAUDE.md`, `AGENTS.md`
- `specs.md` S-07 to S-12, S-16 (embedded)
- `design-reference.md` §4, §6, §7 (embedded)
- `SEO-PLAN.md` URL map for components and palettes

## 2. Preconditions
- `main` contains M1; `pnpm registry:build` produces components and palettes data.
- If any check fails: stop and report (do not work around it).

## 3. Goal & scope
**Goal:** Component index, 665-ready detail pages, component categories, palettes index/detail/groups, and the Theme Lab, all driven by the registry.
**In scope:** S-07, S-08, S-09, S-10, S-11, S-12, S-16; registry extension for components and palettes; component screenshots (S-35.5).
**Out of scope:** Templates (Phase 11); agents/MCP tools beyond `search_icons` (Phase 8).

## 4. Embedded specs (copied here, not just referenced)
_Copied verbatim from the approved files on 15 Dec 2026. If the repo copy differs later, the repo copy wins and you report the difference._

### 4.1 S-07 Components index

#### S-07 Components index `/components`
**Stories:** US-12, US-13, US-14, US-32 · **Features:** F3, F9
**Layout @1440:** H1, count line, search input, kind filter (`SegmentedControl` All / Components / Presets), status filter (`Checkbox` "Only behaviour-tested"), category rail (18 with counts). Main: sections per category, each a grid of cards (live mini-preview rendered as a static screenshot WebP 320×200 generated at build, name, one-line description, status badge). **@390:** search + "Filters" BottomSheet; one-column card list with 160 px thumbnails.
**Status badges (honest, PX-027):** `Tested` (behaviour tests pass in CI) · `Documented` · `Implemented` — values from the registry, never edited by hand.

| key | en | bn |
|---|---|---|
| comps.h1 | UI components | UI কম্পোনেন্ট |
| comps.count | {components} components and {presets} ready-made presets, themed by one config. | {components}টি কম্পোনেন্ট আর {presets}টি রেডিমেড প্রিসেট, একটি কনফিগে থিম করা। |
| comps.search.placeholder | Search components | কম্পোনেন্ট খুঁজুন |
| comps.kind.all | All | সব |
| comps.kind.components | Components | কম্পোনেন্ট |
| comps.kind.presets | Presets | প্রিসেট |
| comps.tested.only | Only behaviour-tested | শুধু টেস্ট করা |
| comps.badge.tested | Tested | টেস্টেড |
| comps.badge.documented | Documented | ডকুমেন্টেড |
| comps.badge.implemented | Implemented | ইমপ্লিমেন্টেড |
| comps.badge.help | Tested means keyboard and ARIA behaviour tests pass in CI. Implemented means it renders, hydrates and passes axe, without its own behaviour tests yet. | টেস্টেড মানে কিবোর্ড আর ARIA টেস্ট CI-তে পাস করে। ইমপ্লিমেন্টেড মানে এটি রেন্ডার হয়, হাইড্রেট হয় আর axe পাস করে, তবে নিজস্ব টেস্ট এখনো নেই। |
| comps.empty | No component called "{q}". Try a shorter word or a category. | "{q}" নামে কোনো কম্পোনেন্ট নেই। ছোট শব্দ বা ক্যাটাগরি দিয়ে চেষ্টা করুন। |
| comps.empty.request | Request this component | এই কম্পোনেন্টটি চান |

**States:** loading — static HTML; filters island hydrates on idle. empty — `comps.empty` + request link (`/requests?type=component&q=`). error — island fails → full static list still navigable. success — n/a. offline — works if cached. reduced-motion — n/a (thumbnails static). sound-on — n/a.
**Acceptance:** AC-S07-1 counts equal registry counts. AC-S07-2 "Only behaviour-tested" shows exactly the items with `status: tested|documented` and `checks.behaviour: true`.

### 4.2 S-08 Component detail

#### S-08 Component detail `/components/[name]` (665 expected)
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
| comp.demo.reset | Reset | রিসেট |
| comp.demo.theme | Theme | থিম |
| comp.states | States | অবস্থা |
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

**States:** loading — demo panel shows `Skeleton` sized to the demo's min-height. empty — props table: if docs JSON has no props, `comp.docs.missing` (never invented props). error — demo crash caught by an error boundary → `comp.demo.error`. success — copy toasts; counter events. offline — static content works; demo works if the island chunk was cached. reduced-motion — demo runs with `motion.preference: 'reduced'`. sound-on — demo uses `sound.policy: 'optional'`; otherwise `'silent'`.
**Aliases:** 274 alias names redirect 301 to their target (PX-016), defined in `_redirects` generated by the registry build.
**Acceptance:** AC-S08-1 the shadcn command installs the item into a clean Vite app in CI (one sample item; ENHANCE-ARTUI §2). AC-S08-2 every page's props match its docs JSON. AC-S08-3 `/components/ImageGallery` 301s to its target. AC-S08-4 demo honours palette/mode/style-pack switches.

### 4.3 S-09 Component category

#### S-09 Component category `/components/category/[slug]` (18)
**Stories:** US-12, US-49 · **Features:** F3, F24
Layout = S-07 filtered to one category, with an intro paragraph (`compcat.intro`: "{count} {category}, each themed by one config and ready to copy, install or hand to your agent." / "{count}টি {category}, প্রতিটি একটি কনফিগে থিম করা, কপি, ইনস্টল বা এজেন্টকে দেওয়ার জন্য তৈরি।"), breadcrumbs, and "Related categories". H1 = category title. States and acceptance as S-07; AC-S09-1 unique metadata per page.

### 4.4 S-10 Palettes index

#### S-10 Palettes index `/palettes`
**Stories:** US-16, US-17 · **Feature:** F5
**Layout @1440:** H1, intro, group tabs (All + 7 groups), mode filter (All/Light/Dark), grid of palette cards (3 columns): 5-swatch strip (bg, surface, primary, accent, accent2), name, group, mode, "best for", contrast badge (text on bg ratio from data, e.g. "AAA 15.1:1"). Bangladesh group shown first after "Top 2026" with a spotlight banner (`data-palette="dhaka-rickshaw-art"`). **@390:** tabs scroll horizontally; one-column cards.
Each card links to `/palettes/[slug]`; a "Try on this site" button sets the site palette (same as Shuffle) without leaving.

| key | en | bn |
|---|---|---|
| pal.h1 | Colour palettes | রঙের প্যালেট |
| pal.intro | 68 tested palettes with contrast numbers, ready as CSS variables, Tailwind, shadcn tokens or JSON. | ৬৮টি পরীক্ষিত প্যালেট, কনট্রাস্ট সংখ্যাসহ — CSS ভ্যারিয়েবল, Tailwind, shadcn টোকেন বা JSON হিসেবে তৈরি। |
| pal.group.all | All | সব |
| pal.mode.light | Light | লাইট |
| pal.mode.dark | Dark | ডার্ক |
| pal.try | Try on this site | এই সাইটে দেখুন |
| pal.try.done | This site now uses {name}. | সাইটটি এখন {name} ব্যবহার করছে। |
| pal.bd.spotlight | Palettes from Bangladesh: rickshaw art, monsoon, jamdani and more. | বাংলাদেশের প্যালেট: রিকশা আর্ট, বর্ষা, জামদানি আর আরও অনেক। |
| pal.bestfor | Best for: {bestFor} | যেখানে মানায়: {bestFor} |

(The spotlight line names only Bangladesh-group palettes that exist in `palettes.json`; the builder replaces the three examples with the first three Bangladesh palette names if these words don't match — PX-054.)
**States:** loading — static. empty — filter combination with no results shows "No {mode} palettes in this group." / "এই গ্রুপে কোনো {mode} প্যালেট নেই।". error — n/a (static). success — `pal.try.done` polite announcement. offline — works. reduced-motion — swatch hover lift disabled. sound-on — `select` cue on "Try".
**Acceptance:** AC-S10-1 68 cards; group counts match S-34 data. AC-S10-2 "Try" persists the palette in prefs.

### 4.5 S-11 Palette detail

#### S-11 Palette detail `/palettes/[slug]` (68)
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

### 4.6 S-12 Palette group

#### S-12 Palette group `/palettes/group/[slug]` (7)
**Stories:** US-16, US-49 · **Features:** F5, F24
S-10 filtered to one group, H1 `{group} palettes` / `{group} প্যালেট`, intro sentence per group (from `palettes.json` group names + count: "{count} palettes in the {group} group, each with contrast numbers and ready-to-copy tokens." / "{group} গ্রুপে {count}টি প্যালেট, প্রতিটির কনট্রাস্ট সংখ্যা আর কপি-রেডি টোকেনসহ।"). Bangladesh group page has the Bangla intro shown first and `hreflang` pointing to `/bn` for the Bangla landing. States/acceptance as S-10; AC-S12-1 unique metadata per group.

### 4.7 S-16 Theme Lab

#### S-16 Theme Lab `/theme-lab`
**Stories:** US-15, US-18 · **Feature:** F4 · **Data:** ArtUI `ThemeConfig` fields `[FACT ASSET-DIGEST D2]`
**Layout @1440:** left panel 360 px (scrolls): Palette (searchable `Combobox` of 68 with swatches; "Shuffle"), Mode (Light/Dark/System), Style pack (`Select`, 15: clean-minimal, editorial, swiss-modernist, soft-friendly, premium-luxury, neo-brutalist, glass-layered, dark-cinematic, retro-digital, organic-botanical, technical-industrial, playful-colorful, academic-institutional, clinical-trustworthy, commerce-conversion), Motion personality (`Select`, 8: calm, precise, playful, energetic, luxurious, mechanical, organic, editorial) + intensity (subtle/standard/expressive), Density (compact/comfortable/spacious), Typography script (latin/bengali/auto — ArtUI v1.1), Sound (silent/essential/optional + volume). Right: **Preview target** `SegmentedControl` — "Component sheet" (a fixed page of 24 components) / "Template" (`Select` of templates, rendered in an iframe) / "This site" (applies the theme to the whole site and stays applied while browsing, with a "Back to my theme" reset in the Display menu). Bottom bar: Export buttons — ThemeConfig JSON · CSS variables · Tailwind v4 `@theme` · Share link.
**@390:** controls in a `BottomSheet` with a peek height of 120 px; preview fills the screen; export in an overflow menu.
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

**States:** loading — sheet renders with the default theme immediately; template iframe shows its screenshot until load. empty — n/a. error — export generation error → `common.copy.fail`; iframe error → `tpld.frame.error`. success — copy toasts; `lab.site.applied` once. offline — fully works (pure client). reduced-motion — previews use reduced motion regardless of the selected personality, with a note "Your device asks for reduced motion, so motion previews are paused." / "আপনার ডিভাইস কম অ্যানিমেশন চায়, তাই মোশন প্রিভিউ থামানো আছে।" (`lab.reduced`). sound-on — preview uses the chosen sound policy only when global Sound is on.
**Acceptance:** AC-S16-1 exported JSON validates against ArtUI's `ThemeConfig` type (tsc in CI on a fixture). AC-S16-2 share link round-trips every control. AC-S16-3 "This site" persists across navigation and is cleared by reset. AC-S16-4 contrast warning appears when text-on-bg < 4.5.

### 4.8 S-35.5 Screenshots

**35.5 Screenshots:** components index thumbnails and template screenshots via Playwright at build (Phase 7/11), saved under `apps/web/public/shots/`, regenerated only when the item's source hash changes.


**Acceptance:** AC-S35-1 root `pnpm build` runs the steps in the order above from a clean clone. AC-S35-2 the 60 search fixture queries pass. AC-S35-3 `draw:eval` prints top-1/top-5/top-12 and the result is recorded in `PROGRESS.md` ⟦MEASURE: draw_top5⟧. AC-S35-4 a second build with no source change regenerates no OG image.

### 4.9 design-reference.md §4 Motion rules

#### 4. Motion rules
1. Motion explains something (where you are, what changed, what to try). Decoration is limited to the hero icon field and the templates marquee.
2. Durations: micro 120–180 ms; UI transitions 200–280 ms; scroll stories follow scroll position (no time). Easing from the `precise` personality (`linear()` springs from ArtUI).
3. Cross-page: View Transitions on `<main>` (fade 160 ms) and on the item glyph/screenshot (morph) between index and detail pages; none on `/bn` with low-data.
4. Scroll-driven (`animation-timeline: view()`) only inside `@supports`; every effect has a static end state.
5. Lenis only on fine pointer + no reduced motion + low-data off (ADR-04); never on `/bn`.
6. Reduced motion (OS or toggle): no scroll-linked motion, no marquee movement, icons show end pose, VT becomes a 100 ms fade or none.
7. Never animate layout properties for more than one element at a time; never block input during animation.
8. No autoplay video anywhere; GIFs only in docs/launch posts, never above the fold.

### 4.10 design-reference.md §6 Component usage map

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

### 4.11 design-reference.md §7 Anti-slop rules

#### 7. Anti-slop rules (enforced in review by `spec-guardian` and in Chrome QA)
Banned `[FACT COLOR-PALETTES-AI-INSTRUCTIONS]`: purple→blue gradient heroes · neon-on-black identity · glassmorphism everywhere · untouched Tailwind defaults. Also banned on this site `[PROXY PX-058]`: glowing orbs/blobs behind the hero · fake browser chrome around screenshots with fake traffic lights · stock 3D illustrations · emoji as UI icons · more than one CTA colour per view · gradient text · testimonials, logos or numbers that aren't real (§9) · "trusted by" strips · confetti outside the request-done moment · auto-playing sound.
Required: one palette per view (except palette previews), 60-30-10 colour split, AA contrast for text (4.5:1) and UI (3:1), visible focus ring `--aui-focus` 2 px offset 2, real content in every screenshot.

## 5. Tasks (ordered)
- **T1** — Extend `packages/registry` for components (from `dist/docs/*.json`, `aliases.json`, `r/*.json`, manifest) and palettes (`palettes.json`) per S-34; computed counts in `meta.json`.
- **T2** — S-07 `/components` with search/filter and screenshots; S-08 detail pages with live demo island, props table, install tabs (npm, copy-paste via `/r/{name}.json`, MCP), kebab-case URLs and alias redirects (PX-059, `_redirects`).
- **T3** — Serve `/r/{name}.json` (and the kebab-case alias) from static assets.
- **T4** — S-09 category pages; S-10/S-11/S-12 palette pages with copy actions and contrast info as specified.
- **T5** — S-16 Theme Lab island (lazy, `client:visible`), export formats as specified, reduced-motion respected.
- **T6** — Playwright tests for every AC in these sections; axe on one page per type.

## 6. Claude in Chrome tasks
- At 390×844 and 1440×900: `/components`, `/components/date-picker`, an alias URL (redirects), a category, `/palettes`, one palette, one group, `/theme-lab` (export once). Screenshots to `qa/out`; check console clean.
- Safety: Hisan signs in himself. Never type passwords, card numbers or 2FA codes.
  No payments, purchases, DNS changes, publishing, posting, account-setting changes
  or deletions without Hisan's explicit OK in chat. Never paste secrets into chat
  or tracked files.
- Captures go to `qa/out/<date>/<phase>/` (gitignored); report paths, not images, in chat.

## 7. Human checkpoints
- None (Hisan merges).

## 8. Acceptance criteria & Definition of Done
- [ ] Every AC-S07…AC-S12 and AC-S16 passes (listed in the report).
- [ ] Component page count = docs files in the registry (no typed number); every alias URL redirects to its target (CI).
- [ ] `/r/{name}.json` responses validate against the shadcn item schema version recorded in Phase 3.
- [ ] axe clean (0 serious/critical) on one page of each type; CI green.

## 9. Verify
```bash
pnpm registry:build && pnpm --filter web build
pnpm --filter web exec playwright test qa/e2e/components*.spec.ts qa/e2e/palettes*.spec.ts qa/e2e/theme-lab.spec.ts
```

## 10. Commit & deploy
- Worktree: the main checkout (repo root) on branch `track/site`, created at the start of Phase 0.
- Commits: Conventional Commits (`feat(scope): …`, `fix(scope): …`, `test(scope): …`, `docs(scope): …`), small and frequent; add a Changeset for any published package change (`pnpm changeset`).
- PR: open a PR to `main` titled `PHASE <n>: <name>`; CI must be green; `spec-guardian` reviews the diff against the embedded specs; Hisan merges (or enables auto-merge for that PR).
- Deploy: merge to `main` deploys (noindex).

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
