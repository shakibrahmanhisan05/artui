# LAUNCH-PLAN.md — ArtUI launch
**Launch date:** on or before **Tue 22 Dec 2026** (Asia/Dhaka) `[FACT §0]`. **Sources:** brief §4.6–4.7, SEO-PLAN.md, MONEY.md.
**Who posts:** **Hisan, from his own accounts.** Agents draft posts into `launch/drafts/*.md`; they never post, submit, upvote, sign in or create accounts. Every public post, directory submission and PR to someone else's repo waits for Hisan's explicit OK (CLAUDE.md guardrails).
**Rules (no spam, no fake upvotes) `[FACT §4.7]`:** one post per community, following its rules (read them the day of posting); no vote rings, no "please upvote" asks, no sock-puppet accounts, no cross-posting the same text to 10 subreddits; disclose "I made this" every time; answer comments personally; no numbers that aren't measured (the benchmark numbers appear only after the benchmark is published).

## 1. Assets (made in Phase 13–14; checklist)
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

## 2. Day-by-day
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

## 3. Directories and listings (launch day, after deploy)
| Listing | What | Notes |
|---|---|---|
| Official MCP registry | `server.json` for `@tarunno/artui-mcp` (stdio) + remote URL | namespace ⟦ASK: mcp_registry_namespace⟧ (e.g. `io.github.{owner}/artui`); publishing needs Hisan's GitHub sign-in |
| Smithery, Glama, PulseMCP, mcp.so | name, one-line description, install strings from S-41, repo link | submit forms by Hisan; only facts from `/agents` |
| npm | keywords: `icons, animated-icons, react, svg, ui-components, design-system, mcp, bangla, bangladesh, palettes` | in each `package.json` |
| GitHub | topics: `icons`, `animated-icons`, `react`, `design-system`, `mcp`, `mcp-server`, `ui-components`, `bangla`, `tailwindcss`, `astro`; social preview set | Hisan sets in repo settings |

## 4. Post templates (agents fill from real data; Hisan edits voice)
**LinkedIn/X (EN):** "I've been building ArtUI: {icons} hand-animated icons, {components} React components, 68 palettes and templates — free, open source, and your AI agent can install them over MCP with one command. Made in Bangladesh. {url} {clip}". Numbers come from `meta.json`. No "revolutionary", no hashtags beyond 3.
**Facebook (BN):** draft from `bn.hero` copy + Bangla guide link `/bn/guide`; mention bKash support only once, at the end.
**Show HN:** title as above; first comment by Hisan: why, how the MCP server works (stateless Worker, no key), what's honest about status badges, what's next; no marketing language.
**Reddit:** problem-first ("prompting the same animated components every project"), show the clip, link once, ask for feedback.

## 5. Launch-day watch (Phase 14 runbook)
Cloudflare analytics (requests, 5xx), Worker errors, `/mcp` 429 count, Convex function errors and usage vs free limits ⟦MEASURE: convex_limits⟧, GitHub issues. If `/mcp` is overloaded: keep 60/min, point people to the local server (copy already does). If Convex hits limits: live numbers hide themselves (PX-029); nothing else breaks.

## 6. After launch
Day 7 and Day 30 SEO checks (SEO-PLAN §9); weekly changelog post; v1.1.x release for anything that missed the Day-6 merge cut-off (roadmap).
