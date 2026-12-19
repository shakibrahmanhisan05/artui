# PHASE 11 — Site templates, home, money, Bangla and community pages (track: SITE · day 5–6 of 7 · time box 13 h)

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
**Track dependencies for this phase.** M2 (BD icons + components) and M3 (templates + motion components). Until M3, build template pages against the 8 existing templates.

## 1. Read first
- `CLAUDE.md`, `AGENTS.md`
- `specs.md` S-02, S-13 to S-15, S-20 to S-29, S-37 (embedded)
- `design-reference.md` §5, §6, §7 (embedded)
- `MONEY.md` §1–§5 (embedded)
- `LEGAL-CHECKLIST.md` §4–§8

## 2. Preconditions
- `main` contains M2; M3 by Day 5 18:00.
- Convex secrets `TURNSTILE_SECRET`, `ADMIN_TOKEN`, `LEAD_EMAIL` (optional) set by Hisan; `PUBLIC_TURNSTILE_SITE_KEY` known.
- If any check fails: stop and report (do not work around it).

## 3. Goal & scope
**Goal:** The remaining user-facing site: homepage, templates, support (crypto mandatory), Bangla landing and guide, hire, requests, supporters, changelog, legal pages, admin, error pages, with shared validation.
**In scope:** S-02, S-13, S-14, S-15, S-20 to S-29, S-37; Convex functions for requests, votes, supporters, leads, sketches with Turnstile and the rate limiter.
**Out of scope:** SEO structured data, benchmark and hardening (Phase 13); typing any money value (Hisan only).

## 4. Embedded specs (copied here, not just referenced)
_Copied verbatim from the approved files on 15 Dec 2026. If the repo copy differs later, the repo copy wins and you report the difference._

### 4.1 S-02 Home

#### S-02 Home `/`
**Stories:** US-01, US-08, US-15, US-19, US-23, US-33, US-37, US-41, US-43 · **Features:** F1, F2, F4, F6, F7, F10, F11, F13, F15 · **Blueprint:** `design-reference.md §4`
Sections in order (all ArtUI components; islands lazy-loaded with `client:visible` except the hero controls `client:idle`):
1. **Hero** — eyebrow, H1, subhead, two CTAs, Shuffle palette control, palette name chip; behind it an **icon field**: 7×4 (1440) / 4×5 (390) grid of real Articon icons at 32 px, muted colour, each animates on hover/focus; arrow keys move focus within the field (roving tabindex), the field has `aria-label="Sample icons"`. Low-data / reduced-motion: static SVG sprite, no animation. Shuffle cycles through all 68 palettes in a random order without repeats; the chip names the palette and links to `/palettes/[slug]`.
2. **Prompt vs. copy story** — ArtUI `StickyStorySection`, 4 steps. Left column "Prompting from scratch", right column "With ArtUI". Step values use the benchmark (S-19). Until measured, the step text is the no-number variant (below). Ends on a live `PricingCard` demo. Reduced motion → the accessible step list, no stickiness.
3. **Draw-to-find teaser** — 280×280 canvas (390: full width, 1:1) + 6 live results; "Open full draw" → `/draw`.
4. **Agent install strip** — 5 cards: Claude Code, Cursor, Codex, VS Code, Any MCP client. Each: client name in text (no logos unless allowed, ADR/LEGAL), one command or button, "Copy". VS Code card shows only after Phase 0 verification; otherwise the generic JSON card replaces it.
5. **Templates marquee** — ArtUI `Marquee` of template thumbnails (WebP 480×300), pauses on hover/focus; static row in reduced-motion and low-data.
6. **Theme Lab teaser** — 3 palette chips + style-pack select + a mini card stack that re-themes live; "Open Theme Lab".
7. **Made in Bangladesh band** — themed `data-palette="dhaka-rickshaw-art"` (dark mode: `monsoon-teal-marigold`); Bangla line large, English below; 8 BD-pack icons; links: `/palettes/group/bangladesh`, `/icons/category/bangladesh`, `/bn`.
8. **Live numbers** — Convex counters: "copies", "installs copied", "MCP calls" (real totals, `NumberTicker` counts once) + "Tokens saved (estimate)" with "How we estimate" link (S-19 §method). Hidden entirely if Convex is unreachable (`common.live.unavailable` small line instead). Cut C-04 removes the tokens card only.
9. **Support band** — "Refill my tokens" button → `/support`, sub-line, Bangla tea line.
10. Footer.
@390: one column; hero H1 40/44 px Fraunces; CTAs stacked full width; icon field sits **below** the CTAs (not behind) to keep LCP text-first. @1440: hero H1 72/76 px, left-aligned in 7 columns; icon field occupies columns 8–12 and extends behind with low opacity (no overlap with text contrast < 4.5:1).

**Hero count rule (PX-057):** the §4.3 copy said "900+ components"; the registry has 926 entries, but 274 are alias names that point to other components. Real components and presets: 652 (665 after v1.1), so the copy says "650+" ⟦ASK: component_count_wording⟧. The number is read from `meta.json` at build; the build fails if the shown floor is higher than the real count.

| key | en | bn |
|---|---|---|
| home.hero.eyebrow | Free · Open source · MCP-ready | ফ্রি · ওপেন সোর্স · MCP-রেডি |
| home.hero.h1 | Your AI can build this. We already did. | আপনার AI এটা বানাতে পারে। আমরা আগেই বানিয়ে রেখেছি। |
| home.hero.h1.alt | Stop prompting buttons from scratch. | শূন্য থেকে বাটন প্রম্পট করা বন্ধ করুন। |
| home.hero.sub.measured | Prompting one animated pricing card from scratch took {time}, {cost} in tokens and {rounds} rounds of "no, fix that". Here it's one click: 600+ hand-animated icons, 650+ components, 68 palettes and full templates, free forever, and your agent can pull them over MCP. | শূন্য থেকে একটি অ্যানিমেটেড প্রাইসিং কার্ড প্রম্পট করতে লেগেছে {time}, টোকেনে {cost} আর {rounds} বার "না, এটা ঠিক করো"। এখানে এক ক্লিক: ৬০০+ হাতে অ্যানিমেট করা আইকন, ৬৫০+ কম্পোনেন্ট, ৬৮টি প্যালেট আর পূর্ণ টেমপ্লেট — চিরকাল ফ্রি, আর আপনার এজেন্ট MCP দিয়ে নিতে পারে। |
| home.hero.sub.unmeasured | Every icon, component and palette here is already built, animated and accessible. Copy it in one click, or let your agent pull it over MCP: 600+ hand-animated icons, 650+ components, 68 palettes and full templates, free forever. | এখানকার প্রতিটি আইকন, কম্পোনেন্ট আর প্যালেট আগেই বানানো, অ্যানিমেটেড আর অ্যাক্সেসিবল। এক ক্লিকে কপি করুন, অথবা আপনার এজেন্টকে MCP দিয়ে নিতে দিন: ৬০০+ হাতে অ্যানিমেট করা আইকন, ৬৫০+ কম্পোনেন্ট, ৬৮টি প্যালেট আর পূর্ণ টেমপ্লেট — চিরকাল ফ্রি। |
| home.hero.cta1 | Browse icons | আইকন দেখুন |
| home.hero.cta2 | Add to my AI agent | আমার AI এজেন্টে যোগ করুন |
| home.hero.shuffle | Shuffle palette | প্যালেট বদলান |
| home.hero.shuffle.live | Now showing {paletteName} | এখন দেখাচ্ছে {paletteName} |
| home.story.title | Prompting vs. copying | প্রম্পট বনাম কপি |
| home.story.left | Prompting from scratch | শূন্য থেকে প্রম্পট |
| home.story.right | With ArtUI | ArtUI দিয়ে |
| home.story.s1.left | "Build an animated pricing card." | "একটা অ্যানিমেটেড প্রাইসিং কার্ড বানাও।" |
| home.story.s1.right | Search "pricing". | "pricing" লিখে খুঁজুন। |
| home.story.s2.left | Round 1: the spacing is off. Fix that. | প্রথম দফা: স্পেসিং ঠিক নেই। ঠিক করো। |
| home.story.s2.right | Pick a palette. | একটা প্যালেট বাছুন। |
| home.story.s3.left | Round 2: it ignores dark mode and reduced motion. | দ্বিতীয় দফা: ডার্ক মোড আর রিডিউসড মোশন মানছে না। |
| home.story.s3.right | Copy the component. | কম্পোনেন্ট কপি করুন। |
| home.story.s4.left.measured | After {rounds} rounds: {time} and {cost}. | {rounds} দফা পরে: {time} আর {cost}। |
| home.story.s4.left.unmeasured | …and the loop keeps going. | …আর চক্র চলতেই থাকে। |
| home.story.s4.right | Done. It's already accessible, themed and animated. | শেষ। এটা আগেই অ্যাক্সেসিবল, থিমড আর অ্যানিমেটেড। |
| home.draw.title | Can't name it? Draw it. | নাম মনে নেই? এঁকে ফেলুন। |
| home.draw.hint | Sketch any icon here. Matches update as you draw. | এখানে যেকোনো আইকন আঁকুন। আঁকার সঙ্গে সঙ্গে মিল দেখাবে। |
| home.draw.open | Open full draw | পুরো ড্র খুলুন |
| home.agents.title | Your agent can use all of it | আপনার এজেন্ট সবকিছু ব্যবহার করতে পারে |
| home.agents.sub | One remote MCP server, no key, no sign-up. Or run it locally. | একটি রিমোট MCP সার্ভার — কোনো কী নেই, সাইন-আপ নেই। অথবা নিজের কম্পিউটারে চালান। |
| home.agents.generic | Any MCP client | যেকোনো MCP ক্লায়েন্ট |
| home.agents.more | All install options | সব ইনস্টল অপশন |
| home.templates.title | Whole pages, ready to ship | পুরো পাতা, ব্যবহারের জন্য তৈরি |
| home.templates.cta | See all templates | সব টেমপ্লেট দেখুন |
| home.themelab.title | Make it yours in seconds | কয়েক সেকেন্ডে নিজের মতো করুন |
| home.themelab.sub | 68 palettes × 15 style packs × 8 motion personalities. Export as CSS, Tailwind or JSON. | ৬৮ প্যালেট × ১৫ স্টাইল প্যাক × ৮ মোশন পার্সোনালিটি। CSS, Tailwind বা JSON হিসেবে নিন। |
| home.themelab.cta | Open Theme Lab | থিম ল্যাব খুলুন |
| home.bd.title | বাংলাদেশে তৈরি, পৃথিবীর প্রতিটি স্ক্রিনের জন্য। | বাংলাদেশে তৈরি, পৃথিবীর প্রতিটি স্ক্রিনের জন্য। |
| home.bd.sub | Bangla fonts, taka formatting, BD phone and address fields, cash-on-delivery checkout, and a Bangladesh icon pack — built in. | বাংলা ফন্ট, টাকার ফরম্যাট, বাংলাদেশি ফোন ও ঠিকানার ফিল্ড, ক্যাশ-অন-ডেলিভারি চেকআউট আর বাংলাদেশ আইকন প্যাক — সব আগে থেকেই আছে। |
| home.bd.links.palettes | Bangladesh palettes | বাংলাদেশ প্যালেট |
| home.bd.links.icons | Bangladesh icon pack | বাংলাদেশ আইকন প্যাক |
| home.bd.links.bn | Read in Bangla | বাংলায় পড়ুন |
| home.live.title | Real numbers, counted live | আসল সংখ্যা, লাইভ গোনা |
| home.live.copies | copies | কপি |
| home.live.installs | install commands copied | ইনস্টল কমান্ড কপি |
| home.live.mcp | MCP tool calls | MCP টুল কল |
| home.live.tokens | tokens saved (estimate) | টোকেন বাঁচানো (আনুমানিক) |
| home.live.tokens.how | How we estimate | কীভাবে হিসাব করি |
| home.support.button | Refill my tokens | আমার টোকেন রিফিল করুন |
| home.support.sub | (a.k.a. buy me a Claude — every new icon here was paid for in tokens.) | (মানে, আমাকে একটা Claude কিনে দিন — এখানকার প্রতিটি নতুন আইকন টোকেন দিয়ে কেনা।) |
| home.support.bn | এক কাপ চায়ের দামে আমাকে কিছু টোকেন কিনে দিন — নতুন আইকন সবার জন্য ফ্রি থাকবে। | এক কাপ চায়ের দামে আমাকে কিছু টোকেন কিনে দিন — নতুন আইকন সবার জন্য ফ্রি থাকবে। |

**Hero copy rule:** `home.hero.sub.measured` and `home.story.s4.left.measured` are used **only** when `apps/web/src/content/benchmark.json` has `status: "measured"` (S-19); otherwise the `.unmeasured` keys. If the benchmark page is cut (C-05), H1 switches to `home.hero.h1.alt` (PX-053, BRAND-VOICE §1.2).
**States:** loading — live numbers show skeleton figures; draw teaser shows the canvas immediately and "Loading shapes…" (`draw.loading`) until features load. empty — counters show "0" honestly (no hiding small numbers). error — Convex unreachable → live section collapses to `common.live.unavailable`; draw feature load fails → `draw.error.features`. success — copy toasts. offline — `common.offline.banner`; counters hidden; shuffle still works. reduced-motion — static icon field, no sticky story, marquee static, NumberTicker shows the final value. sound-on — icon field plays each icon's sound on hover/focus (debounced 120 ms; max 1 sound at a time).
**Performance:** LCP element = H1 text; hero JS ≤ 35 KB gzip; total page JS ≤ 120 KB gzip after all islands (ADR-01) ⟦MEASURE: page_js_kb⟧.
**Acceptance:** AC-S02-1 hero shows no unmeasured number. AC-S02-2 Shuffle changes `data-palette` on `<html>` and announces `home.hero.shuffle.live` politely. AC-S02-3 drawing a bell in the teaser shows `bell` in the 6 results ⟦MEASURE: draw_top5⟧. AC-S02-4 each agent card copy button copies the exact command from S-41. AC-S02-5 with reduced motion on, nothing moves on scroll. AC-S02-6 Lighthouse mobile ≥ 90 performance ⟦MEASURE: lighthouse_mobile⟧.

### 4.2 S-13 Templates index

#### S-13 Templates index `/templates`
**Stories:** US-19, US-20, US-21, US-22 · **Feature:** F6 · **Source:** ArtUI v1.1 template modules (metadata `name, slug, description, recommendedPalettes[], stylePack, sections[], componentsUsed[]`) `[FACT ENHANCE-ARTUI §4]`
**Layout @1440:** H1, intro, filter chips (All · Business · Commerce · Bangladesh · Education · Health · Personal — derived from a `tags` field the registry adds per template, PX-055), grid of template cards (2 columns): desktop screenshot WebP 1280×800 shown at 560×350 with a phone screenshot 390×844 overlapping the bottom-right corner at 120×260, name, description, style pack chip, recommended palette swatches (max 3), "Preview" and "Use template" buttons. **@390:** one column, desktop shot only (phone shot hidden), buttons full width.
Only templates that passed QA (axe 0, both screenshots exist, standalone export builds) are listed; the registry carries `qa: "pass"` (C-09).

| key | en | bn |
|---|---|---|
| tpl.h1 | Templates | টেমপ্লেট |
| tpl.intro | Complete pages built only from ArtUI and Articon. Preview them in any palette, then start a project with one command. | শুধু ArtUI আর Articon দিয়ে বানানো পূর্ণ পাতা। যেকোনো প্যালেটে প্রিভিউ দেখুন, তারপর এক কমান্ডে প্রজেক্ট শুরু করুন। |
| tpl.filter.all | All | সব |
| tpl.filter.business | Business | ব্যবসা |
| tpl.filter.commerce | Commerce | কমার্স |
| tpl.filter.bangladesh | Bangladesh | বাংলাদেশ |
| tpl.filter.education | Education | শিক্ষা |
| tpl.filter.health | Health | স্বাস্থ্য |
| tpl.filter.personal | Personal | ব্যক্তিগত |
| tpl.preview | Preview | প্রিভিউ |
| tpl.use | Use template | টেমপ্লেট ব্যবহার করুন |
| tpl.demo.label | All names, prices and images are demo content. | সব নাম, দাম আর ছবি ডেমো কনটেন্ট। |
| tpl.empty | No templates in this group yet. | এই গ্রুপে এখনো কোনো টেমপ্লেট নেই। |

**States:** loading — static; screenshots `loading="lazy"` except the first two. empty — `tpl.empty` + link to `/requests?type=template`. error — missing screenshot → `ScenePlaceholder scene="devices"` with the template name. success — n/a. offline — works if cached. reduced-motion — card hover lift off. sound-on — n/a.
**Acceptance:** AC-S13-1 every listed template has both screenshots and passes axe. AC-S13-2 the count line equals the number of `qa: "pass"` templates.

### 4.3 S-14 Template detail

#### S-14 Template detail `/templates/[slug]` (≥ 14)
**Stories:** US-19, US-20, US-21, US-22, US-50 · **Features:** F6, F25
**Layout @1440:** breadcrumbs; H1 (template name); description; `tpl.demo.label`; **Live preview** frame (an `<iframe src="/templates/{slug}/preview?palette=…&mode=…&pack=…">`, 1280 wide scaled to fit, height 720) with device toggle (Desktop / Phone 390), palette `Select` (68, recommended first), mode toggle, "Open full preview" link; **Use it** panel with `Tabs` Astro · Next.js · Vite showing the CLI command, "Copy"; "GitHub template" link (repo `templates/{slug}` folder, exists after Phase 11); "Open in StackBlitz" (Nice, cut C-01 → hidden); **Sections** list (from metadata); **Components used** (chips linking to component pages); **Icons used** (chips linking to icon pages); **Recommended palettes** (cards).
**@390:** preview frame shows the phone layout at full width (height 640), toggle hidden; tabs become a `Select`.
**Commands (exact):** `npx @tarunno/artui-cli create {slug} --target astro` (or `next`, `vite`); the CLI prints next steps (S-33).

| key | en | bn |
|---|---|---|
| tpld.preview | Live preview | লাইভ প্রিভিউ |
| tpld.device.desktop | Desktop | ডেস্কটপ |
| tpld.device.phone | Phone | ফোন |
| tpld.open | Open full preview | পূর্ণ প্রিভিউ খুলুন |
| tpld.use | Start a project | প্রজেক্ট শুরু করুন |
| tpld.use.hint | Creates a folder with the page, ArtUI, Articon and your chosen palette. | পাতা, ArtUI, Articon আর আপনার বাছাই করা প্যালেটসহ একটি ফোল্ডার তৈরি করে। |
| tpld.github | Use the GitHub template | GitHub টেমপ্লেট ব্যবহার করুন |
| tpld.sections | Sections | অংশগুলো |
| tpld.components | Components used | ব্যবহৃত কম্পোনেন্ট |
| tpld.icons | Icons used | ব্যবহৃত আইকন |
| tpld.palettes | Recommended palettes | প্রস্তাবিত প্যালেট |
| tpld.frame.error | The preview didn't load. Open the full preview instead. | প্রিভিউ লোড হয়নি। পূর্ণ প্রিভিউ খুলুন। |

**States:** loading — frame area shows the desktop screenshot until the iframe fires `load`. empty — n/a. error — iframe error/timeout 8 s → `tpld.frame.error`. success — copy toast; `template_use` event (S-39). offline — screenshot stays; frame shows `common.offline.banner`. reduced-motion — passes `?motion=reduce` to the frame. sound-on — frame receives `?sound=1`.
**Acceptance:** AC-S14-1 for each target, the copied command creates a project that runs `npm run dev` and `npm run build` without errors (CI matrix, Phase 11). AC-S14-2 palette switch re-themes the frame without reloading the parent.

### 4.4 S-15 Template preview

#### S-15 Template preview `/templates/[slug]/preview` (≥ 14)
**Stories:** US-20, US-21 · **Feature:** F6
The template page component alone, full viewport, no site chrome except a 40 px floating bar (bottom-centre, dismissible): "← Back to {name}", palette `Select`, mode toggle. Reads `?palette=&mode=&pack=&motion=&sound=`; defaults to the template's first recommended palette. `noindex, follow`; canonical → `/templates/{slug}`. The bar is hidden when embedded (`window.top !== window`).

| key | en | bn |
|---|---|---|
| tplp.back | Back to {name} | {name}-এ ফিরুন |
| tplp.hide | Hide bar | বার লুকান |

**States:** as the template itself (templates own their states per ENHANCE-ARTUI §4); offline works if cached. **Acceptance:** AC-S15-1 axe 0 violations for every template in both modes with its recommended palette.

### 4.5 S-20 Support

#### S-20 Support `/support` and `/bn/support`
**Stories:** US-33, US-34, US-35, US-36 · **Features:** F10, F11 · **ADR:** 14 · **Legal:** `LEGAL-CHECKLIST.md` crypto record · **Config:** S-40 `support.ts`
**Layout @1440 (both languages, same structure):** H1, intro (where the money goes), **three equal tabs** (`Tabs`, always visible, same width): `Card / Apple Pay / Google Pay` · `Crypto (Binance)` · `bKash (Bangladesh)`. Default tab: Bangladesh visitors (`CF-IPCountry: BD`, injected by the Worker as `<html data-country="BD">` — static page + a 1-line edge transform; fallback: `/bn/support` always opens bKash) open bKash; everyone else opens Card. Below tabs: "Other ways to help" (star the repo, share, request, contribute), "Where the money goes" note, "Supporters" link, and the **Hire** cross-link ("Want a site built with this? Hire the team.").
**Card tab:** text + button to Gumroad product URL from `support.ts` (`gumroad.url`) ⟦ASK: gumroad⟧; what the Supporter Pack contains ⟦ASK: supporter_pack⟧ (interim: "a supporter wallpaper and icon-badge pack, and your name on the supporters wall if you want"); "from $3"; note "Gumroad handles the payment; we never see your card."
**Crypto tab (mandatory, never hidden, never disabled):** Binance Pay ID block (ID + Copy + QR) then one block per entry in `support.ts` `crypto[]`: coin, **network** label (bold), address in monospace with first 6 and last 6 characters bold, Copy, QR (build-time SVG from the same string, 200×200, quiet zone 4), memo/tag field shown only if `memo` is set, and the red warning `support.crypto.network`. Footer line `support.crypto.fees`. If `support.ts` has no crypto entries (Hisan hasn't typed them yet), the tab shows `support.crypto.pending` — the build **fails on `main`** in that case (CI rule S-40), so it can't reach production empty.
**bKash tab:** "Send Money" steps (4), number in large monospace + Copy, presets ৳50 / ৳100 / ৳500 as suggestion chips (they copy the amount), optional QR image if `support.ts` has `bkash.qrImage` (Hisan's file), anti-scam line, reference line ("Write 'ArtUI' in the reference"), personal-account note ⟦ASK: bkash_rules⟧.
**@390:** tabs are full-width segmented control (3 equal segments, labels shortened: "Card" · "Crypto" · "bKash"); QR 180×180; addresses wrap with `overflow-wrap:anywhere`.

| key | en | bn |
|---|---|---|
| support.h1 | Refill my tokens | আমার টোকেন রিফিল করুন |
| support.sub | (a.k.a. buy me a Claude — every new icon here was paid for in tokens.) | (মানে, আমাকে একটা Claude কিনে দিন — এখানকার প্রতিটি নতুন আইকন টোকেন দিয়ে কেনা।) |
| support.intro | ArtUI is free and stays free. Your support pays for the AI tokens, the domain and the tools that make new icons and components. | ArtUI ফ্রি, আর ফ্রিই থাকবে। আপনার সহায়তায় নতুন আইকন আর কম্পোনেন্ট বানানোর AI টোকেন, ডোমেইন আর টুলের খরচ চলে। |
| support.tea | এক কাপ চায়ের দামে আমাকে কিছু টোকেন কিনে দিন — নতুন আইকন সবার জন্য ফ্রি থাকবে। | এক কাপ চায়ের দামে আমাকে কিছু টোকেন কিনে দিন — নতুন আইকন সবার জন্য ফ্রি থাকবে। |
| support.tab.card | Card / Apple Pay / Google Pay | কার্ড / Apple Pay / Google Pay |
| support.tab.card.short | Card | কার্ড |
| support.tab.crypto | Crypto (Binance) | ক্রিপ্টো (Binance) |
| support.tab.crypto.short | Crypto | ক্রিপ্টো |
| support.tab.bkash | bKash (Bangladesh) | বিকাশ (বাংলাদেশ) |
| support.tab.bkash.short | bKash | বিকাশ |
| support.card.body | Pay what you want from $3 and get the Supporter Pack: {packContents}. | $3 থেকে যত খুশি দিন, আর পান সাপোর্টার প্যাক: {packContents}। |
| support.card.button | Support on Gumroad | Gumroad-এ সহায়তা করুন |
| support.card.note | Gumroad handles the payment in your currency. We never see your card. | Gumroad আপনার মুদ্রায় পেমেন্ট নেয়। আমরা আপনার কার্ড কখনো দেখি না। |
| support.card.monthly | Prefer monthly? Choose the membership option on the same page. | মাসিক দিতে চান? একই পাতায় মেম্বারশিপ বেছে নিন। |
| support.crypto.payid | Binance Pay ID | Binance Pay ID |
| support.crypto.payid.hint | In the Binance app: Pay → Send → enter this ID. | Binance অ্যাপে: Pay → Send → এই ID দিন। |
| support.crypto.coin | {coin} on {network} | {network}-এ {coin} |
| support.crypto.network | Send only {coin} on the {network} network to this address. Anything else, or any other network, is lost for good. | এই ঠিকানায় শুধু {network} নেটওয়ার্কে {coin} পাঠান। অন্য কিছু বা অন্য নেটওয়ার্কে পাঠালে চিরতরে হারিয়ে যাবে। |
| support.crypto.check | Check the first and last 6 characters before you send. | পাঠানোর আগে প্রথম আর শেষ ৬টি অক্ষর মিলিয়ে নিন। |
| support.crypto.memo | Memo / tag (required): {memo} | মেমো / ট্যাগ (আবশ্যক): {memo} |
| support.crypto.fees | Network fees apply and are paid by the sender. | নেটওয়ার্ক ফি প্রযোজ্য, প্রেরক দেবেন। |
| support.crypto.qr | QR code for this {network} address | এই {network} ঠিকানার QR কোড |
| support.crypto.pending | Crypto details are being added. Please check back soon. | ক্রিপ্টোর তথ্য যোগ করা হচ্ছে। একটু পরে আবার দেখুন। |
| support.bkash.title | Send Money with bKash | বিকাশে সেন্ড মানি করুন |
| support.bkash.step1 | Open bKash and tap Send Money. | বিকাশ খুলে Send Money চাপুন। |
| support.bkash.step2 | Enter this number: {number} | এই নম্বর দিন: {number} |
| support.bkash.step3 | Choose an amount — ৳৫০, ৳১০০, ৳৫০০ or any amount you like. | পরিমাণ বাছুন — ৳৫০, ৳১০০, ৳৫০০ বা আপনার ইচ্ছামতো। |
| support.bkash.step4 | Write "ArtUI" in the reference and confirm with your PIN. | রেফারেন্সে "ArtUI" লিখে আপনার পিন দিয়ে নিশ্চিত করুন। |
| support.bkash.copy | Copy number | নম্বর কপি করুন |
| support.bkash.preset | Copy ৳{amount} | ৳{amount} কপি করুন |
| support.bkash.scam | We will never call or message you to ask for money, a PIN or an OTP. This number only receives Send Money. | আমরা কখনো ফোন বা মেসেজ করে টাকা, পিন বা OTP চাইব না। এই নম্বরে শুধু সেন্ড মানি নেওয়া হয়। |
| support.bkash.personal | This is a personal bKash account for small thank-you gifts. | এটি ছোট উপহারের জন্য একটি ব্যক্তিগত বিকাশ অ্যাকাউন্ট। |
| support.other.title | Other ways to help | সাহায্যের অন্য উপায় |
| support.other.star | Star the GitHub repo | GitHub রিপোতে স্টার দিন |
| support.other.share | Share ArtUI with a friend | বন্ধুর সঙ্গে ArtUI শেয়ার করুন |
| support.other.request | Request an icon or component | আইকন বা কম্পোনেন্ট চান |
| support.where.title | Where the money goes | টাকা কোথায় যায় |
| support.where.body | AI tokens for new icons and components, the domain, and the tools we build with. We don't publish totals. | নতুন আইকন ও কম্পোনেন্টের AI টোকেন, ডোমেইন আর আমাদের টুলের খরচে। আমরা মোট অঙ্ক প্রকাশ করি না। |
| support.hire | Want a site built with this? Hire the team. | এটা দিয়ে সাইট বানাতে চান? আমাদের টিমকে কাজ দিন। |
| support.wall | See the supporters wall | সাপোর্টারদের তালিকা দেখুন |

**States:** loading — static; QR SVGs inline (no loading). empty — crypto pending (see above; blocked on `main`). error — copy failure → `common.copy.fail`. success — toast; event `support_copy` with channel label (no amounts). offline — fully works (static). reduced-motion — tab change without slide. sound-on — `select` cue on tab change.
**Acceptance:** AC-S20-1 all three tabs visible at 320 px without horizontal scroll. AC-S20-2 a Bangladesh request (test header `CF-IPCountry: BD`) opens bKash; others open Card; `/bn/support` opens bKash. AC-S20-3 every QR decodes (CI: `jsqr` over the built SVG rasterised) to exactly the string in `support.ts`. AC-S20-4 CI hash check passes (S-40). AC-S20-5 no address or Pay ID string appears anywhere in the repo except `support.ts` (CI grep).

### 4.6 S-21 Bangla landing

#### S-21 Bangla landing `/bn`
**Stories:** US-31, US-37 · **Feature:** F11 · `lang="bn"`, low-data on by default, `hreflang` en ↔ bn with `/`.
**Layout:** Bangla-first hero (palette `dhaka-rickshaw-art`; dark: `monsoon-teal-marigold`), short sections: what ArtUI is, three ways to use it, Bangladesh components (BDPhoneField, BDAddressFields, DeliveryZonePicker, MobileWalletPicker, CODNotice — live demo of `formatBDT`), Bangladesh icon pack (20 icons, static SVG in low-data), Bangladesh palettes (8), templates (`bd-cod-storefront`, `coaching-centre`), guide link, support (bKash first), hire link, "Read in English". @390 one column; @1440 two-column sections, max width 1100 px. No marquee, no Lenis, no icon field.

| key | en | bn |
|---|---|---|
| bn.hero.eyebrow | Free · Open source · Bangla-ready | ফ্রি · ওপেন সোর্স · বাংলা-রেডি |
| bn.hero.h1 | Your AI can build this. We already did. | আপনার AI এটা বানাতে পারে। আমরা আগেই বানিয়ে রেখেছি। |
| bn.hero.sub | Hand-animated icons, ready UI components, palettes and full templates — free for everyone. Bangla fonts, taka formatting and cash-on-delivery checkout included. | হাতে অ্যানিমেট করা আইকন, তৈরি UI কম্পোনেন্ট, প্যালেট আর পূর্ণ টেমপ্লেট — সবার জন্য ফ্রি। বাংলা ফন্ট, টাকার ফরম্যাট আর ক্যাশ-অন-ডেলিভারি চেকআউটসহ। |
| bn.hero.cta1 | Browse icons | আইকন দেখুন |
| bn.hero.cta2 | How to use with Claude Code / Cursor | Claude Code / Cursor দিয়ে কীভাবে ব্যবহার করবেন |
| bn.ways.title | Three ways to use it | ব্যবহারের তিনটি উপায় |
| bn.ways.copy | Copy: pick an icon or component and copy its code. | কপি: আইকন বা কম্পোনেন্ট বেছে কোড কপি করুন। |
| bn.ways.install | Install: npm i @tarunno/artui @tarunno/articon | ইনস্টল: npm i @tarunno/artui @tarunno/articon |
| bn.ways.agent | Agent: add ArtUI to Claude Code, Cursor or Codex and just ask. | এজেন্ট: Claude Code, Cursor বা Codex-এ ArtUI যোগ করুন, তারপর শুধু বলুন। |
| bn.bdcomp.title | Built for Bangladesh | বাংলাদেশের জন্য বানানো |
| bn.bdcomp.body | Phone fields that accept 01XXXXXXXXX, address fields by division and district, delivery zones, a brand-neutral mobile wallet picker and cash on delivery. | 01XXXXXXXXX মানে এমন ফোন ফিল্ড, বিভাগ ও জেলা ধরে ঠিকানা, ডেলিভারি জোন, ব্র্যান্ড-নিরপেক্ষ মোবাইল ওয়ালেট বাছাই আর ক্যাশ অন ডেলিভারি। |
| bn.bdcomp.demo | ৳১,৫০,০০০ — south-asian grouping with Bangla digits | ৳১,৫০,০০০ — বাংলা অঙ্ক আর দক্ষিণ এশীয় গ্রুপিংয়ে |
| bn.icons.title | Bangladesh icon pack | বাংলাদেশ আইকন প্যাক |
| bn.palettes.title | Bangladesh palettes | বাংলাদেশের প্যালেট |
| bn.templates.title | Templates for Bangladeshi businesses | বাংলাদেশি ব্যবসার টেমপ্লেট |
| bn.guide.link | Read the Bangla guide | বাংলা গাইড পড়ুন |
| bn.support.link | Support with bKash | বিকাশে সহায়তা করুন |
| bn.hire.link | Need a website for your business? Talk to Tarunno. | আপনার ব্যবসার জন্য ওয়েবসাইট দরকার? তারুণ্যের সঙ্গে কথা বলুন। |
| bn.english | Read in English | ইংরেজিতে পড়ুন |
| bn.lowdata.note | Low-data mode is on. Turn it off from Display for animations. | কম ডেটা মোড চালু আছে। অ্যানিমেশন দেখতে Display থেকে বন্ধ করুন। |

(The `en` column is for translators and `BRAND-VOICE.md`; the page renders the `bn` column.)
**States:** static; low-data note shown once (dismissible); offline works if cached; reduced-motion n/a; sound-on only after toggle.
**Performance:** first load ≤ 150 KB transferred excluding fonts ⟦MEASURE: bn_first_load_bytes⟧. **Acceptance:** AC-S21-1 `lang="bn"`, no letter-spacing on Bengali text (stylelint rule + computed-style test). AC-S21-2 the conjunct test string "ক্ষ্ম স্ত্র ড়ি" renders without clipping in the hero (Chrome QA screenshot).

### 4.7 S-22 Bangla guide

#### S-22 Bangla guide `/bn/guide` (Should; cut C-08)
**Stories:** US-37 · **Feature:** F11
Bangla how-to with screenshots (text in Bangla, code in English): 1) Node.js ইনস্টল; 2) Claude Code-এ ArtUI MCP যোগ (`claude mcp add --transport http artui https://artui.tarunno.tech/mcp`); 3) Cursor-এ যোগ (button + JSON); 4) প্রথম প্রম্পট; 5) টেমপ্লেট দিয়ে প্রজেক্ট শুরু (`npx @tarunno/artui-cli create bd-cod-storefront --target vite`); 6) সমস্যা হলে (৫টি সাধারণ সমস্যা). Layout = docs layout (S-18) in Bangla.

| key | en | bn |
|---|---|---|
| guide.h1 | How to use ArtUI with Claude Code and Cursor | Claude Code আর Cursor দিয়ে ArtUI কীভাবে ব্যবহার করবেন |
| guide.intro | A step-by-step guide in Bangla. Commands stay in English — copy them exactly. | ধাপে ধাপে বাংলা গাইড। কমান্ডগুলো ইংরেজিতেই থাকবে — হুবহু কপি করুন। |
| guide.s1 | Install Node.js (version 20 or newer) from nodejs.org. | nodejs.org থেকে Node.js (২০ বা নতুন সংস্করণ) ইনস্টল করুন। |
| guide.s2 | Add ArtUI to Claude Code | Claude Code-এ ArtUI যোগ করুন |
| guide.s3 | Add ArtUI to Cursor | Cursor-এ ArtUI যোগ করুন |
| guide.s4 | Your first prompt | আপনার প্রথম প্রম্পট |
| guide.s5 | Start a project from a template | টেমপ্লেট থেকে প্রজেক্ট শুরু করুন |
| guide.s6 | If something goes wrong | কোনো সমস্যা হলে |

Troubleshooting entries (bn, with en in BRAND-VOICE): command not found → Node ইনস্টল/টার্মিনাল রিস্টার্ট; MCP connection failed → ইন্টারনেট/URL চেক, লোকাল সার্ভার ব্যবহার; rate limited → এক মিনিট অপেক্ষা বা লোকাল সার্ভার; npm permission error → `npx` ব্যবহার; Cursor button doesn't open → JSON পেস্ট।
**Acceptance:** AC-S22-1 every command on the page equals S-41 strings (shared constants). AC-S22-2 Hisan proofread recorded ⟦ASK: bangla_proofread⟧.

### 4.8 S-23 Hire

#### S-23 Hire `/hire`
**Stories:** US-42, US-56, US-57 · **Feature:** F14 · **Data:** S-30 `leads`, S-31 `leads.submit`
**Layout @1440:** H1, offer paragraph, three service cards (Websites and web apps built with ArtUI · Custom icon or template packs · Design systems for your brand), "How it works" (4 steps), proof section (links to this site and templates — no invented client logos or testimonials), **lead form** (right column, sticky), FAQ (`Accordion`, 4 items). **@390:** one column; form after services.
**Form fields:** Name (required, 2–80 chars) · Email (required, valid email, ≤ 254) · Company or project (optional, ≤ 120) · Country (optional `Select`, ISO list, Bangladesh first) · What do you need? (`RadioGroup`: Website or app / Icon pack / Template pack / Design system / Something else; required) · Budget (optional `Select`: Under $500 / $500–$2,000 / $2,000–$10,000 / Over $10,000 / Not sure yet; for Bangladesh: ৳ ranges `hire.budget.bdt.*`) · Timeline (optional `Select`: ASAP / 1–3 months / Later / Not sure) · Message (required, 20–2,000 chars) · Consent checkbox (required): `hire.consent` · Turnstile · Submit.
Offer wording and terms ⟦ASK: hire_offer⟧, commission terms ⟦ASK: commission_terms⟧ — interim wording below.

| key | en | bn |
|---|---|---|
| hire.h1 | Hire the team behind ArtUI | ArtUI-এর পেছনের টিমকে কাজ দিন |
| hire.intro | Tarunno is a web studio in Bangladesh. We build fast, accessible websites and apps with this kit — for clients worldwide. | তারুণ্য বাংলাদেশের একটি ওয়েব স্টুডিও। আমরা এই কিট দিয়ে দ্রুত, অ্যাক্সেসিবল ওয়েবসাইট আর অ্যাপ বানাই — দেশ-বিদেশের ক্লায়েন্টের জন্য। |
| hire.svc.sites | Websites and web apps | ওয়েবসাইট ও ওয়েব অ্যাপ |
| hire.svc.sites.body | Marketing sites, stores with cash on delivery, dashboards — designed and built with ArtUI. | মার্কেটিং সাইট, ক্যাশ-অন-ডেলিভারি স্টোর, ড্যাশবোর্ড — ArtUI দিয়ে ডিজাইন ও তৈরি। |
| hire.svc.packs | Custom icon or template packs | কাস্টম আইকন বা টেমপ্লেট প্যাক |
| hire.svc.packs.body | Commission a pack for your product. It's released free for everyone unless you pay for exclusivity, and it's credited to you. | আপনার প্রোডাক্টের জন্য প্যাক বানিয়ে নিন। এক্সক্লুসিভিটির জন্য আলাদা টাকা না দিলে এটি সবার জন্য ফ্রি প্রকাশ হয়, আর আপনার নামে ক্রেডিট থাকে। |
| hire.svc.system | Design systems | ডিজাইন সিস্টেম |
| hire.svc.system.body | Your brand as an ArtUI theme: palette, type, motion and components, documented. | আপনার ব্র্যান্ড একটি ArtUI থিমে: প্যালেট, টাইপ, মোশন আর কম্পোনেন্ট, ডকুমেন্টসহ। |
| hire.how.title | How it works | কীভাবে কাজ হয় |
| hire.how.1 | Tell us what you need. | আপনার কী দরকার জানান। |
| hire.how.2 | We reply within two working days with questions or a rough plan. | দুই কর্মদিবসের মধ্যে আমরা প্রশ্ন বা একটি খসড়া পরিকল্পনা নিয়ে উত্তর দিই। |
| hire.how.3 | You get a fixed quote and timeline. | আপনি নির্দিষ্ট দাম আর সময়সূচি পান। |
| hire.how.4 | We build, you review, we launch. | আমরা বানাই, আপনি দেখেন, আমরা লঞ্চ করি। |
| hire.proof | See our work: this site and every template here are built by the same team. | আমাদের কাজ দেখুন: এই সাইট আর এখানকার সব টেমপ্লেট একই টিমের বানানো। |
| hire.form.title | Start a conversation | কথা শুরু করুন |
| hire.f.name | Your name | আপনার নাম |
| hire.f.email | Email | ইমেইল |
| hire.f.company | Company or project (optional) | কোম্পানি বা প্রজেক্ট (ঐচ্ছিক) |
| hire.f.country | Country (optional) | দেশ (ঐচ্ছিক) |
| hire.f.need | What do you need? | আপনার কী দরকার? |
| hire.f.need.site | Website or app | ওয়েবসাইট বা অ্যাপ |
| hire.f.need.icons | Icon pack | আইকন প্যাক |
| hire.f.need.templates | Template pack | টেমপ্লেট প্যাক |
| hire.f.need.system | Design system | ডিজাইন সিস্টেম |
| hire.f.need.other | Something else | অন্য কিছু |
| hire.f.budget | Budget (optional) | বাজেট (ঐচ্ছিক) |
| hire.budget.usd.1 | Under $500 | $৫০০-এর কম |
| hire.budget.usd.2 | $500–$2,000 | $৫০০–$২,০০০ |
| hire.budget.usd.3 | $2,000–$10,000 | $২,০০০–$১০,০০০ |
| hire.budget.usd.4 | Over $10,000 | $১০,০০০-এর বেশি |
| hire.budget.bdt.1 | Under ৳25,000 | ৳২৫,০০০-এর কম |
| hire.budget.bdt.2 | ৳25,000–৳1,00,000 | ৳২৫,০০০–৳১,০০,০০০ |
| hire.budget.bdt.3 | Over ৳1,00,000 | ৳১,০০,০০০-এর বেশি |
| hire.budget.unsure | Not sure yet | এখনো নিশ্চিত নই |
| hire.f.timeline | Timeline (optional) | সময়সীমা (ঐচ্ছিক) |
| hire.timeline.asap | As soon as possible | যত দ্রুত সম্ভব |
| hire.timeline.1to3 | In 1–3 months | ১–৩ মাসের মধ্যে |
| hire.timeline.later | Later | পরে |
| hire.f.message | Tell us about the project | প্রজেক্ট সম্পর্কে লিখুন |
| hire.consent | I agree that Tarunno stores these details to reply to me, and deletes them after 12 months. | আমি সম্মত যে তারুণ্য উত্তর দেওয়ার জন্য এই তথ্য রাখবে এবং ১২ মাস পরে মুছে ফেলবে। |
| hire.submit | Send | পাঠান |
| hire.success | Thanks, {name}. We'll reply to {email} within two working days. | ধন্যবাদ, {name}। দুই কর্মদিবসের মধ্যে {email}-এ উত্তর দেব। |
| hire.faq.1.q | Do I have to use ArtUI? | ArtUI ব্যবহার করতেই হবে? |
| hire.faq.1.a | No, but it's why we're fast: we start from tested components instead of a blank page. | না, তবে এজন্যই আমরা দ্রুত: খালি পাতা থেকে নয়, টেস্ট করা কম্পোনেন্ট থেকে শুরু করি। |
| hire.faq.2.q | How do I pay from abroad? | বিদেশ থেকে কীভাবে টাকা দেব? |
| hire.faq.2.a | We invoice internationally by bank transfer through Payoneer. In Bangladesh, bank transfer or bKash. | আন্তর্জাতিক পেমেন্ট Payoneer-এর মাধ্যমে ব্যাংক ট্রান্সফারে নিই। বাংলাদেশে ব্যাংক ট্রান্সফার বা বিকাশ। |
| hire.faq.3.q | Who owns the code? | কোডের মালিক কে? |
| hire.faq.3.a | You own the code we write for you. ArtUI itself stays MIT-licensed. | আমরা আপনার জন্য যে কোড লিখি তার মালিক আপনি। ArtUI নিজে MIT লাইসেন্সেই থাকে। |
| hire.faq.4.q | Can you work in my time zone? | আমার টাইম জোনে কাজ করতে পারবেন? |
| hire.faq.4.a | We schedule calls in your working hours and reply in writing every working day. | আপনার কর্মঘণ্টায় কল রাখি আর প্রতি কর্মদিবসে লিখে উত্তর দিই। |

Validation messages: S-37 `val.*`.
**States:** loading — `forms.sending` on the button (disabled). empty — n/a. error — field errors inline under each field, summary at top (`val.summary`), focus moves to the summary; Turnstile → `forms.turnstile.fail`; rate limit → `forms.ratelimited`; server → `forms.server`. success — form replaced by `hire.success` (focus moves to it); lead stored; e-mail to Hisan if Resend is on (ADR-18). offline — `forms.offline`; submit disabled; input kept in `sessionStorage`. reduced-motion — n/a. sound-on — `success` / `error` cues.
**Acceptance:** AC-S23-1 a valid submission creates one `leads` row and returns success within 3 s. AC-S23-2 each validation rule shows its exact message. AC-S23-3 no invented logos, testimonials or client counts on the page (spec-guardian check).

### 4.9 S-24 Requests board

#### S-24 Requests board `/requests` (Should; cut C-07)
**Stories:** US-38, US-39, US-52 · **Feature:** F12 · **Data:** `requests`, `requestVotes`
**Layout @1440:** H1, intro, "New request" button opening a `Dialog` form; tabs Top · New · Done; list of approved requests (type chip Icon/Component/Template, title, short description, vote button with count, status "Planned"/"Done" badge, date). Done items link to the shipped icon/component. **@390:** same list, dialog becomes a `BottomSheet`.
**Form:** Type (`RadioGroup` Icon/Component/Template, required) · Title (required, 3–60) · Details (optional, ≤ 500) · Turnstile · Submit. New requests go to `status: "pending"` and appear only after Hisan approves (S-28). Prefill from `?type=&q=`.
**Voting:** one vote per request per `sessionKey`; clicking again removes the vote; Turnstile token obtained once per page view (invisible/managed) and reused.

| key | en | bn |
|---|---|---|
| req.h1 | Requests | অনুরোধ |
| req.intro | Ask for an icon, component or template. Vote for the ones you want — we build the most-wanted first. | আইকন, কম্পোনেন্ট বা টেমপ্লেট চেয়ে নিন। যেগুলো চান সেগুলোয় ভোট দিন — সবচেয়ে বেশি চাওয়াগুলো আগে বানাই। |
| req.new | New request | নতুন অনুরোধ |
| req.tab.top | Top | জনপ্রিয় |
| req.tab.new | New | নতুন |
| req.tab.done | Done | সম্পন্ন |
| req.f.type | What is it? | এটা কী? |
| req.f.type.icon | Icon | আইকন |
| req.f.type.component | Component | কম্পোনেন্ট |
| req.f.type.template | Template | টেমপ্লেট |
| req.f.title | Name it in a few words | কয়েক শব্দে নাম দিন |
| req.f.details | Details (optional) | বিস্তারিত (ঐচ্ছিক) |
| req.submit | Send request | অনুরোধ পাঠান |
| req.success | Thanks! It'll appear here after a quick review. | ধন্যবাদ! একটু দেখে নেওয়ার পর এটি এখানে দেখাবে। |
| req.vote | Vote | ভোট |
| req.voted | Voted | ভোট দিয়েছেন |
| req.votes | {n} votes | {n} ভোট |
| req.status.planned | Planned | পরিকল্পিত |
| req.status.done | Done | সম্পন্ন |
| req.empty | No requests yet. Be the first. | এখনো কোনো অনুরোধ নেই। প্রথম হন। |
| req.duplicate | Someone already asked for something similar: {title}. Vote for it instead? | কেউ আগেই এরকম চেয়েছেন: {title}। বরং ওটায় ভোট দেবেন? |

**States:** loading — 5 skeleton rows (Convex `useQuery` pending). empty — `req.empty` + New request. error — Convex unreachable → `common.live.unavailable`, New request disabled. success — `req.success` in the dialog, then close. offline — list from last cache if any + `common.offline.banner`; votes disabled. reduced-motion — vote count changes without tick animation. sound-on — `select` on vote.
**Duplicate hint:** before submit, the client fuzzy-matches the title against approved titles and the registry (icon/component names); a match shows `req.duplicate` with a link (non-blocking).
**Acceptance:** AC-S24-1 pending requests never appear publicly. AC-S24-2 vote toggles and count is consistent after reload. AC-S24-3 11th request in an hour from one `sessionKey` → `forms.ratelimited`.

### 4.10 S-25 Supporters wall

#### S-25 Supporters wall `/supporters` (Should; cut C-03)
**Stories:** US-40 · **Feature:** F12 · **Data:** `supporters`
**Layout:** H1, intro, grid of approved supporters (display name, optional link shown as text + `rel="nofollow ugc"`, optional one-line message, channel chip Card/Crypto/bKash, month) — **no amounts**; "Add my name" form (`Dialog`): Display name (required, 2–40) · Link (optional URL, https only) · Message (optional ≤ 120) · How you supported (`Select` Card/Crypto/bKash) · Proof hint (optional ≤ 120: "last 4 digits of the bKash TrxID, Gumroad order email domain, or the crypto transaction's first 6 characters" — never full IDs) · Turnstile. Pending until Hisan verifies manually (S-28).

| key | en | bn |
|---|---|---|
| sup.h1 | Supporters | সাপোর্টাররা |
| sup.intro | The people who keep ArtUI free. Thank you. | যাঁরা ArtUI-কে ফ্রি রাখছেন। ধন্যবাদ। |
| sup.add | Add my name | আমার নাম যোগ করুন |
| sup.f.name | Name to show | যে নাম দেখাবে |
| sup.f.link | Your website (optional) | আপনার ওয়েবসাইট (ঐচ্ছিক) |
| sup.f.message | A short message (optional) | ছোট একটা বার্তা (ঐচ্ছিক) |
| sup.f.channel | How did you support? | কীভাবে সহায়তা করেছেন? |
| sup.f.proof | Something to help us match it (optional) | মেলাতে সাহায্য করে এমন কিছু (ঐচ্ছিক) |
| sup.f.proof.hint | For example the last 4 characters of your transaction ID. Never share a full ID, PIN or password. | যেমন আপনার ট্রানজ্যাকশন আইডির শেষ ৪টি অক্ষর। পুরো আইডি, পিন বা পাসওয়ার্ড কখনো দেবেন না। |
| sup.submit | Send | পাঠান |
| sup.success | Thank you! Your name appears after we match your support. | ধন্যবাদ! সহায়তা মিলিয়ে দেখার পর আপনার নাম দেখাবে। |
| sup.empty | Be the first name on this wall. | এই দেয়ালে প্রথম নামটি আপনার হোক। |

**States:** loading — skeleton cards; empty — `sup.empty` + link to `/support`; error — `common.live.unavailable`; success — `sup.success`; offline — banner, form disabled; reduced-motion/sound-on as S-24.
**Acceptance:** AC-S25-1 no amounts anywhere. AC-S25-2 links render with `rel="nofollow ugc noopener"`. AC-S25-3 proof field rejects strings longer than 12 characters with `val.proof.long`.

### 4.11 S-26 Changelog

#### S-26 Changelog `/changelog`
**Stories:** US-44 · **Feature:** F16
Generated at build from the three packages' `CHANGELOG.md` (Changesets) + a site changelog `apps/web/CHANGELOG.md`; one timeline grouped by date, each entry: package chip, version, highlights (first 5 bullets), link to GitHub release. RSS feed `/changelog.xml`. H1 "Changelog" / "পরিবর্তনের তালিকা"; intro "What changed in ArtUI, Articon and the palettes, newest first." / "ArtUI, Articon আর প্যালেটে কী বদলেছে, নতুনটা আগে।". Static; states n/a except offline (works if cached). **Acceptance:** AC-S26-1 1.0.0 entries for all four packages exist at launch.

### 4.12 S-27 Legal pages

#### S-27 Legal pages `/privacy`, `/bn/privacy`, `/license`, `/about`
**Stories:** US-47 · **Feature:** F19 · Source text: `LEGAL-CHECKLIST.md` §privacy, §licences.
- **/privacy** (en) and **/bn/privacy** (bn): plain-language sections — What we collect (per feature: request text, opt-in supporter name/link/message, lead-form fields, opt-in sketches, anonymous counters, Cloudflare Web Analytics without cookies), What we don't collect (no accounts, no ad trackers, no IP addresses stored in raw form, no prompts from MCP calls), How long (leads 12 months, rejected requests 30 days, ipHash 30 days, sketches until you ask), Your choices (ask to delete: e-mail ⟦ASK: admin_email⟧), Third parties (Cloudflare, Convex, Gumroad, Binance, bKash, GitHub, npm), Changes (dated). Bangladesh data-protection review ⟦ASK: bd_privacy⟧ — interim: the page states the practices plainly and makes no legal-compliance claims.
- **/license**: MIT text for code with both copyright lines ("Copyright (c) 2026 Articon contributors", "Copyright (c) 2026 The ArtUI authors") `[FACT]`; palettes licence ⟦ASK: palettes_licence⟧ (interim MIT); fonts SIL OFL list; third-party data (`THIRD_PARTY.md` content); trademarks paragraph (`common.disclaimer.vendors` + "bKash and Binance are trademarks of their owners; we only name them to show how to pay.").
- **/about**: who builds ArtUI (Tarunno, Bangladesh), why (free tools + proof of craft), how it's made (hand-drawn icons, AI-assisted engineering — honest), contact.

| key | en | bn |
|---|---|---|
| legal.privacy.h1 | Privacy | গোপনীয়তা |
| legal.privacy.intro | ArtUI has no accounts and no ad trackers. Here is everything we keep, and why. | ArtUI-তে কোনো অ্যাকাউন্ট নেই, বিজ্ঞাপনের ট্র্যাকার নেই। আমরা যা রাখি আর কেন, সব এখানে। |
| legal.license.h1 | Licences | লাইসেন্স |
| legal.about.h1 | About ArtUI | ArtUI সম্পর্কে |
| legal.updated | Last updated {date} | সর্বশেষ হালনাগাদ {date} |

**Acceptance:** AC-S27-1 the privacy page lists every Convex table's purpose and retention (matches S-30). AC-S27-2 the MIT text keeps both copyright lines.

### 4.13 S-28 Admin

#### S-28 Admin `/admin` (noindex; Cloudflare Access)
**Stories:** US-46 · **Feature:** F18 · **ADR:** 16
Static page; on load asks for the admin token (stored in `sessionStorage`). Tabs: **Requests** (pending first: approve / reject / mark planned / mark done + link field), **Supporters** (pending: approve / reject), **Leads** (list, newest first, mark "replied", delete), **Sketches** (count + delete all), **Counters** (top 20 items by copies this week), **Health** (Convex reachable, last deploy registryVersion). Every action is a Convex admin mutation requiring the token (S-31). English only.

| key | en |
|---|---|
| admin.token | Admin token |
| admin.token.bad | That token didn't work. |
| admin.approve | Approve |
| admin.reject | Reject |
| admin.planned | Mark planned |
| admin.done | Mark done |
| admin.replied | Mark replied |
| admin.delete | Delete |
| admin.delete.confirm | Delete this for good? This can't be undone. |
| admin.empty | Nothing waiting. |

**States:** loading — skeleton rows; empty — `admin.empty`; error — `admin.token.bad` or `forms.server`; success — row leaves the pending list; offline — banner, actions disabled. **Acceptance:** AC-S28-1 without Access, `/admin` returns the Access login page (not the app). AC-S28-2 admin mutations without the token throw `UNAUTHORIZED`.

### 4.14 S-29 404, 500 and offline

#### S-29 404, 500 and offline fallbacks
**Stories:** US-30, US-53 · **Feature:** F20
- **404** (`/404.html`, served by `not_found_handling: "404-page"`): H1 + search box (opens global search with the path words as the query) + links (Icons, Components, Palettes, Home); if the path starts with `/icons/` or `/components/`, suggests the 3 closest names by edit distance (client-side, from the search index).
- **500** (Worker error for `/mcp` returns JSON — S-32; for pages there is no server, so a 500 page only exists as `/500.html` used by the Worker's catch-all).
- **Offline fallback** (`/offline.html`, precached by `/sw.js`): shown when a navigation fails offline; lists cached pages (Draw, last 5 visited).

| key | en | bn |
|---|---|---|
| err.404.h1 | This page doesn't exist | এই পাতাটি নেই |
| err.404.body | The link may be old or mistyped. Search for what you wanted: | লিংকটি পুরোনো বা ভুল হতে পারে। যা খুঁজছিলেন তা সার্চ করুন: |
| err.404.suggest | Did you mean | আপনি কি এটা খুঁজছিলেন |
| err.500.h1 | Something broke on our side | আমাদের দিকে কিছু ভেঙে গেছে |
| err.500.body | It's not you. Try again in a minute; the icons and components pages still work. | আপনার দোষ নেই। এক মিনিট পর আবার চেষ্টা করুন; আইকন আর কম্পোনেন্টের পাতা চলছে। |
| err.offline.h1 | You're offline | আপনি অফলাইনে আছেন |
| err.offline.body | These pages are saved on your device and still work: | এই পাতাগুলো আপনার ডিভাইসে রাখা আছে আর চলবে: |

**Acceptance:** AC-S29-1 `/icons/belll` shows 404 with `bell` suggested. AC-S29-2 404 responses have status 404 (not 200).

### 4.15 S-37 Validation catalogue

#### S-37 Validation catalogue (shared `packages/validation`, used client + Convex)
| Rule key | Applies to | Rule | en | bn |
|---|---|---|---|---|
| val.required | any required field | non-empty after trim | This field is required. | এই ঘরটি পূরণ করতে হবে। |
| val.name.length | hire name | 2–80 chars | Please enter 2 to 80 characters. | ২ থেকে ৮০ অক্ষর লিখুন। |
| val.email | hire email | RFC-5322 simplified `^[^\s@]+@[^\s@]+\.[^\s@]{2,}$`, ≤ 254 | Enter an email like name@example.com. | name@example.com এর মতো একটি ইমেইল দিন। |
| val.message.short | hire message | ≥ 20 chars | Tell us a little more — at least 20 characters. | আরেকটু লিখুন — অন্তত ২০ অক্ষর। |
| val.message.long | hire message | ≤ 2,000 | Please keep it under 2,000 characters. | ২,০০০ অক্ষরের মধ্যে রাখুন। |
| val.consent | hire consent | must be checked | Please tick the box so we can store your details and reply. | আপনার তথ্য রেখে উত্তর দিতে বক্সটিতে টিক দিন। |
| val.choice | radio groups | one selected | Please choose one option. | একটি অপশন বাছুন। |
| val.req.title | request title | 3–60 chars | Use 3 to 60 characters. | ৩ থেকে ৬০ অক্ষর ব্যবহার করুন। |
| val.req.details | request details | ≤ 500 | Please keep details under 500 characters. | বিস্তারিত ৫০০ অক্ষরের মধ্যে রাখুন। |
| val.sup.name | supporter name | 2–40 chars, no URL in it | Use 2 to 40 characters, without a link. | লিংক ছাড়া ২ থেকে ৪০ অক্ষর ব্যবহার করুন। |
| val.url | supporter link | `https://` URL, ≤ 200, host has a dot | Enter a full link starting with https://. | https:// দিয়ে শুরু পুরো লিংক দিন। |
| val.sup.message | supporter message | ≤ 120 | Please keep it under 120 characters. | ১২০ অক্ষরের মধ্যে রাখুন। |
| val.proof.long | supporter proof | ≤ 12 chars | Just a few characters are enough — never a full ID. | কয়েকটি অক্ষরই যথেষ্ট — কখনো পুরো আইডি নয়। |
| val.links.max | any free text | ≤ 2 URLs | Please include at most 2 links. | সর্বোচ্চ ২টি লিংক দিন। |
| val.summary | any form with errors | — | Please fix {n} field(s) below. | নিচের {n}টি ঘর ঠিক করুন। |

**Keys defined inline in page specs, repeated here so the copy generator finds them:**
| key | en | bn |
|---|---|---|
| icon.download.fail | Download didn't start. Right-click the preview and save it, or copy the SVG. | ডাউনলোড শুরু হয়নি। প্রিভিউতে রাইট-ক্লিক করে সেভ করুন, অথবা SVG কপি করুন। |
| lab.reduced | Your device asks for reduced motion, so motion previews are paused. | আপনার ডিভাইস কম অ্যানিমেশন চায়, তাই মোশন প্রিভিউ থামানো আছে। |
| iconcat.bd.note | Religious and national symbols are drawn with equal care and only calm motion. | ধর্মীয় ও জাতীয় প্রতীকগুলো সমান যত্নে আঁকা, আর শুধু শান্ত অ্যানিমেশন। |
**Rules for all text:** trimmed; control characters removed; stored as plain text and rendered as text (never HTML); Bengali and Latin allowed; profanity filter **not** used (moderation instead).
**BD phone** (used by ArtUI `BDPhoneField` in templates, not by site forms): normalise `+880`/`880`/spaces/Bangla digits, then `^01[3-9]\d{8}$` `[FACT ENHANCE-ARTUI §3]`; message: "Enter an 11-digit mobile number starting with 01." / "০১ দিয়ে শুরু ১১ অঙ্কের মোবাইল নম্বর দিন।".


**Acceptance:** AC-S37-1 client and Convex use the same validation module (one import path). AC-S37-2 every rule has a unit test with one passing and one failing value. AC-S37-3 error messages are linked to their fields with `aria-describedby` and the summary is announced in a live region.

### 4.16 design-reference.md §5 Homepage blueprint

#### 5. Homepage blueprint (S-02 is the source of truth; this is the visual brief)
| # | Section | Visual | ArtUI pieces | Motion | @390 |
|---|---|---|---|---|---|
| 1 | Hero | Left: eyebrow, Fraunces H1, subhead, CTAs (primary persimmon "Browse icons", secondary outline "Add to my AI agent"), Shuffle chip with palette name. Right/behind: quiet icon field, muted colour, 32 px | `Button`, `Tag`, Articon icons | icons animate on hover/focus only; Shuffle crossfades tokens 200 ms | icon field below CTAs |
| 2 | Prompt vs copy | Two columns: left a "prompt loop" timeline (rounds, time, cost — ⟦MEASURE⟧ or the method text), right a single "1 click" step that lands on a live pricing card | `StickyStorySection`, `Timeline`, pricing card recipe | scroll-linked progress; static two-column under reduced motion | stacked, left then right |
| 3 | Draw teaser | Canvas 320×320 with dashed border, 6 result tiles | draw island (S-06) | results fade in 120 ms | canvas full width |
| 4 | Agent strip | 5 cards: client name in text, 1-line command, Copy/Install | `Card`, `CopyButton`/copy action, `Tabs` on mobile | none | horizontal scroll with snap |
| 5 | Templates marquee | Screenshots 16:10 in a slow row | `Marquee` (new, ENHANCE-ARTUI §5) | 40 s loop; pause on hover/focus; static grid under reduced motion | 2 visible, swipe |
| 6 | Theme Lab teaser | One component set re-themed by 4 palette chips | `SegmentedControl`, sample components | token crossfade | chips scroll |
| 7 | Made in Bangladesh | Band in `dhaka-rickshaw-art`; large Bangla line (Noto Serif Bengali), English under it, 8 BD icons | Articon BD pack | icons animate on hover | 4 icons per row |
| 8 | Live numbers | 3 numbers (copies, installs copied, MCP calls) when Convex answers; otherwise hidden | `NumberTicker` | ticks once on view; reduced: static | stacked |
| 9 | Support band | "Refill my tokens" button, tea line in Bangla | `Button` | none | full-width button |
| 10 | Footer | 4 link columns, disclaimer line, BD line | `SiteFooter` pattern | none | accordion columns |

### 4.17 design-reference.md §6 Component usage map

#### 6. Component usage map (site page → ArtUI pieces)
| Page | Main pieces |
|---|---|
| Shell (S-01) | `SiteHeader` pattern, `CommandPalette` (search), `DropdownMenu` (Display), `SegmentedControl` (light/dark/system — replaces "ModeSwitcher", DIGEST-FIX-1), `Toast`, `SkipLink` |
| Icons index/category (S-03/04) | `SearchField`, `FilterChips`, virtualised grid (site island), `EmptyState` |
| Icon detail (S-05) | `Tabs` (code formats), `CodeBlock`, `Button`, variant `SegmentedControl`, `Breadcrumbs` |
| Draw (S-06) | site canvas island, `Card` results, `Alert` for opt-in note |
| Components (S-07/08/09) | `Tabs`, `CodeBlock`, `DataTable` (props), `StatusBadge` (status: honest labels), live demo frame |
| Palettes (S-10/11/12) | swatch tiles, `DataTable` (contrast), `Tabs` (exports) |
| Templates (S-13/14/15) | `Card`, iframe preview, `SegmentedControl` (target), `CodeBlock` |
| Theme Lab (S-16) | `Combobox`, `Select`, `Slider`, `Switch`, `ThemePicker` (DIGEST-FIX-1), `BottomSheet` on mobile |
| Agents (S-17) | `Tabs`, `CodeBlock`, `Button` (Cursor deeplink), `Alert` |
| Support (S-20) | `Tabs` (3 equal tabs), `CodeBlock` (address with first/last 6 bold), build-time QR image, `Alert` (network warning) |
| Hire / Requests / Supporters (S-23–25) | ArtUI form fields + validation messages (S-37), Turnstile widget, `Toast` |
| Admin (S-28) | `DataTable`, `ConfirmDialog` (replaces "Dialog", DIGEST-FIX-1) |
Checked against the registry on 15 Dec 2026: all names above exist except the motion components `StickyStorySection`, `NumberTicker`, `Marquee` and `ScrollReveal`, which ENHANCE-ARTUI v1.1 §5 adds (Phase 9; until then the site uses static fallbacks). Names are checked again against `dist/registry/manifest.json` in Phase 3; any name not in the registry is either a site-local wrapper (`apps/web/src/components/site/`) or an `ENHANCE-ARTUI` addition — never invented silently.

### 4.18 design-reference.md §7 Anti-slop rules

#### 7. Anti-slop rules (enforced in review by `spec-guardian` and in Chrome QA)
Banned `[FACT COLOR-PALETTES-AI-INSTRUCTIONS]`: purple→blue gradient heroes · neon-on-black identity · glassmorphism everywhere · untouched Tailwind defaults. Also banned on this site `[PROXY PX-058]`: glowing orbs/blobs behind the hero · fake browser chrome around screenshots with fake traffic lights · stock 3D illustrations · emoji as UI icons · more than one CTA colour per view · gradient text · testimonials, logos or numbers that aren't real (§9) · "trusted by" strips · confetti outside the request-done moment · auto-playing sound.
Required: one palette per view (except palette previews), 60-30-10 colour split, AA contrast for text (4.5:1) and UI (3:1), visible focus ring `--aui-focus` 2 px offset 2, real content in every screenshot.

### 4.19 MONEY.md (whole file)

**Source:** brief §6 (checked by Hisan's advisor on 15 Dec 2026) and §5.3–5.4. **Every fee, limit and payout rule below is "verify at setup"** — read the provider's current pricing page the day you set it up and note the date in `PROGRESS.md`. No numbers here are promises.
**Who does what:** Hisan creates every account, signs in, completes KYC/ID checks, accepts terms and types every payout detail himself. Agents write code and copy, and never touch accounts, payments or addresses. Crypto addresses and the Binance Pay ID are typed **only by Hisan** into `apps/web/src/config/support.ts` (S-40).
**Principle `[FACT §6]`:** everything stays free. Money comes from support buttons and from paid services built on the free product.

#### 1. `/support` page (S-20)
Three equal, always-visible tabs: **Card / Apple Pay / Google Pay** · **Crypto (Binance)** · **bKash (Bangladesh)**. Visitors from Bangladesh (CF-IPCountry = BD) open on bKash; everyone else on Card. Crypto is always one tap away and never hidden `[FACT §6.1]`. Copy keys: `support.*` in BRAND-VOICE.md.

#### 2. Channels — setup steps
##### 2.1 Gumroad "Supporter Pack" (launch) ⟦ASK: gumroad⟧ ⟦ASK: supporter_pack⟧
1. Hisan creates/uses his Gumroad account; completes ID + bank verification for **BDT local bank payouts** (Gumroad lists Bangladesh `[FACT §6.1]`; verify minimum payout and fees — about 10% + processing per the brief, **verify**).
2. Product "ArtUI Supporter Pack": pay what you want, **$3 minimum** `[FACT §6.1]`; contents = a real digital thank-you: supporter wallpaper set (palette-themed, 4 sizes) + an icon-badge pack (SVG) + optional name on `/supporters` (opt-in form, S-25). Agents can make the wallpapers/badges from ArtUI palettes and Articon icons in Phase 11; Hisan uploads them.
3. Optional monthly membership tier (same contents + monthly wallpaper) — Hisan decides.
4. Paste the product URL into `support.ts` → `gumroad.url` (Hisan, or Hisan tells the agent the URL in his own message — it is not secret).
5. The site links out with a plain `<a>` (no Gumroad script, ADR-14).
Refund wording ⟦ASK: refund_wording⟧ — interim: "Digital product; refunds follow Gumroad's policy."

##### 2.2 Crypto — Binance (launch, **mandatory**) ⟦ASK: crypto_addresses⟧
1. Hisan opens Binance Pay in his account, copies his **Pay ID** and the deposit addresses for the coins/networks **he chooses** (e.g. USDT on TRC20 or BEP20 — only networks he provides `[FACT §5.3]`).
2. Hisan types them into `apps/web/src/config/support.ts` himself, on his machine, and commits (CODEOWNERS requires his review anyway).
3. Hisan computes SHA-256 of each value (command in START-HERE.md) and stores the newline-separated list as the GitHub Actions secret `SUPPORT_SHA256`.
4. CI checks every value against that list; on `main` an empty crypto list fails the build (S-40).
5. Page copy (S-20): exact network per address, "Send only on this network, or the funds are lost", QR built from the same string at build time, memo/tag where needed, "network fees apply" (never "0% fee" alone), first and last 6 characters bold.
6. Record-keeping: see LEGAL-CHECKLIST §5 (decision record; income declared in the yearly tax return).

##### 2.3 bKash Send Money (launch) ⟦ASK: bkash_number⟧ ⟦ASK: bkash_rules⟧
1. Hisan decides which number appears (personal Send Money is his stated default `[FACT §5.4]`).
2. Hisan checks bKash's current rules for receiving many small or recurring payments on a personal account. If unclear → use a bKash merchant/payment link, or SupportKori (2.4) instead.
3. Number goes into `support.ts` → `bkash.number`; optional QR image (Hisan exports it from his bKash app) → `public/support/bkash-qr.png`.
4. Page: 4 "Send Money" steps, number + Copy, ৳50 / ৳100 / ৳500 suggestion chips, anti-scam line always visible.

##### 2.4 SupportKori (optional) ⟦ASK: supportkori⟧
Bangladeshi creator page with bKash/Nagad payouts; launched Jan 2026 and run by one founder `[FACT §6.1]`, so it is never the only channel. If Hisan wants it: link appears inside the bKash tab as "Prefer a page? Support on SupportKori".

##### 2.5 Open Source Collective (week 2) ⟦ASK: open_collective⟧
Apply once the repo is public with an OSI licence and some activity `[FACT §6.1]`. About 10% host fee; KYC; expenses paid by PayPal or Wise (**verify**). After approval add `open_collective: <slug>` to FUNDING.yml and a line on `/support`.

##### 2.6 Patreon (post-launch, optional)
Only if Gumroad memberships aren't enough; avoid too many buttons `[FACT §6.1]`.

#### 3. `.github/FUNDING.yml`
```yaml
custom: ["<gumroad-product-url>", "https://artui.tarunno.tech/support"]
# open_collective: <slug>   # add after approval (week 2)
```
Agents create the file with the placeholder; Hisan pastes the Gumroad URL.

#### 4. Transparency note (on `/support`, copy key `support.where`)
"Where the money goes: AI tokens to draw and animate new icons, the domain, and the tools we build with." No public totals unless Hisan chooses `[FACT §6.1]`.

#### 5. Revenue that pays (`/hire`, S-23)
| Stream | Status | Draft terms (Hisan edits) |
|---|---|---|
| **Hire Tarunno** — sites and apps built with the kit | Launch ⟦ASK: hire_offer⟧ | Offer wording on `/hire` (copy keys `hire.*`): "We build sites and apps with ArtUI — the same components you see here, tuned for your brand." Leads go to Convex + e-mail to ⟦ASK: lead_email⟧. Invoicing: Payoneer internationally; bank/bKash in Bangladesh `[FACT §6.2]`. No prices on the page unless Hisan adds them. |
| **Commission an icon or template pack** | Launch (form option "icons"/"templates") ⟦ASK: commission_terms⟧ | Draft: "Custom work is released free for everyone, credited 'Sponsored by {company}', unless you pay extra for exclusivity." Scope, price and timeline agreed by e-mail; nothing is sold on the site. |
| **Sponsor slots** (1–3, clearly labelled "Sponsor") | Post-launch, after traffic exists ⟦ASK: sponsor_terms⟧ | Draft: footer + README, monthly, invoiced via Payoneer or Open Collective; sponsors never change content or rankings; developer-tool companies only; Hisan can decline any sponsor. |
| **Bangla workshops / course** ("Build with Claude Code + ArtUI") | Post-launch | Paid in BDT; announced in `/bn` and the Bangla guide later. |
Honest expectation `[FACT §4.6]`: donations from Bangladesh will be small; Bangladeshi income comes mainly from SMEs hiring Tarunno and future workshops.

#### 6. What agents must never do
Create or sign in to any money account · type or copy any address, Pay ID, number or bank detail from anywhere except Hisan's own message · change `support.ts` values · run a test payment · accept terms · change payout settings · show totals or invented supporter counts.

## 5. Tasks (ordered)
- **T1** — **Order and cuts:** build Must pages first (S-02, S-13–S-15, S-20, S-21, S-23, S-26, S-27, S-28, S-29), then the Should pages (S-22 `/bn/guide`, S-24 requests, S-25 supporters). If Day 6 10:00 arrives with a Should page unstarted, apply its cut (C-08, C-07, C-03) and record it in `PROGRESS.md`; the crypto tab, `/bn`, `/bn/support` and legal pages are never cut.
- **T2** — `packages/validation` per S-37, used by forms and by Convex mutations (same messages, en + bn).
- **T3** — Convex: tables and functions for requests, votes, supporters, leads, sketches per S-30/S-31 with Turnstile verification and rate limits per `sessionKey`.
- **T4** — S-02 home: hero with the measured/unmeasured rule (PX-053/PX-057: "650+ components" only when the registry count supports it), sections per design-reference §5; counts from `meta.json`.
- **T5** — S-13/S-14/S-15 templates pages from template metadata; screenshots from the registry.
- **T6** — S-20 `/support` and `/bn/support`: tabs in the order S-20 gives, crypto tab always visible, QR built at build time from `support.ts`; with empty values the page shows the S-20 empty state (no fake address). Never type a value into `support.ts`.
- **T7** — S-21 `/bn`, S-22 `/bn/guide` (Should, C-08), S-23 `/hire` with lead form, S-24 requests (Should, C-07), S-25 supporters (Should, C-03), S-26 changelog from Changesets, S-27 legal pages, S-28 admin (static, noindex; Cloudflare Access set up by Hisan), S-29 error pages.
- **T8** — Playwright tests for each AC; axe on every page type; Bangla pages load only Bangla fonts as ADR-17 says.

## 6. Claude in Chrome tasks
- At both viewports: `/`, one template, `/support` (each tab), `/bn`, `/bn/support`, `/hire` (submit a test lead with Turnstile's test keys on preview only), `/requests`, `/supporters`, `/privacy`, a 404. Screenshots to `qa/out`.
- Cloudflare dashboard (Hisan signed in): create the Access application for `/admin` with his e-mail ⟦ASK: admin_email⟧ — only after his OK in chat.
- Safety: Hisan signs in himself. Never type passwords, card numbers or 2FA codes.
  No payments, purchases, DNS changes, publishing, posting, account-setting changes
  or deletions without Hisan's explicit OK in chat. Never paste secrets into chat
  or tracked files.
- Captures go to `qa/out/<date>/<phase>/` (gitignored); report paths, not images, in chat.

## 7. Human checkpoints
- Day 5: type `support.ts` values and add the `SUPPORT_SHA256` secret, then set repo variable `SUPPORT_REQUIRED=true` (START-HERE §5).
- Approve the Cloudflare Access application for `/admin`.
- Day 6: Bangla proofread ⟦ASK: bangla_proofread⟧ (about 2 hours) — you apply his fixes in `specs.md` copy tables via a PR he approves, then regenerate copy.

## 8. Acceptance criteria & Definition of Done
- [ ] Every AC-S02, AC-S13…S15, AC-S20…AC-S29, AC-S37 passes (listed).
- [ ] `/support` shows the crypto tab on every viewport; with empty `support.ts` no address, QR or Pay ID is rendered; with Hisan's values the CI hash check passes.
- [ ] No number on the homepage that isn't computed or measured; ⟦MEASURE⟧ items stay hidden.
- [ ] Form validation messages are identical client and server (shared package test); axe clean; CI green.

## 9. Verify
```bash
pnpm --filter validation test
pnpm registry:build && pnpm --filter web build
pnpm --filter web exec playwright test
node scripts/check-support.mjs
```

## 10. Commit & deploy
- Worktree: the main checkout (repo root) on branch `track/site`, created at the start of Phase 0.
- Commits: Conventional Commits (`feat(scope): …`, `fix(scope): …`, `test(scope): …`, `docs(scope): …`), small and frequent; add a Changeset for any published package change (`pnpm changeset`).
- PR: open a PR to `main` titled `PHASE <n>: <name>`; CI must be green; `spec-guardian` reviews the diff against the embedded specs; Hisan merges (or enables auto-merge for that PR).
- Deploy: merge to `main` deploys (still noindex). Merge cut-off Day 6 12:00.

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
- `apps/web/src/config/support.ts` values are Hisan's only. If a test needs an address, use a fixture file under `qa/fixtures/` that the address grep allows by path, never `support.ts`.
