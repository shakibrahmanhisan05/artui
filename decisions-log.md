# decisions-log.md — every [PROXY] decision

Decisions HISAN-PROXY made on Hisan's behalf while writing the specs. Each can be reversed; the cost is noted. Ids PX-008, PX-009 and PX-032…PX-039 were never used. Hisan: skim this once; anything you'd decide differently, say so and the owning phase applies the reversal.

| Id | Step | Decision | Reason | How to reverse |
|---|---|---|---|---|
| PX-001 | 1 Vision | Vision statement V2 (widest audience: developers, designers, agents) with Bangladesh as the differentiator inside it. | Widest reach for a free library; BD focus still leads the strategy (§4.6). | Swap to V3 (BD-first) in vision.md and hero copy keys; no code change. |
| PX-002 | 1 Vision | Tagline T1. | Shortest, true, no trademark in it. | Change `brand.tagline` in specs copy tables and regenerate copy. |
| PX-003 | 1 Vision | No public revenue goal; tracked privately. | Honest-numbers rule (§5.5). | Add a goal line to MONEY.md if Hisan wants one public. |
| PX-004 | 3 Grilling / ADR-02 | DNS Option A: move tarunno.tech DNS (not the site) to Cloudflare in Phase 0, with a record table Hisan approves. | Worker custom domains need an active zone; unlocks WAF, Access, Turnstile on one origin. | Restore get.tech nameservers; switch to Option B (Pages + CNAME) per ADR-02 fallback. |
| PX-005 | 2 Stories | Add accessibility-first and one-person-maintenance personas (PER-9, PER-10). | §10.1 a11y and maintenance needs must trace to stories. | Drop the two personas and their stories from user-stories.md. |
| PX-006 | 2 Stories | The CLI (`@tarunno/artui-cli`) is its own feature, F25. | Traceability. | Fold F25 into F3/F6 in PRD.md and move its stories. |
| PX-007 | 2 Stories | Local MCP package name `@tarunno/artui-mcp` (bin `artui-mcp`). | Matches the `@tarunno/artui-*` pattern. | Rename in S-41 constants before first publish (after publish: deprecate and republish). |
| PX-010 | 3 Grilling | Only `/mcp` runs Worker code; everything else is static assets. | Cost and free-plan limits. | Add `run_worker_first` paths in `wrangler.jsonc`. |
| PX-011 | 3 Grilling / ADR-10 | Three-layer protection for `/mcp`: WAF rate rule, Workers rate-limit binding, Cache API per (tool, args, registryVersion); 60 requests/min. | Keep the free plan safe from abuse. | Change limits in S-32 and the WAF rule. |
| PX-012 | 3 Grilling | Over-limit MCP error points to `npx -y @tarunno/artui-mcp`. | The local server costs Hisan nothing. | Edit the error message in mcp-core. |
| PX-013 | 3 Grilling / ADR-14 | Crypto QR codes generated at build time from `support.ts` with ArtUI's `core/qr.ts`. | No runtime library or third-party QR service can alter an address. | Replace with a vetted runtime QR library (not recommended). |
| PX-014 | 3 Grilling | bKash anti-impersonation line in en + bn; number only on `/support` and `/bn/support`. | Scam risk. | Edit copy keys. |
| PX-015 | 3 Grilling / ADR-06 | Draw-to-find runs offline in a Web Worker; features ≤ 250 KB gzip; canvas 64×64. | Low-end phones and offline use. | Move matching server-side (ADR-06 option C, [POST]). |
| PX-016 | 3 Grilling | Thin pages (aliases) are 301 redirects, not pages. | SEO: avoid duplicate thin content. | Generate alias pages with canonical to target. |
| PX-017 | 3 Grilling | Low-data mode default on `/bn` and automatic with `Save-Data`. | §4.6 Bangladesh connectivity. | Change default in S-00. |
| PX-018 | 3 Grilling | Homepage icon field uses `@tarunno/articon/dom` (no React), animates on interaction only. | Homepage JS budget. | Use the React build in an island. |
| PX-019 | 3 Grilling / ADR-13 | CI does everything repeatable (build, qa, tests, Lighthouse, axe, links, deploy, release). | One-person maintenance. | Turn off individual CI steps in `ci.yml`. |
| PX-020 | 3 Grilling / ADR-16 | Moderation queue at `/admin` behind Cloudflare Access; nothing public without approval. | Safety; minutes a day. | Use the Convex dashboard only (cut C-04 note). |
| PX-021 | 3 Grilling | Weekly 30-minute maintenance routine (START-HERE §8). | Sustainable for one person. | Edit START-HERE §8. |
| PX-022 | 3 Grilling / ADR-08 | Version-drift rule: site + MCP deploy in one Worker; CLI pins to `meta.json` versions. | Site, MCP and CLI never disagree. | Split Workers (ADR-02 option C) — not recommended. |
| PX-023 | 3 Grilling | Site built to the registry contract, works with v0.1 data and improves as v1.1 lands. | Parallel tracks can't block SITE. | None needed. |
| PX-024 | 3 Grilling | Merge points M1 D2, M2 D4, M3 D5; cut-off Day 6 12:00; later work ships as 1.1.x. | Protect launch day. | Move dates in roadmap.md §3. |
| PX-025 | 3 Grilling | Draw page has a text-search alternative; target size ≥ 24 px; dragging never the only way. | WCAG 2.2 2.5.7 / 2.5.8. | None (accessibility floor). |
| PX-026 | 3 Grilling / ADR-09 | Counters use 16 shards per key; client batches events every 15 s or on `pagehide`. | Convex free-plan write limits. | Change shard count and batch interval in S-30/S-31. |
| PX-027 | 3 Grilling | Component pages show the real status badge (tested / documented / implemented) with a definition; test list name fixes. | Honest status; DIGEST-FIX-1. | Hide the badge. |
| PX-028 | 3 Grilling | Data minimisation; leads deleted after 12 months unless a project starts. | Privacy (§5.6). | Change retention in S-27 privacy copy and the Convex cleanup job. |
| PX-029 | 3 Grilling | If Convex is down: counters hide (no 0), forms keep the text and show a retry message. | Never show a fake 0. | Show cached counts. |
| PX-030 | 3 Grilling | Typosquat guard: never point to unscoped `artui`; publish with provenance. | `artui` on npm belongs to someone else. | None. |
| PX-031 | 4 PRD | `/bn` pages overall Should; `/bn/support` and `/bn/privacy` Must (F10/F19); low-data mode Must (F20). | Keep the BD essentials in launch scope. | Raise `/bn/guide` to Must in PRD.md (adds 2 h SITE). |
| PX-040 | 5 ADR-01 | Astro 6 static + React islands. | Fast pre-render of ~1,465 pages, islands, Cloudflare-native. | React Router v7 on Workers (re-plan Phase 1). |
| PX-041 | 5 ADR-02 | One Worker `artui` (static assets + `/mcp`), source in `apps/edge`. | Atomic deploys, same origin, no drift. | Two Workers or Pages (ADR-02 B/C). |
| PX-042 | 5 ADR-03 | No Tailwind on the site; `--aui-*` tokens with `@layer site`. | Dogfoods ArtUI; anti-slop. | Add Tailwind with ArtUI preset. |
| PX-043 | 5 ADR-04 | Native View Transitions; Lenis only on desktop fine pointer, never on `/bn`. | Performance and reduced motion. | Remove Lenis (cut C-12). |
| PX-044 | 5 ADR-05 | Shared search scorer; site UI is ArtUI CommandPalette; Pagefind for docs [POST]. | One scorer for site, MCP, Articon. | Add Pagefind for all pages. |
| PX-045 | 5 ADR-07 | Official MCP SDK, stateless Streamable HTTP + stdio, 10 tools. | Spec-compliant and simple. | Cloudflare Agents SDK. |
| PX-046 | 5 ADR-10 | Turnstile on every form + Convex rate limiter per `sessionKey` + WAF rule. | Abuse protection without accounts. | Relax limits in S-31. |
| PX-047 | 5 ADR-11 | Satori/resvg OG images at build, cached by hash, per page type. | No runtime image service. | Per-category OG only (cut C-06). |
| PX-048 | 5 ADR-12 | Cloudflare Web Analytics + anonymous Convex counters; no cookies. | Privacy. | None. |
| PX-049 | 5 ADR-15 | pnpm workspaces, Node 24, no Turborepo at launch. | Fast, strict, simple. | Add Turborepo if CI > 15 min. |
| PX-050 | 5 ADR-17 | Self-hosted @fontsource fonts with Bangla `unicode-range` split; low-data uses system fonts. | Performance and privacy. | Use Google Fonts CDN (not recommended). |
| PX-051 | 5 ADR-18 | No Sentry; leads e-mailed via Resend only if configured. | Fewer services to set up in 7 days. | Add Sentry after launch. |
| PX-052 | 6 Specs | Template and group/category slugs fixed (8 existing + saas-landing, agency, restaurant, bd-cod-storefront, ngo-donation, coaching-centre). | Stable URLs across tracks. | Rename before launch only; after launch use 301s. |
| PX-053 | 6 Specs | No-number hero alternative when the benchmark is cut (C-05). | Never show unmeasured numbers. | Use the measured hero once the benchmark exists. |
| PX-054 | 6 Specs | Palette spotlight names checked against palettes.json. | No invented names. | None. |
| PX-055 | 6 Specs | Templates carry `tags[]` metadata. | Search and filters. | Drop tags from template metadata. |
| PX-056 | 6 Specs | `GET /mcp` returns 405 (stateless server; no SSE stream). | Stateless Streamable HTTP. | Enable GET/SSE in the SDK transport. |
| PX-057 | 6 Specs | Hero says "650+ components" (৬৫০+), not 900+; build fails if the floor exceeds the real count. | 900+ counted aliases — would be an invented number. | Change floor in `home.hero.*` keys ⟦ASK: component_count_wording⟧. |
| PX-058 | 6 Specs / design-reference | Site theme: cloud-dancer-persimmon (light), plum-noir-wasabi (dark), dhaka-rickshaw-art / monsoon-teal-marigold for the BD band and /bn; clean-minimal + display serif; motion precise/standard. | Quiet chrome so content carries colour. | Pick other palettes in design-reference §1 (no code change beyond tokens). |
| PX-059 | 6 Specs | Component URLs are kebab-case slugs (DatePicker → /components/date-picker); PascalCase redirects. | Readable, consistent URLs. | Serve PascalCase URLs with canonicals. |
| PX-060 | 6 Specs / LAUNCH-PLAN | Show HN and Product Hunt from 5 Jan 2027, not launch week. | Holiday-week traffic is low. | Move the dates in LAUNCH-PLAN §2. |
| PX-061 | 6 Specs / LEGAL | No third-party logos at launch (names in plain text). | Trademark safety without permissions. | Add official logos later under each vendor's brand guidelines. |
| PX-062 | 7 Roadmap | Capacity: 12 h window per track per day, ≤ 10 h planned (≥ 16.7 % buffer). | Requirement ≥ 15 % buffer. | Re-plan roadmap §3. |
| PX-063 | 7 Roadmap | Day-1 live URL falls back to `*.workers.dev` until DNS is active. | DNS may take hours. | None. |
| PX-064 | 8 Phase prompts | Support-values CI empty-value rule switched on by repo variable `SUPPORT_REQUIRED=true` (set by Hisan on Day 5); Phase 14 requires it. | Otherwise `main` CI is red from Day 1 to Day 5. | Remove the variable check from `check-support.mjs` (then values must exist from Day 1). |
| PX-065 | 8 Phase prompts | Phase 0 renames the three packages to `@tarunno/*` (names, workspace dependency, peer dependency keys, example imports, size-script externals) before the tracks split. | ArtUI imports `articon` by name; renaming on two branches would break M1. | Keep old names until M1 and rename in one PR at M1. |

**Total:** 55 decisions.

## Hisan's decisions after the specs

| Date | Decision | Source |
|---|---|---|
| 22 Dec 2026 | Hisan replaced the v1 look. Source: polish prompt (`PRESS-IT.md`). In his words: "i didn't like the overall homepage ui concept and structure, its not breathtaking and client attracting as your last made video. also the ui components page looked horrible in mobile and desktop view and still using old components set-up, i want that as new dashboard style components like the video you made." · "i want the website should look like hand made, perfect aminated, and ready for mobile and pc view in the same time featuring extra ordinary features to attract audience. also in the polish, Bangla language shouldn't be in default anywhere in the website. only when /bn." · Also: "no ai slop", "i didn't like the brown theme", "keep that new design of dashboards", "we will implement this system in our system too", "sound matters most". | Polish pack, 22 Dec 2026 |
| 25 Dec 2026 | Every part has one of five bodies (key, slot, sheet, stamp, toy); "sheets are flat" is replaced in `PRESS-IT.md` 4.3a and `design-reference.md`. Code, logs and notice bars are dark ink sheets. The `press-it` pack ships in `@tarunno/artui` as a minor release (held until Hisan says yes to publishing). | Hisan's components pack, `incoming/components/CLAUDE-CODE-COMPONENTS-PROMPT.md` §4 and Phase 5 |
| 25 Dec 2026 | Hisan said yes to "Should new installs get this look by default?" (in chat: "yes,push to main and npm yes"). New projects get `press-it`: the CLI `DEFAULT_PACK` and the MCP `build_theme` default change; `resolve.ts` (a theme with no `style`) stays `clean-minimal`, so existing apps do not change. CLI and MCP ship as a minor release. |
