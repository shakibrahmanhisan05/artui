# PHASE 6 — ArtUI Bangla and Bangladesh components (track: ARTUI · day 2–4 of 7 · time box 14 h)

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
**Track dependencies for this phase.** Phase 3 merged at M1. Delivers to M2 (Day 4, 18:00); SITE's /bn pages, support page and BD templates (Phase 9/11) use these.

## 1. Read first
- `CLAUDE.md`, `AGENTS.md`
- `ENHANCE-ARTUI-v1.1.md` §0, §1, §3 (embedded)
- `BRAND-VOICE.md` Bangla rules and BD phone/wallet message keys
- `LEGAL-CHECKLIST.md` (neutral wallet names, no third-party logos — PX-061)

## 2. Preconditions
- `track/artui` rebased on `main` after M1; build and tests green.
- If any check fails: stop and report (do not work around it).

## 3. Goal & scope
**Goal:** First-class Bangla and Bangladesh support in `@tarunno/artui`: Bangla typography and digits, BD-specific inputs and displays, with docs JSON and copy-paste items for every new component.
**In scope:** ENHANCE-ARTUI §3.
**Out of scope:** Templates and motion (Phase 9); RTL and cross-browser tests (Phase 12); site pages.

## 4. Embedded specs (copied here, not just referenced)
_Copied verbatim from the approved files on 15 Dec 2026. If the repo copy differs later, the repo copy wins and you report the difference._

### 4.1 ENHANCE-ARTUI §0 Context

#### 0. Context (facts from the real package, 15 Dec 2026)
- **What it is:** ArtUI 0.1.0 (MIT) — React + TypeScript components driven by one `ThemeConfig` through `--aui-*` CSS variables, in `@layer artui.*`.
- **Theme engine:**
  - 15 style packs and 8 motion personalities × 3 intensities;
  - 13 synthesised sound cues, off by default;
  - 68 curated palettes (`PALETTES`, `withPalette`), OKLCH derivation and WCAG enforcement;
  - 10 website recipes.
- **Components:** 926 catalogue names = 505 components + 147 presets + 274 aliases.
  - **Status:** 218 "documented" (behaviour tests + gallery page); **708 "implemented" with no behaviour test of their own**. All 931 gallery routes are axe-clean and SSR/hydration-checked.
- **Bundle:** Button + theme 13.9 KB gzip; everything 120 KB JS + 38 KB CSS.
- **Gallery:** esbuild SPA with a **hash router** (no SEO), and 8 showcases. Visual review: the AI-workspace and health showcases are sparse, and every illustration is a grey placeholder landscape.
- **Known gaps:**
  - no real screen-reader testing;
  - **right-to-left untested**;
  - Safari and Firefox not covered by the Python/Playwright QA.
- **npm and packaging:** the name **`artui` is taken on npm** (another publisher, v0.0.1). The devDependency `"articon": "file:vendor/articon-0.1.0.tgz"` must become a workspace dependency.

- **CHANGED:** ArtUI lives in `packages/artui/` and the palettes in `packages/palettes/` of the pnpm monorepo (ADR-15); use `pnpm` scripts, not `npm`, inside the repo (`pnpm --filter @tarunno/artui run docs:json`). The site, MCP server and CLI read your `dist/` output through `packages/registry` (ADR-08) — never edit `apps/**`.

### 4.2 ENHANCE-ARTUI §1 Rules

#### 1. Rules (unchanged from v0.1)
- Original designs only. No copying of shadcn, MUI, Radix themes or other libraries' visuals or code. Studying public *formats* (for example the shadcn registry JSON schema) for interoperability is fine.
- No hard-coded colours in component CSS (the lint gate stays). Every motion has a rest state, an interruption rule and a reduced-motion fallback. Sound stays off by default and is never the only feedback.
- A component counts as "tested" only with real behaviour tests. Never inflate `docs/COVERAGE.md`.
- Stop for Hisan's approval at the review sheets named below.

### 4.3 ENHANCE-ARTUI §3 Bangla and Bangladesh readiness

#### 3. [LAUNCH] Bangla and Bangladesh readiness (the differentiator)
- **Script-aware typography:** add `typography.script: 'latin' | 'bengali' | 'auto'` to `ThemeConfig`.
  - **Bengali stacks:** "Hind Siliguri", "Noto Sans Bengali", "Anek Bangla", system fallbacks; headings "Noto Serif Bengali".
  - **Bengali metrics:** line-height +0.1–0.15, no letter-spacing on Bengali text, no faux-italic.
  - **Fonts are not bundled:** document `@fontsource` installs.
  - **Tests:** contrast and clipping on conjunct-heavy strings (e.g. "ক্ষ্ম", "স্ত্র", "ড়ি").
- **Number and money helpers** (`artui/core/format`):
  - `formatNumber(n, { digits: 'latin' | 'bn' })` (০–৯);
  - `formatBDT(n, { grouping: 'western' | 'south-asian', digits })` (e.g. ৳1,50,000 with south-asian grouping);
  - `parseBanglaDigits(str)`.
  - Unit tests.
- **New components** (original visuals, full states, keyboard, motion, reduced motion, tests, gallery pages):
  1. `BDPhoneField` — normalises +880/880, spaces and Bangla digits; validates `^01[3-9]\d{8}$`; shows operator-neutral hints.
  2. `BDAddressFields` — division → district → upazila cascading selects plus a free-text line. Bundle a small JSON (8 divisions, 64 districts, upazila list) from a source with a clear open licence. Record the source and licence in `THIRD_PARTY.md`; if the licence is unclear, ship divisions and districts only and leave upazila as free text.
  3. `DeliveryZonePicker` — radio cards with fee and ETA, e.g. inside/outside Dhaka (data-driven, no hard-coded fees).
  4. `MobileWalletPicker` — brand-neutral list of mobile-banking options. Logos and names are passed in by the app, and the package ships **no** bKash, Nagad or Rocket marks. Instruction text for "send money and enter transaction ID" flows, with a TrxID field.
  5. `CODNotice` and a `CashOnDeliveryCheckout` recipe (summary → zone → contact → confirm, plus a "we will call to confirm" step).
  6. `BanglaDateDisplay` [POST] — Bangla calendar (বঙ্গাব্দ) display utility, only if a well-tested algorithm is used.
- **Recipe and template:** "Bangladeshi storefront (COD)" — Bangla-first copy, BDT, a palette from the Bangladesh group.
- **Review sheet (stop for Hisan):** the new components in light and dark, with Bangla text, at 390 and 1280 px.
- **CHANGED:** `BanglaDateDisplay` stays [POST] and is not in any launch phase. BD phone validation messages must match `specs.md` S-37 exactly ("Enter an 11-digit mobile number starting with 01." / "০১ দিয়ে শুরু ১১ অঙ্কের মোবাইল নম্বর দিন।"). `MobileWalletPicker` demo data uses neutral names ("Wallet A") — no bKash/Nagad/Rocket marks anywhere in the package or gallery (LEGAL-CHECKLIST §3).
- **CHANGED:** the review sheet is a static HTML page under `qa/sheets/bd-components/` (never deployed) — stop, post its path, wait for Hisan's "approved" in chat.

## 5. Tasks (ordered)
- **T1** — Implement every §3 [LAUNCH] item in order; each new component gets: source, styles in the right family file, `dist/docs/<Name>.json`, `dist/registry/r/<name>.json`, a manifest entry, and an example.
- **T2** — Wallet and payment selectors use neutral names and no logos (PX-061); BD phone validation messages match `specs.md` S-37 exactly (same keys as BRAND-VOICE).
- **T3** — Bangla digits and date formatting go through one helper; `BanglaDateDisplay` (Bengali calendar) stays [POST] per the CHANGED line.
- **T4** — Unit tests for each new component (render, keyboard, a11y attributes, Bangla digit output).
- **T5** — Review sheet: a static HTML page under `qa/sheets/bd-components/` (never deployed) showing each new component in Bangla, light and dark; post its path and wait for Hisan's "approved" in chat.
- **T6** — Open the M2 PR by Day 4 17:00; the component count rises from 652 to the new total — report it, computed from the manifest.

## 6. Claude in Chrome tasks
- Open the ArtUI gallery locally and screenshot each new component with `lang="bn"`, light and dark, 390 px wide (to `qa/out`). Check Bangla text doesn't clip (line height, conjuncts).
- Safety: Hisan signs in himself. Never type passwords, card numbers or 2FA codes.
  No payments, purchases, DNS changes, publishing, posting, account-setting changes
  or deletions without Hisan's explicit OK in chat. Never paste secrets into chat
  or tracked files.
- Captures go to `qa/out/<date>/<phase>/` (gitignored); report paths, not images, in chat.

## 7. Human checkpoints
- Approve the `qa/sheets/bd-components/` review sheet in chat (proofreading proper is Day 6).

## 8. Acceptance criteria & Definition of Done
- [ ] All §3 [LAUNCH] items done; each new component has docs JSON, registry item and manifest entry (CI check).
- [ ] Bangla digits render via the shared helper in every new component (unit test).
- [ ] No third-party logo or brand colour used for wallets; wording neutral.
- [ ] ENHANCE-ARTUI §9 items for §3 ticked; tests and CI green.

## 9. Verify
```bash
pnpm --filter @tarunno/artui build && pnpm --filter @tarunno/artui docs:json && pnpm --filter @tarunno/artui registry:copy
pnpm --filter @tarunno/artui test
```

## 10. Commit & deploy
- Worktree: `../artui-artui` on branch `track/artui` (created in Phase 0: `git worktree add ../artui-artui -b track/artui`); rebase on `main` after each merge point.
- Commits: Conventional Commits (`feat(scope): …`, `fix(scope): …`, `test(scope): …`, `docs(scope): …`), small and frequent; add a Changeset for any published package change (`pnpm changeset`).
- PR: open a PR to `main` titled `PHASE <n>: <name>`; CI must be green; `spec-guardian` reviews the diff against the embedded specs; Hisan merges (or enables auto-merge for that PR).
- Deploy: none (package). Merged at M2.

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
