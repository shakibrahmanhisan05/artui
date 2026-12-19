# PHASE 8 — Site agents page, MCP tools, CLI and draw to find (track: SITE · day 4–5 of 7 · time box 13 h)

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
**Track dependencies for this phase.** M1 and Phase 7. All 10 MCP tools read the same registry output as the site (version-drift rule).

## 1. Read first
- `CLAUDE.md`, `AGENTS.md`
- `specs.md` S-06, S-17, S-18, S-32, S-33, S-35.3, S-41, S-42 (embedded)
- `LEGAL-CHECKLIST.md` trademarks (names in plain text, disclaimer)

## 2. Preconditions
- `main` has Phase 7; remote `/mcp` with `search_icons` live since Phase 1.
- If any check fails: stop and report (do not work around it).

## 3. Goal & scope
**Goal:** Agents can install and use ArtUI everywhere: all 10 MCP tools remote and stdio, the CLI, the Claude Code plugin, `/agents` with exact install strings, docs, llms files, and draw-to-find.
**In scope:** S-06, S-17, S-18, S-32 (all tools), S-33, S-35.3, S-41, S-42; `integrations/claude-code`.
**Out of scope:** Benchmark page (Phase 13); publishing packages (Phase 14) — build and dry-run only.

## 4. Embedded specs (copied here, not just referenced)
_Copied verbatim from the approved files on 15 Dec 2026. If the repo copy differs later, the repo copy wins and you report the difference._

### 4.1 S-06 Draw to find

#### S-06 Draw to find `/draw`
**Stories:** US-08, US-09, US-10, US-11, US-54 · **Feature:** F2 · **ADR:** 06 · **Pipeline:** S-35.3
**Layout @1440:** H1 + one-line hint; two columns. Left: canvas 480×480 (CSS px; backing store × devicePixelRatio), toolbar below (Undo, Clear, stroke-width toggle Thin/Bold), "Share this sketch to improve matching" opt-in checkbox (unchecked) + "Send sketch" button (visible only when checked). Right: results grid 4×3 (top 12), each tile: icon at 48 px, name, similarity bar + percentage, link to detail; above results: "Searching by text instead?" input (text alternative, WCAG 2.5.7).
**@390:** canvas full width (square, max 358 px), toolbar sticky under it, results 3×4 below; text alternative input above the canvas.
**Input:** Pointer Events (mouse, touch, pen); `touch-action: none` on the canvas only; strokes stored as arrays of points (no pixels); undo = pop last stroke; clear = empty. Matching runs in a Web Worker on each stroke end and every 150 ms while drawing (throttled), with the latest request cancelling earlier ones. Debounce disabled under 3 points.
**Scores:** similarity `0–100%` = `round(100 × (1 − d / dMax))` where `d` is the combined distance (S-35.3) and `dMax` the 99th-percentile distance on the eval set; the bar is labelled "match" not "accuracy".
**Offline:** the service worker (`/sw.js`, scope `/draw`) precaches the page, the worker script, `draw/features.bin` and `draw/names.json` keyed by `registryVersion`; after first load the page works without network.
**Privacy:** sketches never leave the device unless the person ticks the opt-in and presses "Send sketch" (Turnstile + mutation `sketches.submit`, S-31).
**Accessibility:** canvas has `role="img"` with `aria-label` `draw.canvas.label`; results list is an `aria-live="polite"` region announcing "{n} matches, top: {name}"; the text alternative gives full function without drawing; Undo `⌘Z`/`Ctrl Z`, Clear `Shift+Delete`.

| key | en | bn |
|---|---|---|
| draw.h1 | Draw an icon to find it | আইকন এঁকে খুঁজে নিন |
| draw.hint | Sketch roughly — a few lines are enough. Matches update while you draw. | মোটামুটি আঁকুন — কয়েকটা রেখাই যথেষ্ট। আঁকার সঙ্গে সঙ্গে মিল বদলাবে। |
| draw.canvas.label | Drawing area. Draw with mouse, finger or stylus. | আঁকার জায়গা। মাউস, আঙুল বা স্টাইলাস দিয়ে আঁকুন। |
| draw.undo | Undo | আগের ধাপে |
| draw.clear | Clear | মুছুন |
| draw.stroke.thin | Thin | পাতলা |
| draw.stroke.bold | Bold | মোটা |
| draw.text.label | Searching by text instead? | লিখে খুঁজবেন? |
| draw.results.title | Best matches | সবচেয়ে কাছের মিল |
| draw.results.match | {pct}% match | {pct}% মিল |
| draw.empty | Start drawing — your matches will appear here. | আঁকা শুরু করুন — মিলগুলো এখানে দেখাবে। |
| draw.weak | These are loose matches. Add a detail, or search by name. | মিলগুলো খুব কাছের নয়। আরেকটু আঁকুন, অথবা নাম দিয়ে খুঁজুন। |
| draw.none | None of these? | এগুলোর কোনোটা নয়? |
| draw.request | Request this icon | এই আইকনটি চান |
| draw.loading | Loading shapes… | আকারগুলো লোড হচ্ছে… |
| draw.error.features | Shapes couldn't load. Check your connection and reload — or search by text above. | আকারগুলো লোড হয়নি। ইন্টারনেট দেখে রিলোড করুন — অথবা ওপরে লিখে খুঁজুন। |
| draw.error.worker | Your browser blocked the matching engine. Search by text above instead. | আপনার ব্রাউজার ম্যাচিং ইঞ্জিন চালাতে দেয়নি। ওপরে লিখে খুঁজুন। |
| draw.offline.ready | Ready offline. Drawing works without internet now. | অফলাইনে তৈরি। এখন ইন্টারনেট ছাড়াও আঁকা চলবে। |
| draw.share.optin | Share this sketch to improve matching (it's stored without your name) | ম্যাচিং উন্নত করতে এই আঁকাটি শেয়ার করুন (আপনার নাম ছাড়া রাখা হবে) |
| draw.share.send | Send sketch | আঁকাটি পাঠান |
| draw.share.done | Thanks — sketch received. | ধন্যবাদ — আঁকাটি পেয়েছি। |
| draw.share.empty | Draw something first, then send it. | আগে কিছু আঁকুন, তারপর পাঠান। |

**States:** loading — `draw.loading` over results until features arrive (target ≤ 1 s on 4G) ⟦MEASURE: draw_features_size⟧. empty — `draw.empty`. error — `draw.error.features` / `draw.error.worker`. success — results + live announcement; if the best score < 35%, show `draw.weak` above results. offline — after first load, toast `draw.offline.ready` once; share button disabled with `forms.offline`. reduced-motion — result tiles appear without fade; icons static. sound-on — `select` cue when results first appear per drawing (not per update).
**Performance:** match latency p95 ≤ 200 ms on a mid-range Android ⟦MEASURE: draw_latency_p95⟧; main-thread work per update ≤ 16 ms ⟦MEASURE: draw_main_thread⟧.
**Acceptance:** AC-S06-1 drawing a circle with a vertical line through it returns at least one icon from the `clock`/`circle`/`target` family in top 12. AC-S06-2 eval script reports top-5 accuracy on Hisan's 50-sketch set ⟦MEASURE: draw_top5⟧ and the number is printed on `/docs/icons#draw` with the date. AC-S06-3 airplane mode after first visit: drawing still returns results. AC-S06-4 no network request contains stroke data unless "Send sketch" was pressed. AC-S06-5 text alternative returns the same icons as global search.

### 4.2 S-17 Agents

#### S-17 Agents `/agents`
**Stories:** US-23, US-24, US-25, US-26, US-27, US-28, US-51 · **Feature:** F7 · **Spec:** S-32 (server), S-41 (install formats)
**Layout @1440:** H1, intro, **Endpoint card** (remote URL `https://artui.tarunno.tech/mcp` + Copy; "No key. Read-only. Rate-limited."; registry version), **Client tabs** (`Tabs`, order: Claude Code · Cursor · Codex · VS Code · Claude Desktop · Other clients · Local (npx)); each tab: steps (≤ 3), command/code block + Copy, deeplink button where one exists (Cursor), "Check it works" step with a first prompt to try, fallback JSON. **Tools list** (10 tools with one-line descriptions, input names, example call). **Example prompts** (5). **Agent skill & plugin** (Claude Code marketplace commands). **llms.txt** links. **Limits & privacy** (rate limits, counts only, no prompts stored). **Disclaimer** (`common.disclaimer.vendors`, plus "Client names are used to show compatibility only.").
**@390:** client tabs become a `Select`; code blocks scroll horizontally with a visible scrollbar; Copy buttons stay visible.
Tabs whose install format was **not** verified in Phase 0 (VS Code, Claude Desktop — ADR/PRD) are hidden; their users see "Other clients" (C-11).

| key | en | bn |
|---|---|---|
| agents.h1 | Add ArtUI to your AI agent | আপনার AI এজেন্টে ArtUI যোগ করুন |
| agents.intro | Give Claude Code, Cursor, Codex or any MCP client direct access to every icon, component, palette and template. No key, no sign-up. | Claude Code, Cursor, Codex বা যেকোনো MCP ক্লায়েন্টকে সব আইকন, কম্পোনেন্ট, প্যালেট আর টেমপ্লেটে সরাসরি অ্যাক্সেস দিন। কোনো কী নেই, সাইন-আপ নেই। |
| agents.endpoint | Remote MCP endpoint | রিমোট MCP এন্ডপয়েন্ট |
| agents.endpoint.note | No key. Read-only. Rate-limited. Registry {registryVersion}. | কোনো কী নেই। শুধু পড়া যায়। রেট-লিমিটেড। রেজিস্ট্রি {registryVersion}। |
| agents.tab.claudecode | Claude Code | Claude Code |
| agents.tab.cursor | Cursor | Cursor |
| agents.tab.codex | Codex | Codex |
| agents.tab.vscode | VS Code | VS Code |
| agents.tab.desktop | Claude Desktop | Claude Desktop |
| agents.tab.other | Other clients | অন্যান্য ক্লায়েন্ট |
| agents.tab.local | Local (npx) | লোকাল (npx) |
| agents.cursor.button | Add to Cursor | Cursor-এ যোগ করুন |
| agents.cursor.fallback | If the button doesn't open Cursor, paste this into your mcp.json: | বাটনে Cursor না খুললে এটি আপনার mcp.json-এ পেস্ট করুন: |
| agents.check | Check it works | কাজ করছে কিনা দেখুন |
| agents.check.prompt | Ask your agent: "Use ArtUI to find a bell icon and show me the React code." | আপনার এজেন্টকে বলুন: "ArtUI দিয়ে একটা বেল আইকন খুঁজে React কোড দেখাও।" |
| agents.tools | What your agent can do | আপনার এজেন্ট যা করতে পারে |
| agents.examples | Try these prompts | এই প্রম্পটগুলো চেষ্টা করুন |
| agents.ex1 | Build a pricing section with ArtUI components in the cloud-dancer-persimmon palette. | cloud-dancer-persimmon প্যালেটে ArtUI কম্পোনেন্ট দিয়ে একটা প্রাইসিং সেকশন বানাও। |
| agents.ex2 | Find icons for a food-delivery app's bottom navigation. | একটি ফুড-ডেলিভারি অ্যাপের নিচের নেভিগেশনের জন্য আইকন খুঁজে দাও। |
| agents.ex3 | Start my site from the ArtUI "saas-landing" template with Astro. | Astro দিয়ে ArtUI-এর "saas-landing" টেমপ্লেট থেকে আমার সাইট শুরু করো। |
| agents.ex4 | Build a theme: editorial style, calm motion, a Bangladesh palette, dark mode. | একটা থিম বানাও: editorial স্টাইল, calm মোশন, একটি বাংলাদেশ প্যালেট, ডার্ক মোড। |
| agents.ex5 | Before you design this page, read ArtUI's design rules. | এই পাতা ডিজাইন করার আগে ArtUI-এর ডিজাইন নিয়মগুলো পড়ো। |
| agents.plugin | Claude Code plugin and skill | Claude Code প্লাগইন ও স্কিল |
| agents.llms | AI-readable docs | AI-পাঠযোগ্য ডক |
| agents.limits | Limits and privacy | সীমা ও গোপনীয়তা |
| agents.limits.body | Each IP can make {perMinute} calls a minute. We count tool calls by tool name only — never your prompts, code or IP address. | প্রতিটি IP মিনিটে {perMinute}টি কল করতে পারে। আমরা শুধু টুলের নাম ধরে কল গুনি — আপনার প্রম্পট, কোড বা IP কখনো রাখি না। |
| agents.compat | Client names show compatibility only; ArtUI isn't endorsed by these companies. | ক্লায়েন্টের নাম শুধু সামঞ্জস্য বোঝাতে; এই কোম্পানিগুলো ArtUI-কে অনুমোদন দেয়নি। |

**States:** loading — static. empty — n/a. error — Cursor deeplink not handled (no blur within 2 s) → show `agents.cursor.fallback` expanded. success — copy toasts; `install_copy` event with `client` label (S-39). offline — page works; copy works. reduced-motion — n/a. sound-on — n/a.
**Acceptance:** AC-S17-1 each command, pasted in its client, adds the server and `search_icons` answers within the install time goal ⟦MEASURE: mcp_install_time⟧ (Phase 8 Chrome/terminal checks). AC-S17-2 hidden tabs stay hidden until their Phase 0 verification line in `PROGRESS.md` says "verified". AC-S17-3 `{perMinute}` comes from the same constant the Worker uses.

### 4.3 S-18 Docs

#### S-18 Docs `/docs`, `/docs/[slug]`
**Stories:** US-45, US-50 · **Features:** F17, F25
MDX pages in `apps/web/src/content/docs/`. Layout @1440: left nav (9 pages), content max 720 px, right "On this page" TOC (h2/h3); @390: nav in a `Select` at top, TOC hidden. Code blocks with Copy. Each page ends with "Edit this page on GitHub" (link to the file on `main`).
Pages and required content:
- `getting-started` — what ArtUI is, three ways to use it (copy, install, agent), 5-minute React quick start (Vite), Astro and Next.js notes.
- `icons` — Articon API (React props, `@tarunno/articon/dom`, web component, static SVGs), variants, animation triggers, sound, accessibility, search API (`searchIcons`), draw-to-find method and its measured accuracy with date (`#draw`).
- `components` — install, CSS family files, ThemeProvider, presets vs aliases, status meanings.
- `theming` — ThemeConfig fields, style packs, motion personalities, density, sound policies, Bengali typography.
- `palettes` — package usage, export formats, licence.
- `templates` — CLI create, targets, folder layout after create.
- `mcp` — server URL, transport, tools with schemas (S-32), limits, local server, troubleshooting (5 common errors).
- `cli` — every command (S-33), flags, exit codes.
- `contributing` — repo layout, how to add an icon or component, tests, Changesets, code of conduct link.

| key | en | bn |
|---|---|---|
| docs.h1 | Docs | ডকুমেন্টেশন |
| docs.onpage | On this page | এই পাতায় |
| docs.edit | Edit this page on GitHub | GitHub-এ এই পাতা সম্পাদনা করুন |
| docs.prev | Previous | আগের |
| docs.next | Next | পরের |

**States:** static; offline works if cached; reduced-motion n/a. **Acceptance:** AC-S18-1 every code sample in docs compiles in a CI "docs snippets" test (tsc over extracted blocks tagged `tsx check`). AC-S18-2 no broken internal links (link checker in CI).

### 4.4 S-32 MCP server

#### S-32 MCP server (`apps/edge` remote + `packages/mcp-stdio` local; handlers in `packages/mcp-core`)
**ADR:** 07 · **Stories:** US-23–28, US-51 · **Feature:** F7
**Server info:** `name: "artui"`, `version: registryVersion` (e.g. `1.0.0+3fa9c2d1`), `instructions`: "Read-only access to ArtUI: Articon icons, ArtUI components, palettes and templates. Call design_rules before designing a page. Every result includes the registry version and a link to the docs page."
**Transport (remote):** Streamable HTTP at `POST /mcp` (JSON-RPC), stateless — no `Mcp-Session-Id`; `GET /mcp` returns 405 with `Allow: POST` unless the SDK requires SSE for GET (then 405 is still acceptable per spec for servers that don't offer it — verify); `OPTIONS` CORS preflight: `Access-Control-Allow-Origin: *`, methods POST, headers `content-type, mcp-protocol-version, accept`. Body limit 64 KB → 413 JSON-RPC error `-32600`.
**Local:** `npx -y @tarunno/artui-mcp` (stdio), bundles the same registry snapshot as the published version; `--registry <url|path>` flag to point at a newer snapshot.
**Common result shape:** every tool returns `content: [{ type: "text", text: <JSON string> }]` and `structuredContent` with the same object, which always includes `registryVersion` and, per item, `url` (site page). Tools declare `annotations: { readOnlyHint: true, openWorldHint: false }`.
**Errors:** invalid arguments → JSON-RPC `-32602` with message `Invalid arguments: <field> <rule>`; unknown name → tool result `isError: true`, text `No {kind} named "{name}". Try search_{kind}s with "{name}".` plus up to 5 suggestions; rate limited (remote only) → HTTP 429 with `Retry-After: 60` and JSON-RPC error `-32000` message `Rate limit reached (60 calls/min). Wait a minute, or run the local server: npx -y @tarunno/artui-mcp` (PX-012); internal → `-32603` `Internal error; retry later or use the local server.`
**Limits (PX-011):** Workers Rate Limiting binding: 60 calls/min per `CF-Connecting-IP` (constant `MCP_RATE_PER_MIN = 60`, shared with S-17 copy); WAF rule: 300 requests/10 s per IP on `/mcp` (block 60 s); Cache API: responses cached 1 h keyed by `sha256(tool + canonicalJSON(args) + registryVersion)`; output caps per tool below. Usage: in-memory per-isolate tool counts flushed to Convex `mcp-stats` every 60 s (`ctx.waitUntil`); no arguments, prompts or IPs are stored.

| Tool | Input schema (JSON Schema, `additionalProperties: false`) | Output (`structuredContent`) | Caps |
|---|---|---|---|
| `search_icons` | `{ query: string(1–80), limit?: int 1–50 = 12, category?: enum(24 slugs) }` | `{ registryVersion, results: [{ name, displayName, categories[], tags[], score, url }] }` | 50 results |
| `get_icon` | `{ name: string, variant?: "outline"\|"solid"\|"duotone"\|"tonal"\|"glass" = "outline", format?: "react"\|"svg"\|"html"\|"vue"\|"agent" = "react" }` | `{ registryVersion, name, displayName, variant, format, code, install: "npm i @tarunno/articon", motion: { trigger, durationMs, animatedParts[] }, a11y: { decorativeByDefault, suggestedLabel }, url }` | code ≤ 20 KB |
| `search_components` | `{ query: string(1–80), limit?: int 1–50 = 12, category?: enum(18 slugs), kind?: "component"\|"preset"\|"any" = "any" }` | `{ registryVersion, results: [{ name, kind, category, status, description, score, url }] }` | 50 |
| `get_component` | `{ name: string, format?: "import"\|"source" = "import" }` | import: `{ registryVersion, name, kind, status, install, import, css, props[], states[], keyboard[], aria, motion, url }`; source: same + `files: [{ path, content }]`, `dependencies[]` | source ≤ 200 KB, else `isError` with "Too large; use the CLI: npx @tarunno/artui-cli add {name}" |
| `list_palettes` | `{ group?: enum(7 slugs), mode?: "light"\|"dark" }` | `{ registryVersion, palettes: [{ slug, name, group, mode, bestFor, colors: { bg, primary, accent }, contrastTextOnBg, url }] }` | 68 |
| `get_palette` | `{ slug: string, format?: "css"\|"tailwind"\|"shadcn"\|"tokens"\|"themeconfig"\|"json" = "css" }` | `{ registryVersion, slug, name, mode, format, code, contrast, typePairing, url }` | — |
| `list_templates` | `{ tag?: string }` | `{ registryVersion, templates: [{ slug, name, description, stylePack, recommendedPalettes[], sections[], url }] }` | — |
| `get_template` | `{ slug: string, target?: "astro"\|"next"\|"vite" = "vite" }` | `{ registryVersion, slug, target, command: "npx @tarunno/artui-cli create {slug} --target {target}", componentsUsed[], iconsUsed[], sections[], url }` | — |
| `build_theme` | `{ palette: string, stylePack?: enum(15) = "clean-minimal", motion?: enum(8) = "calm", intensity?: "subtle"\|"standard"\|"expressive" = "standard", mode?: "light"\|"dark" = palette mode, density?: "compact"\|"comfortable"\|"spacious" = "comfortable" }` | `{ registryVersion, themeConfig, css, tailwind, contrastWarnings[], url: "/theme-lab?t=…" }` | — |
| `design_rules` | `{ topic?: "all"\|"color"\|"type"\|"motion"\|"layout"\|"accessibility"\|"bangla" = "all" }` | `{ registryVersion, rules: [{ id, rule, why }] }` — from `COLOR-PALETTES-AI-INSTRUCTIONS.md` anti-slop bans + ArtUI composition guidance + Bangla typography rules | ≤ 30 KB |

**Acceptance:** AC-S32-1 MCP Inspector lists 10 tools with these schemas against both transports. AC-S32-2 `search_icons {query:"bell"}` returns `bell` first, remote and local identical (CI contract test over 30 queries, PX-022). AC-S32-3 61st call in a minute from one IP gets 429 with the exact message. AC-S32-4 p95 latency for cached calls ≤ 100 ms at the edge ⟦MEASURE: search_latency⟧. AC-S32-5 no request body is logged.

### 4.5 S-33 CLI

#### S-33 CLI `@tarunno/artui-cli` (bin `artui`)
**Stories:** US-50, US-21, US-13 · **Features:** F6, F25 · Node ≥ 20. Reads `https://artui.tarunno.tech/data/registry/meta.json` (pins the registry version it used in `artui.json`); `--registry <url|path>` overrides; works offline from cache `~/.cache/artui/<registryVersion>/`.

| Command | What it does | Flags | Exit codes |
|---|---|---|---|
| `artui init` | Detects framework (astro/next/vite by config files), writes `artui.json` `{ registryVersion, componentsDir: "src/components/artui", palette, stylePack }`, installs `@tarunno/artui @tarunno/articon` with the detected package manager (asks first: "Install 2 packages with {pm}? (Y/n)") | `--yes`, `--pm npm\|pnpm\|yarn\|bun`, `--palette <slug>` | 0 ok, 1 error, 2 user cancelled |
| `artui add <name...>` | Copies source files of each component (from `/r/{name}.json`) into `componentsDir`, resolves registry dependencies, prints import lines; aliases resolve to targets | `--overwrite`, `--dry-run`, `--dir <path>` | 0, 1, 3 not found (prints suggestions) |
| `artui create <template>` | Creates a new project folder from a template | `--target astro\|next\|vite` (required if not interactive), `--dir <name>` (default template slug), `--palette <slug>`, `--pm`, `--no-install` | 0, 1, 3 not found, 4 folder not empty |
| `artui theme` | Writes theme files: `artui.theme.json` + `src/styles/artui-theme.css` (+ Tailwind `@theme` with `--tailwind`) | `--palette`, `--pack`, `--motion`, `--mode`, `--tailwind` | 0, 1, 3 |
| `artui search <query>` | Prints top 10 icons and components with URLs | `--icons`, `--components`, `--json` | 0 |
| `artui --version` | Prints CLI version and registry version | — | 0 |

Messages (English only; exact): not found → `No item named "{name}". Did you mean: {suggestions}?`; folder not empty → `Folder "{dir}" isn't empty. Choose another name with --dir.`; offline with no cache → `Can't reach artui.tarunno.tech and there's no cached registry yet. Connect once, then it works offline.`; success (create) → `Created {dir} with the {template} template.\n  cd {dir}\n  {pm} run dev`.
**Acceptance:** AC-S33-1 `create` for 3 targets × 2 templates builds in CI. AC-S33-2 `add button` in a clean Vite app compiles. AC-S33-3 `--version` shows the registry version of the deployed site.

### 4.6 S-35.3 Draw features

**35.3 Draw features (`draw:build`):** for each icon's **outline** SVG: render with resvg to 64×64 (stroke width normalised to 2 px at 24 → 5.3 px at 64), threshold → binary; compute (a) Euclidean distance transform downsampled to 32×32, uint8 clamped to 0–31; (b) 7 Hu moments (log-scaled, float32); (c) 8-bin orientation histogram of edge gradients (float32); (d) bounding-box aspect ratio. File layout: header `{magic "ADRW", version 1, count, registryVersion hash}` then `count × (1024 bytes DT + 64 bytes descriptors)` → ≈ 1.1 KB × 617 ≈ 670 KB raw, gzip target ≤ 250 KB ⟦MEASURE: draw_features_size⟧. Query: user strokes → normalise (translate/scale to bounding box with 8 % padding, preserve aspect) → rasterise 64×64 at the same stroke width → edge points (≤ 400 sampled) → chamfer distance against each icon's DT (sample at edge points, mean) both directions (icon edge points precomputed, ≤ 200 per icon stored as uint8 pairs — add 400 bytes/icon) → `d = 0.6·chamfer + 0.25·huDist + 0.15·orientDist` (weights tuned on Hisan's set; record final weights in `PROGRESS.md`) → top 12. Eval: `pnpm draw:eval` prints top-1/top-5/top-12 on `qa/draw/sketches/*.json` (50 sketches with expected names ⟦ASK: draw_testset⟧).

### 4.7 S-41 Install strings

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

### 4.8 S-42 llms.txt

#### S-42 llms.txt and llms-full.txt
**`/llms.txt`** (≤ 10 KB): `# ArtUI` + one-paragraph summary + `## Use with agents` (MCP URL, local command, tool list) + `## Docs` (links to the 9 docs pages with one-line descriptions) + `## Catalogues` (links to `/data/registry/icons/index.json`, `components/index.json`, `palettes/index.json`, `templates/index.json`) + `## Optional` (link to `/llms-full.txt`).
**`/llms-full.txt`** (≤ 2 MB): the 9 docs pages as Markdown, then a compact table per catalogue (icons: name, categories, description; components: name, kind, category, description; palettes: slug, mode, best for; templates: slug, description), then the design rules (same text as `design_rules`). Both generated at build from the registry; `registryVersion` in the first line.
**Acceptance:** AC-S42-1 both files exist, are UTF-8 plain text, and every link in them returns 200. AC-S42-2 `llms-full.txt` stays under 2 MB (CI).

## 5. Tasks (ordered)
- **T1** — `packages/mcp-core`: all 10 tools with the S-32 schemas, errors and limits; contract tests shared by remote and stdio.
- **T2** — `apps/edge`: remote server for all tools, WAF/RL notes from S-32; `packages/mcp-stdio`: bundles the registry, `npx -y @tarunno/artui-mcp` works locally (test with `npm pack` + `npx ./tarball`).
- **T3** — `packages/cli` (`artui add|create|init` per S-33) with tests against a temp project.
- **T4** — `integrations/claude-code`: plugin marketplace manifest, skill and `.mcp.json` per S-41; test install in a scratch Claude Code session only if Hisan agrees (it changes his local config).
- **T5** — S-17 `/agents` with tabs and copy buttons using the shared install constants; S-18 docs pages; S-42 `llms.txt` and `llms-full.txt`.
- **T6** — S-35.3 `draw:build` features file and the S-06 `/draw` page (classical matcher, Web Worker, reduced motion); `pnpm draw:eval` once Hisan's 50 sketches exist ⟦ASK: draw_testset⟧ — until then run it on 10 self-drawn sketches and mark results ⟦MEASURE: draw_top5⟧.
- **T7** — Measure and record: draw latency p95, main-thread time, features size (⟦MEASURE⟧ keys) in `PROGRESS.md`.

## 6. Claude in Chrome tasks
- MCP Inspector against the live `/mcp`: run each of the 10 tools once with a valid and an invalid input (screenshots).
- `/agents` at both viewports: every copy button; the Cursor deeplink button opens the install prompt (don't confirm anything in Cursor unless Hisan asks).
- `/draw`: draw a bell, a house and a rickshaw with the mouse; note the top-5 (screenshots).
- Safety: Hisan signs in himself. Never type passwords, card numbers or 2FA codes.
  No payments, purchases, DNS changes, publishing, posting, account-setting changes
  or deletions without Hisan's explicit OK in chat. Never paste secrets into chat
  or tracked files.
- Captures go to `qa/out/<date>/<phase>/` (gitignored); report paths, not images, in chat.

## 7. Human checkpoints
- Day 4: provide the 50-sketch draw test set ⟦ASK: draw_testset⟧ (about 30 minutes) or accept the interim self-drawn set.
- OK before any change to his local Claude Code or Cursor config.

## 8. Acceptance criteria & Definition of Done
- [ ] All AC-S06, AC-S17, AC-S18, AC-S32, AC-S33, AC-S41, AC-S42 pass (listed).
- [ ] Remote and stdio servers pass the same contract test suite; `serverInfo.version` = `registryVersion`.
- [ ] Install strings on `/agents`, README files and the plugin are generated from one constants file (grep shows no duplicate literal).
- [ ] Draw metrics recorded as measured values or left as ⟦MEASURE⟧ — never guessed; CI green.

## 9. Verify
```bash
pnpm --filter mcp-core test
pnpm --filter cli test
pnpm draw:build && pnpm draw:eval
pnpm --filter web build && pnpm --filter web exec playwright test qa/e2e/agents.spec.ts qa/e2e/draw.spec.ts
```

## 10. Commit & deploy
- Worktree: the main checkout (repo root) on branch `track/site`, created at the start of Phase 0.
- Commits: Conventional Commits (`feat(scope): …`, `fix(scope): …`, `test(scope): …`, `docs(scope): …`), small and frequent; add a Changeset for any published package change (`pnpm changeset`).
- PR: open a PR to `main` titled `PHASE <n>: <name>`; CI must be green; `spec-guardian` reviews the diff against the embedded specs; Hisan merges (or enables auto-merge for that PR).
- Deploy: merge to `main` deploys the Worker with all tools.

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
