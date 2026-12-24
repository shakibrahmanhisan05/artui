# CLAUDE.md — ArtUI project memory (read this first, every session)

## 1. What this is
**ArtUI** (`https://artui.tarunno.tech`) is a free, open-source library of hand-animated icons (**Articon**), React components (**ArtUI**), 68 palettes and templates, for developers, designers and AI agents, with first-class Bangla/Bangladesh support. Owner: **Hisan** (Shakib Rahman Hisan, Tarunno). Launch: **Tue 22 Dec 2026** (Day 7). Packages: `@tarunno/articon`, `@tarunno/artui`, `@tarunno/artui-palettes`, `@tarunno/artui-cli` (bin `artui`), `@tarunno/artui-mcp`.

**Document map and reading order**
1. `CLAUDE.md` (this) and `AGENTS.md` — rules for every session.
2. `PRESS-IT.md` — the v2 site design (22 Dec 2026). It wins over any older spec line about the site's look, home, draw, components, icons or Bangla on English pages.
   `BRAND.md` — the four brands the site changes between, and when. It wins over every other file about the logo, the brand colours and the key's shape.
3. The phase prompt you were given (`phase-prompts/PHASE-<n>-*.md`) — it embeds the specs it needs; it is your task.
4. When the prompt points to them: `specs.md` (pages, data, APIs, acceptance criteria), `ADRs.md` (decisions), `design-reference.md`, `BRAND-VOICE.md` (all copy, en + bn), `SEO-PLAN.md`, `MONEY.md`, `LEGAL-CHECKLIST.md`, `LAUNCH-PLAN.md`, `roadmap.md`.
5. Background only: `vision.md`, `user-stories.md`, `PRD.md`, `grilling-notes.md`, `decisions-log.md`, `review-log.md`, `ENHANCE-ARTICON-v1.1.md`, `ENHANCE-ARTUI-v1.1.md`.
6. Live state: `PROGRESS.md` (you update it) and `OPEN-QUESTIONS.md` (you append to it).

## 2. Golden rules
1. **Specs are law.** Build what the specs say. No silent product decisions: if something is missing or contradictory, add an ⟦ASK⟧ line to `OPEN-QUESTIONS.md`, use the interim default written there (or the safest small option), and say so in your report.
2. **Truth.** Never invent counts, users, ratings, testimonials, logos, prices, benchmarks or legal claims. Counts come from the registry (`meta.json`) or Convex. Anything not yet measured stays ⟦MEASURE: key⟧ and is **not shown** on the site (use the no-number copy in `BRAND-VOICE.md`).
3. **Licence and trademarks.** Code MIT; the root LICENSE keeps both copyright lines (ArtUI authors, Articon contributors). Third-party names (Claude, Anthropic, Cursor, OpenAI, Codex, GitHub, VS Code, bKash, Binance, Gumroad, Cloudflare…) in plain text only: **no third-party logos at launch**, never imply endorsement; footer and `/agents` carry the vendor disclaimer. Fonts keep their OFL notices; third-party items go in `THIRD_PARTY.md`.
4. **Secrets and money values.** Never commit or paste secrets. `apps/web/src/config/support.ts` (Gumroad, Binance Pay ID, crypto addresses, bKash) is **typed by Hisan only** — create it with empty strings, never fill, copy or edit values (CODEOWNERS + SHA-256 CI check). Crypto (Binance) is a **mandatory, always-visible** support channel.
5. **One registry.** `packages/registry` output is the single source of truth for the site, the MCP servers and the CLI; never hard-code catalogue data elsewhere.
6. **Reduced motion and sound-off by default.** Every animation has a reduced-motion path; sound is opt-in.
7. **Performance budgets** in `specs.md` S-38 are hard limits; a regression fails CI.
8. **No new dependency** without a one-line reason in the PR.

## 3. Stack and pinned versions
Decisions: `ADRs.md`. Astro 6 static + React islands (ADR-01) · one Cloudflare Worker `artui` serving static assets and `/mcp` (ADR-02) · `--aui-*` tokens, `@layer` CSS, no Tailwind on the site (ADR-03) · native View Transitions, Lenis on desktop fine pointer only (ADR-04) · shared search scorer (ADR-05) · classical draw-to-find (ADR-06) · official MCP SDK, stateless Streamable HTTP + stdio (ADR-07) · `packages/registry` (ADR-08) · Convex + rate-limiter component (ADR-09) · Turnstile + WAF + Workers rate limits (ADR-10) · Satori/resvg OG (ADR-11) · Cloudflare Web Analytics (ADR-12) · GitHub Actions + Changesets + provenance (ADR-13) · pnpm workspaces, Node 24 (ADR-15) · Cloudflare Access for `/admin` (ADR-16) · `@fontsource` fonts (ADR-17) · no Sentry (ADR-18).

Phase 0 fills the **Exact** column after `npm view`; this table is the one part of `CLAUDE.md` an agent may edit (Phase 0 only).

| Tool | Constraint | Source | Exact (Phase 0) |
|---|---|---|---|
| Node | 24 LTS (verify) | ADR-15 | 24.24.0 (24 = maintenance LTS; 26.15.1 is active LTS) — CI via `.nvmrc` 24 · checked 20 Dec 2026 |
| pnpm | 10.x (verify) | ADR-15 | 10.34.10 (`packageManager`; pnpm 12.30.1 exists, spec keeps 10.x) |
| TypeScript | ^7.0.2 in packages (from zips); `apps/web` may pin 5.9 if `astro check` needs it | §D1/§D2, DIGEST-FIX-2 | 7.1.2 (packages) |
| React / React DOM | ^19.3.1 (from zips) | §D2 | 19.3.1 / 19.3.1 |
| Astro | 6.x (verify) + `@astrojs/react`, `@astrojs/mdx` | ADR-01 | astro 6.4.8 + @astrojs/react 5.0.7 + @astrojs/mdx 6.0.3 + @astrojs/sitemap 3.7.8 (Astro 7.5.2 is latest; ⟦ASK: astro_major⟧) |
| esbuild / tsx / vitest | ^0.28.2 / ^4.23.15 / ^5.1.2 (from zips) | §D1 | 0.28.2 / 4.23.16 / 5.1.2 (jsdom pinned 31.2.0, see PROGRESS Verify notes) |
| Wrangler | 4.x (verify) | ADR-02 | 4.176.0 |
| Convex | latest (verify) + `@convex-dev/rate-limiter` | ADR-09 | convex 1.52.0 + @convex-dev/rate-limiter 0.5.0 |
| MCP SDK | `@modelcontextprotocol/sdk` latest 1.x (verify) | ADR-07 | @modelcontextprotocol/sdk 1.32.3 |
| Satori / resvg-js | latest (verify) | ADR-11 | satori 0.67.1 / @resvg/resvg-js 2.6.2 |
| Lenis | latest (verify) | ADR-04 | 1.3.32 |
| Playwright | latest (Chromium, WebKit, Firefox) | ADR-13 | playwright / @playwright/test 1.66.1 · @axe-core/playwright 4.14.1 · @lhci/cli 0.18.0 |
| Changesets | latest | ADR-13 | @changesets/cli 3.2.0 (config schema 4.1.0) |

## 4. Commands (root; pnpm)
| Task | Command |
|---|---|
| Install | `pnpm install --frozen-lockfile` |
| Dev site | `pnpm --filter web dev` |
| Build everything (S-35.1 order) | `pnpm build` |
| Test / lint / typecheck | `pnpm test` · `pnpm lint` · `pnpm typecheck` |
| Copy (en/bn) from specs | `pnpm copy:gen` · check: `pnpm copy:check` |
| Registry | `pnpm registry:build` |
| Search index | `pnpm search:build` |
| Draw-to-find features / eval | `pnpm draw:build` · `pnpm draw:eval` |
| OG images | `pnpm og:build` |
| Articon package | `pnpm --filter @tarunno/articon build` · `… qa` · `… test` |
| ArtUI package | `pnpm --filter @tarunno/artui build` · `… docs:json` · `… registry:copy` · `… test` |
| E2E / a11y | `pnpm --filter web exec playwright test` |
| Lighthouse CI | `pnpm lhci autorun` |
| Support values check | `node scripts/check-support.mjs` |
| Deploy site + MCP (one Worker) | CI `deploy.yml` on `main`; manual: `pnpm --filter edge exec wrangler deploy` (Hisan present) |
| Deploy Convex | CI; manual: `npx convex deploy` (Hisan present) |
| Release packages | `pnpm changeset` → version PR → `release.yml` publishes (**enabled only in Phase 14 after Hisan's OK**) |
Scripts that don't exist yet are created by the phase that first needs them (named in its prompt).

## 5. Monorepo map
```
apps/web            Astro site (SITE)              packages/registry   registry build (SITE)
apps/edge           Worker "artui": assets + /mcp   packages/mcp-core   MCP tool handlers (SITE)
packages/articon    @tarunno/articon (ARTICON)      packages/mcp-stdio  @tarunno/artui-mcp (SITE)
packages/artui      @tarunno/artui (ARTUI)          packages/cli        @tarunno/artui-cli (SITE)
packages/palettes   @tarunno/artui-palettes (ARTUI) packages/validation shared validators (SITE)
integrations/claude-code  plugin + skill + .mcp.json (SITE)
convex/             schema + functions (SITE)       qa/  tests, sheets; qa/out/ gitignored, never deployed
incoming/           Hisan's zips (gitignored)       .github/  workflows, CODEOWNERS, FUNDING.yml
```

## 6. Code conventions
- TypeScript `strict`; no `any` without a comment. Astro pages are static; React islands only where something is interactive (`client:visible` by default, `client:idle`/`client:only` with a reason).
- **Strings:** one module per language, `apps/web/src/i18n/en.ts` and `bn.ts`, generated from the copy tables in `specs.md`; never inline user-facing text.
- **Bengali typography:** Hind Siliguri for UI/body, Noto Serif Bengali for headings; `lang="bn"` on Bangla content; Bangla body line-height 1.7 (S-00); never letter-space Bangla; Bangla digits through the shared helper; Latin pages never download Bengali fonts (`unicode-range`).
- **Accessibility:** WCAG 2.2 AA; real buttons/links; visible focus; keyboard paths for every interaction; labels on every field; `prefers-reduced-motion` honoured; axe 0 serious/critical in CI.
- CSS: `--aui-*` tokens only in `site.css`; no hex outside design-reference tokens.
- Components from ArtUI first (`design-reference.md §6`); never re-implement one that exists.
- Commits: Conventional Commits; Changesets for published packages.

## 7. Design system summary (v2 "Press it", 22 Dec 2026; full brief `PRESS-IT.md`, details `design-reference.md`)
**The idea:** everything you can use on this site is a **key**; you press it and something real happens. Things that do something (buttons, icons, palette choices, tabs) are keys that go down when pressed; things you read (text, code, charts, tables) are flat sheets. Each page shows one real trick in its first screen. `/draw` alone has a second look (graph paper, pink pencil, fat glossy icons).
| Setting | Value |
|---|---|
| Brands | four, changing by themselves: One line (default, the rows below), Folded, Balloon, The ride (`BRAND.md`) |
| Light (default) | `cobalt-citrus`, site accent raised to `#F2C811`: canvas `#F7FAFF`, text `#14213D`, primary `#1D4ED8`, accent2 `#E4572E` |
| Dark | the site's own set: canvas `#0B1430`, surface `#131F45`, primary `#8FB0FF`, accent `#F2C811` |
| `/bn` | `dhaka-rickshaw-art` / `monsoon-teal-marigold` (unchanged) |
| Type | Mona Sans Variable (headings, body, UI), Martian Mono Variable (code, numbers on keys), Bricolage Grotesque Variable (`/draw` headings only); Bangla as §6 |
| Depth | only keys have depth (side, top, gloss; press travel 9 %); sheets are flat; shadow only on overlays |
| Motion | moves only because someone pressed, drew, typed or arrived; dashboards draw themselves once; icons keep their own authored motion; reduced motion = end states |
| Sound | off until asked; a sound key in every header and a labelled one in the home hero |
No beige, brown, persimmon or plum on English pages. **No Bangla letters or digits on any page outside `/bn`** (৳ only for real taka prices; guard `scripts/check-bangla.mjs`). Shuffle walks light palettes in light mode and dark ones in dark mode and re-skins the whole page; a tried palette is stored under `artui:theme-css:v2`.
**Anti-slop (design-reference §7):** no purple→blue gradient heroes, neon-on-black, glassmorphism, untouched Tailwind defaults, glowing orbs, fake browser chrome, stock 3D illustrations, emoji as UI icons, gradient text, "trusted by" strips, unreal testimonials/logos/numbers, auto-playing sound; also no rows of equal icon-title-two-lines cards, no label-heading-grey-sentence at the top of every section, no bento boxes that do nothing, no four-point charts, no two neighbouring sections with the same layout. One colour for primary actions per view; AA contrast; visible focus ring.

## 8. Claude in Chrome
- **When:** visual and flow QA of previews and the live site; Cloudflare, Convex, GitHub, npm, Search Console and Bing dashboards **with Hisan signed in**; reading vendor docs to verify formats.
- **Viewports:** 390×844 and 1440×900; also dark mode and reduced motion.
- **Safety (verbatim from every phase prompt):** Hisan signs in himself. Never type passwords, card numbers or 2FA codes. No payments, purchases, DNS changes, publishing, posting, account-setting changes or deletions without Hisan's explicit OK in chat. Never paste secrets into chat or tracked files.
- **Screenshots:** save to `qa/out/<date>/<phase>/` (gitignored); report paths, not images, in chat.

## 9. Parallel tracks and worktrees
| Track | Checkout | Branch | Owns |
|---|---|---|---|
| SITE | repo root | `track/site` | `apps/**`, `packages/{registry,mcp-core,mcp-stdio,cli,validation}/**`, `convex/**`, `integrations/**`, root files, `.github/**` |
| ARTICON | `../artui-articon` | `track/articon` | `packages/articon/**` |
| ARTUI | `../artui-artui` | `track/artui` | `packages/artui/**`, `packages/palettes/**` |
- Read anything; edit only what your track owns. Need a change elsewhere? Write it in your report or an issue for the owner.
- **Merge points:** M1 end of Day 2 (18:00), M2 end of Day 4, M3 end of Day 5. Open your PR by 17:00; Hisan merges; everyone rebases on `main`. **Cut-off Day 6 12:00** — after it only fixes for failing checks merge.
- Lockfile conflicts: re-run `pnpm install` on `main` after merge (SITE).
- `apps/web/src/config/support.ts` belongs to Hisan only.

## 10. Workflow and Definition of Done
1. Read the phase prompt fully; check its §2 preconditions; stop and report if one fails.
2. Do the tasks in order, one at a time; commit small.
3. Done = every item in the prompt's §8 ticked with evidence, CI green, Chrome QA screenshots saved, PR open (or merged), and `PROGRESS.md` updated: status, **actual hours**, URLs, deviations.
4. Report in the prompt's §11 format. New questions go to `OPEN-QUESTIONS.md` with an interim default.
5. You may edit only `PROGRESS.md` and `OPEN-QUESTIONS.md` among the spec files (Phase 0 also fills §3 above). Propose spec changes in your report.

## 11. Stop and ask Hisan when
- a step needs a sign-in, a password, 2FA, a payment, a purchase, a DNS change, publishing, posting, an account setting or a deletion;
- you would type, copy or change any money value (`support.ts`, bKash, wallet addresses);
- a spec is missing, contradicts another, or would need an invented number or claim;
- a cut from `roadmap.md §6` seems needed;
- you've been blocked for more than 20 minutes.
Ask in one line, say what you've prepared, and wait.
