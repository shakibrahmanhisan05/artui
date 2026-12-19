# PHASE 14 — Release and launch (track: SITE (all tracks assist) · day 7 of 7 · time box 5 h)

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
**Track dependencies for this phase.** Phases 12 and 13 merged. ARTICON and ARTUI sessions stand by for release fixes (helper/release support hours).

## 1. Read first
- `CLAUDE.md`, `AGENTS.md`
- `LAUNCH-PLAN.md` (embedded)
- `MONEY.md` (embedded)
- `SEO-PLAN.md` §8 (embedded)
- `specs.md` S-36 indexing rules (embedded)

## 2. Preconditions
- CI green on `main`; LEGAL-CHECKLIST §9 ticked.
- `SUPPORT_REQUIRED=true` and the support hash check passes on `main` (crypto values typed by Hisan).
- npm org `tarunno` exists ⟦ASK: npm_org⟧ and trusted publishing (or `NPM_TOKEN`) is set up by Hisan.
- DNS: `artui.tarunno.tech` serves the Worker.
- If any check fails: stop and report (do not work around it).

## 3. Goal & scope
**Goal:** Publish the five packages, switch indexing on, submit to search engines, and give Hisan ready-to-post launch drafts — every public step done or approved by Hisan.
**In scope:** Changesets release; `INDEXING=on`; GSC/Bing/IndexNow; launch drafts in `launch/drafts/`; launch-day watch.
**Out of scope:** Posting anywhere (Hisan posts); any payment or account setting.

## 4. Embedded specs (copied here, not just referenced)
_Copied verbatim from the approved files on 15 Dec 2026. If the repo copy differs later, the repo copy wins and you report the difference._

### 4.1 LAUNCH-PLAN.md (whole file)

**Launch date:** on or before **Tue 22 Dec 2026** (Asia/Dhaka) `[FACT §0]`. **Sources:** brief §4.6–4.7, SEO-PLAN.md, MONEY.md.
**Who posts:** **Hisan, from his own accounts.** Agents draft posts into `launch/drafts/*.md`; they never post, submit, upvote, sign in or create accounts. Every public post, directory submission and PR to someone else's repo waits for Hisan's explicit OK (CLAUDE.md guardrails).
**Rules (no spam, no fake upvotes) `[FACT §4.7]`:** one post per community, following its rules (read them the day of posting); no vote rings, no "please upvote" asks, no sock-puppet accounts, no cross-posting the same text to 10 subreddits; disclose "I made this" every time; answer comments personally; no numbers that aren't measured (the benchmark numbers appear only after the benchmark is published).

#### 1. Assets (made in Phase 13–14; checklist)
| Asset | Spec | Made by | Needed for |
|---|---|---|---|
| Hero GIF / MP4 | 1200×675, ≤ 8 s loop: hover over icon field → copy bell → paste into editor | Chrome QA capture + Hisan's screen recording | X, LinkedIn, Reddit, dev.to |
| Draw-to-find clip | ≤ 6 s: draw a bell → `bell` appears | same | X, Reddit r/webdev |
| MCP clip | ≤ 15 s: Claude Code with `artui` MCP → "add a pricing section…" → result | Hisan records (his account) | X, HN comment, dev.to |
| Bangla short | 30–45 s animated short in Bangla (Hisan makes these `[FACT §4.6]`) | Hisan | Facebook groups, YouTube Shorts |
| Screenshots | Home, icon page, component page, Theme Lab, `/bn`, BD COD template — 1440 and 390 | Playwright (S-35.5) | Product Hunt gallery, README |
| Benchmark write-up | `/benchmark` published with date, model, prompt, time, cost, rounds ⟦MEASURE: benchmark⟧ | Hisan runs it ⟦ASK: benchmark_run⟧ | dev.to article, HN |
| GitHub social preview | 1280×640 PNG from OG generic template | `og:build` | GitHub |
| README hero | same as social preview + 3 install lines | Phase 14 | GitHub, npm |
| Launch post drafts | one file per channel in `launch/drafts/` | agents (draft only) | all |
If the benchmark is cut (C-05): no time/cost claims anywhere; the dev.to article becomes "Building ArtUI's MCP server" instead.

#### 2. Day-by-day
| When (Asia/Dhaka) | What | Channel | Owner | Done when |
|---|---|---|---|---|
| Day 6 · Mon 21 Dec | Freeze copy; final Bangla proofread ⟦ASK: bangla_proofread⟧; record clips; draft all posts | — | Hisan + agents | drafts in `launch/drafts/` |
| Day 6 evening | Soft check: 5 friends/clients open the site on their phones (Android, iPhone, Facebook in-app) and report issues | private | Hisan | issues triaged |
| Day 7 · Tue 22 Dec, morning | Release packages (`npm publish --provenance`), flip `INDEXING=on`, deploy, submit sitemaps (SEO-PLAN §8), list on MCP directories | npm, GSC, Bing | Phase 14 + Hisan | live |
| 22 Dec · 11:00 | Announce: personal post + clip | LinkedIn (Hisan's foreign-client outreach `[FACT §4.7]`), X | Hisan | posted |
| 22 Dec · 20:00 | Bangla announcement + Bangla short | Bangladeshi developer Facebook groups (each group's posting rules), University of Chittagong club ⟦ASK: launch_posts⟧ | Hisan | posted in ≤ 3 groups |
| 23 Dec (Wed) | Reddit: r/SideProject (show-and-tell) | Reddit | Hisan | posted |
| 24 Dec (Thu) | Reddit: r/reactjs (only if the sub's self-promo rules allow it that day; otherwise skip) | Reddit | Hisan | — |
| 26 Dec (Sat) | Reddit: r/webdev (Showoff Saturday thread — check the sub's current rules that day) | Reddit | Hisan | — |
| 27 Dec (Sun) | awesome-list PRs: 3–5 lists that accept icon/UI/MCP entries, one PR each, following each CONTRIBUTING | GitHub | Hisan (agents draft PR text) | PRs open |
| 28 Dec (Mon) | dev.to / Hashnode article: "We timed Claude building a pricing card" (only with measured numbers) | dev.to, Hashnode (canonical to dev.to) | Hisan | published |
| 29 Dec (Tue) | r/opensource | Reddit | Hisan | — |
| Week 2 (from 5 Jan 2027) | **Show HN** — "Show HN: ArtUI – animated icons and React components your AI agent can install over MCP" (posted when stable: no open P1 bugs for 5 days) | Hacker News | Hisan | posted |
| Week 2–3 | **Product Hunt** launch (stable, gallery ready, a weekday 00:01 PT) | Product Hunt | Hisan | launched |
| Week 2 | Open Collective setup `[FACT §6]` ⟦ASK: open_collective⟧ | — | Hisan | live |
| Ongoing | Bangla shorts weekly; answer every comment and issue within 48 h | YouTube, Facebook | Hisan | — |
Holiday note: 25 Dec and New Year week are quiet in many tech communities; the plan front-loads Bangladeshi and personal-network posts and leaves HN/PH for January `[PROXY PX-060]`.

#### 3. Directories and listings (launch day, after deploy)
| Listing | What | Notes |
|---|---|---|
| Official MCP registry | `server.json` for `@tarunno/artui-mcp` (stdio) + remote URL | namespace ⟦ASK: mcp_registry_namespace⟧ (e.g. `io.github.{owner}/artui`); publishing needs Hisan's GitHub sign-in |
| Smithery, Glama, PulseMCP, mcp.so | name, one-line description, install strings from S-41, repo link | submit forms by Hisan; only facts from `/agents` |
| npm | keywords: `icons, animated-icons, react, svg, ui-components, design-system, mcp, bangla, bangladesh, palettes` | in each `package.json` |
| GitHub | topics: `icons`, `animated-icons`, `react`, `design-system`, `mcp`, `mcp-server`, `ui-components`, `bangla`, `tailwindcss`, `astro`; social preview set | Hisan sets in repo settings |

#### 4. Post templates (agents fill from real data; Hisan edits voice)
**LinkedIn/X (EN):** "I've been building ArtUI: {icons} hand-animated icons, {components} React components, 68 palettes and templates — free, open source, and your AI agent can install them over MCP with one command. Made in Bangladesh. {url} {clip}". Numbers come from `meta.json`. No "revolutionary", no hashtags beyond 3.
**Facebook (BN):** draft from `bn.hero` copy + Bangla guide link `/bn/guide`; mention bKash support only once, at the end.
**Show HN:** title as above; first comment by Hisan: why, how the MCP server works (stateless Worker, no key), what's honest about status badges, what's next; no marketing language.
**Reddit:** problem-first ("prompting the same animated components every project"), show the clip, link once, ask for feedback.

#### 5. Launch-day watch (Phase 14 runbook)
Cloudflare analytics (requests, 5xx), Worker errors, `/mcp` 429 count, Convex function errors and usage vs free limits ⟦MEASURE: convex_limits⟧, GitHub issues. If `/mcp` is overloaded: keep 60/min, point people to the local server (copy already does). If Convex hits limits: live numbers hide themselves (PX-029); nothing else breaks.

#### 6. After launch
Day 7 and Day 30 SEO checks (SEO-PLAN §9); weekly changelog post; v1.1.x release for anything that missed the Day-6 merge cut-off (roadmap).

### 4.2 MONEY.md (whole file)

**Source:** brief §6 (checked by Hisan's advisor on 15 Dec 2026) and §5.3–5.4. **Every fee, limit and payout rule below is "verify at setup"** — read the provider's current pricing page the day you set it up and note the date in `PROGRESS.md`. No numbers here are promises.
**Who does what:** Hisan creates every account, signs in, completes KYC/ID checks, accepts terms and types every payout detail himself. Agents write code and copy, and never touch accounts, payments or addresses. Crypto addresses and the Binance Pay ID are typed **only by Hisan** into `apps/web/src/config/support.ts` (S-40).
**Principle `[FACT §6]`:** everything stays free. Money comes from support buttons and from paid services built on the free product.

#### 1. `/support` page (S-20)
Three equal, always-visible tabs: **Card / Apple Pay / Google Pay** · **Crypto (Binance)** · **bKash (Bangladesh)**. Visitors from Bangladesh (CF-IPCountry = BD) open on bKash; everyone else on Card. Crypto is always one tap away and never hidden `[FACT §6.1]`. Copy keys: `support.*` in BRAND-VOICE.md.

#### 2. Channels — setup steps
##### 2.1 Gumroad "Supporter Pack" (launch) ⟦ASK: gumroad⟧ ⟦ASK: supporter_pack⟧
1. Hisan creates/uses his Gumroad account; completes ID + bank verification for **BDT local bank payouts** (Gumroad lists Bangladesh `[FACT §6.1]`; verify minimum payout and fees — about 10% + processing per the brief, **verify**).
2. Product "ArtUI Supporter Pack": pay what you want, **$3 minimum** `[FACT §6.1]`; contents = a real digital thank-you: supporter wallpaper set (palette-themed, 4 sizes) + an icon-badge pack (SVG) + optional name on `/supporters` (opt-in form, S-25). Agents can make the wallpapers/badges from ArtUI palettes and Articon icons in Phase 11; Hisan uploads them.
3. Optional monthly membership tier (same contents + monthly wallpaper) — Hisan decides.
4. Paste the product URL into `support.ts` → `gumroad.url` (Hisan, or Hisan tells the agent the URL in his own message — it is not secret).
5. The site links out with a plain `<a>` (no Gumroad script, ADR-14).
Refund wording ⟦ASK: refund_wording⟧ — interim: "Digital product; refunds follow Gumroad's policy."

##### 2.2 Crypto — Binance (launch, **mandatory**) ⟦ASK: crypto_addresses⟧
1. Hisan opens Binance Pay in his account, copies his **Pay ID** and the deposit addresses for the coins/networks **he chooses** (e.g. USDT on TRC20 or BEP20 — only networks he provides `[FACT §5.3]`).
2. Hisan types them into `apps/web/src/config/support.ts` himself, on his machine, and commits (CODEOWNERS requires his review anyway).
3. Hisan computes SHA-256 of each value (command in START-HERE.md) and stores the newline-separated list as the GitHub Actions secret `SUPPORT_SHA256`.
4. CI checks every value against that list; on `main` an empty crypto list fails the build (S-40).
5. Page copy (S-20): exact network per address, "Send only on this network, or the funds are lost", QR built from the same string at build time, memo/tag where needed, "network fees apply" (never "0% fee" alone), first and last 6 characters bold.
6. Record-keeping: see LEGAL-CHECKLIST §5 (decision record; income declared in the yearly tax return).

##### 2.3 bKash Send Money (launch) ⟦ASK: bkash_number⟧ ⟦ASK: bkash_rules⟧
1. Hisan decides which number appears (personal Send Money is his stated default `[FACT §5.4]`).
2. Hisan checks bKash's current rules for receiving many small or recurring payments on a personal account. If unclear → use a bKash merchant/payment link, or SupportKori (2.4) instead.
3. Number goes into `support.ts` → `bkash.number`; optional QR image (Hisan exports it from his bKash app) → `public/support/bkash-qr.png`.
4. Page: 4 "Send Money" steps, number + Copy, ৳50 / ৳100 / ৳500 suggestion chips, anti-scam line always visible.

##### 2.4 SupportKori (optional) ⟦ASK: supportkori⟧
Bangladeshi creator page with bKash/Nagad payouts; launched Jan 2026 and run by one founder `[FACT §6.1]`, so it is never the only channel. If Hisan wants it: link appears inside the bKash tab as "Prefer a page? Support on SupportKori".

##### 2.5 Open Source Collective (week 2) ⟦ASK: open_collective⟧
Apply once the repo is public with an OSI licence and some activity `[FACT §6.1]`. About 10% host fee; KYC; expenses paid by PayPal or Wise (**verify**). After approval add `open_collective: <slug>` to FUNDING.yml and a line on `/support`.

##### 2.6 Patreon (post-launch, optional)
Only if Gumroad memberships aren't enough; avoid too many buttons `[FACT §6.1]`.

#### 3. `.github/FUNDING.yml`
```yaml
custom: ["<gumroad-product-url>", "https://artui.tarunno.tech/support"]
# open_collective: <slug>   # add after approval (week 2)
```
Agents create the file with the placeholder; Hisan pastes the Gumroad URL.

#### 4. Transparency note (on `/support`, copy key `support.where`)
"Where the money goes: AI tokens to draw and animate new icons, the domain, and the tools we build with." No public totals unless Hisan chooses `[FACT §6.1]`.

#### 5. Revenue that pays (`/hire`, S-23)
| Stream | Status | Draft terms (Hisan edits) |
|---|---|---|
| **Hire Tarunno** — sites and apps built with the kit | Launch ⟦ASK: hire_offer⟧ | Offer wording on `/hire` (copy keys `hire.*`): "We build sites and apps with ArtUI — the same components you see here, tuned for your brand." Leads go to Convex + e-mail to ⟦ASK: lead_email⟧. Invoicing: Payoneer internationally; bank/bKash in Bangladesh `[FACT §6.2]`. No prices on the page unless Hisan adds them. |
| **Commission an icon or template pack** | Launch (form option "icons"/"templates") ⟦ASK: commission_terms⟧ | Draft: "Custom work is released free for everyone, credited 'Sponsored by {company}', unless you pay extra for exclusivity." Scope, price and timeline agreed by e-mail; nothing is sold on the site. |
| **Sponsor slots** (1–3, clearly labelled "Sponsor") | Post-launch, after traffic exists ⟦ASK: sponsor_terms⟧ | Draft: footer + README, monthly, invoiced via Payoneer or Open Collective; sponsors never change content or rankings; developer-tool companies only; Hisan can decline any sponsor. |
| **Bangla workshops / course** ("Build with Claude Code + ArtUI") | Post-launch | Paid in BDT; announced in `/bn` and the Bangla guide later. |
Honest expectation `[FACT §4.6]`: donations from Bangladesh will be small; Bangladeshi income comes mainly from SMEs hiring Tarunno and future workshops.

#### 6. What agents must never do
Create or sign in to any money account · type or copy any address, Pay ID, number or bank detail from anywhere except Hisan's own message · change `support.ts` values · run a test payment · accept terms · change payout settings · show totals or invented supporter counts.

### 4.3 SEO-PLAN.md §8 Search Console, Bing, IndexNow

#### 8. Search Console, Bing, IndexNow — steps (Phase 14; Hisan signs in himself)
1. **Google Search Console** ⟦ASK: search_console⟧: Hisan adds a **Domain property** for `tarunno.tech` (DNS TXT verification, done by Hisan in Cloudflare DNS) or a URL-prefix property for `https://artui.tarunno.tech` (HTML-tag verification: the agent adds the `<meta name="google-site-verification">` value Hisan pastes into `apps/web/src/config/verification.ts`). Submit `sitemap-index.xml`.
2. **Bing Webmaster Tools** ⟦ASK: bing⟧: import from Search Console (Hisan clicks) or add site + meta tag; submit sitemap.
3. **IndexNow:** key file `/{INDEXNOW_KEY}.txt` deployed; on each deploy with `INDEXING=on` the deploy workflow posts changed URLs (S-36). Bing and Yandex consume it; Google does not.
4. Check "URL inspection" for `/`, `/icons/bell`, `/components/button`, `/bn`, then request indexing for those 4 only.
Agents never sign in to these consoles; Chrome QA may read reports only when Hisan has signed in and asks.

### 4.4 S-36 SEO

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

## 5. Tasks (ordered)
- **T1** — Release dry run: `pnpm changeset version` on a branch; check all five packages are 1.0.0 with correct `files`, provenance config, README install lines; `npm pack --dry-run` each. Show Hisan the list (name, version, size).
- **T2** — **After Hisan's explicit OK in chat:** enable the publishing job in `release.yml` (remove `if: false`) and merge the version PR; watch the run; verify each package on npm (`npm view @tarunno/<pkg> version`) and `npx -y @tarunno/artui-mcp` starts.
- **T3** — **After Hisan's explicit OK:** set `INDEXING=on`, redeploy; check robots, sitemaps and the removal of `noindex`.
- **T4** — SEO-PLAN §8 with Hisan signed in: he adds/verifies Search Console and Bing properties ⟦ASK: search_console⟧ ⟦ASK: bing⟧; you prepare the sitemap URLs; IndexNow ping runs from `deploy.yml`.
- **T5** — Write launch drafts to `launch/drafts/` (LinkedIn, X, Bangla Facebook, Reddit posts per LAUNCH-PLAN dates) filled only with measured numbers and real URLs. Hisan edits and posts them himself ⟦ASK: launch_posts⟧.
- **T6** — Launch-day watch (LAUNCH-PLAN §5): check `/mcp` errors, Convex usage, Workers analytics every 2 hours until 23:00; open issues for anything broken; fixes go through PRs.

## 6. Claude in Chrome tasks
- npm (Hisan signed in): view the `@tarunno` org packages after publish — read only.
- Search Console and Bing Webmaster (Hisan signed in): open the property pages and prepare the sitemap submission; Hisan presses Submit.
- Open the live site at both viewports and run a final smoke of 10 key URLs.
- Safety: Hisan signs in himself. Never type passwords, card numbers or 2FA codes.
  No payments, purchases, DNS changes, publishing, posting, account-setting changes
  or deletions without Hisan's explicit OK in chat. Never paste secrets into chat
  or tracked files.
- Captures go to `qa/out/<date>/<phase>/` (gitignored); report paths, not images, in chat.

## 7. Human checkpoints
- Create the npm org if not done; approve publishing; approve `INDEXING=on`.
- Submit sitemaps in GSC/Bing (he presses the buttons).
- Post the launch messages himself at the LAUNCH-PLAN times (11:00 LinkedIn/X, 20:00 Bangla Facebook).

## 8. Acceptance criteria & Definition of Done
- [ ] Five packages at 1.0.0 on npm with provenance; README install lines work in a clean project.
- [ ] `robots.txt` allows crawling; no page has `noindex` except `/admin` and previews; sitemaps return 200.
- [ ] Remote MCP passes the contract suite against `https://artui.tarunno.tech/mcp`; stdio via `npx -y @tarunno/artui-mcp` passes.
- [ ] Launch drafts exist in `launch/drafts/` with no invented numbers; nothing was posted by an agent.
- [ ] `PROGRESS.md` shows every phase with actual hours and the launch checklist ticked.

## 9. Verify
```bash
pnpm changeset status
for p in articon artui artui-palettes artui-cli artui-mcp; do npm view @tarunno/$p version; done
curl -s https://artui.tarunno.tech/robots.txt
curl -s -o /dev/null -w '%{http_code}\n' https://artui.tarunno.tech/sitemap-index.xml
```

## 10. Commit & deploy
- Worktree: the main checkout (repo root) on branch `track/site`, created at the start of Phase 0.
- Commits: Conventional Commits (`feat(scope): …`, `fix(scope): …`, `test(scope): …`, `docs(scope): …`), small and frequent; add a Changeset for any published package change (`pnpm changeset`).
- PR: open a PR to `main` titled `PHASE <n>: <name>`; CI must be green; `spec-guardian` reviews the diff against the embedded specs; Hisan merges (or enables auto-merge for that PR).
- Deploy: release via `release.yml` after Hisan's OK; deploy with `INDEXING=on` after his OK.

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
- Publishing, flipping indexing and any search-engine submission each need Hisan's explicit OK in chat at that moment.
- Agents never post, comment or submit to directories; drafts only.
