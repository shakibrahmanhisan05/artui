# PROGRESS.md — the build diary

Agents update this file at the end of every phase (and Hisan glances at it each evening). Status: ⬜ not started · 🟨 in progress · ✅ done · ⛔ blocked (say on what). Keep actual hours honest: Day 3 re-planning uses them.

Launch: **Tue 22 Dec 2026** at https://artui.tarunno.tech · Code cut-off **Day 6 (Mon 21 Dec) 12:00** Asia/Dhaka.

## 1. Phases

| # | Phase | Track | Day(s) | Est. h | Actual h | Status | Preview / PR URL | Notes |
|---|---|---|---|---|---|---|---|---|
| 0 | `PHASE-0-setup` | SITE | D1 | 2 | | ⬜ | | |
| 1 | `PHASE-1-walking-skeleton` | SITE | D1 | 6 | | ⬜ | | |
| 2 | `PHASE-2-articon-search-and-packaging` | ARTICON | D1–D2 | 10 | | ⬜ | | |
| 3 | `PHASE-3-artui-packaging-docs-registry` | ARTUI | D1–D2 | 12 | | ⬜ | | |
| M1 | merge: end of D2 (18:00) | all | | — | | ⬜ | | |
| 4 | `PHASE-4-site-icons-hub` | SITE | D2 | 7 | | ⬜ | | |
| 5 | `PHASE-5-articon-bd-pack-and-redraws` | ARTICON | D2–D4 | 16 | | ⬜ | | |
| 6 | `PHASE-6-artui-bangla-bd-components` | ARTUI | D2–D4 | 14 | | ⬜ | | |
| 7 | `PHASE-7-site-components-palettes-themelab` | SITE | D2–D4 | 13 | | ⬜ | | |
| M2 | merge: end of D4 (18:00) | all | | — | | ⬜ | | |
| 8 | `PHASE-8-site-agents-mcp-cli-draw` | SITE | D4–D5 | 13 | | ⬜ | | |
| 9 | `PHASE-9-artui-templates-illustrations-motion` | ARTUI | D4–D5 | 18 | | ⬜ | | |
| 10 | `PHASE-10-articon-crossbrowser-sound-release-prep` | ARTICON | D4–D5 | 10 | | ⬜ | | |
| M3 | merge: end of D5 (18:00) | all | | — | | ⬜ | | |
| 11 | `PHASE-11-site-templates-home-money-bn-community` | SITE | D5–D6 | 13 | | ⬜ | | |
| 12 | `PHASE-12-artui-tests-rtl-crossbrowser` | ARTUI | D6 | 10 | | ⬜ | | |
| 13 | `PHASE-13-site-seo-benchmark-hardening` | SITE (+ ARTICON helper) | D6–D7 | 8 | | ⬜ | | |
| 14 | `PHASE-14-release-and-launch` | SITE (all tracks assist) | D7 | 5 | | ⬜ | | |

## 2. Accounts (from `START-HERE.md §2`)

| # | Account | Done | Notes |
|---|---|---|---|
| A1 | GitHub (org/repo) | ☐ | |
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

- [ ] GitHub secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `CONVEX_DEPLOY_KEY`, `SUPPORT_SHA256` (and `NPM_TOKEN` only if trusted publishing isn't used)
- [ ] GitHub variable: `SUPPORT_REQUIRED` = `true` (after Hisan types the support values)
- [ ] Cloudflare Worker secrets: `MCP_STATS_SECRET`, `INDEXNOW_KEY` (full list: `specs.md` S-40)
- [ ] Convex env: `IP_SALT`, Turnstile secret, admin token (full list: `specs.md` S-40)
- [ ] Cloudflare Access policy on `/admin`
- [ ] `apps/web/src/config/support.ts` filled by Hisan; CODEOWNERS set
- [ ] Secret scanning + push protection on; Dependabot weekly

## 4. Worktrees

| Track | Path | Branch | Owner terminal |
|---|---|---|---|
| SITE | repo root | `track/site` | 1 |
| ARTICON | `../artui-articon` | `track/articon` | 2 |
| ARTUI | `../artui-artui` | `track/artui` | 3 |

## 5. Verify notes (Phase 0 and later)

Record each version, install format and tool name you verified, with the date and source. Exact versions also go in `CLAUDE.md §3`.

| Date | Item | Result | Source |
|---|---|---|---|
| | | | |

## 6. Measurements (every ⟦MEASURE⟧ result)

| Date | Key | Value | Tool and conditions |
|---|---|---|---|
| | | | |

## 7. Decisions changed during the build

| Date | PX / ADR | Change | Who OK'd |
|---|---|---|---|
| | | | |

## 8. Daily log

| Day | Date | Done | Blocked on | Tomorrow |
|---|---|---|---|---|
| D1 | Wed 16 Dec | | | |
| D2 | Thu 17 Dec | | | |
| D3 | Fri 18 Dec | | | |
| D4 | Sat 19 Dec | | | |
| D5 | Sun 20 Dec | | | |
| D6 | Mon 21 Dec | | | |
| D7 | Tue 22 Dec | | | |

## 9. Launch day

- [ ] Launched at ____ (Asia/Dhaka) on Tue 22 Dec 2026 — all packages at 1.0.0 on npm, site indexed, `/support` live with crypto, first posts by Hisan.
