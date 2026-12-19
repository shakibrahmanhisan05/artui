# roadmap.md — ArtUI build roadmap (Step 7)
**Build days:** Day 1 = Wed 16 Dec … Day 7 = Tue 22 Dec 2026 (Asia/Dhaka) `[FACT §3.4]`; shift all days by one if Hisan starts earlier. **Launch:** Day 7, live on `artui.tarunno.tech`, indexing on.
**How work runs `[FACT §9.2 parallel work]`:** three Claude Code sessions in three git worktrees — **SITE**, **ARTICON**, **ARTUI** — each pasting one phase prompt at a time from `phase-prompts/`. Hisan is the only human; his checkpoints are listed per day and are kept short.
**Capacity model `[PROXY PX-062]`:** each track gets a **12-hour working window** per day; planned agent work is **≤ 10 h** per track per day, so every day keeps **≥ 2 h (≥ 16.7 %) buffer** (requirement ≥ 15 %). Hours below are agent-hours of focused work including tests and Chrome QA, estimated, not measured.
**Rule:** cut scope, never quality `[FACT §9.1]`. When a day runs over its buffer, take the next item from the cut list (§6) — never skip tests, accessibility, legal copy or the crypto tab.

## 1. Phases
| # | Phase prompt | Track | Days | Est. h | Depends on | Specs | Stories |
|---|---|---|---|---|---|---|---|
| 0 | PHASE-0-setup | SITE | D1 | 2 | Hisan: accounts (START-HERE) | §8 repo shape, ADR-02/13/15, S-40 | US-36, US-52 |
| 1 | PHASE-1-walking-skeleton | SITE | D1 | 6 | 0 | S-00, S-01 (min), S-03 (min), S-05 (min), S-30/31 (counter), S-32 (`search_icons`), S-34 (min) | US-01, US-02, US-24, US-40 (min) |
| 2 | PHASE-2-articon-search-and-packaging | ARTICON | D1–D2 | 10 | 0 | ENHANCE-ARTICON §0–2, §7 (packaging), S-35.2 | US-04, US-32, US-48 |
| 3 | PHASE-3-artui-packaging-docs-registry | ARTUI | D1–D2 | 12 | 0 | ENHANCE-ARTUI §1–2, §7 (palettes pkg), S-34 | US-12–14, US-48, US-15 |
| **M1** | **merge: end of D2 (18:00)** | all | D2 | — | 2, 3 | site switches to workspace packages + v1.1 search | — |
| 4 | PHASE-4-site-icons-hub | SITE | D2 | 7 | 1 (M1 for search) | S-03, S-04, S-05, S-35.2, S-35.5 | US-01–07, US-32 |
| 5 | PHASE-5-articon-bd-pack-and-redraws | ARTICON | D2–D4 | 16 | 2 | ENHANCE-ARTICON §3–4 | US-07, US-49 |
| 6 | PHASE-6-artui-bangla-bd-components | ARTUI | D2–D4 | 14 | 3 | ENHANCE-ARTUI §3 | US-21, US-31 |
| 7 | PHASE-7-site-components-palettes-themelab | SITE | D2–D4 | 13 | M1 | S-07–S-12, S-16 | US-12–18 |
| **M2** | **merge: end of D4 (18:00)** | all | D4 | — | 5, 6 | BD icons + BD components on main | — |
| 8 | PHASE-8-site-agents-mcp-cli-draw | SITE | D4–D5 | 13 | M1, 7 | S-06, S-17, S-18 (agents docs), S-32, S-33, S-35.3, S-41, S-42 | US-08–11, US-23–28, US-50, US-51, US-54 |
| 9 | PHASE-9-artui-templates-illustrations-motion | ARTUI | D4–D5 | 18 | 6 | ENHANCE-ARTUI §4–5, template metadata | US-19–21 |
| 10 | PHASE-10-articon-crossbrowser-sound-release-prep | ARTICON | D4–D5 | 10 | 5 | ENHANCE-ARTICON §5–7 | US-29, US-48 |
| **M3** | **merge: end of D5 (18:00)** | all | D5 | — | 9, 10 | templates + motion components + Articon release candidate | — |
| 11 | PHASE-11-site-templates-home-money-bn-community | SITE | D5–D6 | 13 | M2, M3 (uses existing 8 templates until M3) | S-02, S-13–S-15, S-20–S-29, S-37 | US-18–22, US-33–47, US-29–31, US-53 |
| 12 | PHASE-12-artui-tests-rtl-crossbrowser | ARTUI | D6 | 10 | M3 | ENHANCE-ARTUI §6, S-38 | US-30, US-53 |
| 13 | PHASE-13-site-seo-benchmark-hardening | SITE (+ ARTICON helper) | D6–D7 | 8 | 11 | S-19, S-36, S-38, S-39, SEO-PLAN, LEGAL-CHECKLIST §9 | US-41, US-43, US-26 |
| — | **Merge cut-off: D6 12:00** — anything not merged ships as 1.1.x after launch `[PX-024]` | | | | | | |
| 14 | PHASE-14-release-and-launch | SITE (all tracks assist) | D7 | 5 | 12, 13 | S-36 indexing flip, LAUNCH-PLAN, MONEY | US-48, US-44 |
**Track totals (planned agent-hours):** **SITE 67 h** (0:2, 1:6, 4:7, 7:13, 8:13, 11:13, 13:8, 14:5) · **ARTICON 36 h** + 11 h helper work on D5–D7 (Chrome QA, audits) · **ARTUI 54 h** (3:12, 6:14, 9:18, 12:10) + 3 h release support on D7. **Total ≈ 171 agent-hours** (157 h of phase work + 14 h helper/release support).

## 2. Phase 1 — walking skeleton (live on Day 1) `[FACT §10.2 S7]`
Smallest end-to-end slice that is really live on Cloudflare: pnpm monorepo (packages unzipped from `incoming/`), registry build (icons only, from Articon 0.1.0 data), `/icons` (grid of 597, client filter by name), **one icon page** `/icons/bell` (preview + Copy React), **copy action** that increments **one Convex counter** (`icon:bell:copy`) and shows the total, **one MCP tool** `search_icons` on remote `POST /mcp` in the `artui` Worker, `robots.txt` = `Disallow: /`, noindex meta, deploy via GitHub Actions. Live URL: `https://artui.tarunno.tech` if Hisan has finished DNS (ADR-02 Option A) ⟦ASK: dns_option⟧, otherwise the Worker's `*.workers.dev` URL until DNS is done `[PROXY PX-063]`. Done = MCP Inspector lists `search_icons` and returns `bell` for "bell" against the live URL; Copy increments the counter in Convex.

## 3. Day-by-day plan (agent-hours; window 12 h; buffer ≥ 2 h per track)
| Day | SITE | ARTICON | ARTUI | Hisan (checkpoints) |
|---|---|---|---|---|
| **D1 Wed 16** | P0 setup 2 · P1 skeleton 6 = **8** (buffer 4) | (starts after P0 lands) P2 6 = **6** | (after P0) P3 7 = **7** | Accounts + DNS + Convex + Cloudflare token (START-HERE §2), ~2 h; check skeleton live; type nothing secret into chat |
| **D2 Thu 17** | P4 icons hub 7 · P7 start 2 = **9** | P2 finish 4 · P5 start 4 = **8** | P3 finish 5 · P6 start 4 = **9** | Review Articon search results (20 queries) 20 min; **M1 merge 18:00** |
| **D3 Fri 18** | P7 10 = **10** | P5 9 = **9** | P6 9 = **9** | Review BD icon sketches (taka, rickshaw, mosque/temple/church/pagoda calm motion) 30 min |
| **D4 Sat 19** | P7 finish 1 · P8 start 9 = **10** | P5 finish 3 · P10 start 5 = **8** | P6 finish 1 · P9 start 9 = **10** | Approve BD pack; **M2 merge 18:00**; draw test set (50 sketches) ⟦ASK: draw_testset⟧ 30 min |
| **D5 Sun 20** | P8 finish 4 · P11 start 6 = **10** | P10 finish 5 = **5** (+ helper: Chrome QA of icon pages 3) | P9 finish 9 = **9** | **Benchmark run** ⟦ASK: benchmark_run⟧ ~1.5 h; type `support.ts` values + SHA-256 secret; **M3 merge 18:00** |
| **D6 Mon 21** | P11 finish 7 · P13 start 3 = **10** | helper for P13: Lighthouse/axe/SEO audit runs 5 | P12 tests/RTL/cross-browser 10 = **10** | **Merge cut-off 12:00**; Bangla proofread ⟦ASK: bangla_proofread⟧ ~2 h; device check on his Android + Facebook in-app ⟦ASK: device_check⟧ 30 min; screen-reader pass ⟦ASK: sr_check⟧ 45 min |
| **D7 Tue 22** | P13 finish 5 · P14 release 5 = **10** | helper 3 | release support 3 | Create npm org if not done; approve publish; flip indexing; GSC/Bing; post launch messages himself (LAUNCH-PLAN) |
No track exceeds 10 h on any day; the lightest days (ARTICON D1, D5) absorb overruns from SITE by taking helper tasks (Chrome QA, SEO audit) in their own worktree — never by editing SITE-owned folders.

## 4. Merge points and ownership
| Folder | Owner track | Others may… |
|---|---|---|
| `packages/articon/**` | ARTICON | read; propose via issue |
| `packages/artui/**`, `packages/palettes/**` | ARTUI | read |
| `apps/web/**`, `apps/edge/**`, `packages/registry/**`, `packages/mcp-core/**`, `packages/mcp-stdio/**`, `packages/cli/**`, `packages/validation/**`, `convex/**` | SITE | read |
| root files (`package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`, CI, `CLAUDE.md`, `AGENTS.md`) | SITE | ask SITE; lockfile conflicts resolved by re-running `pnpm install` on main after merge |
| `apps/web/src/config/support.ts` | **Hisan only** | never edit values |
**Merge procedure (M1/M2/M3):** owner track opens a PR from its worktree branch → CI green (build, tests, contract tests, axe sample) → `spec-guardian` review → Hisan merges (or allows auto-merge for that PR) → SITE rebases and updates `PROGRESS.md`. After the D6 12:00 cut-off only fixes for failing checks are merged.

## 5. Human checkpoints (all tracks stop and wait)
Accounts/sign-ins (any), DNS change, npm org creation and first publish, typing `support.ts` values and `SUPPORT_SHA256`, benchmark run, Bangla proofread, launch posts and directory submissions, any payment or account setting. Agents prepare everything, then ask in one line and wait.

## 6. Cut list (drop in this order when a day overruns its buffer)
| Id | Cut | Effect | Saves |
|---|---|---|---|
| C-01 | "Open in StackBlitz" (US-22) | template pages show the CLI command only | 2 h SITE |
| C-02 | Resend lead e-mails | leads visible in Convex dashboard/admin only | 1 h SITE |
| C-03 | Supporters wall (US-39) | `/supporters` hidden; form removed from `/support` | 3 h SITE |
| C-04 | Tokens-saved counter (US-41) | line hidden | 1 h SITE |
| C-05 | Benchmark page (US-43) | hero uses `home.hero.h1.alt` + unmeasured subhead (PX-053) | 3 h SITE + 1.5 h Hisan |
| C-06 | Per-component OG → per-category OG | fewer images | 2 h SITE, build time |
| C-07 | Request board (US-38) | `/requests` hidden; "Request it" links to a GitHub issue form | 4 h SITE |
| C-08 | `/bn/guide` (US-37 part) | `/bn` links to English docs + Bangla summary | 2 h SITE |
| C-09 | Templates < 14 (ship the 8 existing + those finished) | fewer templates; BD COD storefront is **never** cut | 3–6 h ARTUI |
| C-10 | ArtUI tests 60 → 30 | needs Auditor note + PROXY entry; a11y tests never cut | 4 h ARTUI |
| C-11 | VS Code / Claude Desktop tabs → "Other clients" JSON | fewer tabs | 1 h SITE |
| C-12 | Lenis → native scroll | none for users | 1 h SITE |
**Never cut:** crypto tab, legal pages and disclaimers, reduced motion and a11y, remote MCP, draw-to-find, SEO basics (titles, canonical, sitemap, robots), Bangla `/bn` landing and `/bn/support`, the BD COD template.

## 7. Self-audit (Step 7) — issues and resolutions
**(1) Contradictions**
| # | Issue | Resolution |
|---|---|---|
| C1 | Brief hero "900+ components" vs registry (652 non-alias) | copy uses "650+" (PX-057), read from `meta.json` |
| C2 | Digest names `Dialog`, `ThemeSwitcher`, `ModeSwitcher` not in registry | use `ConfirmDialog`/`AlertDialog`, `ThemePicker`, `SegmentedControl`; `CHANGED:` lines in ENHANCE-ARTUI (DIGEST-FIX-1) |
| C3 | ADR-04 "Lenis everywhere" in brief vs Android lag | Lenis desktop fine-pointer only (PX-043); cut C-12 |
| C4 | Phase 1 "live on artui.tarunno.tech" vs DNS may not be ready Day 1 | workers.dev URL counts as live until DNS (PX-063) |
**(2) Missing specs that phases depend on**
| # | Gap | Resolution |
|---|---|---|
| G1 | Component URL slug form | S-08 rule added (PX-059) |
| G2 | Static SVG files for downloads/JSON-LD | S-34 `svg/{name}-{variant}.svg` added |
| G3 | BD address dataset source | LEGAL-CHECKLIST §1 fallback (divisions + districts) |
| G4 | VS Code / Claude Desktop install formats unverified | S-41: verify in Phase 0, hidden until verified |
| G5 | Draw feature weights | tuned on Hisan's test set; recorded in PROGRESS (S-35.3) |
**(3) Ordering**
| # | Risk | Resolution |
|---|---|---|
| O1 | P4 needs v1.1 search (P2) | P4 starts on 0.1.0 data (name/alias/category search) and switches at M1 (ADR-05 fallback) |
| O2 | P8 MCP `get_component` needs ArtUI registry (P3) | P8 starts D4 after M1 |
| O3 | P11 templates pages need new templates (P9) | P11 builds pages on the 8 existing templates; new ones appear at M3 by data only |
| O4 | npm publish needs org `tarunno` (Hisan) | listed as D1 account task; P14 blocks only on it |
| O5 | Benchmark needs Hisan's account + the site's MCP | scheduled D5 after P8; C-05 if it slips |
**(4) Underestimated risks**
| # | Risk | Mitigation |
|---|---|---|
| R1 | TypeScript ^7 compiler-API break in ArtUI docs extraction (DIGEST-FIX-2) | P3 pins TS 5.9 for `docs:json` if needed |
| R2 | Cloudflare static asset file-count/size limits with ~4,500 data files + ~1,465 pages ⟦MEASURE: asset_file_count⟧ | P1 checks the current limit; bundle per-icon JSON into category files if near the limit |
| R3 | Worker CPU/time limits for MCP on free plan ⟦MEASURE: cf_limits⟧ | precomputed JSON indexes, Cache API; paid plan ⟦ASK: cf_paid⟧ only if needed |
| R4 | Convex free limits during launch spikes ⟦MEASURE: convex_limits⟧ | batching (S-31), live numbers hide on failure |
| R5 | Draw-to-find accuracy below useful ⟦MEASURE: draw_top5⟧ | text alternative always present; results labelled "closest matches" |
| R6 | Bangla copy quality | proofread D6; `/bn*` launch blocked only on that |
| R7 | Parallel worktrees conflicting on lockfile/root | ownership table §4; root owned by SITE |
| R8 | Hisan's time on D5–D7 (benchmark, proofread, support.ts, publish, posts) | checkpoints batched; each ≤ 2 h; C-05 drops the benchmark |
| R9 | Facebook in-app browser quirks (clipboard, view transitions) | S-38 test; copy falls back to select-text dialog |
**(5) Scope creep**
| # | Item | Decision |
|---|---|---|
| SC1 | 6 new templates + 13 new components + 20 icons + redraws in 7 days | kept, but C-09/C-10 protect the date; BD COD template is the one that cannot drop |
| SC2 | Request board, supporters wall, admin | Should-have; C-03/C-07 |
| SC3 | Patreon, workshops, sponsor slots | post-launch only (MONEY.md) |
| SC4 | PNG/WebP downloads (US-55), sponsor slots (US-56), workshops (US-57) | `[POST]` — not in any phase |
| SC5 | Accounts/login, paid tiers, React Native, Figma plugin | out of scope (PRD) |
**AUDITOR (Step 7):** see session log.
