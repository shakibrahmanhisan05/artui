# ADRs.md — Architecture Decision Records, ArtUI v1.0
**Status:** APPROVED (Step 5, 15 Dec 2026). Each record: Status · Context · Options (pros, cons, cost, 7-day risk, maintenance) · Decision · Alternatives · Consequences · Fallback · Verify-before-coding.
**Rule:** anything that changes fast (versions, free-plan limits, client install formats) is re-verified in **Phase 0** and the result written to `CLAUDE.md § 3` and `PROGRESS.md`. If a verification fails, use the record's Fallback and log `DEVIATION:` in `PROGRESS.md`.

| ID | Decision | One line |
|---|---|---|
| ADR-01 | Frontend | **Astro 6, fully static output, React islands** |
| ADR-02 | Cloudflare shape & domain | **One Worker (`artui`) = static assets + `/mcp`; DNS Option A (tarunno.tech DNS → Cloudflare, site stays on Vercel)** |
| ADR-03 | Styling | **ArtUI tokens (`--aui-*`) + one site stylesheet in `@layer site`; no Tailwind in the site** |
| ADR-04 | Motion & scroll | **Native CSS cross-document View Transitions + CSS scroll-driven animations + ArtUI motion; Lenis desktop-only, off for reduced motion/low-data** |
| ADR-05 | Search | **Prebuilt JSON indexes + Articon `searchIcons` + one tiny shared scorer; lazy-loaded; no search SaaS** |
| ADR-06 | Draw to find | **Classical: distance-transform chamfer + shape descriptors, build-time features, Web Worker** |
| ADR-07 | MCP stack | **Official MCP TypeScript SDK; shared `packages/mcp-core`; Streamable HTTP (stateless) in the Worker + stdio package** |
| ADR-08 | Registry (single source of truth) | **`packages/registry` build → versioned JSON consumed by web, MCP, CLI** |
| ADR-09 | Convex scope | **Dynamic data only: counters (sharded), requests/votes, supporters, leads, opt-in sketches** |
| ADR-10 | Anti-abuse | **Turnstile + Convex rate limiter + WAF rule + Workers RL binding + moderation** |
| ADR-11 | OG images | **Build time with Satori + resvg, cached by content hash** |
| ADR-12 | Analytics | **Cloudflare Web Analytics (cookie-less) + Convex product counters** |
| ADR-13 | CI/CD & releases | **GitHub Actions; `wrangler deploy`; `convex deploy`; Changesets + npm provenance** |
| ADR-14 | Donations stack | **Gumroad link (no script) · Binance Pay ID/addresses from `support.ts` with build-time QR · bKash Send Money** |
| ADR-15 | Monorepo tooling | **pnpm workspaces; no Turborepo at launch** |
| ADR-16 | Auth & admin | **No visitor auth; `/admin` behind Cloudflare Access + Convex admin token** |
| ADR-17 | i18n & fonts | **English primary + `/bn` pages; strings modules per language; self-hosted subset fonts; system Bengali in low-data** |
| ADR-18 | Notifications & error tracking | **No Sentry at launch; lead e-mail via Resend from Convex (Should, cut-able)** |

---

## ADR-01 — Frontend framework and rendering
**Status:** Accepted · **Context:** ~1,450 pre-rendered pages (617 icons, 24 icon categories, 652 components, 18 component sections, 68 palettes, 7 palette groups, ≥ 14 templates + previews, ~40 static pages); interactive islands (icon controls, playgrounds, draw canvas, Theme Lab); View Transitions; SEO first; Cloudflare deploy; Hisan knows Next.js; ArtUI and Articon are React and SSR-safe `[FACT §D2]`; Convex has a React client.

| Option | Pros | Cons | Cost | 7-day risk | Maintenance |
|---|---|---|---|---|---|
| **A. Astro 6 (static) + React islands** | Content-first; zero JS by default; islands map 1:1 to our interactive parts; static output needs no runtime adapter; Astro team now part of Cloudflare `[FACT §7]`; MDX for docs | New-ish major version; Hisan less familiar than Next | ৳0 | Low–medium | Low (static files) |
| B. Next.js via vinext/OpenNext on Workers | Hisan's daily tool | vinext is beta; image optimisation partial `[FACT §7]`; every page ships the React runtime → harder to hold 120 KB; SSG of 1,450 pages + adapter quirks | ৳0 | Medium–high | Medium |
| C. React Router v7 framework mode (prerender) | React everywhere; Workers-native | Prerendering 1,450 routes is less mature; hydrates whole pages | ৳0 | Medium | Medium |

**Decision:** **A — Astro 6, `output: 'static'`**, `@astrojs/react` for islands (`client:visible` / `client:idle` / `client:only` where needed), `@astrojs/mdx` for docs, `@astrojs/sitemap` (or our own sitemap generator, ADR-11/SEO-PLAN), no SSR adapter. `[PROXY]` PX-040
**Consequences:** pages are HTML files; dynamic data comes from Convex in the browser; the only server code is the Worker (`/mcp`, headers, redirects). React islands must not import whole libraries (per-icon imports, per-component imports).
**Fallback:** if Astro 6 blocks on a React 19.3 / island issue in Phase 1, use Astro 5 latest (same code). If static build time exceeds 20 min, generate component pages from a single dynamic `[name].astro` with `getStaticPaths` split by section (already the plan) and cache OG.
**Verify-before-coding:** current Astro 6 version and `@astrojs/react` support for React 19.3; whether `astro check` works with TypeScript 7 (if not, pin `typescript@5.9` for `apps/web` only — DIGEST-FIX-2).

## ADR-02 — Cloudflare deployment shape and custom domain
**Status:** Accepted · **Context:** site must be on Cloudflare, not Vercel `[FACT §3.5]`; `/mcp` needs code at the edge; tarunno.tech DNS lives at get.tech, site on Vercel, email on Titan `[FACT §3.6]`; Worker custom domains need an active Cloudflare zone `[FACT §7]`.

| Option | Pros | Cons | Cost | 7-day risk | Maintenance |
|---|---|---|---|---|---|
| **A. One Worker with static assets (`assets.directory = apps/web/dist`) + `run_worker_first` only for `/mcp*`; custom domain via DNS move (Option A of §7)** | Site + MCP deploy atomically (no version drift, G-11); static asset requests don't run the Worker; same origin for `/mcp`; unlocks Turnstile, WAF, Access, Analytics | Requires moving tarunno.tech DNS (email risk handled by G-16 checklist) | ৳0 | Medium (DNS step needs Hisan) | Low |
| B. Cloudflare Pages + Pages Functions; CNAME `artui` at get.tech (Option B of §7) | No DNS move | MCP as Pages Function (verify Streamable HTTP); no WAF rule/Access on a non-zone hostname; 522 if CNAME before domain association | ৳0 | Medium | Medium |
| C. Two Workers (site, MCP) on separate hostnames | Isolation | Drift risk; CORS; two deploys | ৳0 | Medium | Medium |

**Decision:** **A**, using **Option A DNS move done in Phase 0** with the record table and Hisan's approval; Hisan changes the nameservers himself. Worker name `artui`; source in `apps/edge/` (replaces `apps/mcp/` in the suggested repo shape; the stdio server stays in `packages/mcp-stdio/`). `[PROXY]` PX-004, PX-041 · Confirmation ⟦ASK: dns_option⟧
**Consequences:** `wrangler.jsonc` (in `apps/edge`) declares `assets: { directory: "../web/dist", binding: "ASSETS", not_found_handling: "404-page", run_worker_first: ["/mcp", "/mcp/*"] }`; headers/redirects via `_headers` / `_redirects` files in `apps/web/public` (verify both are honoured for Workers assets) or in the Worker if not.
**Fallback:** Option B (Pages + CNAME) if the get.tech panel holds records that can't be copied or Hisan prefers no change; MCP then runs as a Pages Function, or on `artui-mcp.<account>.workers.dev` with the site linking to it.
**Verify-before-coding:** free-plan static-asset file-count/size limits ⟦MEASURE: cf_limits⟧; `run_worker_first` array syntax; `_headers`/`_redirects` support for Workers assets; that a Worker custom domain on a sub-hostname works while the apex stays DNS-only to Vercel.

## ADR-03 — Styling
**Status:** Accepted · **Context:** ArtUI already themes everything through `--aui-*` variables in `@layer artui.*` `[FACT §D2]`; the site must re-theme live (Theme Lab, Shuffle).

| Option | Pros | Cons | Cost | Risk | Maintenance |
|---|---|---|---|---|---|
| **A. ArtUI tokens + one site stylesheet (`@layer site`, plain CSS with nesting)** | One theme system; Shuffle/Theme Lab re-theme the site for free; no extra build step | Hand-written site CSS | ৳0 | Low | Low |
| B. Tailwind v4 in the site mapped to `--aui-*` | Fast utility authoring | Two systems; risk of hard-coded defaults (an anti-slop ban) | ৳0 | Low | Medium |
| C. CSS-in-JS | Co-location | Runtime cost; island-only | ৳0 | Medium | Medium |

**Decision:** **A.** Site CSS lives in `apps/web/src/styles/site.css` (layers: `artui.base, artui.components, artui.recipes, site`), uses only `--aui-*` tokens, no hex values outside `design-reference.md` tokens (lint: stylelint `color-no-hex` in `site.css`). Users still get Tailwind v4 `@theme` exports from the palettes package. `[PROXY]` PX-042
**Consequences:** per-family ArtUI CSS (`@tarunno/artui/styles/*`) imported per page to keep CSS small.
**Fallback:** add Tailwind v4 later for docs pages only if authoring speed demands it.
**Verify:** ArtUI per-family CSS file names in `dist/styles/` after packaging (Phase 3).

## ADR-04 — Smooth scroll and motion libraries
**Status:** Accepted · **Context:** "smooth scroll (e.g. Lenis, tested on Android), View Transitions, ArtUI motion components, reduced motion everywhere" `[FACT §4.5]`; JS budget 120 KB.

| Option | Pros | Cons | Cost | Risk | Maintenance |
|---|---|---|---|---|---|
| **A. Native CSS cross-document View Transitions (`@view-transition { navigation: auto }`) + CSS scroll-driven animations + ArtUI motion components (`ScrollReveal`, `StickyStorySection`, `Marquee`…) + Lenis on desktop fine-pointer only** | ~0 KB for transitions; progressive enhancement; works with static pages and islands | Firefox lacks cross-document VT (falls back to normal navigation) | ৳0 | Low | Low |
| B. Astro `<ClientRouter />` SPA transitions + Lenis everywhere | Uniform transitions | Island re-hydration/state pitfalls; extra JS; Lenis on Android can feel laggy | ৳0 | Medium | Medium |
| C. GSAP + ScrollTrigger | Powerful | Large; licence terms to check; over-animation risk | ৳0 | Medium | Medium |

**Decision:** **A.** Lenis loads only when `(pointer: fine) and (prefers-reduced-motion: no-preference)` and low-data is off; never on `/bn`; destroyed when the user toggles Reduce motion. `[PROXY]` PX-043
**Consequences:** all scroll-linked effects have a static fallback; `animation-timeline` used with `@supports`.
**Fallback:** drop Lenis entirely (cut list C-12) — native scroll is fine.
**Verify:** Lenis current version size; VT support matrix in Safari iOS current.

## ADR-05 — Search
**Status:** Accepted · **Context:** instant client-side search across icons (617), components (926 names), palettes (68), templates (≥ 14), EN + BN `[FACT §4.4 F9]`; Articon v1.1 exports `searchIcons` and `dist-data/search-index.json` (≤ 150 KB gzip) `[FACT ENHANCE-ARTICON §2.3]`; MCP must return the same results.

| Option | Pros | Cons | Cost | Risk | Maintenance |
|---|---|---|---|---|---|
| **A. Prebuilt JSON indexes from the registry + Articon's `searchIcons` scorer reused for all types (`packages/registry/src/search.ts`)** | Same code in site, MCP, CLI → same results; no dependency; tiny | Simple ranking only | ৳0 | Low | Low |
| B. Pagefind | Great full-text for docs | Separate index; different results from MCP | ৳0 | Low | Low |
| C. Algolia DocSearch / hosted | Good ranking | External dependency, application process, not ৳0-guaranteed | ? | Medium | Medium |

**Decision:** **A**, lazy-loaded on first open of the search dialog; site UI = ArtUI `CommandPalette`. Pagefind for `/docs` full-text is [POST]. `[PROXY]` PX-044
**Fallback:** before Articon v1.1 (M1) the icon index uses name + aliases + categories only.
**Verify:** `searchIcons` signature once Articon v1.1 lands.

## ADR-06 — Draw to find
**Status:** Accepted · **Context:** sketch → top 12 matches, ≤ 200 ms on mid-range Android, offline after load, no stored sketches `[FACT §4.4 F2, §9.2]`.

| Option | Pros | Cons | Cost | Risk | Maintenance |
|---|---|---|---|---|---|
| **A. Classical: normalise strokes → rasterise 64×64 → distance transform; score = symmetric chamfer distance + Hu-moment and orientation-histogram descriptors; features precomputed at build from each icon's outline SVG (resvg); matching in a Web Worker** | Deterministic, small, offline, explainable | Accuracy limited for complex icons ⟦MEASURE: draw_top5⟧ | ৳0 | Low–medium | Low |
| B. $-family stroke recognisers ($P/$Q) | Very fast | Needs stroke templates; icons are filled paths, not strokes | ৳0 | Medium | Medium |
| C. Learned embedding (small CNN, ONNX/WebGPU) | Better accuracy | Training data, size, time — not 7-day feasible | ৳0 | High | High |

**Decision:** **A**; C is [POST]. Feature file `draw/features.bin` (uint8 DT 32×32 per icon + descriptors) ≤ 250 KB gzip ⟦MEASURE: draw_features_size⟧; worker caches by `registryVersion`. Eval script `qa/draw/eval.ts` over Hisan's 50 sketches (⟦ASK: draw_testset⟧). `[FACT §9.2]` + `[PROXY]` PX-015
**Fallback:** if top-5 < 30% at baseline, still ship (Must) with honest copy and the text-search alternative prominent; tune weights post-launch.
**Verify:** `@resvg/resvg-js` works in the CI Node version.

## ADR-07 — MCP server stack
**Status:** Accepted · **Context:** remote MCP (Streamable HTTP) on Cloudflare + local stdio via npx; read-only, no auth, rate-limited, cached; same handlers `[FACT §4.4 F7, §7]`.

| Option | Pros | Cons | Cost | Risk | Maintenance |
|---|---|---|---|---|---|
| **A. Official `@modelcontextprotocol/sdk` (`McpServer`) in both: Worker uses the Web-standard Streamable HTTP transport in stateless mode; stdio package uses `StdioServerTransport`; tool handlers in `packages/mcp-core`** | One handler set; no Durable Objects needed (stateless, no sessions); standard | Must confirm the Web-standard transport API name/version | ৳0 | Low–medium | Low |
| B. Cloudflare Agents SDK (`createMcpHandler` / `McpAgent`) | Cloudflare-native helpers | Extra dependency; stdio package still needs the official SDK; Durable Objects for stateful agents (not needed) | ৳0 | Medium | Medium |

**Decision:** **A.** Server name `artui`, `serverInfo.version = registryVersion`. Tools exactly as `specs.md § S-32` (10 tools). Responses cached in the Cache API keyed by `(tool, canonical args, registryVersion)`. `[PROXY]` PX-045
**Fallback:** B if the official SDK's Web-standard transport doesn't run in `workerd` in Phase 1.
**Verify:** current SDK version and protocol revision; Cursor/Codex/Claude Code accept a stateless Streamable-HTTP server (no `Mcp-Session-Id`).

## ADR-08 — Registry: single source of truth
**Status:** Accepted · **Context:** version-drift rule `[FACT §8]`; site, MCP, CLI must agree (G-11).
**Decision:** `packages/registry` (private, not published) has `pnpm registry:build`, which reads `packages/articon/dist-data/*`, `packages/artui/dist/docs/*.json` + `registry/manifest.json` + `dist/registry/r/*.json`, `packages/palettes/palettes.json` and template metadata, then writes `packages/registry/out/`: `meta.json`, `index.json`, per-item JSON, search indexes, draw features, `llms.txt` sources. `registryVersion = <site semver>+<sha256(out) first 8>`. The web build copies `out/` to `apps/web/public/data/registry/`; the stdio package bundles it; the CLI reads it from the site and pins versions. Schema in `specs.md § S-34`. `[FACT §8]` + `[PROXY]` PX-022
**Alternatives:** each consumer reads packages directly (drift risk — rejected).
**Fallback:** none needed; if v1.1 data is missing the builder emits v0.1-compatible fields with `null`s.
**Verify:** none (internal).

## ADR-09 — Convex schema scope
**Status:** Accepted · **Context:** Convex is the backend `[FACT §3.5]`; free plan has hard caps; design for caching `[FACT §7]`.
**Decision:** Convex holds only: `counterShards`, `requests`, `requestVotes`, `supporters`, `leads`, `sketches` (+ tables owned by the `@convex-dev/rate-limiter` component). No registry data, no per-request reads from the MCP Worker. Turnstile verification happens in Convex **actions** (they call Cloudflare's siteverify with `TURNSTILE_SECRET`), which then run internal mutations. Schema in `specs.md § S-30`. `[FACT §7]` + `[PROXY]` PX-026
| Option | Pros | Cons |
|---|---|---|
| **Sharded counters (16 shards) + client batching** | No OCC conflicts on a hot document; few calls | Slightly more code |
| `@convex-dev/sharded-counter` component | Ready-made | One more dependency; verify API |
| Single counter doc | Simplest | Write conflicts under load |
**Fallback:** if the rate-limiter component doesn't fit, a `rateBuckets` table with a fixed-window check.
**Verify:** current Convex free-plan caps ⟦MEASURE: convex_limits⟧; component install syntax.

## ADR-10 — Anti-abuse
**Decision:** (1) Cloudflare **Turnstile** (managed widget) on every form: request, vote (one token per page view, reused within its validity), supporter claim, lead, sketch share; (2) Convex rate limiter per `sessionKey` and per action (limits in `specs.md § S-31`); (3) **WAF rate-limiting rule** on `/mcp` (free plan's one rule) + **Workers Rate Limiting binding** per IP; (4) moderation: requests/supporters `status: pending` until Hisan approves; (5) no user-generated HTML anywhere (text rendered as text, max lengths). IPs are never stored raw. Browser → Convex calls go straight to Convex, so the client sends no IP; Convex rate limits key on `sessionKey` (random per browser, in `localStorage`) **plus** a valid Turnstile token, and where a hash is needed the Convex action stores `ipHash = sha256(remoteIp + IP_SALT)` taken from Turnstile's siteverify response (`remoteip` echoed back only when the client passes it — verify; else no hash is stored). `ipHash` rows are deleted after 30 days. MCP limits key on `CF-Connecting-IP` inside the Worker and are never stored. `[FACT §5.7]` + `[PROXY]` PX-011, PX-046
**Fallback:** if the WAF rule isn't available on the free plan, rely on the RL binding + Cache API; MCP stays usable via stdio.
**Verify:** WAF rate-limiting rule availability on free; Workers RL binding availability on free.

## ADR-11 — OG image generation
| Option | Pros | Cons | Risk |
|---|---|---|---|
| **A. Build time: Satori → SVG → resvg-js PNG (1200×630), cached by content hash** | No runtime cost; static assets | Adds build time ⟦MEASURE: og_build_time⟧ | Low |
| B. Runtime in the Worker (workers-og) | No build time | Runs the Worker per crawler hit; quota | Medium |
| C. One OG per section | Fastest | Less shareable | Low |
**Decision:** **A**, with templates per page type (icon, component, palette, template, generic). Fonts: Instrument Sans + Fraunces (Latin), Hind Siliguri (Bangla) as TTF/OTF buffers. `[PROXY]` PX-047
**Fallback:** C for components (cut list C-06).

## ADR-12 — Analytics
**Decision:** Cloudflare Web Analytics (cookie-less beacon) for traffic; Convex counters for product events (`copy`, `download`, `install_copy`, `mcp_call`, `template_use`, `palette_copy`); anonymous, aggregated per item per day; no cookies, no fingerprinting. `[FACT §5.6, §9.2]` `[PROXY]` PX-048
**Alternatives:** Plausible/Umami self-hosted (cost/maintenance), GA4 (cookies, consent) — rejected.

## ADR-13 — CI/CD and releases
**Decision:** GitHub Actions:
- `ci.yml` on PR: install (pnpm, frozen lockfile) → lint → typecheck → unit tests → package QA (Articon `qa`, ArtUI tests) → registry build → web build → Playwright smoke (Chromium; WebKit + Firefox on `main`) → axe → Lighthouse CI on 5 URLs (budgets) → support-address hash check.
- `deploy.yml` on push to `main`: build → `wrangler deploy` (Cloudflare API token secret) → `npx convex deploy` (deploy key secret) → IndexNow ping (only when `INDEXING=on`).
- `release.yml`: Changesets action opens a version PR; on merge publishes `@tarunno/*` with `npm publish --provenance --access public` using npm trusted publishing (OIDC) or an automation token secret.
`[FACT §7]` + `[PROXY]` PX-019
**Verify:** npm trusted publishing availability for the `@tarunno` org; wrangler v4 action inputs.

## ADR-14 — Donations stack
**Decision:**
- **Card / Apple Pay / Google Pay:** a plain link to Hisan's Gumroad "Supporter Pack" (pay what you want, from $3; membership tier) — **no Gumroad script on the site** (performance and privacy). `[FACT §6.1]` ⟦ASK: gumroad⟧ ⟦ASK: supporter_pack⟧
- **Crypto (Binance) — mandatory, always visible:** values only from `apps/web/src/config/support.ts` typed by Hisan; QR codes rendered **at build time** to inline SVG using ArtUI's `core/qr.ts` (no runtime library, no external QR service); network warnings; first/last 6 chars bold; CI hash check. `[FACT §5.3]` + `[PROXY]` PX-013 ⟦ASK: crypto_addresses⟧
- **bKash:** personal Send Money number with copy button and ৳50/100/500 presets (presets are guidance text; bKash has no deep link that pre-fills amounts — verify); optional QR **image** supplied by Hisan. `[FACT §5.4, §6.1]` ⟦ASK: bkash_number⟧ ⟦ASK: bkash_rules⟧
- SupportKori optional; Open Collective week 2; Patreon post-launch. `[FACT §6.1]`
**Fallback:** if Gumroad payouts aren't verified by launch, the Card tab still links to the product (money waits in Gumroad until payout setup completes).

## ADR-15 — Monorepo tooling
| Option | Pros | Cons |
|---|---|---|
| **pnpm workspaces (`workspace:*`)** | Fast, strict, disk-efficient; `pnpm -r --filter` | New lockfile (the zips use npm lockfiles — regenerate) |
| npm workspaces | Matches the zips | Slower, looser hoisting |
| + Turborepo | Caching | One more tool |
**Decision:** **pnpm workspaces, Node 24 LTS, no Turborepo at launch** (add only if CI > 15 min). Package-local `package-lock.json` files from the zips are deleted; one root `pnpm-lock.yaml`. `[PROXY]` PX-049
**Verify:** Node 24 is the active LTS; pnpm 10 current; `esbuild`, `tsx`, `vitest 5`, `typescript 7` resolve under pnpm.

## ADR-16 — Auth and admin
**Decision:** no visitor accounts `[FACT §9.2]`. `/admin` is a static page (noindex) protected by **Cloudflare Access** (one-time PIN to ⟦ASK: admin_email⟧). Admin Convex functions require `adminToken` matching the Convex env var `ADMIN_TOKEN`; Hisan pastes it once per session (kept in `sessionStorage`). Convex dashboard remains the backup. `[PROXY]` PX-020
**Fallback:** Convex dashboard only (cut list C-04).

## ADR-17 — i18n and fonts
**Decision:** English primary; Bangla for `/bn`, `/bn/support`, `/bn/guide`, `/bn/privacy` and key microcopy `[FACT §9.2]`. Strings in `apps/web/src/i18n/en.ts` and `bn.ts` (typed keys shared with `BRAND-VOICE.md` IDs). Fonts self-hosted via `@fontsource` subsets: Fraunces (display), Instrument Sans (UI/body), IBM Plex Mono (code) — all already ArtUI devDependencies (OFL); Bangla: Hind Siliguri (UI/body), Noto Serif Bengali (headings), `unicode-range` split so Latin pages never download Bengali fonts. Low-data mode: system fonts only. `[PROXY]` PX-050

## ADR-18 — Notifications and error tracking
**Decision:** no Sentry at launch (Workers observability logs + browser console in Chrome QA). `/hire` leads: stored in Convex; **e-mail to Hisan via Resend from a Convex action** if ⟦ASK: lead_email⟧ is answered and the Resend domain (`send.artui.tarunno.tech`) verifies; otherwise Convex dashboard only (cut list C-02). `[PROXY]` PX-051
**Verify:** Resend free-tier limits and DNS records (they must not touch the apex SPF used by Titan).

---

## Pinned stack (fill exact versions in Phase 0 → `CLAUDE.md § 3`)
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
