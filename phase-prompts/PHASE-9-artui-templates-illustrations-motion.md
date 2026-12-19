# PHASE 9 — ArtUI templates, illustrations and motion components (track: ARTUI · day 4–5 of 7 · time box 18 h)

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
**Track dependencies for this phase.** Phase 6 merged at M2. Delivers to M3 (Day 5, 18:00): SITE's templates pages and homepage motion use these.

## 1. Read first
- `CLAUDE.md`, `AGENTS.md`
- `ENHANCE-ARTUI-v1.1.md` §0, §1, §4, §5 (embedded)
- `specs.md` S-13, S-14, S-15 (embedded: what metadata the site needs)
- `design-reference.md` §4, §7, §8 (embedded)

## 2. Preconditions
- `track/artui` rebased on `main` after M2.
- Articon BD pack on `main` (M2) for BD templates.
- If any check fails: stop and report (do not work around it).

## 3. Goal & scope
**Goal:** At least 14 templates (8 existing polished + 6 new, BD COD storefront never cut) with metadata and screenshots, plus the marketing motion components the site needs, all reduced-motion safe.
**In scope:** ENHANCE-ARTUI §4 and §5.
**Out of scope:** Tests matrix (Phase 12); site pages (Phase 11).

## 4. Embedded specs (copied here, not just referenced)
_Copied verbatim from the approved files on 15 Dec 2026. If the repo copy differs later, the repo copy wins and you report the difference._

### 4.1 ENHANCE-ARTUI §0 Context

#### 0. Context (facts from the real package, 15 Dec 2026)
- **What it is:** ArtUI 0.1.0 (MIT) — React + TypeScript components driven by one `ThemeConfig` through `--aui-*` CSS variables, in `@layer artui.*`.
- **Theme engine:**
  - 15 style packs and 8 motion personalities × 3 intensities;
  - 13 synthesised sound cues, off by default;
  - 68 curated palettes (`PALETTES`, `withPalette`), OKLCH derivation and WCAG enforcement;
  - 10 website recipes.
- **Components:** 926 catalogue names = 505 components + 147 presets + 274 aliases.
  - **Status:** 218 "documented" (behaviour tests + gallery page); **708 "implemented" with no behaviour test of their own**. All 931 gallery routes are axe-clean and SSR/hydration-checked.
- **Bundle:** Button + theme 13.9 KB gzip; everything 120 KB JS + 38 KB CSS.
- **Gallery:** esbuild SPA with a **hash router** (no SEO), and 8 showcases. Visual review: the AI-workspace and health showcases are sparse, and every illustration is a grey placeholder landscape.
- **Known gaps:**
  - no real screen-reader testing;
  - **right-to-left untested**;
  - Safari and Firefox not covered by the Python/Playwright QA.
- **npm and packaging:** the name **`artui` is taken on npm** (another publisher, v0.0.1). The devDependency `"articon": "file:vendor/articon-0.1.0.tgz"` must become a workspace dependency.

- **CHANGED:** ArtUI lives in `packages/artui/` and the palettes in `packages/palettes/` of the pnpm monorepo (ADR-15); use `pnpm` scripts, not `npm`, inside the repo (`pnpm --filter @tarunno/artui run docs:json`). The site, MCP server and CLI read your `dist/` output through `packages/registry` (ADR-08) — never edit `apps/**`.

### 4.2 ENHANCE-ARTUI §1 Rules

#### 1. Rules (unchanged from v0.1)
- Original designs only. No copying of shadcn, MUI, Radix themes or other libraries' visuals or code. Studying public *formats* (for example the shadcn registry JSON schema) for interoperability is fine.
- No hard-coded colours in component CSS (the lint gate stays). Every motion has a rest state, an interruption rule and a reduced-motion fallback. Sound stays off by default and is never the only feedback.
- A component counts as "tested" only with real behaviour tests. Never inflate `docs/COVERAGE.md`.
- Stop for Hisan's approval at the review sheets named below.

### 4.3 ENHANCE-ARTUI §4 Templates

#### 4. [LAUNCH] Templates for the website (the site's "Templates" section depends on these)
Templates are complete, responsive pages composed only of ArtUI and Articon, with original copy and imagery labelled as demo content.

1. **Illustration system first.** Replace the grey placeholder landscapes with 12 original, themeable SVG scene illustrations that recolour through palette tokens and stay legible in dark mode: product still-life, workspace, city, campus, clinic, food, travel, abstract-geometric, nature, devices, people-silhouette (non-identifiable), Bangladesh river scene. Export them as a `ScenePlaceholder` component with a `scene` prop.
2. **Upgrade the 8 existing showcases**, especially **AI workspace** and **Healthcare**, which look sparse. Give them realistic density and complete states.
3. **Add at least 6 new templates:**

   | Template | Content |
   |---|---|
   | SaaS landing page | Hero, features, pricing, FAQ, CTA |
   | Agency / portfolio landing | — |
   | Restaurant / food ordering | — |
   | **Bangladeshi COD storefront** | From §3 |
   | NGO / donation campaign | — |
   | Course / coaching centre | Bangla-first variant |

   [POST] Real-estate listing, event landing, personal blog, docs site, admin dashboard v2, mobile-app landing.
   - **CHANGED:** template slugs are fixed (PX-052): existing `ai-workspace`, `editorial`, `healthcare`, `mobile-app`, `portfolio`, `saas-dashboard`, `storefront`, `university`; new `saas-landing`, `agency`, `restaurant`, `bd-cod-storefront`, `ngo-donation`, `coaching-centre`. The site URL is `/templates/{slug}`. `bd-cod-storefront` is never cut (roadmap §6).
4. **Each template:**
   - is a module exporting a page component and metadata (`name`, `slug`, `description`, `recommendedPalettes[]`, `stylePack`, `sections[]`, `componentsUsed[]`);
   - works in any of the 68 palettes and both modes;
   - passes axe;
   - has a 390 / 1280 screenshot pair;
   - can be exported as a **standalone starter** (`npm run template:export <slug> --target vite|next|astro`) that produces a runnable project folder;
   - must not depend on the gallery shell.
   - **CHANGED:** metadata also has `tags[]` (PX-055) and `iconsUsed[]` (Articon names used), and each template ships `screenshots/{slug}-desktop.png` (1280×800) and `{slug}-phone.png` (390×844) for the registry (specs S-34 `templates/index.json`). The same export is exposed to users as `npx @tarunno/artui-cli create {slug} --target astro|next|vite` (S-33); keep `template:export` as the engine the CLI calls.
5. **Review sheet (stop for Hisan):** all templates at 1280 and 390 px.

### 4.4 ENHANCE-ARTUI §5 Motion components

#### 5. [LAUNCH] Motion components for marketing pages (needed by the website, used with restraint)
Add these, each respecting `prefers-reduced-motion` and the product preference, with no infinite loops except `Marquee` (which pauses on hover/focus and is **static under reduced motion**):
- `ScrollReveal` — one-time entrance on intersection;
- `ScrollProgress` — exists; verify it;
- `NumberTicker` — counts once to a real value;
- `TextReveal` — split by word, never by character for Bengali (conjuncts);
- `Marquee`;
- `SpotlightCard` — pointer-follow highlight; static on touch;
- `StickyStorySection` — scroll-linked steps with an accessible fallback list.
- **CHANGED:** `Marquee`, `ScrollReveal`, `NumberTicker`, `TextReveal`, `SpotlightCard` and `StickyStorySection` are **new** (not in the 0.1.0 registry); `ScrollProgress` exists — verify only. `NumberTicker` must never animate to a value it wasn't given (no fake counts). Until M3 the site uses static fallbacks for these (design-reference §6).

**Anti-"AI slop" rules from the palette file still apply:** no purple→blue gradient heroes, no glowing orbs, no glassmorphism everywhere.

### 4.5 S-13 Templates index

#### S-13 Templates index `/templates`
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

### 4.6 S-14 Template detail

#### S-14 Template detail `/templates/[slug]` (≥ 14)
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

### 4.7 S-15 Template preview

#### S-15 Template preview `/templates/[slug]/preview` (≥ 14)
**Stories:** US-20, US-21 · **Feature:** F6
The template page component alone, full viewport, no site chrome except a 40 px floating bar (bottom-centre, dismissible): "← Back to {name}", palette `Select`, mode toggle. Reads `?palette=&mode=&pack=&motion=&sound=`; defaults to the template's first recommended palette. `noindex, follow`; canonical → `/templates/{slug}`. The bar is hidden when embedded (`window.top !== window`).

| key | en | bn |
|---|---|---|
| tplp.back | Back to {name} | {name}-এ ফিরুন |
| tplp.hide | Hide bar | বার লুকান |

**States:** as the template itself (templates own their states per ENHANCE-ARTUI §4); offline works if cached. **Acceptance:** AC-S15-1 axe 0 violations for every template in both modes with its recommended palette.

### 4.8 design-reference.md §4 Motion rules

#### 4. Motion rules
1. Motion explains something (where you are, what changed, what to try). Decoration is limited to the hero icon field and the templates marquee.
2. Durations: micro 120–180 ms; UI transitions 200–280 ms; scroll stories follow scroll position (no time). Easing from the `precise` personality (`linear()` springs from ArtUI).
3. Cross-page: View Transitions on `<main>` (fade 160 ms) and on the item glyph/screenshot (morph) between index and detail pages; none on `/bn` with low-data.
4. Scroll-driven (`animation-timeline: view()`) only inside `@supports`; every effect has a static end state.
5. Lenis only on fine pointer + no reduced motion + low-data off (ADR-04); never on `/bn`.
6. Reduced motion (OS or toggle): no scroll-linked motion, no marquee movement, icons show end pose, VT becomes a 100 ms fade or none.
7. Never animate layout properties for more than one element at a time; never block input during animation.
8. No autoplay video anywhere; GIFs only in docs/launch posts, never above the fold.

### 4.9 design-reference.md §7 Anti-slop rules

#### 7. Anti-slop rules (enforced in review by `spec-guardian` and in Chrome QA)
Banned `[FACT COLOR-PALETTES-AI-INSTRUCTIONS]`: purple→blue gradient heroes · neon-on-black identity · glassmorphism everywhere · untouched Tailwind defaults. Also banned on this site `[PROXY PX-058]`: glowing orbs/blobs behind the hero · fake browser chrome around screenshots with fake traffic lights · stock 3D illustrations · emoji as UI icons · more than one CTA colour per view · gradient text · testimonials, logos or numbers that aren't real (§9) · "trusted by" strips · confetti outside the request-done moment · auto-playing sound.
Required: one palette per view (except palette previews), 60-30-10 colour split, AA contrast for text (4.5:1) and UI (3:1), visible focus ring `--aui-focus` 2 px offset 2, real content in every screenshot.

### 4.10 design-reference.md §8 Imagery

#### 8. Imagery
- Screenshots: real ArtUI components/templates, captured by Playwright (S-35.5), 16:10, no device frames.
- Illustrations: only ArtUI `ScenePlaceholder` scenes and Articon icons (ENHANCE-ARTUI); no AI-generated images on the site.
- OG images: S-35.4 layout; wordmark top-left, title Fraunces 64 px, subtitle Instrument Sans 28 px, visual right half.
- Brand marks of other companies: names in text only; logos only where the vendor's brand rules allow (LEGAL-CHECKLIST §3).

## 5. Tasks (ordered)
- **T1** — Build the six new templates with the slugs fixed in §4 (saas-landing, agency, restaurant, bd-cod-storefront, ngo-donation, coaching-centre); polish the 8 existing ones to the same metadata.
- **T2** — Template metadata per §4 CHANGED lines: `slug`, `name`, `tags[]`, `iconsUsed[]`, sections, `screenshots/{slug}-desktop.png` (1280×800) and `{slug}-phone.png` (390×844), `qa: "pass"` only after review; CLI `create` support.
- **T3** — Template content uses neutral sample text; no invented testimonials, user counts, logos or prices (use clearly fictional sample names marked as sample).
- **T4** — §5 motion components (new in v1.1): each with reduced-motion behaviour, docs JSON, registry item; `NumberTicker` never shows fake counts (renders its `value` prop only).
- **T5** — Illustrations as §4/§5 describe, original only.
- **T6** — Open the M3 PR by Day 5 17:00; if 14 won't fit, cut per C-09 and say which templates were dropped (BD COD storefront stays).

## 6. Claude in Chrome tasks
- Open each template preview locally at 390×844 and 1440×900, light and dark; screenshot to `qa/out`; check no console errors and no layout shift on load.
- Safety: Hisan signs in himself. Never type passwords, card numbers or 2FA codes.
  No payments, purchases, DNS changes, publishing, posting, account-setting changes
  or deletions without Hisan's explicit OK in chat. Never paste secrets into chat
  or tracked files.
- Captures go to `qa/out/<date>/<phase>/` (gitignored); report paths, not images, in chat.

## 7. Human checkpoints
- Optional: Hisan looks at the BD COD storefront and NGO donation templates before M3.

## 8. Acceptance criteria & Definition of Done
- [ ] ≥ 14 templates with `qa: "pass"` metadata (or the C-09 cut recorded with reasons); `bd-cod-storefront` present.
- [ ] Every motion component has a reduced-motion path covered by a unit test.
- [ ] No sample content claims real users, numbers, endorsements or logos (spec-guardian check).
- [ ] ENHANCE-ARTUI §9 items for §4–§5 ticked; CI green.

## 9. Verify
```bash
pnpm --filter @tarunno/artui build && pnpm --filter @tarunno/artui test
pnpm --filter @tarunno/artui docs:json && pnpm --filter @tarunno/artui registry:copy
```

## 10. Commit & deploy
- Worktree: `../artui-artui` on branch `track/artui` (created in Phase 0: `git worktree add ../artui-artui -b track/artui`); rebase on `main` after each merge point.
- Commits: Conventional Commits (`feat(scope): …`, `fix(scope): …`, `test(scope): …`, `docs(scope): …`), small and frequent; add a Changeset for any published package change (`pnpm changeset`).
- PR: open a PR to `main` titled `PHASE <n>: <name>`; CI must be green; `spec-guardian` reviews the diff against the embedded specs; Hisan merges (or enables auto-merge for that PR).
- Deploy: none (package). Merged at M3.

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
