# PHASE 12 — ArtUI tests, RTL and cross-browser (track: ARTUI · day 6 of 7 · time box 10 h)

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
**Track dependencies for this phase.** M3 merged. Fixes must merge before the Day 6 12:00 cut-off; later fixes ship as 1.1.x.

## 1. Read first
- `CLAUDE.md`, `AGENTS.md`
- `ENHANCE-ARTUI-v1.1.md` §6, §9 (embedded)
- `specs.md` S-38 (embedded)

## 2. Preconditions
- `track/artui` rebased on `main` after M3; tests green.
- If any check fails: stop and report (do not work around it).

## 3. Goal & scope
**Goal:** The behaviour, accessibility, RTL and cross-browser tests users will feel, and ArtUI at its v1.1 Definition of done.
**In scope:** ENHANCE-ARTUI §6 and §9.
**Out of scope:** New components; site code.

## 4. Embedded specs (copied here, not just referenced)
_Copied verbatim from the approved files on 15 Dec 2026. If the repo copy differs later, the repo copy wins and you report the difference._

### 4.1 ENHANCE-ARTUI §6 Tests

#### 6. [LAUNCH] Tests where users will feel it
- **Behaviour tests** (keyboard, ARIA, controlled/uncontrolled, focus restore) for the **60 components the website and templates use most** — at least: Button, IconButton, TextField, Textarea, Select, Combobox, Checkbox, RadioGroup, Switch, Slider, Tabs, Accordion, Dialog, AlertDialog, Drawer, BottomSheet, DropdownMenu, ContextMenu, Popover, Tooltip, Toast, SiteHeader, MegaMenu, MobileNavigationDrawer, BottomNavigationBar, Sidebar, CollapsibleSidebar, Breadcrumbs, Pagination, Stepper, CommandPalette, Carousel, ImageGallery, Lightbox, DataTable, DatePicker, FileDropzone, ProductCard, ProductVariantPicker, CartDrawer, CheckoutStepper, PricingCard, Hero, FAQAccordion, SiteFooter, ThemeSwitcher, ModeSwitcher, PalettePicker, plus the §3 components.
- **Status report:** update the registry statuses (`tested`/`documented`) from real results.
- **CHANGED (name fixes, DIGEST-FIX-1):** five names in the list above are not registry components. Test instead: `Dialog` → **`ConfirmDialog`** (and `AlertDialog`, a preset, through its base); `ThemeSwitcher` → **`ThemePicker`**; `ModeSwitcher` → **`SegmentedControl`** used as light/dark/system switch; `PalettePicker` → the **`PalettePicker` export in `src/components/extras.tsx`** (tested as an export, not a registry item); `ImageGallery` → **`MasonryGallery`** (its target); `CheckoutStepper` and `FAQAccordion` are aliases of `Stepper` and `Accordion` (already listed), so add **`CopyButton`** and **`CodeBlock`** (the site's most-used pieces) to keep the count at ≥ 60 distinct components. Presets (`AlertDialog`, `MobileNavigationDrawer`, `CollapsibleSidebar`) count through their base component plus a preset-props test.
- **CHANGED:** if Day 6 runs short, cut list C-10 allows 60 → 30 behaviour tests only with an Auditor note and a PROXY entry in `decisions-log.md`; a11y (axe) and the §3 component tests are never cut.
- **RTL pass:** render every gallery route with `dir="rtl"`. Fix indicators, drawers, carousels and steppers that assume left-to-right (use logical properties). Add an RTL axe and screenshot sample.
- **Cross-browser:** a Playwright smoke over all routes in **WebKit and Firefox** (no errors, no horizontal overflow at 320 px). Port the Python QA scripts to Node where that is simpler for CI.
- **Manual (Hisan):** generate `qa/MANUAL-SR-CHECKLIST.md` — a 30-minute VoiceOver/TalkBack script for 10 key flows. Claude cannot do this part.

### 4.2 ENHANCE-ARTUI §9 Definition of done

#### 9. Definition of done (v1.1 launch scope)
- [ ] §2–§7 complete; typecheck, lint, vitest and axe all green; WebKit, Firefox and RTL samples green.
- [ ] `dist/docs/*.json` and `dist/registry/r/*.json` generated for every component and preset; one item installs via `npx shadcn add` in CI.
- [ ] ≥14 templates (8 upgraded + ≥6 new), each exportable as a standalone starter.
- [ ] Hisan approved the BD-components sheet and the templates sheet.
- [ ] `docs/COVERAGE.md` and `CHANGELOG.md` (1.0.0) updated honestly.

**Report back:** done / not done / deviations / new coverage numbers / bundle-size table / sheet links.
**CHANGED:** report back in the fixed format of your phase prompt §11 and update `PROGRESS.md`; new questions go to `OPEN-QUESTIONS.md`.

### 4.3 S-38 Non-functional requirements

#### S-38 Non-functional requirements
**Performance (mid-range Android, 4G — Lighthouse "mobile" + WebPageTest Moto G Power class):** LCP ≤ 2.0 s · INP ≤ 200 ms · CLS ≤ 0.05 · JS ≤ 120 KB gzip per content page (home ≤ 120 KB after all islands, first-load ≤ 60 KB) · CSS ≤ 40 KB gzip per page · fonts ≤ 2 families preloaded (display + body Latin subsets, `font-display: swap`) · images WebP/AVIF with width/height · Lighthouse mobile ≥ 90 performance, 100 accessibility, ≥ 95 best practices, 100 SEO on Home, /icons, /icons/bell, /components/button, /templates/saas-landing ⟦MEASURE: lighthouse_mobile⟧ ⟦MEASURE: cwv⟧. CI budgets (Lighthouse CI) fail the build when exceeded by > 10 %.
**Availability:** static assets served by Cloudflare; Convex outage never breaks pages (PX-029); MCP availability = Workers availability; status link to Cloudflare/Convex status pages in the footer "Status".
**Browsers (tested by Playwright + Chrome QA):** Chrome/Edge last 2, Safari iOS 17+ and macOS last 2, Firefox last 2 and ESR, **Samsung Internet** last 2, **Facebook in-app browser** (Android WebView + iOS WKWebView: Chrome QA opens a shared link in each and checks Home, an icon page, Support). Progressive enhancement: View Transitions, scroll-driven animations, `navigator.share` optional.
**Accessibility:** WCAG 2.2 AA; axe 0 violations on every page type sample (CI over 40 URLs) and every template; keyboard-only path tested for search, icon copy, component install, draw text alternative, support tabs, hire form; manual screen-reader pass by Hisan ⟦ASK: sr_check⟧ with `qa/MANUAL-SR-CHECKLIST.md`.
**Motion & sound:** `prefers-reduced-motion` honoured everywhere + site toggle; no autoplaying sound; sound volume default 40 %; sound loudness normalised ⟦MEASURE: sound_loudness⟧.
**Security:** CSP via `_headers`: `default-src 'self'; script-src 'self' https://challenges.cloudflare.com https://static.cloudflareinsights.com; connect-src 'self' https://*.convex.cloud wss://*.convex.cloud https://cloudflareinsights.com; frame-src 'self' https://challenges.cloudflare.com; img-src 'self' data:; style-src 'self' 'unsafe-inline'; font-src 'self'; base-uri 'self'; form-action 'self'` (verify Convex hostnames in Phase 1); `X-Content-Type-Options: nosniff`; `Referrer-Policy: strict-origin-when-cross-origin`; `Permissions-Policy: camera=(), microphone=(), geolocation=()`; HSTS via Cloudflare.
**Data:** budgets per Convex (S-30) and Cloudflare free plan ⟦MEASURE: cf_limits⟧; cost target ৳0/month at launch.
**Maintainability:** TypeScript strict; one registry; ≤ 5 runtime dependencies in `apps/web` islands beyond React/ArtUI/Articon/Convex (Lenis, fflate); weekly maintenance routine (PX-021) in `CLAUDE.md`.


**Acceptance:** AC-S38-1 Lighthouse CI enforces the budgets on the 5 named URLs. AC-S38-2 axe reports 0 violations on the 40-URL sample. AC-S38-3 the Chrome QA report lists every browser above with pass or fail. AC-S38-4 response headers on `/` include the CSP and the 3 security headers.

### 4.4 design-reference.md §9 Chrome visual QA checklist (helper work)

#### 9. Chrome visual QA checklist (run by `chrome-qa` at 390×844 and 1440×900, plus reduced motion and dark)
For each of: `/`, `/icons`, `/icons/bell`, `/icons/category/bangladesh`, `/draw`, `/components`, `/components/button`, `/palettes`, `/palettes/dhaka-rickshaw-art`, `/templates`, `/templates/bd-cod-storefront`, `/theme-lab`, `/agents`, `/support`, `/bn`, `/bn/support`, `/hire`, `/404`:
1. No horizontal scroll at 390; nothing clipped; tap targets ≥ 44 px.
2. H1 visible without scrolling; LCP element is text or a sized image.
3. Focus ring visible on every interactive element by keyboard (Tab through the first 15 stops).
4. Dark mode: no element keeps a light-mode colour; images/screenshots switch where a dark version exists.
5. Reduced motion (DevTools emulation + site toggle): no movement except ≤ 150 ms fades; marquee static; hero icons at end pose.
6. Bangla text: no broken conjuncts, line-height comfortable, no Latin fallback glyphs in headings (compare with Hind Siliguri / Noto Serif Bengali samples).
7. Shuffle 6 palettes on `/`: text and buttons stay readable; screenshot each.
8. Copy buttons: clipboard gets the exact string from S-41 / S-05; toast appears and is announced.
9. Support page: three tabs equal width; crypto tab one tap away; address shows first/last 6 bold; network warning visible before the address.
10. Compare against the previous release's screenshots; list visual diffs in the QA report (`qa/out/` — never deployed).
Report format: `qa/out/{date}/report.md` with pass/fail per URL × check and screenshot paths.

## 5. Tasks (ordered)
- **T1** — Write the §6 behaviour tests with the name fixes in its CHANGED line (ConfirmDialog, ThemePicker, SegmentedControl, PalettePicker export, MasonryGallery, CopyButton, CodeBlock).
- **T2** — axe tests for every component family; RTL snapshot/behaviour tests as §6 lists; Playwright cross-browser (Chromium, Firefox, WebKit) for the listed components.
- **T3** — If the day runs short: C-10 (60 → 30 behaviour tests) only with an Auditor note and a PX entry in `decisions-log.md` (ask SITE to add it); a11y and §3 tests are never cut.
- **T4** — Fix bugs the tests find (in `packages/artui` only); every fix gets a test.
- **T5** — Tick §9 with evidence; Changesets ready for 1.0.0.

## 6. Claude in Chrome tasks
- Helper: run design-reference §9 checklist on 10 component pages of the live preview; file issues for SITE.
- Safety: Hisan signs in himself. Never type passwords, card numbers or 2FA codes.
  No payments, purchases, DNS changes, publishing, posting, account-setting changes
  or deletions without Hisan's explicit OK in chat. Never paste secrets into chat
  or tracked files.
- Captures go to `qa/out/<date>/<phase>/` (gitignored); report paths, not images, in chat.

## 7. Human checkpoints
- Approve C-10 if needed (one line in chat).

## 8. Acceptance criteria & Definition of Done
- [ ] §6 test list implemented (or C-10 recorded); axe tests 0 serious/critical; RTL tests pass; cross-browser suite passes in 3 engines.
- [ ] ENHANCE-ARTUI §9 fully ticked; CI green; PR merged before 12:00 Day 6.

## 9. Verify
```bash
pnpm --filter @tarunno/artui test
pnpm --filter @tarunno/artui exec playwright test
```

## 10. Commit & deploy
- Worktree: `../artui-artui` on branch `track/artui` (created in Phase 0: `git worktree add ../artui-artui -b track/artui`); rebase on `main` after each merge point.
- Commits: Conventional Commits (`feat(scope): …`, `fix(scope): …`, `test(scope): …`, `docs(scope): …`), small and frequent; add a Changeset for any published package change (`pnpm changeset`).
- PR: open a PR to `main` titled `PHASE <n>: <name>`; CI must be green; `spec-guardian` reviews the diff against the embedded specs; Hisan merges (or enables auto-merge for that PR).
- Deploy: none (package).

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
