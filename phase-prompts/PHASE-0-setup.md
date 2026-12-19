# PHASE 0 — Setup: monorepo, accounts, DNS, CI, worktrees (track: SITE · day 1 of 7 · time box 2 h)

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
**Track dependencies for this phase.** First phase. ARTICON and ARTUI sessions wait until this phase's PR is merged to `main`, then create their worktrees from it.

## 1. Read first
- `CLAUDE.md`, `AGENTS.md`
- `START-HERE.md` §1–§4 (Hisan's accounts checklist and what he has already done)
- `ADRs.md` ADR-02, ADR-13, ADR-15 (embedded below)
- `roadmap.md` §4 folder ownership
- `specs.md` S-40 (embedded below)

## 2. Preconditions
- `incoming/` holds `articon.zip`, `artui.zip`, `color-palettes-68.zip` (Hisan put them there; `incoming/` is gitignored).
- `node -v` prints v24.x and `pnpm -v` prints 10.x (if not: report; Hisan installs them — you don't install system tools).
- Hisan has created the empty GitHub repo ⟦ASK: github_repo⟧ (interim `tarunno/artui`) and cloned it; you are in its root. Start with `git switch -c track/site` (Phase 0 work goes on this branch).
- Hisan is at the keyboard for the DNS step (T8) and secrets (T9); if he isn't, do T1–T7 and T10, then report T8–T9 as waiting.
- If any check fails: stop and report (do not work around it).

## 3. Goal & scope
**Goal:** An installable pnpm monorepo on `main` with the three zips unpacked as workspace packages, pinned versions, CI and deploy workflows, the empty `support.ts` with its guard, the `artui.tarunno.tech` DNS plan (Option A) carried out with Hisan, and three git worktrees ready for the three tracks.
**In scope:** root config; unzip into `packages/`; package renames to `@tarunno/*` (names only); version check; `.github/` workflows (skeleton); CODEOWNERS; `support.ts` empty shape; DNS Option A with Hisan; secret *names* list; worktrees.
**Out of scope:** Any site page or Worker code (Phase 1); setting packages to 1.0.0 (Phases 2/3); editing package source beyond the import rename; publishing anything.

## 4. Embedded specs (copied here, not just referenced)
_Copied verbatim from the approved files on 15 Dec 2026. If the repo copy differs later, the repo copy wins and you report the difference._

### 4.1 Repo shape and version-drift rule (ARTUI-DUET-PROMPT §8, superseded where ADR-02 says `apps/edge`)

#### 8. SUGGESTED REPO SHAPE (Step 5 or 6 confirms)
```
<repo root>  (public GitHub repo, e.g. tarunno/artui — [ASK-HISAN] org/name)
├─ CLAUDE.md · AGENTS.md · START-HERE.md · all spec .md files (Hisan puts them here)
├─ incoming/                 ← Hisan drops articon.zip, artui.zip, color-palettes-68.zip (gitignored)
├─ apps/web/                 ← the website (framework per ADR)
├─ apps/mcp/                 ← Cloudflare Worker: remote MCP (Streamable HTTP)
├─ packages/articon/         ← from articon.zip (then ENHANCE-ARTICON track)
├─ packages/artui/           ← from artui.zip (then ENHANCE-ARTUI track)
├─ packages/palettes/        ← from color-palettes-68.zip (published as @tarunno/artui-palettes)
├─ packages/registry/        ← build step → one versioned JSON registry for icons, components,
│                               palettes, templates + search indexes + draw-to-find features
│                               (consumed by web, mcp, cli — the single source of truth)
├─ packages/cli/             ← npx @tarunno/artui-cli add|create|init (bin: artui)
├─ packages/mcp-stdio/       ← local MCP (npx) reusing the same tool handlers as apps/mcp
├─ integrations/claude-code/ ← plugin marketplace (.claude-plugin/…), agent skill, .mcp.json
├─ convex/                   ← schema + functions (counters, requests, supporters, leads)
└─ .github/                  ← workflows, FUNDING.yml, issue templates
```
**Version-drift rule:** the site, MCP server and CLI all read the **same** `packages/registry` output for a given release; the registry JSON carries the package versions.


### 4.2 ADR-02 — deployment shape and custom domain

#### ADR-02 — Cloudflare deployment shape and custom domain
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

### 4.3 DNS Option A steps (ARTUI-DUET-PROMPT §7)

  - **Decision with the 15 Dec DNS facts (§3.6): Option A, done in Phase 0 `[PROXY]`.**
    - **Why it's safe:**
      - the zone is small and known;
      - email (Titan) survives if MX, SPF, DKIM and DMARC are copied exactly;
      - DNSSEC is off, so there is no DS record to remove first.
    - **Why it's worth it:** Workers custom domains for the site and `/mcp`, plus room to move Hisan's other projects off Vercel later.
    - **Fallback:** use Option B if the get.tech panel shows records that can't be copied or Hisan prefers zero change today.
    - **Search Console:** if the existing property is a **Domain property**, it already covers `artui.tarunno.tech` `[ASK-HISAN: check]`; otherwise add a URL-prefix property for the subdomain.
  - **Option A — move tarunno.tech's DNS (not its website) to Cloudflare. Recommended default `[PROXY]`.**
    - **Why:** Worker custom domains require an active Cloudflare zone, so this unlocks Workers (site + `/mcp`), Turnstile, analytics and future subdomains for Hisan's other projects. It stays free and **does not move the main site off Vercel**.
    - **Steps** (Phase 0, Claude in Chrome with Hisan signed in; Hisan changes the nameservers himself):
      1. Add `tarunno.tech` to Cloudflare (free plan).
      2. In Chrome, open the **get.tech DNS panel** (Hisan signed in) and list every record. Make sure Cloudflare has each one, at minimum:
         - `A @ 216.198.79.1` and `CNAME www → the vercel-dns-017.com host`, both **DNS only**;
         - `MX @ mx1.titan.email (10)` and `MX @ mx2.titan.email (20)`;
         - the SPF TXT on `@`, the `google-site-verification` TXT on `@`, the DKIM TXT on `titan1._domainkey` and the DMARC TXT on `_dmarc`, all copied character for character;
         - any other subdomain records found in the panel.

         Show Hisan a side-by-side table before continuing.
      3. Set the Vercel records to **DNS only** (grey cloud).
      4. At get.tech, change the nameservers to the two Cloudflare gives.
      5. Wait for "Active", check that tarunno.tech and its email still work, then attach `artui.tarunno.tech` as a Worker custom domain.
    - **Rollback:** restore the old nameservers at get.tech.
  - **Option B — no DNS move (fallback, zero risk to tarunno.tech).**
    - Host the site on **Cloudflare Pages**. Add `artui.tarunno.tech` as a custom domain in the Pages project **first** (a CNAME without that association can give a 522 error).
    - Then add `CNAME artui → <project>.pages.dev` wherever tarunno.tech's DNS lives today.
    - Dynamic routes and `/mcp` run as Pages Functions on the same hostname (verify Streamable-HTTP MCP works there in Phase 1). Anything Workers-only uses a `*.workers.dev` URL.
  - **Optional later `[ASK-HISAN]`:** once on Cloudflare, Hisan can move other projects (or tarunno.tech itself) off Vercel to free his Vercel limits.

**Backend**
- **Convex:** the free plan has hard resource caps, and Starter is pay-as-you-go beyond them. Design for caching: static registry data is built into the site and MCP Worker, **not** read from Convex per request. Convex holds only dynamic data: counters, requests, supporters, leads, opt-in sketches.


### 4.4 ADR-13 — CI/CD

#### ADR-13 — CI/CD and releases
**Decision:** GitHub Actions:
- `ci.yml` on PR: install (pnpm, frozen lockfile) → lint → typecheck → unit tests → package QA (Articon `qa`, ArtUI tests) → registry build → web build → Playwright smoke (Chromium; WebKit + Firefox on `main`) → axe → Lighthouse CI on 5 URLs (budgets) → support-address hash check.
- `deploy.yml` on push to `main`: build → `wrangler deploy` (Cloudflare API token secret) → `npx convex deploy` (deploy key secret) → IndexNow ping (only when `INDEXING=on`).
- `release.yml`: Changesets action opens a version PR; on merge publishes `@tarunno/*` with `npm publish --provenance --access public` using npm trusted publishing (OIDC) or an automation token secret.
`[FACT §7]` + `[PROXY]` PX-019
**Verify:** npm trusted publishing availability for the `@tarunno` org; wrangler v4 action inputs.

### 4.5 ADR-15 — monorepo tooling

#### ADR-15 — Monorepo tooling
| Option | Pros | Cons |
|---|---|---|
| **pnpm workspaces (`workspace:*`)** | Fast, strict, disk-efficient; `pnpm -r --filter` | New lockfile (the zips use npm lockfiles — regenerate) |
| npm workspaces | Matches the zips | Slower, looser hoisting |
| + Turborepo | Caching | One more tool |
**Decision:** **pnpm workspaces, Node 24 LTS, no Turborepo at launch** (add only if CI > 15 min). Package-local `package-lock.json` files from the zips are deleted; one root `pnpm-lock.yaml`. `[PROXY]` PX-049
**Verify:** Node 24 is the active LTS; pnpm 10 current; `esbuild`, `tsx`, `vitest 5`, `typescript 7` resolve under pnpm.

### 4.6 Pinned stack (ADRs.md)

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

### 4.7 S-40 Security & configuration

#### S-40 Security & configuration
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

### 4.8 Folder ownership (roadmap.md §4)

#### 4. Merge points and ownership
| Folder | Owner track | Others may… |
|---|---|---|
| `packages/articon/**` | ARTICON | read; propose via issue |
| `packages/artui/**`, `packages/palettes/**` | ARTUI | read |
| `apps/web/**`, `apps/edge/**`, `packages/registry/**`, `packages/mcp-core/**`, `packages/mcp-stdio/**`, `packages/cli/**`, `packages/validation/**`, `convex/**` | SITE | read |
| root files (`package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`, CI, `CLAUDE.md`, `AGENTS.md`) | SITE | ask SITE; lockfile conflicts resolved by re-running `pnpm install` on main after merge |
| `apps/web/src/config/support.ts` | **Hisan only** | never edit values |
**Merge procedure (M1/M2/M3):** owner track opens a PR from its worktree branch → CI green (build, tests, contract tests, axe sample) → `spec-guardian` review → Hisan merges (or allows auto-merge for that PR) → SITE rebases and updates `PROGRESS.md`. After the D6 12:00 cut-off only fixes for failing checks are merged.

## 5. Tasks (ordered)
- **T1** — **Verify versions** with `npm view <pkg> version` for: node LTS line, pnpm, astro, @astrojs/react, @astrojs/mdx, wrangler, convex, @convex-dev/rate-limiter, @modelcontextprotocol/sdk, lenis, satori, @resvg/resvg-js, @fontsource/{fraunces,instrument-sans,ibm-plex-mono,hind-siliguri,noto-serif-bengali}, @changesets/cli, playwright, @axe-core/playwright, @lhci/cli. Write the exact versions into the table in `CLAUDE.md §3` (the one spec edit this phase may make) and note anything that contradicts the pinned stack in your report.
- **T2** — **Verify agent install formats** against each vendor's current docs (read-only web pages): Cursor MCP deeplink, `codex mcp add … --url`, Claude Code `claude mcp add --transport http` and `/plugin marketplace add`, VS Code MCP deeplink, Claude Desktop extension format. Compare with `specs.md S-41`. Also confirm the Claude in Chrome tool names listed in `.claude/agents/chrome-qa.md` match your Claude Code version (fix that one `tools` line if not). Write findings under `PROGRESS.md → Verify notes`. Do not change S-41 — report differences.
- **T3** — **Root files:** `pnpm-workspace.yaml` (`apps/*`, `packages/*`, `integrations/*`), root `package.json` (`private: true`, `packageManager: pnpm@<exact>`, `engines.node: ">=24"`, scripts `build`, `test`, `lint`, `typecheck`, `registry:build`), `.nvmrc` (`24`), `tsconfig.base.json`, `.editorconfig`, `.gitignore` exactly as S-40 *Repo hygiene* plus `**/dist/`, `apps/web/dist/`, `.wrangler/`, `qa/out/`, `**/qa/out/`, `**/qa/contact-sheets/`, `**/gallery/dist/`.
- **T4** — **Unzip** each zip into a new temp folder first (`unzip -q incoming/articon.zip -d /tmp/z-articon` etc.), inspect the top-level folder, then move its contents: Articon (`handcraft-icons/`) → `packages/articon/`, ArtUI (`artui/`) → `packages/artui/`, palettes → `packages/palettes/`. Delete each package's `package-lock.json` and ArtUI's `vendor/` folder. Never run scripts from the zips during this step.
- **T5** — **Names only** `[PROXY]` PX-065: set `name` to `@tarunno/articon`, `@tarunno/artui`, `@tarunno/artui-palettes` (add a minimal `package.json` for palettes: `private: false`, `version: 0.1.0`, `files: ["palettes.json", "palettes.css", "COLOR-PALETTES-AI-INSTRUCTIONS.md"]`). In ArtUI: devDependency `"articon": "file:vendor/articon-0.1.0.tgz"` → `"@tarunno/articon": "workspace:*"`; `peerDependencies`/`peerDependenciesMeta` key `articon` → `@tarunno/articon`; imports `'articon/react'` → `'@tarunno/articon/react'` in `examples/*.tsx`; externals in `scripts/size.mjs` → `'@tarunno/articon', '@tarunno/articon/*'`. Versions stay as zipped (Phases 2/3 set 1.0.0). Run `pnpm install`, then `pnpm -r --filter ./packages/* build` and both packages' test scripts; they must pass as they did in the zips (record any failure — don't fix package code here).
- **T6** — **Licence files:** root `LICENSE` (MIT) carrying both lines `Copyright (c) 2026 The ArtUI authors` and `Copyright (c) 2026 Articon contributors`; keep each package's own LICENSE; `THIRD_PARTY.md` listing the @fontsource fonts (SIL OFL 1.1) and the shadcn registry schema compatibility note.
- **T7** — **Guards:** create `apps/web/src/config/support.ts` with the exact empty shape from S-40; `.github/CODEOWNERS` with `/apps/web/src/config/support.ts @<Hisan's GitHub handle>` (ask him for the handle in one line; repo name ⟦ASK: github_repo⟧); `scripts/check-support.mjs` exactly as S-40 including the `SUPPORT_REQUIRED` switch (PX-064) and the address-pattern grep; `.github/workflows/ci.yml` (install → lint → typecheck → test → support check; later phases add steps), `deploy.yml` (on push to `main`: build → `wrangler deploy` → `npx convex deploy`; it may no-op until Phase 1 adds `apps/edge`), `release.yml` (Changesets; **publishing job disabled** with `if: false` until Phase 14). Enable Dependabot weekly (`.github/dependabot.yml`).
- **T8** — **DNS (Option A) with Hisan, in Claude in Chrome** — see §6. Build the side-by-side record table (get.tech vs Cloudflare) in `PROGRESS.md`; Hisan approves; Hisan changes the nameservers himself; after Cloudflare shows *Active*, check `https://tarunno.tech` loads and ask Hisan to confirm a test e-mail arrives in Titan. Attaching `artui.tarunno.tech` to the Worker happens in Phase 1. If the panel has a record that can't be copied, stop and ask whether to use Option B ⟦ASK: dns_option⟧.
- **T9** — **Secrets — names only.** Print the list from S-40 (GitHub Actions, Cloudflare, Convex) as a checklist in `PROGRESS.md`. Hisan creates the Cloudflare API token, Convex project and deploy key, and pastes the values into the dashboards himself; you never see or type a value. If he wants a value generated (e.g. `ADMIN_TOKEN`, `IP_SALT`, `MCP_STATS_SECRET`), give him the command to run in his own terminal: `node -e "console.log(crypto.randomBytes(32).toString('base64url'))"`.
- **T10** — **Worktrees:** commit (`chore: monorepo setup`), push `track/site`, open the PR to `main`, and after Hisan merges: `git worktree add ../artui-articon -b track/articon` and `git worktree add ../artui-artui -b track/artui` from `main`; SITE continues in the main checkout on `track/site` (rebased on `main`). Write the three paths in `PROGRESS.md`.

## 6. Claude in Chrome tasks
- Cloudflare dashboard (Hisan signed in): add site `tarunno.tech` on the Free plan; read the records Cloudflare imported.
- get.tech DNS panel (Hisan signed in): list **every** record; compare with Cloudflare; prepare the table; add missing records in Cloudflare **only after Hisan says OK in chat**; set the Vercel `A`/`CNAME` records to *DNS only*.
- Nameserver change at get.tech: **Hisan does it himself**; you only show him the two Cloudflare nameservers.
- After *Active*: open `https://tarunno.tech` and `https://www.tarunno.tech` and screenshot both.
- Safety: Hisan signs in himself. Never type passwords, card numbers or 2FA codes.
  No payments, purchases, DNS changes, publishing, posting, account-setting changes
  or deletions without Hisan's explicit OK in chat. Never paste secrets into chat
  or tracked files.
- Captures go to `qa/out/<date>/<phase>/` (gitignored); report paths, not images, in chat.

## 7. Human checkpoints
- Accounts from START-HERE §2 (GitHub repo, Cloudflare, Convex, npm org can wait until Day 7).
- Approve the DNS record table; change nameservers; confirm a Titan test mail arrives.
- Create tokens/keys and enter secret values in the dashboards (you only list names).
- Merge the Phase 0 PR (CODEOWNERS needs his handle).

## 8. Acceptance criteria & Definition of Done
- [ ] `pnpm install` on a fresh clone succeeds with one root `pnpm-lock.yaml` and no `package-lock.json` anywhere.
- [ ] `pnpm -r build` and the Articon and ArtUI test scripts pass (or failures are listed exactly as they were in the zips).
- [ ] `grep -r "file:vendor" packages` and `grep -rn "'articon/" packages/artui/examples` return nothing.
- [ ] `support.ts` matches the S-40 shape with empty strings; CODEOWNERS covers it; `node scripts/check-support.mjs` passes on an empty file when `SUPPORT_REQUIRED` is unset and fails when it is `true` (AC-S40-1 dry run).
- [ ] A planted 34-char base58 string in a scratch file makes the address grep fail (AC-S40-2); the scratch file is then deleted.
- [ ] `git grep -I -n -E "(sk_|ghp_|xox|AKIA)"` finds nothing (AC-S40-3).
- [ ] DNS: Cloudflare zone *Active*, tarunno.tech still served by Vercel, mail still delivered (Hisan confirms) — or Option B chosen and recorded.
- [ ] `CLAUDE.md §3` has exact versions; `PROGRESS.md` has Verify notes, the secrets checklist and the worktree paths.
- [ ] CI is green on the Phase 0 PR.

## 9. Verify
```bash
pnpm install --frozen-lockfile
pnpm -r build
pnpm -r test
node scripts/check-support.mjs
SUPPORT_REQUIRED=true node scripts/check-support.mjs  # must fail on the empty file
git worktree list
```

## 10. Commit & deploy
- Worktree: the main checkout (repo root) on branch `track/site`, created at the start of Phase 0.
- Commits: Conventional Commits (`feat(scope): …`, `fix(scope): …`, `test(scope): …`, `docs(scope): …`), small and frequent; add a Changeset for any published package change (`pnpm changeset`).
- PR: open a PR to `main` titled `PHASE <n>: <name>`; CI must be green; `spec-guardian` reviews the diff against the embedded specs; Hisan merges (or enables auto-merge for that PR).
- Deploy: no app deploy yet; `deploy.yml` lands but has nothing to deploy until Phase 1.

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
- This phase may also edit `CLAUDE.md §3` (versions table) — nothing else in `CLAUDE.md`.
- Never change a DNS record or nameserver without Hisan's explicit OK in chat; never touch MX/SPF/DKIM/DMARC values except copying them character for character.
