# PHASE 13 — Site SEO, benchmark and hardening (track: SITE (+ ARTICON helper) · day 6–7 of 7 · time box 8 h)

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
**Track dependencies for this phase.** Phase 11 merged. ARTICON helper runs Lighthouse/axe/SEO audits in its own worktree and files issues.

## 1. Read first
- `CLAUDE.md`, `AGENTS.md`
- `specs.md` S-19, S-36, S-38, S-39 (embedded)
- `SEO-PLAN.md` (embedded)
- `LEGAL-CHECKLIST.md` §9 (embedded)
- `design-reference.md` §9 (embedded)

## 2. Preconditions
- `main` has Phase 11; merge cut-off passed (fixes only).
- Benchmark run by Hisan on Day 5 ⟦ASK: benchmark_run⟧ — or C-05 applied.
- If any check fails: stop and report (do not work around it).

## 3. Goal & scope
**Goal:** Search-ready, fast, safe site: structured data, sitemaps, OG images, analytics events, performance budgets, security headers and the legal pass — with indexing still off until Phase 14.
**In scope:** S-19 (Should, C-05), S-36, S-38, S-39; SEO-PLAN §1–§7; LEGAL-CHECKLIST §9; CSP and headers.
**Out of scope:** Flipping `INDEXING=on` and submitting to search engines (Phase 14).

## 4. Embedded specs (copied here, not just referenced)
_Copied verbatim from the approved files on 15 Dec 2026. If the repo copy differs later, the repo copy wins and you report the difference._

### 4.1 S-19 Benchmark

#### S-19 Benchmark `/benchmark` (Should; cut C-05)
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

### 4.2 S-36 SEO

#### S-36 SEO (details and keyword clusters in `SEO-PLAN.md`)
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

### 4.3 S-35.4 OG images

**35.4 OG images:** per page type template (1200×630): wordmark, title, subtitle, visual (icon glyph 360 px / component screenshot / palette swatches / template screenshot), palette background from the item or the site palette. Output `/og/{type}/{slug}.png`; cache dir keyed by `sha256(template + data)` restored between CI runs ⟦MEASURE: og_build_time⟧.

### 4.4 S-38 Non-functional requirements

#### S-38 Non-functional requirements
**Performance (mid-range Android, 4G — Lighthouse "mobile" + WebPageTest Moto G Power class):** LCP ≤ 2.0 s · INP ≤ 200 ms · CLS ≤ 0.05 · JS ≤ 120 KB gzip per content page (home ≤ 120 KB after all islands, first-load ≤ 60 KB) · CSS ≤ 40 KB gzip per page · fonts ≤ 2 families preloaded (display + body Latin subsets, `font-display: swap`) · images WebP/AVIF with width/height · Lighthouse mobile ≥ 90 performance, 100 accessibility, ≥ 95 best practices, 100 SEO on Home, /icons, /icons/bell, /components/button, /templates/saas-landing ⟦MEASURE: lighthouse_mobile⟧ ⟦MEASURE: cwv⟧. CI budgets (Lighthouse CI) fail the build when exceeded by > 10 %.
**Availability:** static assets served by Cloudflare; Convex outage never breaks pages (PX-029); MCP availability = Workers availability; status link to Cloudflare/Convex status pages in the footer "Status".
**Browsers (tested by Playwright + Chrome QA):** Chrome/Edge last 2, Safari iOS 17+ and macOS last 2, Firefox last 2 and ESR, **Samsung Internet** last 2, **Facebook in-app browser** (Android WebView + iOS WKWebView: Chrome QA opens a shared link in each and checks Home, an icon page, Support). Progressive enhancement: View Transitions, scroll-driven animations, `navigator.share` optional.
**Accessibility:** WCAG 2.2 AA; axe 0 violations on every page type sample (CI over 40 URLs) and every template; keyboard-only path tested for search, icon copy, component install, draw text alternative, support tabs, hire form; manual screen-reader pass by Hisan ⟦ASK: sr_check⟧ with `qa/MANUAL-SR-CHECKLIST.md`.
**Motion & sound:** `prefers-reduced-motion` honoured everywhere + site toggle; no autoplaying sound; sound volume default 40 %; sound loudness normalised ⟦MEASURE: sound_loudness⟧.
**Security:** CSP via `_headers`: `default-src 'self'; script-src 'self' https://challenges.cloudflare.com https://static.cloudflareinsights.com; connect-src 'self' https://*.convex.cloud wss://*.convex.cloud https://cloudflareinsights.com; frame-src 'self' https://challenges.cloudflare.com; img-src 'self' data:; style-src 'self' 'unsafe-inline'; font-src 'self'; base-uri 'self'; form-action 'self'` (verify Convex hostnames in Phase 1); `X-Content-Type-Options: nosniff`; `Referrer-Policy: strict-origin-when-cross-origin`; `Permissions-Policy: camera=(), microphone=(), geolocation=()`; HSTS via Cloudflare.
**Data:** budgets per Convex (S-30) and Cloudflare free plan ⟦MEASURE: cf_limits⟧; cost target ৳0/month at launch.
**Maintainability:** TypeScript strict; one registry; ≤ 5 runtime dependencies in `apps/web` islands beyond React/ArtUI/Articon/Convex (Lenis, fflate); weekly maintenance routine (PX-021) in `CLAUDE.md`.


**Acceptance:** AC-S38-1 Lighthouse CI enforces the budgets on the 5 named URLs. AC-S38-2 axe reports 0 violations on the 40-URL sample. AC-S38-3 the Chrome QA report lists every browser above with pass or fail. AC-S38-4 response headers on `/` include the CSP and the 3 security headers.

### 4.5 S-39 Analytics events

#### S-39 Analytics events (anonymous counts only — ADR-12)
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

### 4.6 SEO-PLAN.md (whole file)

**Sources:** brief §4.7, specs S-36 (metadata, JSON-LD, sitemaps, robots, IndexNow), S-34 (registry), S-35.4 (OG), S-42 (llms). Where this file and specs.md differ, **specs.md wins** and this file is fixed.
**Expectation `[FACT §4.7]`:** indexing takes days to weeks. Launch-week traffic comes from community posts (LAUNCH-PLAN.md); search compounds later. No ranking or traffic numbers are promised anywhere.

#### 1. URL map (real URLs only; never hash routes)
| Pattern | Count at launch | Indexed | Canonical | Notes |
|---|---|---|---|---|
| `/` | 1 | yes | self | hreflang ↔ `/bn` |
| `/icons`, `/icons/[name]`, `/icons/category/[slug]` | 1 + 617 + 24 | yes | self | aliases 301 → target |
| `/draw` | 1 | yes | self | — |
| `/components`, `/components/[name]`, `/components/category/[slug]` | 1 + 665 + 18 | yes | self | 274 alias URLs 301 → target (`_redirects`) |
| `/palettes`, `/palettes/[slug]`, `/palettes/group/[slug]` | 1 + 68 + 7 | yes | self | — |
| `/templates`, `/templates/[slug]` | 1 + ≥14 | yes | self | `/templates/[slug]/preview` = noindex |
| `/theme-lab`, `/agents`, `/benchmark`, `/support`, `/hire`, `/changelog`, `/requests`, `/supporters`, `/privacy`, `/license`, `/about` | 11 | yes | self (Theme Lab ignores `?t=`) | `/support` ↔ `/bn/support` |
| `/docs/*` | 9 | yes | self | `/docs/getting-started` ↔ `/bn/guide` |
| `/bn`, `/bn/support`, `/bn/guide`, `/bn/privacy` | 4 | yes | self | `lang="bn"` |
| `/admin`, `/404`, `/500`, `/offline` | — | no | — | robots + noindex |
| `/mcp`, `/r/*.json`, `/data/*` | — | no | — | not HTML; `/mcp` disallowed |
Trailing slash: **none** (Astro `trailingSlash: "never"`; Worker redirects `/x/` → `/x` with 301). Lower-case only; slugs from registry names (kebab-case for icons/palettes/templates; component names are kebab-cased: `/components/date-picker` — S-08 rule).

#### 2. Metadata templates
Exact templates: **specs S-36 table**. Rules: title ≤ 60, description ≤ 155, unique per page (CI check over built HTML, AC-S36-1); H1 = item display name; first paragraph = registry `description` (Articon v1.1 adds descriptions and tags to every icon `[FACT ENHANCE-ARTICON]`). Numbers in titles/descriptions only if read from `meta.json` (e.g. "617 icons" is generated, never typed).

#### 3. Structured data templates (JSON-LD, one `<script type="application/ld+json">` per page, `@graph` form)
**Icon page:**
```json
{ "@context": "https://schema.org", "@graph": [
  { "@type": "ImageObject", "name": "{displayName} animated icon", "description": "{description}",
    "contentUrl": "https://artui.tarunno.tech/data/registry/svg/{name}-outline.svg",
    "license": "https://artui.tarunno.tech/license", "acquireLicensePage": "https://artui.tarunno.tech/license",
    "creator": { "@type": "Organization", "name": "Tarunno", "url": "https://tarunno.tech" },
    "creditText": "Articon icons by ArtUI" },
  { "@type": "SoftwareSourceCode", "name": "{Component} (Articon)", "programmingLanguage": "TypeScript",
    "runtimePlatform": "React", "codeRepository": "https://github.com/{github_repo}",
    "license": "https://artui.tarunno.tech/license" },
  { "@type": "BreadcrumbList", "itemListElement": [
    { "@type": "ListItem", "position": 1, "name": "Icons", "item": "https://artui.tarunno.tech/icons" },
    { "@type": "ListItem", "position": 2, "name": "{category}", "item": "https://artui.tarunno.tech/icons/category/{slug}" },
    { "@type": "ListItem", "position": 3, "name": "{displayName}" } ] } ] }
```
**Component page:** `SoftwareSourceCode` (name, description, programmingLanguage "TypeScript", runtimePlatform "React", codeRepository, license, `isPartOf` → `{"@type":"SoftwareSourceCode","name":"ArtUI"}`) + `BreadcrumbList`.
**Palette page:** `CreativeWork` (name, description = vibe + best for, `keywords` = group + mode, license) + `BreadcrumbList`.
**Template page:** `SoftwareSourceCode` + `CreativeWork` (image = screenshot URL) + `BreadcrumbList`.
**Docs:** `TechArticle` (headline, dateModified from git, author Organization Tarunno).
**Home:** `WebSite` (+ `potentialAction` `SearchAction` target `https://artui.tarunno.tech/icons?q={search_term_string}`) + `Organization` (Tarunno, logo = wordmark PNG).
**Never:** `AggregateRating`, `Review`, `Product` with offers, FAQ markup without visible FAQ, anything not visible on the page. `codeRepository` uses ⟦ASK: github_repo⟧ (interim `tarunno/artui`).
Validation: Schema.org validator + Google Rich Results test on 10 sample URLs before launch (AC-S36-2).

#### 4. Sitemaps, robots, llms
- Sitemap index + 8 section sitemaps (S-36); `lastmod` = item source-hash change date; excluded: aliases, previews, noindex.
- `robots.txt` exact text in S-36; **staging/pre-launch:** `INDEXING=off` → `Disallow: /` + noindex meta on all pages. Phase 14 flips it to `on` on launch day, then submits sitemaps.
- `/llms.txt` and `/llms-full.txt` per S-42; linked from `/agents` and `/docs/agents`; not in sitemaps.

#### 5. OG images (S-35.4)
1200×630 PNG, < 150 KB each; per type: icon (glyph 360 px on palette bg), component (screenshot), palette (5 swatches + name), template (screenshot), generic (title + wordmark). Text never smaller than 28 px; Bangla OG for `/bn*` uses Hind Siliguri. Cut C-06: per-component OG → one OG per component category.
`twitter:card = summary_large_image`; `og:image:alt` = page H1.

#### 6. Keyword clusters (targets, not promises)
| Cluster | Example queries `[FACT §4.7]` + extensions | Landing pages | Content angle |
|---|---|---|---|
| Animated icons | animated bell icon svg · free animated icons react · animated icons for websites · animated svg icons free | `/icons/[name]`, `/icons`, category pages | per-icon description, 5 variants, motion notes, copy formats |
| Icon by topic | {topic} icon svg (e.g. shopping cart, hospital, wallet) | `/icons/category/[slug]` | category intro, count from data |
| Bangladesh icons | taka icon svg · ৳ icon · rickshaw icon · bkash style icon (no brand use) | `/icons/category/bangladesh`, `/icons/taka-sign` | BD pack story, Bangla keywords (`keywordsBn`) |
| React components | react ui components with sound · accessible react components · {component} react component | `/components/[name]`, `/components` | states, keyboard, ARIA, honest status |
| Bangla UI | bangla ui components · বাংলা UI কম্পোনেন্ট · bd phone number input react · taka format javascript | `/bn`, `/bn/guide`, BD components | Bangla-first copy |
| Templates | free website templates bangladesh · cod checkout template · ngo donation template · coaching centre website template | `/templates/[slug]` | one-command start |
| Palettes | {mood} color palette · dark premium palette · tailwind color palette {name} | `/palettes/[slug]`, groups | contrast data, exports |
| Agents/MCP | mcp server for icons · design system for ai agents · claude code ui components · cursor mcp ui library | `/agents`, `/docs/agents`, `/benchmark` | exact install strings, tool list |
Rules: no keyword stuffing; Bangla keywords appear only where Bangla text appears; no doorway pages.

#### 7. Internal linking (S-36)
Each detail page: breadcrumb, category link, 8 related items (same category, nearest by tags), 1 cross-type link. Index pages link every category. Home links each hub. Footer links: hubs, `/agents`, `/support`, `/hire`, `/bn`, legal. Docs link to relevant components/icons by name. Max 3 clicks from `/` to any item (check with a crawl in Phase 13).

#### 8. Search Console, Bing, IndexNow — steps (Phase 14; Hisan signs in himself)
1. **Google Search Console** ⟦ASK: search_console⟧: Hisan adds a **Domain property** for `tarunno.tech` (DNS TXT verification, done by Hisan in Cloudflare DNS) or a URL-prefix property for `https://artui.tarunno.tech` (HTML-tag verification: the agent adds the `<meta name="google-site-verification">` value Hisan pastes into `apps/web/src/config/verification.ts`). Submit `sitemap-index.xml`.
2. **Bing Webmaster Tools** ⟦ASK: bing⟧: import from Search Console (Hisan clicks) or add site + meta tag; submit sitemap.
3. **IndexNow:** key file `/{INDEXNOW_KEY}.txt` deployed; on each deploy with `INDEXING=on` the deploy workflow posts changed URLs (S-36). Bing and Yandex consume it; Google does not.
4. Check "URL inspection" for `/`, `/icons/bell`, `/components/button`, `/bn`, then request indexing for those 4 only.
Agents never sign in to these consoles; Chrome QA may read reports only when Hisan has signed in and asks.

#### 9. 30-day post-launch checks
| Day | Check | Action if bad |
|---|---|---|
| 1 | Sitemaps "Success" in GSC and Bing; robots not blocking | fix and resubmit |
| 2 | `site:artui.tarunno.tech` shows any pages; 404 report empty | fix links |
| 3 | Rich Results test on 10 URLs; Core Web Vitals field data (if any) | fix markup / perf |
| 7 | GSC Pages report: indexed vs "Discovered – not indexed"; duplicate-without-canonical count | improve unique copy on thin pages; check alias 301s |
| 7 | Top queries (if any): map to clusters above | add internal links to rising pages |
| 14 | Crawl stats; server errors; Cloudflare analytics referrers | — |
| 14 | `/bn` pages indexed with `lang=bn` | check hreflang pairs |
| 21 | Pages with impressions but CTR < 1 %: rewrite title/description from data (not clickbait) | — |
| 30 | Write `qa/out/seo-30d.md`: indexed count, top 20 queries, top 20 pages, actions taken ⟦MEASURE: cwv⟧ | plan v1.1 content |
`seo-auditor` agent runs the on-site checks (titles, meta, JSON-LD, links, sitemap) before launch and on Day 7 and Day 30.

### 4.7 LEGAL-CHECKLIST.md §9 Pre-launch legal pass

#### 9. Pre-launch legal pass (Phase 13 checklist)
- [ ] Root LICENSE has both copyright lines; each package has `license` + LICENSE file
- [ ] Palettes licence decided and added
- [ ] THIRD_PARTY.md complete (fonts, dataset, deps, services)
- [ ] No third-party logo without a recorded guideline check
- [ ] Disclaimer in footer and on `/agents`
- [ ] No number on the site that isn't from data or a measurement
- [ ] Privacy pages (en/bn) match S-30 retention
- [ ] Crypto tab complete; this record present (fields may still be blank)
- [ ] bKash anti-scam line visible; bKash rules question answered or merchant link used

### 4.8 design-reference.md §9 Chrome visual QA checklist

#### 9. Chrome visual QA checklist (run by `chrome-qa` at 390×844 and 1440×900, plus reduced motion and dark)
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

## 5. Tasks (ordered)
- **T1** — S-36/SEO-PLAN: titles, descriptions, canonicals, JSON-LD templates, sitemaps (index + per type), robots generated from `INDEXING`, `llms` links, internal linking; IndexNow key file.
- **T2** — S-35.4/SEO-PLAN §5 OG images with cache; check sizes and that every page type has one.
- **T3** — S-19 `/benchmark` from Hisan's measured run only; if no run, apply C-05 (hero uses the alternative copy, page hidden).
- **T4** — S-38 budgets: Lighthouse CI on the 5 URLs, JS KB per page, CWV lab values → record ⟦MEASURE⟧ results in `PROGRESS.md`; fix regressions.
- **T5** — S-39 analytics events wired; Cloudflare Web Analytics beacon added (no cookies).
- **T6** — Security: CSP and headers per S-38/S-40, WAF rate rule on `/mcp` (Hisan approves in the dashboard), Turnstile hostnames.
- **T7** — LEGAL-CHECKLIST §9 pass with evidence; `THIRD_PARTY.md` complete.
- **T8** — Run the design-reference §9 Chrome QA checklist on all 18 URLs and fix findings.

## 6. Claude in Chrome tasks
- Run design-reference §9 on the 18 URLs at 390×844 and 1440×900, light/dark, reduced motion (screenshots).
- Lighthouse (mobile) in Chrome DevTools on home, `/icons`, one icon, one component, `/support`; record scores.
- Rich Results Test and Schema validator on 5 URLs (read-only tools).
- Cloudflare dashboard: WAF rate-limit rule for `/mcp` — create only after Hisan's OK in chat.
- Safety: Hisan signs in himself. Never type passwords, card numbers or 2FA codes.
  No payments, purchases, DNS changes, publishing, posting, account-setting changes
  or deletions without Hisan's explicit OK in chat. Never paste secrets into chat
  or tracked files.
- Captures go to `qa/out/<date>/<phase>/` (gitignored); report paths, not images, in chat.

## 7. Human checkpoints
- Approve the WAF rule.
- Day 6: device check on his Android + Facebook in-app browser ⟦ASK: device_check⟧ and screen-reader pass ⟦ASK: sr_check⟧.

## 8. Acceptance criteria & Definition of Done
- [ ] AC-S19 (or C-05 recorded), AC-S36, AC-S38, AC-S39 pass (listed).
- [ ] Every page type has valid JSON-LD (validator screenshots) and an OG image; sitemaps list only real 200 URLs.
- [ ] Lighthouse budgets met or each miss has an issue and a decision; measured values recorded, never estimated.
- [ ] LEGAL-CHECKLIST §9 all ticked; vendor disclaimer present in footer and `/agents`; no third-party logos.
- [ ] Indexing still off on production; CI green.

## 9. Verify
```bash
pnpm --filter web build
pnpm lhci autorun
pnpm --filter web exec playwright test
curl -s <live>/robots.txt   # still Disallow: /
```

## 10. Commit & deploy
- Worktree: the main checkout (repo root) on branch `track/site`, created at the start of Phase 0.
- Commits: Conventional Commits (`feat(scope): …`, `fix(scope): …`, `test(scope): …`, `docs(scope): …`), small and frequent; add a Changeset for any published package change (`pnpm changeset`).
- PR: open a PR to `main` titled `PHASE <n>: <name>`; CI must be green; `spec-guardian` reviews the diff against the embedded specs; Hisan merges (or enables auto-merge for that PR).
- Deploy: fix-only merges after the cut-off; deploy on merge.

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
