# PHASE 2 — Articon search metadata and packaging (track: ARTICON · day 1–2 of 7 · time box 10 h)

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
**Track dependencies for this phase.** Phase 0 merged. Runs in parallel with Phase 1 (SITE) and Phase 3 (ARTUI). Delivers to M1 (end of Day 2, 18:00).

## 1. Read first
- `CLAUDE.md`, `AGENTS.md`
- `ENHANCE-ARTICON-v1.1.md` §0, §1, §2, §7 (embedded)
- `specs.md` S-35 §35.2 search (embedded) — the site uses the same weights
- `roadmap.md` §4 ownership

## 2. Preconditions
- Worktree `../artui-articon` on `track/articon` exists and `pnpm install` works.
- `pnpm --filter @tarunno/articon build` and its `qa` pass on the starting tree.
- If any check fails: stop and report (do not work around it).

## 3. Goal & scope
**Goal:** Every one of the 597 icons gets searchable English and Bangla keywords and SEO fields, `searchIcons` with exported weights, and the package is ready to publish as `@tarunno/articon@1.0.0` (publishing itself happens in Phase 14).
**In scope:** ENHANCE-ARTICON §2 (keywords, search, metadata) and §7 (packaging hygiene) inside `packages/articon/`.
**Out of scope:** BD pack and redraws (Phase 5); cross-browser and sound (Phase 10); any change outside `packages/articon/`; `npm publish`.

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

### 4.3 ENHANCE-ARTICON §2 Search keywords and SEO metadata

#### 2. [LAUNCH] Search keywords and SEO metadata for all 597 icons
1. **Extend the record.** Add these fields to each icon definition and to `registry.json`:
   - `tags: string[]` — 6–15 English synonyms and use cases (e.g. `bell` → notification, alert, alarm, reminder, ring, inbox);
   - `keywordsBn: string[]` — 3–8 Bangla words people actually type (e.g. `bell` → ঘণ্টা, নোটিফিকেশন, বিজ্ঞপ্তি);
   - `description: string` — one plain sentence of at most 140 characters, describing what is drawn and when to use it;
   - `motionSummary: string` — what moves, taken from the existing concept text.
2. **Write the keywords in batches by category.** After each batch, run a check script that:
   - reports duplicate tags shared by more than 25 icons (too generic) and icons with fewer than 6 tags;
   - checks that Bangla strings contain only Bengali script plus spaces;
   - prints a CSV for Hisan to skim.
   - **CHANGED:** the CSV goes to `qa/out/keywords-{category}.csv` (gitignored, never deployed); Hisan's skim is optional and does not block the phase. `description` ≤ 140 characters is also the first sentence of each icon page and its meta description base (specs S-05, S-36).
3. **Ship search with the package.** Export `searchIcons(query, {limit})` from `articon` (a tiny scorer over name, aliases, tags, keywordsBn and categories; no dependency), plus `dist-data/search-index.json` (≤150 KB gzip). The website and the MCP server both use it.
4. **Tests:**
   - each of 40 fixture queries returns the expected icon in its top 5 (include 10 Bangla queries, e.g. "টাকা" → taka-sign);
   - the index stays within its size budget.
- **CHANGED:** export the scorer weights as `SEARCH_WEIGHTS` (exact name 100, name prefix 60, alias exact 80, tag exact 40, keywordsBn exact 40, token prefix 20, category 10 — specs S-35.2) so `packages/registry` uses the same numbers for its cross-type index (ADR-05). Normalise queries with NFKC and map Bangla digits to Latin for numeric tokens.

### 4.4 ENHANCE-ARTICON §7 Publishing and package hygiene

#### 7. [LAUNCH] Publishing and package hygiene
- **Package name and release:** rename to `@tarunno/articon` (Articon is the icon set of ArtUI, at artui.tarunno.tech). Keep a tiny deprecation note in the README for anyone looking for the unscoped name. Version **1.0.0** at launch.
- **`package.json`:** add `repository`, `homepage`, `bugs`, `keywords` (real ones: icons, animated-icons, react-icons, svg-icons, lucide, motion, web-audio, bangla) and `author`. Add `publishConfig.access: public` and provenance.
- **CI:**
  - every PR runs build → qa → test (Chromium + WebKit + Firefox);
  - releases go through Changesets, and `npm publish --provenance` runs from GitHub Actions.
- **Size check:** add `docs/SIZES.md` (size per icon module; the bundle for 10 icons). Fail CI if a single icon module exceeds 6 KB gzip.
- **README:** keep the existing tone. Add:
  - an "Use with AI agents" section (MCP server, `llms.txt`, the agent skill — the website team owns the implementation, so link to it);
  - a "Bangladesh pack" section;
  - a "Search" section.
- **CHANGED:** the README's agent section links to `https://artui.tarunno.tech/agents` and `https://artui.tarunno.tech/llms.txt`. Phase 10 only **prepares** the release (Changesets entry, `publishConfig`, provenance workflow, dry-run `pnpm pack`); the real `npm publish` runs in Phase 14 after Hisan has created the npm org `tarunno` ⟦ASK: npm_org⟧ and said OK. Never publish from a laptop or with a personal token in chat.

### 4.5 S-35.2 Search index (site side; weights must match)

**35.2 Search index:** for each icon: name tokens (split on `-`), aliases, tags, keywordsBn, category names; components: name split on camel case, category, family, description words (stop-words removed); palettes: name, group, vibe, best-for words; templates: name, tags, sections. Normalisation: lowercase, NFKC, Bangla digits → Latin digits for numeric tokens, strip diacritics for Latin. Scorer (shared, `packages/registry/src/search.ts`, same as Articon's `searchIcons` weights): exact name 100, name prefix 60, alias exact 80, tag exact 40, keywordsBn exact 40, token prefix 20, category 10; ties broken by kind order (icons, components, palettes, templates) then name. Size budget `search/all.json` ≤ 120 KB gzip ⟦MEASURE: search_index_size⟧. Test: 60 fixture queries (40 icon from Articon v1.1 + 20 component/palette) with expected top-5 members.

## 5. Tasks (ordered)
- **T1** — Work through ENHANCE-ARTICON §2 items in order; keep keyword data in the package's source data files (not the site).
- **T2** — Export `searchIcons(query, {limit})` and `SEARCH_WEIGHTS = {exactName:100, namePrefix:60, aliasExact:80, tag:40, keywordsBn:40, tokenPrefix:20, category:10}` from the package entry; unit tests with the 40 fixture queries listed in §2.
- **T3** — Write the per-category CSVs to `qa/out/keywords-{category}.csv` (§2.2) and `qa/out/search-review.csv` with the top-5 for each fixture query; Hisan's skim is optional and does not block the phase (§2 CHANGED).
- **T4** — ENHANCE-ARTICON §7: package.json fields, `exports` map check, `files` whitelist, README install lines matching S-41, Changesets entry, version `1.0.0` in the changeset (not published).
- **T5** — `npm pack --dry-run` and list the tarball contents in your report (size, file count).
- **T6** — Open the M1 PR from `track/articon` by Day 2 17:00 so SITE can rebase at 18:00.

## 6. Claude in Chrome tasks
- No Claude in Chrome work in this phase beyond opening your own preview URL.
- Safety: Hisan signs in himself. Never type passwords, card numbers or 2FA codes.
  No payments, purchases, DNS changes, publishing, posting, account-setting changes
  or deletions without Hisan's explicit OK in chat. Never paste secrets into chat
  or tracked files.
- Captures go to `qa/out/<date>/<phase>/` (gitignored); report paths, not images, in chat.

## 7. Human checkpoints
- Day 2 (optional, about 20 minutes): skim `qa/out/search-review.csv` and the keyword CSVs; reply OK or list fixes. The phase does not wait for it.

## 8. Acceptance criteria & Definition of Done
- [ ] Every icon has 6–15 `tags`, 3–8 `keywordsBn` (Bengali script only), a `description` of at most 140 characters and a `motionSummary` (check script passes; count = icon count).
- [ ] `searchIcons` passes the 40 fixture queries incl. 10 Bangla (expected icon in top-5), exports `SEARCH_WEIGHTS` with the values above, and `dist-data/search-index.json` is ≤ 150 KB gzip.
- [ ] ENHANCE-ARTICON §10 items for §2 and §7 are ticked in your report.
- [ ] `npm pack --dry-run` contains no `qa/`, `gallery/`, `svg/` source sheets or test files beyond what `files` allows.
- [ ] Package QA (`pnpm --filter @tarunno/articon qa`) green; CI green.

## 9. Verify
```bash
pnpm --filter @tarunno/articon build
pnpm --filter @tarunno/articon test
pnpm --filter @tarunno/articon qa
cd packages/articon && npm pack --dry-run
```

## 10. Commit & deploy
- Worktree: `../artui-articon` on branch `track/articon` (created in Phase 0: `git worktree add ../artui-articon -b track/articon`); rebase on `main` after each merge point.
- Commits: Conventional Commits (`feat(scope): …`, `fix(scope): …`, `test(scope): …`, `docs(scope): …`), small and frequent; add a Changeset for any published package change (`pnpm changeset`).
- PR: open a PR to `main` titled `PHASE <n>: <name>`; CI must be green; `spec-guardian` reviews the diff against the embedded specs; Hisan merges (or enables auto-merge for that PR).
- Deploy: none (package work). Merged at M1.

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
