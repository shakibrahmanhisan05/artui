# PHASE 3 — ArtUI packaging, machine-readable docs and copy-paste registry (track: ARTUI · day 1–2 of 7 · time box 12 h)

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
**Track dependencies for this phase.** Phase 0 merged. Parallel with Phases 1 and 2. Delivers to M1 (Day 2, 18:00); SITE's registry and component pages read `dist/docs/*.json`, `dist/docs/aliases.json` and `dist/registry/r/*.json` from here.

## 1. Read first
- `CLAUDE.md`, `AGENTS.md`
- `ENHANCE-ARTUI-v1.1.md` §0, §1, §2, §7 (embedded)
- `specs.md` S-34 registry schema (embedded) — your JSON must feed it
- `specs.md` S-41 install strings (embedded)

## 2. Preconditions
- Worktree `../artui-artui` on `track/artui`; `pnpm install` works.
- `pnpm --filter @tarunno/artui build` and its tests pass on the starting tree.
- If any check fails: stop and report (do not work around it).

## 3. Goal & scope
**Goal:** `@tarunno/artui` ready to publish at 1.0.0 with complete machine-readable docs for all 652 items, alias targets, shadcn-compatible copy-paste items, and `@tarunno/artui-palettes` packaged.
**In scope:** ENHANCE-ARTUI §2 and §7 inside `packages/artui/` and `packages/palettes/`.
**Out of scope:** Bangla/BD components (Phase 6); templates and motion (Phase 9); tests beyond what §2 needs (Phase 12); site code.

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

### 4.3 ENHANCE-ARTUI §2 Packaging

#### 2. [LAUNCH] Packaging
1. **Name and version:** rename to `@tarunno/artui` (ArtUI is also the product and site name, at artui.tarunno.tech) at version 1.0.0. Peer dependency: `@tarunno/articon` (optional).
2. **Dependencies:** replace the vendored tarball with a `workspace:*` dependency, and make sure `npm pack` output resolves without the vendor folder.
3. **`package.json`:** add `repository`, `homepage`, `bugs`, real `keywords`, `publishConfig`, provenance and Changesets, as for Articon.
4. **Machine-readable docs for the website and the MCP server:**
   - **Command:** generate them with `npm run docs:json`.
   - **Output:** `dist/docs/<Name>.json` for every component and preset.
   - **Contents of each file:**
     - props from the TypeScript types (TS compiler API), including type, default and description;
     - anatomy/slots, states, keyboard model and ARIA pattern;
     - motion concept and reduced-motion behaviour, sound policy;
     - 1–3 usage examples as TSX strings;
     - dependencies (other ArtUI modules and the CSS family file).
   - **Rule:** aliases point to their target.
   - **CHANGED:** the manifest has no alias-target field; derive targets from `export const Alias = Target` in `src/` (e.g. `ImageGallery = MasonryGallery`, `CheckoutStepper = Stepper`, `FAQAccordion = Accordion`) and write `dist/docs/aliases.json` `{ alias: target }` (274 entries). CI fails if any alias has no target.
   - **CHANGED:** TypeScript is `^7.0.2` in the zip; if the TS compiler API used for props extraction differs in 7.x, pin `typescript@5.9` as a devDependency of the docs script only (DIGEST-FIX-2) and record it in `PROGRESS.md`.
5. **Copy-paste source** (for users who don't want a dependency) — `npm run registry:copy` writes `dist/registry/r/<name>.json`:
   - **Contents:** the component's source file(s), the CSS it needs, and its import graph inside ArtUI.
   - **Format:** a JSON shape compatible with the **shadcn registry item schema** (`name`, `type`, `files[{path, content, type}]`, `dependencies`, `registryDependencies`, `cssVars`), so `npx shadcn add https://<site>/r/<name>.json` installs it.
   - **Verify against the current published schema before finalising.**
   - **Test:** one generated item installs into a clean Vite and a clean Next.js app in CI.
   - **CHANGED:** the site serves these files at `https://artui.tarunno.tech/r/{name}.json` (specs S-08, S-34, S-41); the install string shown is `npx shadcn@latest add https://artui.tarunno.tech/r/{name}.json`. File names use the registry name; the site also accepts the kebab-case slug (PX-059).

### 4.4 ENHANCE-ARTUI §7 Palettes package

#### 7. [LAUNCH] Palettes package
- **Package:** move `palettes.json`, `palettes.css` and `COLOR-PALETTES-AI-INSTRUCTIONS.md` into `packages/palettes` (`@tarunno/artui-palettes`), and add a licence file (MIT unless Hisan picks CC0).
- **Generated exports** for each palette: Tailwind v4 `@theme` CSS; shadcn-style CSS variables (`--background`, `--foreground`, `--primary`…); W3C Design Tokens JSON; an ArtUI `ThemeConfig` snippet.
- **Test:** ArtUI's built-in `PALETTES` and the package JSON must never drift.
- **CHANGED:** package name `@tarunno/artui-palettes` 1.0.0; exports written to `packages/palettes/dist/{tailwind,shadcn,tokens,themeconfig}/{slug}.{css,json,ts}` plus `dist/all.*`; licence MIT unless Hisan answers ⟦ASK: palettes_licence⟧ with CC0. The registry copies these into `palettes/index.json` `exports{}` (S-34).

### 4.5 S-34 Registry schema

#### S-34 Registry schema (`packages/registry/out/` → `/data/registry/`)
**ADR:** 08 · Generated by `pnpm registry:build`; validated by JSON Schemas in `packages/registry/schema/*.schema.json` (CI fails on any violation).
```text
meta.json
  { "registryVersion": "1.0.0+3fa9c2d1",
    "generatedAt": "2026-12-22T10:00:00Z",
    "packages": { "@tarunno/articon": "1.0.0", "@tarunno/artui": "1.0.0",
                  "@tarunno/artui-palettes": "1.0.0", "@tarunno/artui-cli": "1.0.0",
                  "@tarunno/artui-mcp": "1.0.0" },
    "counts": { "icons": 617, "iconCategories": 24, "components": 665, "aliases": 274,
                "palettes": 68, "templates": 14 },
    "files": { "icons": "icons/index.json", "components": "components/index.json",
               "palettes": "palettes/index.json", "templates": "templates/index.json",
               "search": "search/all.json", "draw": "draw/features.bin" } }
icons/index.json        [ { name, displayName, component, categories[], aliases[], family, tags[], keywordsBn[],
                            description, motionSummary, variants[], defaultTrigger, durationMs,
                            animatedParts[], soundVoices[], a11y{decorativeByDefault, suggestedLabel},
                            usedInTemplates[] } ]
icons/{name}.json       index record + svg{ outline, solid, duotone, tonal, glass } (strings)
components/index.json   [ { name, kind: "component"|"preset", category, categorySlug, family, status,
                            description, states[], presetOf?, aliasOf? (only in aliases.json), docs: bool } ]
components/{name}.json  index record + docs (from dist/docs/{Name}.json: props[], anatomy[], keyboard[],
                            aria, motion, sound, examples[]) + install{ package, import, css, shadcn, cli }
components/aliases.json { "<alias>": "<target>" }  (274)
palettes/index.json     palettes.json records + group slug + exports{ css, tailwind, shadcn, tokens, themeconfig }
templates/index.json    [ { slug, name, description, tags[], recommendedPalettes[], stylePack, sections[],
                            componentsUsed[], iconsUsed[], screenshots{ desktop, phone }, qa: "pass"|"fail" } ]
search/all.json         { v: 1, docs: [ { t: "i"|"c"|"p"|"t"|"g", id, n, k: [keywords], bn: [keywords], cat: [..] } ] }
search/icons.json       Articon dist-data/search-index.json (copied)
draw/features.bin       binary, see S-35.3; draw/names.json [ names in feature order ]
svg/{name}-{variant}.svg one static SVG per icon × variant (617 × 5), byte-equal to the package files; used by downloads and JSON-LD `contentUrl`
r/{name}.json           shadcn registry item (from ArtUI dist/registry/r) — served at /r/{name}.json
llms/                   sources for /llms.txt and /llms-full.txt (S-42)
```
`registryVersion = siteSemver + "+" + first8(sha256 of the sorted concatenation of every file in out/ except meta.json)`. Same input → same version (deterministic: sorted keys, no timestamps inside hashed files; `generatedAt` lives only in `meta.json`).


**Acceptance:** AC-S34-1 every file in `out/` validates against its JSON Schema in CI. AC-S34-2 two builds from the same commit give the same `registryVersion`. AC-S34-3 `meta.json` counts equal the counts in the source manifests (617 icons, 68 palettes, ≥ 14 templates).

### 4.6 S-41 Install strings

#### S-41 Integrations — exact install strings (shared constants `packages/registry/src/install.ts`)
Verify each in Phase 0 and record "verified {date}" in `PROGRESS.md`; unverified tabs stay hidden (S-17).
- **Remote URL:** `https://artui.tarunno.tech/mcp`
- **Claude Code (remote):** `claude mcp add --transport http artui https://artui.tarunno.tech/mcp`
- **Claude Code (plugin + skill):** `/plugin marketplace add {github_repo}` then `/plugin install artui@artui` — plugin in `integrations/claude-code/` with `.claude-plugin/marketplace.json`, `plugins/artui/.claude-plugin/plugin.json`, `.mcp.json` (remote server), `skills/artui/SKILL.md` (when to use ArtUI, tool order: design_rules → search → get) ⟦ASK: github_repo⟧.
- **Cursor deeplink:** `cursor://anysphere.cursor-deeplink/mcp/install?name=artui&config={base64(JSON.stringify({"url":"https://artui.tarunno.tech/mcp"}))}`; fallback `mcp.json`: `{ "mcpServers": { "artui": { "url": "https://artui.tarunno.tech/mcp" } } }`.
- **Codex:** `codex mcp add artui --url https://artui.tarunno.tech/mcp`; config: `[mcp_servers.artui]\nurl = "https://artui.tarunno.tech/mcp"`; local: `codex mcp add artui -- npx -y @tarunno/artui-mcp`.
- **VS Code:** format verified in Phase 0 (deeplink or `.vscode/mcp.json` `{ "servers": { "artui": { "type": "http", "url": "https://artui.tarunno.tech/mcp" } } }`) — shown only after verification.
- **Claude Desktop:** extension or config format verified in Phase 0 — shown only after verification; otherwise covered by "Other clients".
- **Other clients (generic):** `{ "mcpServers": { "artui": { "url": "https://artui.tarunno.tech/mcp" } } }`; stdio: `{ "mcpServers": { "artui": { "command": "npx", "args": ["-y", "@tarunno/artui-mcp"] } } }`.
- **Local (npx):** `npx -y @tarunno/artui-mcp`
- **shadcn:** `npx shadcn@latest add https://artui.tarunno.tech/r/{name}.json`
- **CLI:** `npx @tarunno/artui-cli add {name}` · `npx @tarunno/artui-cli create {slug} --target {target}`
- **MCP directories** (listing, Phase 14): official MCP registry (namespace ⟦ASK: mcp_registry_namespace⟧), Smithery, Glama, PulseMCP, mcp.so — each listing uses only the facts on `/agents`.


**Acceptance:** AC-S41-1 each install string on `/agents` comes from `install.ts`, and the page and README are checked against it in CI. AC-S41-2 each tab shown has a "verified {date}" line in `PROGRESS.md`. AC-S41-3 the Cursor deeplink decodes to the exact JSON above.

## 5. Tasks (ordered)
- **T1** — ENHANCE-ARTUI §2.1–2.3: package metadata, `workspace:*` dependency (already renamed in Phase 0), Changesets entry for 1.0.0.
- **T2** — §2.4 `docs:json`: one `dist/docs/<Name>.json` per component and preset (652), plus `dist/docs/aliases.json` with all 274 alias → target pairs derived from `export const Alias = Target` in `src/`. CI fails if any alias lacks a target or any manifest item lacks a docs file.
- **T3** — §2.5 `registry:copy`: `dist/registry/r/<name>.json` in the shadcn registry item shape; check the current published shadcn schema first and record the version in `PROGRESS.md`; install one item into a clean Vite app and a clean Next.js app in CI (`qa/registry-install/`).
- **T4** — §7 palettes: package `@tarunno/artui-palettes` (exports `palettes.json`, `palettes.css`, per-palette CSS if §7 asks), licence per ⟦ASK: palettes_licence⟧ (interim MIT), README.
- **T5** — Write `dist/docs/index.json` summary (name, kind, category, family, status) so SITE needs one fetch for the index.
- **T6** — Open the M1 PR by Day 2 17:00.

## 6. Claude in Chrome tasks
- No Claude in Chrome work in this phase beyond opening your own preview URL.
- Safety: Hisan signs in himself. Never type passwords, card numbers or 2FA codes.
  No payments, purchases, DNS changes, publishing, posting, account-setting changes
  or deletions without Hisan's explicit OK in chat. Never paste secrets into chat
  or tracked files.
- Captures go to `qa/out/<date>/<phase>/` (gitignored); report paths, not images, in chat.

## 7. Human checkpoints
- None required; Hisan merges at M1.

## 8. Acceptance criteria & Definition of Done
- [ ] `ls dist/docs/*.json | wc -l` ≥ 652 + `aliases.json` + `index.json`; every manifest item has a docs file (CI).
- [ ] `aliases.json` has 274 entries and includes `ImageGallery → MasonryGallery`, `CheckoutStepper → Stepper`, `FAQAccordion → Accordion`.
- [ ] A sample of 10 docs files has props with types and defaults extracted from TypeScript (not hand-typed).
- [ ] `npx shadcn@latest add file://…/r/button.json` (or the CI equivalent) installs into clean Vite and Next.js apps and they build.
- [ ] `npm pack --dry-run` for both packages lists only intended files; Changesets entries set 1.0.0.
- [ ] ENHANCE-ARTUI §9 items for §2 and §7 ticked; CI green.

## 9. Verify
```bash
pnpm --filter @tarunno/artui build
pnpm --filter @tarunno/artui docs:json && pnpm --filter @tarunno/artui registry:copy
pnpm --filter @tarunno/artui test
node -e "const a=require('./packages/artui/dist/docs/aliases.json');console.log(Object.keys(a).length)"
cd packages/artui && npm pack --dry-run
```

## 10. Commit & deploy
- Worktree: `../artui-artui` on branch `track/artui` (created in Phase 0: `git worktree add ../artui-artui -b track/artui`); rebase on `main` after each merge point.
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
