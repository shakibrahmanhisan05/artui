# review-log.md — Auditor verdicts, fixes and traceability

The Auditor role checked every step against: invented facts, legal/trademark, traceability and 7-day feasibility. Full dialogue: `work/specpilot-session-log.md` (not shipped; summary here).

## 1. Verdicts per step

| Step | Output | Round 1 | Final | Open notes |
|---|---|---|---|---|
| 1 Vision | `vision.md` | REVISE (goals lacked "how measured") | PASS → APPROVED | — |
| 2 User stories | `user-stories.md` | REVISE (coverage table missing) | PASS → APPROVED | — |
| 3 Grilling | `grilling-notes.md` | PASS-WITH-NOTES | APPROVED | G-06 sketch set scheduled for Day 4 (`draw_testset`) |
| 4 PRD | `PRD.md` | REVISE (launch definition missing) | PASS → APPROVED | — |
| 5 ADRs | `ADRs.md` | REVISE | PASS-WITH-NOTES → APPROVED | Turnstile `remoteip` behaviour is a verify item; `apps/mcp` → `apps/edge` (PX-041) |
| 6 Specs | `specs.md` | REVISE | PASS-WITH-NOTES → APPROVED | `GET /mcp` = 405 checked against the SDK in Phase 8; detail-page metadata English-only at launch |
| 6 Supporting files | design-reference, BRAND-VOICE, SEO-PLAN, LAUNCH-PLAN, MONEY, LEGAL-CHECKLIST | PASS-WITH-NOTES | APPROVED | Reddit dates depend on each sub's rules; BD address dataset fallback = divisions + districts |
| 7 Roadmap | `roadmap.md`, ENHANCE-*-v1.1 | PASS-WITH-NOTES | APPROVED | Estimates are guesses: log actual hours in `PROGRESS.md` and re-plan from Day 3 |
| 8 Phase prompts | `phase-prompts/` (15) | REVISE (2 MAJOR, 4 MINOR) | PASS-WITH-NOTES → APPROVED | Phase 11 is the tightest phase; watch actual hours |
| Final | whole package (§11.4) | see §4 | see §4 | — |

## 2. Fixes made after an Auditor note

- **DIGEST-FIX-1** — ENHANCE-ARTUI §6 named `Dialog`, `ThemeSwitcher`, `ModeSwitcher` (not catalogue names), and `ImageGallery`, `CheckoutStepper`, `FAQAccordion` (aliases). Corrected names live in ENHANCE-ARTUI §6 (CHANGED lines).
- **DIGEST-FIX-2** — both packages pin `typescript ^7.0.2`; the props extraction in ENHANCE-ARTUI §2.4 must use the TS 7 API. Phase 3 verifies before coding.
- **DIGEST-FIX-3** — the 8 showcases are `artui/examples/*.tsx`; the templates track starts from them.
- Hero count "900+" → "650+ components" (PX-057).
- ADR-10 rate-limit key `ipHash` → `sessionKey`; `IP_SALT` added to S-40 secrets.
- Step 8 MAJOR-1: Phase 1 no longer waits for DNS (deploys to workers.dev first, PX-063).
- Step 8 MAJOR-2: Phase 11 builds Must items first, with a cut trigger at Day 6 10:00.
- Step 8 MINOR-1…4: Phase 2 review matches ENHANCE-ARTICON §2; S-35.4 embedded in Phase 13; design-reference §9 embedded in Phases 10 and 12; review-sheet path and screenshot sizes match the ENHANCE CHANGED lines.
- Packaging: crypto empty-value check gated by `SUPPORT_REQUIRED` (PX-064), AC-S40-1 aligned; package renames to `@tarunno/*` happen in Phase 0 (PX-065).
- Packaging: Bangla line-height 1.7 everywhere; CLAUDE.md anti-slop list matches design-reference §7; SEO auditor limits match SEO-PLAN.

## 3. Traceability — every Must story

Story → feature (`PRD.md §3`) → spec (`specs.md`) → phase (`roadmap.md`) → acceptance criteria (`user-stories.md`, plus each spec's AC-S… lines).

| Story | Features | Specs | Phases | ACs |
|---|---|---|---|---|
| US-01 | F1 | S-02, S-03 | P1, P4 | 3 |
| US-02 | F1 | S-03, S-04 | P1, P4 | 3 |
| US-03 | F1 | S-03, S-05 | P4 | 2 |
| US-04 | F1, F9, F21 | S-03, S-05 | P2, P4 | 2 |
| US-05 | F1, F7 | S-05 | P4 | 1 |
| US-07 | F1, F21 | S-05 | P4, P5 | 2 |
| US-08 | F2 | S-02, S-06 | P8 | 3 |
| US-09 | F2 | S-06 | P8 | 2 |
| US-11 | F2 | S-06 | P8 | 2 |
| US-12 | F3, F22 | S-07, S-08, S-09 | P3, P7 | 3 |
| US-13 | F3, F22, F25 | S-07, S-08, S-33 | P3, P7 | 2 |
| US-14 | F3, F7 | S-07, S-08 | P3, P7 | 1 |
| US-15 | F4 | S-02, S-16 | P3, P7 | 3 |
| US-16 | F5, F23 | S-10, S-11, S-12 | P7 | 2 |
| US-19 | F6 | S-02, S-13, S-14 | P9, P11 | 2 |
| US-20 | F6, F25 | S-13, S-14, S-15 | P9, P11 | 1 |
| US-21 | F6, F22 | S-13, S-14, S-15, S-33 | P6, P9, P11 | 1 |
| US-23 | F7 | S-02, S-17, S-32 | P8 | 3 |
| US-24 | F7 | S-17, S-32 | P1, P8 | 2 |
| US-25 | F7 | S-17, S-32 | P8 | 1 |
| US-26 | F7 | S-17, S-32 | P8, P13 | 1 |
| US-29 | F8 | S-03, S-05 | P10, P11 | 3 |
| US-30 | F20 | S-01, S-29 | P11, P12 | 1 |
| US-31 | F11, F20 | S-05, S-21 | P6, P11 | 2 |
| US-32 | F9 | S-01, S-03, S-07 | P2, P4 | 2 |
| US-33 | F10 | S-02, S-20 | P11 | 1 |
| US-34 | F10 | S-20 | P11 | 2 |
| US-35 | F10 | S-20 | P11 | 2 |
| US-36 | F10 | S-20 | P0, P11 | 1 |
| US-47 | F19 | S-01, S-27 | P11 | 1 |
| US-48 | F21, F22, F23 | ADR-13, ENHANCE-ARTICON §7, ENHANCE-ARTUI §7 | P2, P3, P10, P14 | 1 |
| US-49 | F24 | S-04, S-09, S-12 | P5 | 1 |
| US-50 | F25 | S-08, S-14, S-18, S-33 | P8 | 1 |
| US-51 | F7 | S-17, S-32 | P8 | 1 |
| US-52 | F12 | S-24, S-30 | P0 | 1 |
| US-53 | F20 | S-01, S-29 | P11, P12 | 1 |
| US-54 | F2 | S-06, S-30 | P8 | 1 |

**Stories:** 57 (37 Must · 16 Should · 4 Nice). **Must stories with a gap:** 0.
Should and Nice stories are traced the same way in `PRD.md §3` and `roadmap.md`; [POST] stories (US-55 and the sponsor/workshop items) have no launch phase by design.

## 4. Final cross-file audit (§11.4, 15 Dec 2026)

**Round 1: REVISE** — 0 BLOCKER, 2 MAJOR, 2 MINOR.

- MAJOR-1: 16 spec headers in `specs.md` carried feature numbers from an earlier draft (for example Docs tagged F21, Admin F22, Privacy F17). → Every `**Feature:**` tag is now checked against `PRD.md §3`: wrong tags removed, the story's PRD feature added. Phase prompts regenerated.
- MAJOR-2: AC-S40-1 still failed `main` on an empty crypto list, which contradicted the `SUPPORT_REQUIRED` gate (PX-064). → AC-S40-1 aligned; Phase 0 regenerated.
- MINOR-1: `decisions-log.md` PX-006 described the wrong decision (it is "the CLI is its own feature F25"). → Corrected from the Step 2 dialogue.
- MINOR-2: `articon/dom` written without the `@tarunno/` scope in specs, grilling notes and decisions log. → Scoped everywhere outside the ENHANCE source prompts (Phase 0 renames the packages before any of that code runs).

**Checks that passed:**

| Check | Result |
|---|---|
| Traceability: every Must story → feature → spec → phase → AC | 37 / 37, no gaps (§3) |
| Every ⟦ASK⟧ and ⟦MEASURE⟧ key listed once in `OPEN-QUESTIONS.md` | 34 ASK + 20 MEASURE, no duplicates, none missing |
| Every `[PROXY]` id in `decisions-log.md` | 55 PX rows, none missing |
| Untagged placeholders (TBD/TODO/???) | none (the only "XXX" is the BD phone format `01XXXXXXXXX`) |
| Secrets, keys, wallet addresses, real phone numbers in files | none |
| Counts (617 icons, 652/665 components, 274 aliases, 68 palettes, 24 categories, 10 MCP tools) | consistent; "900+" appears only where the correction is explained |
| Package names (`@tarunno/*`), Node 24, Astro 6 (Astro 5 only as the ADR-01 fallback), TypeScript 7 | consistent |
| Merge points M1 Day 2 / M2 Day 4 / M3 Day 5 at 18:00, cut-off Day 6 12:00 | identical in CLAUDE.md, AGENTS.md, START-HERE, roadmap and all 15 prompts |
| Phase prompts standalone | all 15 have the 13 sections, embedded specs, §0 context and the Chrome safety text |
| Phase time boxes vs roadmap | all 15 match (track, start day, hours) |
| Plan fits with buffer | ≤ 10 h per track per day in a 12 h window (≥ 16.7 % buffer); SITE 67 h, ARTICON 36 + 11 helper, ARTUI 54 + 3 release support |
| Accounts and secret names | START-HERE §2, S-40 and PROGRESS.md use the same names |

**Round 2: PASS-WITH-NOTES → APPROVED.** Notes: Phase 11 stays the tightest phase; the Bangla copy needs Hisan's proofread on Day 6 before it is called final.
