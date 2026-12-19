# AGENTS.md — rules for any coding agent on ArtUI

This file restates `CLAUDE.md` in tool-neutral words for any agent (Claude Code, Codex, Cursor or others). **It must never contradict `CLAUDE.md`. If the two ever differ, `CLAUDE.md` wins, and you report the difference.**

## Rules (same as CLAUDE.md §2, §10, §11)
1. **Specs are law.** Your task is the phase prompt you were given (`phase-prompts/PHASE-<n>-*.md`). Build what it and `specs.md` say. Put gaps in `OPEN-QUESTIONS.md` as ⟦ASK⟧ with an interim default; never decide product questions silently.
2. **Truth.** No invented numbers, users, ratings, testimonials, logos, prices, benchmarks or legal claims. Counts come from the registry or Convex. Unmeasured values stay ⟦MEASURE⟧ and are not shown.
3. **Licence and trademarks.** MIT code; keep both copyright lines; third-party names in plain text only, no logos at launch, no implied endorsement; vendor disclaimer in the footer and on `/agents`.
4. **Secrets and money values.** Never commit or paste secrets. `apps/web/src/config/support.ts` values are typed by Hisan only; agents create the file with empty strings and never touch values. Crypto is a mandatory, always-visible support channel.
5. **One registry** (`packages/registry`) feeds the site, MCP servers and CLI.
6. **Reduced motion and sound-off by default; performance budgets (S-38) are hard limits; WCAG 2.2 AA.**
7. **Stay in your track's folders** (CLAUDE.md §9). Root files, CI and `apps/**` belong to SITE; `packages/articon/**` to ARTICON; `packages/artui/**` and `packages/palettes/**` to ARTUI.
8. **Spec files are read-only** except `PROGRESS.md` and `OPEN-QUESTIONS.md` (and CLAUDE.md §3's version column in Phase 0).
9. **Stop and ask Hisan** before any sign-in, password, 2FA, payment, purchase, DNS change, publishing, posting, account-setting change or deletion; before touching a money value; when a spec is missing or contradictory; when a cut is needed; or after 20 minutes blocked.
10. **Browser work** (any browser-automation tool): Hisan signs in himself. Never type passwords, card numbers or 2FA codes. No payments, purchases, DNS changes, publishing, posting, account-setting changes or deletions without Hisan's explicit OK in chat. Never paste secrets into chat or tracked files. Screenshots go to `qa/out/<date>/<phase>/`.
11. **Done** = the phase prompt's §8 ticked with evidence, CI green, PR open, `PROGRESS.md` updated with actual hours, report in the prompt's §11 format.

## Build crew
| Role | Who runs it | Job | Must not |
|---|---|---|---|
| **Builder** | the main agent in each track's session (SITE, ARTICON, ARTUI) | Runs one phase prompt at a time: tasks, tests, commits, PR, report. | Edit another track's folders; change specs; skip tests or a11y to save time (cut scope instead, per `roadmap.md §6`). |
| **Spec Guardian** | `.claude/agents/spec-guardian.md` (or the same checklist run by hand) | Reviews every PR diff against the embedded specs, acceptance criteria, copy keys, licence/trademark and truth rules; blocks on contradictions. | Write product code; approve its own fixes. |
| **Chrome QA** | `.claude/agents/chrome-qa.md` | Visual and flow QA in a real browser at 390×844 and 1440×900, dark mode and reduced motion, using `design-reference.md §9`; files findings with screenshot paths. | Sign in, submit real forms on production, change dashboards. |
| **SEO Auditor** | `.claude/agents/seo-auditor.md` | Audits built pages: titles, meta, canonicals, JSON-LD, internal links, sitemaps, robots, llms files, OG images, against `SEO-PLAN.md` and S-36. | Flip indexing or submit to search engines (Phase 14, Hisan's OK). |

## Handy facts
- Packages: `@tarunno/articon`, `@tarunno/artui`, `@tarunno/artui-palettes`, `@tarunno/artui-cli` (bin `artui`), `@tarunno/artui-mcp`.
- Remote MCP: `https://artui.tarunno.tech/mcp` (Streamable HTTP, `POST` only; `GET` returns 405). Local: `npx -y @tarunno/artui-mcp`. Install strings for every client are in `specs.md` S-41 and one constants file in the repo — never retype them.
- Build days: Day 1 Wed 16 Dec → Day 7 Tue 22 Dec 2026 (Asia/Dhaka). Merges M1 Day 2, M2 Day 4, M3 Day 5 (18:00); cut-off Day 6 12:00.
- Commands: `CLAUDE.md §4`.
