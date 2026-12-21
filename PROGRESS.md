# PROGRESS.md — the build diary

Agents update this file at the end of every phase (and Hisan glances at it each evening). Status: ⬜ not started · 🟨 in progress · ✅ done · ⛔ blocked (say on what). Keep actual hours honest: Day 3 re-planning uses them.

Launch: **Sat 26 Dec 2026** (Day 7) at https://artui.tarunno.tech · Code cut-off **Day 6 (Fri 25 Dec) 12:00** Asia/Dhaka.
> **Schedule shift (20 Dec 2026):** Hisan started the build on Sun 20 Dec ("the 7 days start from now"), so every spec date moves +4 days: D1 Sun 20 · D2 Mon 21 · D3 Tue 22 · D4 Wed 23 · D5 Thu 24 · D6 Fri 25 · D7 Sat 26 Dec. Merges M1 D2 Mon 21, M2 D4 Wed 23, M3 D5 Thu 24 (18:00). Specs keep their original dates; this table is the live one. Tracks run as sub-agents of one Claude Code session (SITE drives; ARTICON/ARTUI in their worktrees) instead of three terminals.

## 1. Phases

| # | Phase | Track | Day(s) | Est. h | Actual h | Status | Preview / PR URL | Notes |
|---|---|---|---|---|---|---|---|---|
| 0 | `PHASE-0-setup` | SITE | D1 | 2 | 1.4 | ✅ (code) | PR #1 merged → `main` eceb7b7 (private repo) | T1–T7 + T10 (worktrees) done; CI green. Still with Hisan: DNS (T8), secrets (T9), see §3. |
| 1 | `PHASE-1-walking-skeleton` | SITE | D1 | 6 | ≈3.5 | ✅ (live) | https://artui.shakibrahmanhisanpc.workers.dev — first deploy 20 Dec from main df04ad3 (deploy.yml: Convex prod `descriptive-cricket-245` eu-west-1, then Worker); smoke 6/6, counters reach Convex. `artui.tarunno.tech` waits on the DNS move (T8). | Built: copy gen (500 keys), registry (icons), site shell + `/icons` (597 tiles) + `/icons/[name]` (Copy React, live count), Worker `artui` (assets + `POST /mcp` `search_icons`, 405/413/429), Convex `counters.track/item` per S-31 (16 shards, rate-limited 30/min/session + 2,000/min global), Playwright 20/20 (incl. mocked counter flow, OPTIONS, 413). spec-guardian review: REQUEST CHANGES → 4 Majors fixed/logged (counter contract, deploy trigger, Convex rate limit, CSS budget). Not live yet: deploy needs Cloudflare + Convex secrets. |
| 2 | `PHASE-2-articon-search-and-packaging` | ARTICON | D1–D2 | 10 | ≈2.5 | ✅ | PR #3 merged 20 Dec (6976d72) after spec-guardian fixes (exact name always first: 597/597; dead tag hints removed; scorer internals exported) | 597/597 icons with tags + Bangla keywords + description + motionSummary; `searchIcons` + `SEARCH_WEIGHTS`; search-index.json 49.5 KB gzip; 40/40 fixtures (10 Bangla) in top 5; npm pack 5,428 files / 875 KB tarball; qa 0/0. Deviations: keyword data in `src/data/keywords/*.json` (not in icon defs, 6 KB gate); Changeset + `taka-sign` fixture deferred to SITE / Phase 5. |
| 3 | `PHASE-3-artui-packaging-docs-registry` | ARTUI | D1–D2 | 12 | ≈3.6 h (agent, 04:52–08:28 BDT, incl. a 1 h usage-limit pause) | ✅ | PR #7 merged bfd9371 | 671 docs JSON (652 items + 17 implementation pages + aliases + index), 274 aliases, 979 shadcn registry items, palettes package exports, SiteHeader import chain 42→15 KB gzip. Verified by SITE on the merged tree (all tests, budgets, secret scan). SITE follow-ups done: changesets 1.0.0, `registry-install.yml`, allow-list emptied, JS ratchet removed. M1 reached D1. |
| M1 | merge: end of D2 (18:00) | all | | — | | ✅ | main df04ad3 (20 Dec) | Reached early on D1: Phases 2, 3, 6, 7 merged. |
| 4 | `PHASE-4-site-icons-hub` | SITE | D2 | 7 | ≈5 h (D1, two sessions) | ✅ | PR #11 merged dcf2e67 (20 Dec) | `/icons` (search with the shared scorer, 24-category rail, Variant/Size/Stroke/Colour/Animate controls, 96 static tiles + windowing, tile Copy, URL + sessionStorage state, Filters sheet at 390), 24 `/icons/category/*` pages (intro ≤ 160, breadcrumbs JSON-LD, 3 related), full `/icons/[name]` (Copy tabs React/JSX/SVG/HTML/Vue/Agent, Download SVG byte-equal, Play, Sound preview, motion table, a11y, variants strip, 8 related, JSON-LD), 62 legacy-name 301s, `/data/registry/svg/*`, sprites for all 5 variants. Also: S-01 Display menu (Sound/Volume/Motion/Theme/Low-data — the reason icons were silent: sound is off by default and there was no switch), S-31 counter queue + Convex `POST /track`. Tests: e2e 105 pass (390 + 1440, Convex mock) incl. axe on 3 icon pages; unit 361; budgets: worst content JS 107.9 KB, CSS 35.4 KB. Shots: `qa/out/2026-12-20/phase-4/` (78). Deferred to Phase 5: AC-S03-1 (টাকা → taka-sign), AC-S05-3 (`/icons/bdt`). |
| 5 | `PHASE-5-articon-bd-pack-and-redraws` | ARTICON | D2–D4 | 16 | | ⏸ skipped for now | | Owner decision 20 Dec: “skip bangladeshi icons for now”. `/icons/category/bangladesh` shows its note + empty state; AC-S03-1 and AC-S05-3 wait for it. |
| 6 | `PHASE-6-artui-bangla-bd-components` | ARTUI | D2–D4 | 14 | ≈6 h (agent) | ✅ | PR #9 merged df04ad3 (20 Dec) | `typography.script`, `core/format` (BDT, Bangla digits, BD phone), 6 BD components (BDPhoneField, BDAddressFields, DeliveryZonePicker, MobileWalletPicker, CODNotice, CashOnDeliveryCheckout); 252 ArtUI tests pass; 36 Chrome shots + Bengali clipping audit (0 issues). Review sheet approved by Hisan (20 Dec). Bangla strings are drafts (`bangla_proofread`). SITE follow-ups done: THIRD_PARTY (bangladesh-geocode), changeset (minor), OPEN-QUESTIONS rows; `/bn` `typography.script: auto` goes with Phase 11. |
| 7 | `PHASE-7-site-components-palettes-themelab` | SITE | D2–D4 | 13 | ≈7 h (D1) | ✅ | PR #10 merged 349e4b0 (20 Dec) | `/components` (652 cards, filters), 18 category pages, 669 detail pages (live demo frame, install tabs, props), `/r/*.json` + 1,491 alias redirects, `/palettes` + 7 groups + 68 detail pages (preview frame, Try on site, 6 exports), `/theme-lab` (sheet + This site, 4 exports, share links). e2e: 63 pass at 390/1440 incl. axe on 7 pages; budgets: worst content JS 113.6 KB. Deviations in OPEN-QUESTIONS (P7 rows). Shots: `qa/out/2026-12-20/phase-7/` (48). |
| M2 | merge: end of D4 (18:00) | all | | — | | ⬜ | | |
| 8 | `PHASE-8-site-agents-mcp-cli-draw` | SITE | D4–D5 | 13 | ≈ 8.8 (wall clock 20 Dec 16:00 – 21 Dec 00:50, incl. a usage-limit pause) | ✅ | PR #12 merged 1f77920 (21 Dec); live on workers.dev (/agents, /draw, /docs, /mcp) | T1–T7 done; full e2e 126 passed (local Chrome, 390 + 1440). Chrome QA (local preview): /draw bell → #1 bell 87 %, house → #8 (no house-shaped top 5), rickshaw → no rickshaw icon, person-cycling 84 % + "Request this icon". QA found the Phase 8 CSS inside the reduced-motion `@media` block (pages unstyled for everyone else; /draw canvas grew to 26 M px) and the ArtUI sheet import order flipping the header CTA to red on red: fixed in 364d89f, with `lint` + `css:check` + e2e guards. 390 + dark captures in `qa/out/2026-12-20/phase-8/`. Spec-guardian REQUEST CHANGES (3 majors) fixed in 81d9f92. Live after deploy: the S-32 contract suite passes against `https://artui.shakibrahmanhisanpc.workers.dev/mcp` (10/10: tools, schemas, 30 queries = shared scorer); GET 405 + `Allow: POST`, OPTIONS 204 + CORS `*`, `-32602` for bad input, not-found with suggestions; /agents styled, Cursor tab = mcp.json; /draw canvas 480 px, SW active, text results announced. Still open: Cursor deeplink click-test, Android latency, offline outside Chromium, install time per client. |
| 9 | `PHASE-9-artui-templates-illustrations-motion` | ARTUI | D4–D5 | 18 | ≈ 4.8 so far (21 Dec 01:07–05:57, incl. a usage-limit pause) | 🔄 PR open, review fixes in progress | PR #13 (track/artui, CI green at 878176d) | 14 templates (fixed slugs), 12 token-only scenes, 6 motion components, starter export (vite/next/astro). Spec review: REQUEST CHANGES (3 majors: unverified next/astro exports counted as pass, ScrollProgress reduced motion, invented claims in saas-landing) — being fixed. Then Hisan approves the review sheet (`review.json`) and merges. BD storefront uses existing icons (§7). Frame JS 357.5/360 KB (`demo_frame_budget`). |
| 10 | `PHASE-10-articon-crossbrowser-sound-release-prep` | ARTICON | D4–D5 | 10 | ≈ 9 (agent estimate, incl. Playwright waits and a usage-limit pause) | 🟨 PARTIAL — PR open, spec review running | PR #14 (track/articon) | Cross-browser matrix: Chromium, Firefox and Android 360 pass (224 passed; 597 icons × 5 variants, reduced motion, sound unlock); **WebKit not run** (Smart App Control blocks it; `webkit_ci`). Fixed 2 sound bugs in `audio.ts` (Firefox dropped the first press; voice cleanup on the wall clock). Sound measured for 597 icons + 17 voices (§6); 251 trims within each voice. `dist/element.js` (`<articon-icon>`), `npm pack --dry-run` clean, 1.0.0 changeset; not published. BD pack deferred (Phase 5 skipped; `pack_1_0_scope`). Pending: Hisan's listening pass (`sound_listening`). |
| M3 | merge: end of D5 (18:00) | all | | — | | ⬜ | | |
| 11 | `PHASE-11-site-templates-home-money-bn-community` | SITE | D5–D6 | 13 | | ⬜ | | |
| 12 | `PHASE-12-artui-tests-rtl-crossbrowser` | ARTUI | D6 | 10 | | ⬜ | | |
| 13 | `PHASE-13-site-seo-benchmark-hardening` | SITE (+ ARTICON helper) | D6–D7 | 8 | | ⬜ | | |
| 14 | `PHASE-14-release-and-launch` | SITE (all tracks assist) | D7 | 5 | | ⬜ | | |

## 2. Accounts (from `START-HERE.md §2`)

| # | Account | Done | Notes |
|---|---|---|---|
| A1 | GitHub (org/repo) | ◐ | Private repo `shakibrahmanhisan05/artui` created 20 Dec (interim). The name `tarunno` on GitHub is an existing **user** account (created 2019, owner unknown), so no `tarunno` org can use it ⟦ASK: github_repo⟧. Secret scanning/push protection on a private repo may need a paid plan — check in Settings → Code security. |
| A2 | Cloudflare (account, token, Account ID) | ☐ | |
| A3 | Convex | ☐ | |
| A4 | Turnstile | ☐ | |
| A5 | npm org `tarunno` | ☐ | |
| A6 | Gumroad (Supporter Pack) | ☐ | |
| A7 | Binance (Pay ID, addresses) | ☐ | |
| A8 | bKash | ☐ | |
| A9 | Google Search Console | ☐ | |
| A10 | Bing Webmaster | ☐ | |
| A11 | Open Collective (week 2) | ☐ | |
| A12 | Resend (optional) | ☐ | |

## 3. Secrets and settings checklist (names only — never values)

Full list from `specs.md` S-40 (Phase 0 T9). Hisan types every value in the dashboard himself. To generate a random value (`ADMIN_TOKEN`, `IP_SALT`, `MCP_STATS_SECRET`), run this in **your own terminal**, not in a Claude chat: `node -e "console.log(crypto.randomBytes(32).toString('base64url'))"`
- [ ] **GitHub Actions secrets** (Settings → Secrets and variables → Actions → Secrets): `CLOUDFLARE_API_TOKEN` · `CLOUDFLARE_ACCOUNT_ID` · `CONVEX_DEPLOY_KEY` · `SUPPORT_SHA256` (Day 5) · `NPM_TOKEN` (only if npm trusted publishing is unavailable)
- [ ] **GitHub Actions variables** (same page → Variables): `SUPPORT_REQUIRED` = `true` (Day 5, after typing support values) · `PUBLIC_CONVEX_URL` (not needed: `deploy.yml` runs the build inside `convex deploy --cmd`, which sets it) · `PUBLIC_TURNSTILE_SITE_KEY` (Phase 11) · `INDEXING` = `off` (`on` only in Phase 14)
- [ ] **Cloudflare Worker `artui` secrets/vars:** `MCP_STATS_SECRET` · `INDEXNOW_KEY`
- [ ] **Convex environment variables:** `TURNSTILE_SECRET` · `ADMIN_TOKEN` · `IP_SALT` · `MCP_STATS_SECRET` · `LEAD_EMAIL` · `TURNSTILE_HOSTS` · `RESEND_API_KEY` (optional, only with A12)
- [ ] GitHub repo setting: Settings → Actions → General → Workflow permissions → tick "Allow GitHub Actions to create and approve pull requests" (Changesets version PR)
- [ ] Dependabot secret `SUPPORT_SHA256` (Settings → Secrets → Dependabot) — optional; without it Dependabot PRs skip the hash check (CODEOWNERS still guards support.ts)
- [ ] Cloudflare Access policy on `/admin`
- [ ] `apps/web/src/config/support.ts` filled by Hisan; CODEOWNERS set
- [ ] Secret scanning + push protection on; Dependabot weekly

## 4. Worktrees

| Track | Path | Branch | Owner terminal |
|---|---|---|---|
| SITE | repo root `E:\ROUGH CODING\Artui` | `track/site` | main session |
| ARTICON | `E:\ROUGH CODING\artui-articon` (created 20 Dec from `main` eceb7b7) | `track/articon` | sub-agent |
| ARTUI | `E:\ROUGH CODING\artui-artui` (created 20 Dec from `main` eceb7b7) | `track/artui` | sub-agent |

## 5. Verify notes (Phase 0 and later)

Record each version, install format and tool name you verified, with the date and source. Exact versions also go in `CLAUDE.md §3`.

| Date | Item | Result | Source |
|---|---|---|---|
| 20 Dec | Versions (T1) | All exact versions in `CLAUDE.md §3`. Contradictions: **Astro 7.5.2** is latest (spec 6.x → kept 6.4.8, ⟦ASK: astro_major⟧); **pnpm 12.30.1** is latest (spec 10.x → kept 10.34.10); Node 26 is active LTS, 24.24.0 still LTS (kept 24). | `npm view`, nodejs.org/dist/index.json |
| 20 Dec | Local toolchain | Node **25.6.1** on Hisan's PC (not 24; non-LTS line) — works for install/build/test; CI runs 24. pnpm 10.29.3 local, auto-switches to 10.34.10. git 2.53, gh 2.97. | `node -v`, `pnpm -v` |
| 20 Dec | Zips (T4) | Top folders as expected: `handcraft-icons/` → packages/articon (6,761 files), `artui/` → packages/artui (347 files, `vendor/` removed), 4 palette files → packages/palettes. Both `package-lock.json` removed. | unzip -l |
| 20 Dec | Builds/tests (T5) | Articon build ✅, tests 26/26 ✅. ArtUI lib build ✅, tests 111/111 ✅, typecheck ✅. ArtUI **gallery** build fails *only on paths with a space* (`E:\ROUGH CODING`): `packages/artui/scripts/build.mjs:30` runs `node scripts/fonts.mjs ${out}` unquoted → ARTUI fixes in P3 (one line). Passes on CI (Linux path). | local run |
| 20 Dec | jsdom pin | pnpm resolved jsdom 31.3.0 (zip lock: 31.2.0) → 9 ArtUI media demos failed SSR test ("Vitest cannot read the bytes of a jsdom Blob"). Root `pnpm-workspace.yaml` override `jsdom: 31.2.0` restores the zip's tested version; all pass. Remove the override when Vitest fixes it. | vitest run |
| 20 Dec | Import rename (T5) | `'articon/react'` → `'@tarunno/articon/react'` in ArtUI `examples/` **and** `gallery/` + `qa/dev/` (spec listed only examples; gallery would not build otherwise). Articon's own examples use a tsconfig path alias — untouched. | grep |
| 20 Dec | Chrome QA tool names (T2) | All 9 names in `.claude/agents/chrome-qa.md` exist in this Claude Code version — no change. | tool list |
| 20 Dec | S-41 Codex `codex mcp add artui --url …` and `-- npx -y @tarunno/artui-mcp`; `[mcp_servers.artui]` | ✅ match | learn.chatgpt.com/docs (Codex) |
| 20 Dec | S-41 Claude Code `claude mcp add --transport http artui <url>`; `/plugin marketplace add` + `/plugin install artui@artui` | ✅ match | code.claude.com/docs/en/mcp, /plugins |
| 20 Dec | S-41 Claude Code plugin layout | ⚠ PARTIAL: `/plugin marketplace add owner/repo` reads `.claude-plugin/marketplace.json` at the **repo root**; S-41 puts it under `integrations/claude-code/`. Fix: root `.claude-plugin/marketplace.json` whose plugin `source` is `./integrations/claude-code/plugins/artui`. | code.claude.com/docs/en/plugins/marketplace-reference |
| 20 Dec | S-41 Cursor deeplink | ⚠ PARTIAL: config must be `encodeURIComponent(base64(JSON.stringify({url})))` (base64 has +/=). Cursor docs had no remote-`url` deeplink example and cursor.com/docs redirected to a mirror → click-test in real Cursor before showing. `mcp.json` `mcpServers.artui.url` ✅. | docs mirror + forum.cursor.com |
| 21 Dec | S-41 Cursor mcp.json `mcpServers.artui.url` | ✅ match (the mcp.json half of the row above, split out on 21 Dec). The Cursor tab on /agents shows this entry; the "Add to Cursor" deeplink button stays hidden (`CURSOR_DEEPLINK_SHOWN = false`) until Hisan click-tests it in real Cursor and the row above becomes ✅. | docs mirror + forum.cursor.com |
| 20 Dec | S-41 VS Code | ⚠ PARTIAL: deeplink is `vscode:mcp/install?` + `encodeURIComponent(JSON.stringify({name,type:"http",url}))`; web wrapper `https://vscode.dev/redirect?url=<encoded>`; `insiders.vscode.dev/redirect/mcp/install` unverified → don't use. `mcp.json` `servers.artui {type:"http",url}` ✅. Keep hidden until click-tested (S-17). | code.visualstudio.com |
| 20 Dec | S-41 Claude Desktop | Not specified in S-41. Remote: Settings / claude.ai → Connectors → "Add custom connector", URL, "No sign-in". Local: `claude_desktop_config.json` `mcpServers` stdio shape ✅. Bundles are `.mcpb` (formerly `.dxt`). | support.claude.com, modelcontextprotocol.io |
| 20 Dec | AC-S40-1 / AC-S40-2 dry runs | `node scripts/check-support.mjs`: empty support.ts → OK; `SUPPORT_REQUIRED=true` (also `TRUE`, `1`) → FAIL; random 34-char base58 string planted in a scratch file → FAIL, removed → OK; a hash in `SUPPORT_SHA256` with no matching value → FAIL; `SUPPORT_SKIP_HASH` → hash check skipped. Re-verified by spec-guardian in a scratch repo. `scripts/check-support.test.mjs` automates these. | local runs |
| 20 Dec | Address-scan scope (S-40) | Narrower than "26+ chars" on purpose, to avoid false positives on hashes: EVM needs `0x`+40 hex (bare 40-hex = git SHAs everywhere); base58 needs a digit, an upper- and a lower-case letter, 26–44 chars, and skips long base64 blobs; bech32 by known prefixes. `pnpm-lock.yaml` is now scanned too (no false positives). | `scripts/check-support.mjs` header |
| 20 Dec | CI on Linux | ArtUI `Combobox filters options…` (components.test.tsx:104) failed in 2 of 3 runs, `Popover … Escape` (components2.test.tsx) in 1 — passed 111/111 on the first run and always on Windows. Timing-sensitive (no `await findBy…`). CI now runs suites sequentially and ArtUI with `--retry=2` until ARTUI fixes them in Phase 3. | GitHub run 50546749890 |
| 20 Dec | MCP SDK 1.32.3 | `@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js` → `WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true })`, `handleRequest(Request) → Response` (works in Workers). `Server`'s default Ajv validator is only used for elicitation; a no-op validator is passed so no code generation runs in Workers. `McpError` prefixes messages with `MCP error <code>:`, so the handler throws plain errors with `code` to keep the S-32 text exact. | SDK source in node_modules |
| 20 Dec | Worker locally | `wrangler dev`: `GET /mcp` 405 + `Allow: POST`; `OPTIONS` 204 + CORS `*`; initialize → serverInfo `artui` / `0.1.0+9c7253ab`; `search_icons {query:"bell"}` → `bell` first; `{query:""}` → `-32602 Invalid arguments: query must be 1–80 characters`; 62 calls in a minute → 429 from call 56 (earlier calls counted); `/`, `/icons`, `/icons/bell`, `/robots.txt` 200, `/nope` 404 page. | curl against 127.0.0.1:8787 |
| 20 Dec | Convex offline | `convex codegen` and the local anonymous backend both need a deployment or a downloaded binary (blocked here: `spawn UNKNOWN`); counters tested with `convex-test` 0.0.76 instead (2/2). | vitest |
| 20 Dec | Local sandbox | Freshly downloaded executables can't be spawned on this PC session (`spawn UNKNOWN`: Playwright's Chromium, Convex local backend). Local e2e uses installed Chrome via `PW_CHANNEL=chrome`; CI (Linux) uses Playwright's Chromium. | Playwright 1.66.1 |

## 6. Measurements (every ⟦MEASURE⟧ result)

| Date | Key | Value | Tool and conditions |
|---|---|---|---|
| 21 Dec | `sound_loudness` | 597 icon sounds + 17 voices, after trims: LUFS-100 (100 ms window) −57.1 to −20.9, median −33.5; LUFS-M (400 ms) −61.5 to −25.6, median −38.9; sample peak −40.2 to −5.7 dBFS; duration 7–743 ms, median 115 ms. Outliers (> 3 LU from their voice's median) 251 → 24 after 251 trims (144 up, 107 down; 40 hit the 0.6 gain cap). Measurements only, not a listening result. | Shipped graph rendered through OfflineAudioContext in headless Chromium, 48 kHz, volume 0.6, spatial on; BS.1770 K-weighting. `packages/articon/qa/sound-measurements.{md,json}` (PR #14). |
| 20 Dec | `convex_limits` (caps) | Free plan: 1,000,000 function calls/month · 0.5 GB database storage · 1 GB/month database I/O · 1 GB file storage + 1 GB/month egress · 20 GB-hours/month action compute; hard caps (no overage on Free). Usage at launch traffic: still to measure (P14 watch). | docs.convex.dev/production/state/limits, convex.dev/pricing (web search 20 Dec) |
| 20 Dec | `cf_limits` | Workers static assets, Free plan: 20,000 files per Worker version, 25 MiB per file (Paid: 100,000 files). | developers.cloudflare.com/workers/platform/limits (page updated 28 Jul 2026) |
| 20 Dec | `asset_file_count` | Phase 1 build: 1,240 files, 979 KiB (170 KiB gzip) uploaded with the Worker. | `wrangler deploy --dry-run`, local build |
| 20 Dec | S-38 page weight (P1) | CSS worst page 26.0 KB gzip (was 53.7 KB with the full ArtUI sheet; now only base/controls/nav/feedback/overlays). JS icon pages 132.5 KB gzip: React DOM 65.8 + ArtUI SiteHeader shared chunk ~38 + IconPreview 20.5 → **over the 120 KB limit**, held by a 133 KB ratchet in `scripts/check-budgets.mjs` (CI) until ARTUI trims the header chunk (⟦ASK: js_budget_icon_pages⟧). | `pnpm budgets` on the local build (KB = 1,000 B, gzip -9, static imports only) |
| 20 Dec | S-38 page weight (P3) | After PR #7 (ThemeRoot split + pure annotations): JS worst page **106.4 KB** gzip (`/icons/activity`), CSS worst 26.0 KB — both under S-38. The 133 KB ratchet is removed; CI fails at the S-38 limits. | `pnpm budgets` on the merged tree |
| 20 Dec | `articon_search_index_size` | `dist-data/search-index.json` 175 KB raw / 49.5 KB gzip for 597 icons (budget 150 KB gzip). | ARTICON P2, local build |
| 20 Dec | `draw_features_size` | `features.bin` 867.5 KB raw, **239.5 KB gzip** (target ≤ 250 KB) for 597 icons × 1,488 B; served as `features.bin.gz` (Workers static assets don't compress `application/octet-stream`). Everything `/sw.js` precaches for `/draw`: 1.2 MB raw. | `pnpm draw:build` (resvg 2.6.2, Windows) |
| 20 Dec | `draw_top5` (interim, **not shown**) | top-1 75 % (9/12) · top-5 83 % (10/12) · top-12 92 % (11/12). Misses: house (Articon's house has a door and no eaves), menu #2, circle + line #6. | `pnpm draw:eval` on 12 **agent-made, program-generated** sketches (`qa/draw/sketches`, author `agent-synthetic`) — optimistic; Hisan's 50 hand-drawn sketches replace it ⟦ASK: draw_testset⟧ |
| 20 Dec | `draw_latency_p95` (partial) | Matcher alone in Node: p50 5.8 ms, p95 22.0 ms. Desktop Chrome, page → worker → page: p95 31–85 ms (Playwright, two viewports in parallel). **Mid-range Android: not measured** — stays ⟦MEASURE⟧ (target ≤ 200 ms). | `pnpm draw:eval`; `qa/e2e/draw.spec.ts` reads the `draw-match` performance measure |
| 20 Dec | `draw_main_thread` | Per update (answer received → results committed): p50 4.4 ms, **p95 8.4 ms, max 15.2 ms** (n = 152) with the main thread slowed 4× (target ≤ 16 ms). | Chrome 4× CPU throttling (CDP), 390 px, 12 strokes; `draw-main` performance measure |

## 7. Decisions changed during the build

| Date | PX / ADR | Change | Who OK'd |
|---|---|---|---|
| 20 Dec | roadmap §3 dates | Build starts Sun 20 Dec; all days +4; launch Sat 26 Dec (see top note). | Hisan, chat 20 Dec ("the 7 days will start from now") |
| 20 Dec | roadmap §3 / CLAUDE.md §9 | Three tracks run as sub-agents from one session (cheaper Sonnet sub-agents for simple tasks) instead of three terminals; worktrees and folder ownership unchanged. | Hisan, chat 20 Dec ("allocate sonnet as subagents") |
| 20 Dec | AC-S40-3 / ADR-13 | Secret scan moved to `scripts/secret-scan.mjs` (pattern built from pieces so it never matches itself). The temporary allow-list of fake demo keys was emptied after PR #7 replaced them with prefix-free fakes (`demo_live_…`). | agent (spec-guardian finding) |
| 20 Dec | S-40 hash skip | `SUPPORT_SKIP_HASH` also covers Dependabot PRs (they can’t read Actions secrets), beyond S-40’s fork-only skip; CODEOWNERS still guards support.ts, and the optional Dependabot secret (§3) removes the need. | agent, interim — tell Hisan |
| 20 Dec | ADR-13 deploy | `deploy.yml` runs on `workflow_run` after **ci** succeeds on `main` (and by hand), deploying the exact commit CI tested — instead of on every push. | agent (spec-guardian finding) |
| 20 Dec | ADR-13 deploy order | `deploy.yml`: Convex deploys first (`convex deploy --cmd "pnpm build" --cmd-url-env-var-name PUBLIC_CONVEX_URL`), then `wrangler deploy`, so new site code never calls undeployed functions; missing secrets skip a step with a warning. ADR-13 lists build → wrangler → convex. | agent, interim |
| 20 Dec | S-32 / ADR-07 | MCP server uses the SDK's low-level `Server` (hand-written JSON Schemas + a tiny validator) so bad arguments return JSON-RPC `-32602 Invalid arguments: <field> <rule>` exactly; `McpServer.registerTool` turns them into `isError` results instead. | agent (spec-driven) |
| 20 Dec | S-31 (Phase 1 subset) | Counters now use S-31's own names: `counters.track` (`{sessionKey, events ≤ 20}`, rate-limited 30/min per sessionKey + 2,000/min global via `@convex-dev/rate-limiter`, `INVALID`/`RATE_LIMITED`) and `counters.item`. Still missing until Phase 4: the client queue + 15 s batching + `POST /track` beacon, `counters.totals`, the 10-min `rollup` cron (`item` sums shards directly). `convex/_generated/` is hand-written from the standard template (no deployment exists yet); `convex deploy` regenerates it — unverified until the first deploy. | agent (spec-guardian Major 3), interim |
| 20 Dec | AC-S39-2 | The per-icon copy count stays hidden below 10, so the Phase 1 §8 check "shown total matches the dashboard" needs ≥ 10 copies on `/icons/bell` first. | agent (spec over phase prompt) |
| 20 Dec | ADR-13 deploy | `deploy.yml` runs only for CI runs started by a **push** to this repo's `main` (fork PRs from a branch named `main` can't reach the deploy secrets), or by hand on `main`; a smoke test (`scripts/smoke.mjs`) runs after `wrangler deploy` when the `SMOKE_URL` variable is set. | agent (spec-guardian Major 2) |
| 20 Dec | ADR-13 release | `release.yml`'s version-PR job runs only when the repository variable `RELEASE_PR=on` (Phase 14), and uses `changesets/action@v2`'s renamed inputs (`version-script`, `pr-title`, `commit-message`); the first run failed on the old names after the Articon changeset landed. Publish stays `if: false`. | agent, interim |
| 20 Dec | ADR-05 search | `packages/registry` icon search now delegates to Articon's `searchIcons` (S-35.2 weights; replaces the Phase 1 placeholder whose weights differed); the MCP `search_icons` tool and the site share it. Test: every icon name ranks itself first through the registry. | agent (ARTICON request at M1) |
| 20 Dec | ADR-03 lint | `pnpm lint` = `scripts/lint.mjs` (no hex colours in site CSS) — a dependency-free stand-in for stylelint `color-no-hex`. | agent, interim |
| 20 Dec | S-38 budgets | `pnpm budgets` (CI) fails above CSS 40 KB / JS 133 KB gzip per page; JS has a ratchet over the 120 KB limit (see §6). | agent, interim |
| 20 Dec | ADR-13 CI | ArtUI tests ran with `--retry=2` until PR #5 (merged 20 Dec) fixed the two flakes (a real Popover focus bug + a Combobox test race); the retry is removed. Suites still run one at a time (see §5 "CI on Linux"). | agent |
| 20 Dec | S-35.3 format | `features.bin` record = 1,024 B distance transform (32 × 32) + 64 B descriptors + 400 B edge points (200, planar and delta-coded); the site fetches `features.bin.gz` and unzips it in the worker. Header: `ADRW`, version, record size, count, FNV-1a of `registryVersion`. | agent (keeps the file ≤ 250 KB gzip) |
| 20 Dec | S-06 offline | The page fetches the worker script and the features itself and starts the worker from a Blob: offline, Chrome didn't route a dedicated worker's own script request through `/sw.js`. | agent (AC-S06-3) |
| 20 Dec | S-06 dMax | `dMax` (similarity 0 %) = the 99th-percentile distance on the eval set, as S-06 says; with today's 12 synthetic sketches that is 2.732. It changes when Hisan's 50 sketches land (`pnpm draw:build` re-reads `qa/draw/sketches`). | agent, interim |
| 21 Dec | S-35.3 final weights | d = 0.6 · chamfer / 2.697 + 0.25 · hu / 1.084 + 0.15 · orient / 0.576. The weights are S-35.3's; each part is divided by its median over the library (`scales` in `draw/names.json`, rebuilt by `pnpm draw:build`) so the weights act on comparable numbers; S-35.3's formula has no scales. dMax 2.732 (row above). Retune on Hisan's 50 sketches (`draw_testset`). Code: `packages/registry/src/draw.ts` `combine`. | agent, interim |
| 21 Dec | Phase 9 precondition (Articon BD pack on main) | Phase 5 is skipped, so the `bd-cod-storefront` template uses existing Articon icons; M2 counts as reached with Phase 6 alone. | Hisan (chat, 21 Dec) |

**Known Phase 1 gaps (recorded, not hidden):** T2's "write the BRAND-VOICE.md tables" is not done (`scripts/gen-copy.mjs` reads specs.md only; BRAND-VOICE stays the hand-edited source). The `/icons` count line says "Hover, tap or focus to see them move", but the Phase 1 tiles are static sprites until Phase 4's grid. The MCP `instructions` mention `design_rules`, which arrives with the full tool set (Phase 7/8). 17 icon page titles exceed 60 characters (S-36; Phase 13 SEO pass). `SITE_URL` is defined in three places (`apps/web/src/config/site.ts`, `packages/mcp-core/src/data.ts`, `astro.config.mjs`) — one source in Phase 4. Inline scripts (pre-paint theme, `/icons` filter `define:vars`) need CSP hashes when `_headers` lands (Astro CSP or externalised); the inline `onsubmit` is gone. Convex hostnames for the CSP `connect-src` are verified at first deploy.

## 8. Daily log

| Day | Date | Done | Blocked on | Tomorrow |
|---|---|---|---|---|
| D1 | Sun 20 Dec | P0 done + merged (PR #1). P1 skeleton built and tested locally (site, registry, Worker + MCP, Convex counters, e2e); spec-guardian REQUEST CHANGES fixed (counter contract, deploy trigger, Convex rate limits, CSS budget, secret-scan patterns, a11y, routes). P2 done (PR #3, CI green). P3 sub-agent running. Usage limit paused all agents 05:10–06:10. | Cloudflare token + Account ID, Convex deploy key, DNS (Hisan) | P1 live deploy once secrets exist; P4 icons hub |
| D2 | Mon 21 Dec | P8 Chrome QA: three CSS bugs found and fixed (Phase 8 CSS inside the reduced-motion block, missing ArtUI sheets on /agents and /docs, layer order flipped by import order) + three new guards; changesets for artui-mcp and artui-cli; spec-guardian (3 majors fixed); PR #12 merged 1f77920, deployed, live MCP contract 10/10. | Hisan (optional): `MCP_STATS_SECRET`; Cursor deeplink click-test; 50 draw sketches. | Phase 11 (SITE); Phase 9 (ARTUI) in the background. |
| D3 | Tue 22 Dec | | | |
| D4 | Wed 23 Dec | | | |
| D5 | Thu 24 Dec | | | |
| D6 | Fri 25 Dec | | | |
| D7 | Sat 26 Dec | | | |

## 9. Launch day

- [ ] Launched at ____ (Asia/Dhaka) on Sat 26 Dec 2026 — all packages at 1.0.0 on npm, site indexed, `/support` live with crypto, first posts by Hisan.
