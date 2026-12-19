# PHASE 5 — Articon Bangladesh pack and redraws (track: ARTICON · day 2–4 of 7 · time box 16 h)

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
**Track dependencies for this phase.** Phase 2 merged at M1. Delivers to M2 (Day 4, 18:00): SITE's `bangladesh` category and BD templates use these icons.

## 1. Read first
- `CLAUDE.md`, `AGENTS.md`
- `ENHANCE-ARTICON-v1.1.md` §0, §1, §3, §4 (embedded)
- `LEGAL-CHECKLIST.md` trademarks and religious symbols notes
- `design-reference.md` §7 anti-slop (embedded)

## 2. Preconditions
- `track/articon` rebased on `main` after M1; build and `qa` green.
- Hisan's Day 3 review slot booked (sketch review, about 30 minutes).
- If any check fails: stop and report (do not work around it).

## 3. Goal & scope
**Goal:** Twenty original Bangladesh icons (+ aliases) in all five variants with motion, keywords in English and Bangla, plus the 10 flagged redraws, passing the package's QA.
**In scope:** ENHANCE-ARTICON §3 and §4.
**Out of scope:** Cross-browser and sound (Phase 10); any site code; copying anyone else's artwork, logos or flags beyond what §3 allows.

## 4. Embedded specs (copied here, not just referenced)
_Copied verbatim from the approved files on 15 Dec 2026. If the repo copy differs later, the repo copy wins and you report the difference._

### 4.1 ENHANCE-ARTICON §0 Context

#### 0. Context (facts from the real package, 15 Dec 2026)
- Articon 0.1.0 is an MIT package with 597 original icons, built as named, animatable parts:
  - five variants: outline, solid, duotone, tonal, glass;
  - spring motion through the Web Animations API, 360–949 ms, plays once;
  - 17 synthesised Web Audio voices, off by default;
  - Lucide-compatible names, with 62 aliases.
- Icons are authored as data in `src/defs/*.ts` with the kit in `src/author/` (`p()` parts, `e()`/`k()` segments, `snd()` events, modifiers `inner()/corner()/dotted()/off()`). The grid is 24×24 with stroke 1.75 and live area 2–22.
- The build writes `src/generated`, `dist`, `dist-data` (`registry.json`, `manifest.json` 1.7 MB, `aliases.json`) and `svg/<variant>/<name>.svg` (2,985 files).
- QA: `npm run qa` (0 errors/0 warnings), 26 vitest tests, contact sheets in `qa/contact-sheets`.
- **Gaps found:**
  1. Only 9 of 597 icons have `tags`, so search and SEO have almost nothing to work with.
  2. There is no taka (৳) icon and nothing Bangladesh-specific, although a rupee receipt exists.
  3. Ten drawings are flagged for a second look: `hand-helping`, `handshake`, `swords`, `pencil-ruler`, `brain`, `germ`, `utensils-crossed`, `sandwich` (reads like a burger), `container`, `lectern`.
  4. Safari and Firefox are untested.
  5. The sounds have never been listened to.
  6. The npm name `articon` was free on 15 Dec 2026, but the product will publish under the `@tarunno` scope (see §7).

### 4.2 ENHANCE-ARTICON §1 Rules

#### 1. Rules (unchanged from v0.1)
- **Originality and naming:** all artwork, motion and sound stays original. Lucide supplies names only. Never draw third-party brand logos: no bKash, Nagad, Rocket, GitHub or other marks.
- **Construction:** every new icon follows the existing drawing grid, part and pivot conventions, variant roles (shape / line / detail / fill), motion budget (≤950 ms, plays once, settles exactly) and sound limits (gain ≤0.6, pan ≤±0.35, ≤600 ms).
- **Proof of quality:** no placeholders, and no "done" without QA evidence. `npm run qa` and `npm test` must stay at 0 errors.
- **Approval checkpoints:** before you draw a new set at full fidelity, render a review sheet and **stop for Hisan's approval** (template §7 human checkpoints).

- **CHANGED:** Articon lives in `packages/articon/` of the pnpm monorepo (ADR-15). Run scripts with `pnpm --filter @tarunno/articon run <script>` (the `npm run …` names below stay the script names). The site, MCP server and CLI read `dist-data/` through `packages/registry` (ADR-08) — never edit `apps/**`.

### 4.3 ENHANCE-ARTICON §3 Bangladesh pack

#### 3. [LAUNCH] Bangladesh pack — 20 original icons (+ aliases)

**Draw these 20 icons**, each with all five variants, a motion concept, a sound and a registry record (in new category 24 "Bangladesh & South Asia", and also in the relevant existing category):

| Icon | What it shows | Motion |
|---|---|---|
| `taka-sign` | ৳ glyph | Stroke draws in |
| `badge-taka` | Badge with ৳ | Reuses the badge family motion |
| `circle-taka` | Circle with ৳ | Reuses the circle family motion |
| `receipt-taka` | Receipt with ৳ | Reuses the receipt family motion |
| `banknote-taka` | Banknote with ৳ | Reuses the banknote family motion |
| `wallet-mobile` | Phone plus wallet (brand-neutral mobile banking) | Phone tilts; a coin slides in |
| `cash-on-delivery` | Package plus banknote | Note slides onto the box |
| `mobile-recharge` | Phone plus up-arrow | — |
| `rickshaw` | Cycle rickshaw | Wheels turn; hood sways |
| `cng-auto` | Three-wheeler auto-rickshaw | — |
| `launch-ferry` | River launch / ferry | Bobs on a wave line |
| `nouka` | Country boat | Oar dips |
| `bus-local` | Local bus | — |
| `shaheed-minar` | Monument, drawn respectfully | Static or gentle reveal only — **no playful motion** |
| `mosque`, `temple`, `church`, `pagoda` | Neutral worship-place glyphs, equal visual weight | Static or reveal only |
| `ilish-fish` | Hilsa fish | — |
| `tea-cup-cha` | Cup of tea | Steam rises once |

**Other rules for the pack:**
- **Aliases:** `bdt` → `taka-sign`, `boat` → `nouka`, `auto-rickshaw` → `cng-auto`.
- **Checkpoint (stop for Hisan):** first render the 20 icons in **outline only** at 16, 24 and 32 px on one sheet. Stop for Hisan's approval, then build the remaining variants, motion and sound.
- **Cultural care:** no stereotypes or caricature. Religious and national symbols get equal, respectful treatment and calm motion.
- **CHANGED:** the new category's slug is `bangladesh` (site URL `/icons/category/bangladesh`, specs S-04) and its title "Bangladesh & South Asia". Review sheets are static HTML under `qa/sheets/bd-pack/` (never deployed): stop, post the path, wait for Hisan's "approved" in chat. Totals after this section: 617 icons, 65 aliases, 24 categories.

### 4.4 ENHANCE-ARTICON §4 Redraws

#### 4. [LAUNCH] Redraw the 10 flagged icons
- For each flagged icon, produce a before/after sheet (outline and solid at 16, 24 and 32 px, plus a 24 px row of neighbouring icons for consistency).
- Aim for distinctiveness at 16 px. `sandwich` must read as a sandwich (layered triangle), not a burger.
- Stop for Hisan's approval, then replace the drawings and re-run all QA.

### 4.5 design-reference.md §7 Anti-slop rules

#### 7. Anti-slop rules (enforced in review by `spec-guardian` and in Chrome QA)
Banned `[FACT COLOR-PALETTES-AI-INSTRUCTIONS]`: purple→blue gradient heroes · neon-on-black identity · glassmorphism everywhere · untouched Tailwind defaults. Also banned on this site `[PROXY PX-058]`: glowing orbs/blobs behind the hero · fake browser chrome around screenshots with fake traffic lights · stock 3D illustrations · emoji as UI icons · more than one CTA colour per view · gradient text · testimonials, logos or numbers that aren't real (§9) · "trusted by" strips · confetti outside the request-done moment · auto-playing sound.
Required: one palette per view (except palette previews), 60-30-10 colour split, AA contrast for text (4.5:1) and UI (3:1), visible focus ring `--aui-focus` 2 px offset 2, real content in every screenshot.

## 5. Tasks (ordered)
- **T1** — Day 2: draw first sketches (outline variant) of all 20 icons; export a review sheet to `qa/sheets/bd-pack-sketches.svg` (and a PNG preview in `qa/out/`).
- **T2** — Day 3 checkpoint: Hisan reviews the sheet; apply his notes. Religious buildings use calm, respectful motion only (as §3 says).
- **T3** — Finish all five variants, motion, reduced-motion states, keywords (`en` + `keywordsBn`), category `bangladesh`, aliases as §3 lists.
- **T4** — §4: redraw the 10 flagged icons; before/after sheet in `qa/sheets/redraws.svg`.
- **T5** — Run the package QA (geometry, stroke, viewBox, naming, motion rules); fix until green.
- **T6** — Update totals in package data; the registry will compute 617 — never type the number into site copy.
- **T7** — Open the M2 PR by Day 4 17:00.

## 6. Claude in Chrome tasks
- Open the package gallery (`pnpm --filter @tarunno/articon gallery` dev server, localhost) and screenshot the BD category at 2 sizes, light and dark, motion on and reduced (to `qa/out`).
- Safety: Hisan signs in himself. Never type passwords, card numbers or 2FA codes.
  No payments, purchases, DNS changes, publishing, posting, account-setting changes
  or deletions without Hisan's explicit OK in chat. Never paste secrets into chat
  or tracked files.
- Captures go to `qa/out/<date>/<phase>/` (gitignored); report paths, not images, in chat.

## 7. Human checkpoints
- Day 3: review BD sketches (taka, rickshaw, mosque/temple/church/pagoda calm motion) — about 30 minutes.
- Day 4: approve the BD pack before M2.

## 8. Acceptance criteria & Definition of Done
- [ ] 20 new icons × 5 variants exist; package QA green; icon count in `dist-data` = 617.
- [ ] Each new icon has English keywords and `keywordsBn`, and `searchIcons('রিকশা')` and `searchIcons('rickshaw')` return the rickshaw icon first.
- [ ] No flag, logo, banknote reproduction or third-party mark is drawn beyond what §3 permits; Hisan's approval noted in `PROGRESS.md`.
- [ ] Redraw sheet shows all 10 before/after; ENHANCE-ARTICON §10 items for §3–§4 ticked; CI green.

## 9. Verify
```bash
pnpm --filter @tarunno/articon build && pnpm --filter @tarunno/articon qa
pnpm --filter @tarunno/articon test
```

## 10. Commit & deploy
- Worktree: `../artui-articon` on branch `track/articon` (created in Phase 0: `git worktree add ../artui-articon -b track/articon`); rebase on `main` after each merge point.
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
