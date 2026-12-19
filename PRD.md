# PRD.md — ArtUI v1.0 (artui.tarunno.tech)
**Status:** APPROVED (Step 4, 15 Dec 2026) · **Owner:** Shakib Rahman Hisan, CEO of Tarunno · **Builders:** Claude Code + Claude in Chrome · **Launch:** public on or before **22 Dec 2026** (Asia/Dhaka)
**Inputs:** `vision.md`, `user-stories.md`, `grilling-notes.md`, `ASSET-DIGEST.md`, `ENHANCE-ARTICON-v1.1.md`, `ENHANCE-ARTUI-v1.1.md`.
**Rule:** anything undecided is flagged `⟦ASK: key⟧` (Hisan decides) or `⟦MEASURE: key⟧` (measured in the build, never shown publicly before). Nothing is decided silently.

## 1. Overview
ArtUI is a free, open-source website and set of npm packages from Tarunno. Developers, designers and AI agents get handcrafted **animated icons (Articon)**, **theme-adaptive UI components (ArtUI)**, **68 curated palettes** and **full page templates**, by copying, installing, running a CLI or calling an MCP server. The site itself is built from the kit and must feel excellent on phones and desktops, honour reduced motion and data saving, rank in search engines, and accept support through card (Gumroad), crypto (Binance — mandatory) and bKash.

**Assets in hand** `[FACT §D0–§D3]`: Articon 0.1.0 (597 icons × 5 variants, motion, 17 voices; MIT), ArtUI 0.1.0 (926 catalogue names = 505 components + 147 presets + 274 aliases; 15 style packs; 8 motion personalities; 13 sound cues; 10 recipes; 8 showcases; MIT), 68 palettes (7 groups incl. 8 Bangladesh; no licence yet).
**Upgrades in flight** `[FACT §3.3]`: Articon v1.1 and ArtUI v1.1 [LAUNCH] items run as two parallel build tracks next to the SITE track (`roadmap.md`).

## 2. Goals & metrics
| ID | Goal | Metric & target | Measured by |
|---|---|---|---|
| G1 | Launch on time | All Must features (§4) pass their acceptance checks by 22 Dec 2026 23:59 Asia/Dhaka | traceability matrix (`review-log.md § 3`) |
| G2 | Quality | Lighthouse mobile Perf ≥ 90, A11y ≥ 95, SEO ≥ 95, BP ≥ 90 on 5 key pages; axe 0 serious/critical | Lighthouse CI + axe in CI ⟦MEASURE: lighthouse_mobile⟧ |
| G3 | Agent onboarding | `/agents` → first MCP tool call ≤ 2 min in Claude Code, Cursor, Codex | Hisan times it ⟦MEASURE: mcp_install_time⟧ |
| G4 | Draw to find | launch = measured baseline; 30-day target ≥ 60% top-5, p95 ≤ 200 ms | `qa/draw/eval` ⟦MEASURE: draw_top5⟧ ⟦MEASURE: draw_latency_p95⟧ |
| G5 | Discovery | ≥ 300 icon pages indexed in 30 days; ≥ 3 MCP directories in 14 days | Search Console; directory URLs |

**Guardrail metrics (must not regress):** CWV on mid-range Android/4G — LCP ≤ 2.0 s, INP ≤ 200 ms, CLS ≤ 0.05; content pages ≤ 120 KB JS gzip `[FACT §4.5]`; ৳0/month infrastructure `[FACT §3.5]`.

## 3. Personas
PER-1 AI-first builder · PER-2 Front-end/React developer · PER-3 Designer/no-code maker · PER-4 Bangladeshi student developer · PER-5 Agency/freelancer · PER-6 Company · PER-7 AI agent · PER-8 Supporter/donor · PER-9 Maintainer (Hisan) · PER-10 Assistive-tech / motion-sensitive user. Details: `user-stories.md § 1`.

## 4. Feature list (each linked to its stories)
Priority: **M** Must (launch blocker) · **S** Should (cut order in `roadmap.md § 6`) · **N** Nice / [POST].

| ID | Feature | Pri | What ships in v1.0 | Stories |
|---|---|---|---|---|
| F1 | **Icons hub** | M | `/icons` grid with live hover/focus motion; variant, size, stroke, colour controls; category filters (24 after Articon v1.1, incl. "Bangladesh & South Asia"); search EN+BN; page per icon with React/JSX/SVG/HTML/Vue/agent-prompt copy, SVG download, motion & sound spec, related icons, "used in templates". PNG downloads [POST] | US-01–07, US-55 |
| F2 | **Draw to find** | M | `/draw` canvas (mouse/touch/stylus, Undo, Clear); top 12 with similarity; Web Worker; offline after load; text-search alternative; "None of these? Request it"; sketches never stored unless opted in | US-08–11, US-54 |
| F3 | **Components hub** | M | page per component and preset (652); aliases 301 → target; live themed demo, states playground, props table, anatomy, keyboard, ARIA, motion & reduced-motion notes; honest status badge; install tabs: package · copy source · `npx shadcn add <url>` · `npx @tarunno/artui-cli add` | US-12–14 |
| F4 | **Theme Lab** | M | palette (68) + style pack (15) + motion (8×3) + density + mode; re-themes the site or a template live; export ThemeConfig JSON / CSS vars / Tailwind v4 `@theme`; share URL; homepage "Shuffle palette" | US-15, US-18 |
| F5 | **Palettes hub** | M | 68 palette pages + 7 group pages; preview on components; contrast table; copy CSS/JSON/Tailwind/shadcn vars; Bangladesh spotlight | US-16, US-17 |
| F6 | **Templates** | M | ≥ 14 targeted (launch with those passing QA); live desktop/mobile preview in any palette; "Use template" → `npx @tarunno/artui-cli create <slug> --target astro\|next\|vite` + GitHub template link; StackBlitz is N | US-19–22 |
| F7 | **Add to my AI agent** | M | remote MCP (`/mcp`, Streamable HTTP, 10 read-only tools); local stdio `npx -y @tarunno/artui-mcp`; installs for Claude Code (`claude mcp add` + plugin marketplace with agent skill), Cursor deeplink, Codex, generic JSON; VS Code and Claude Desktop only after Phase 0 verification; `llms.txt` + `llms-full.txt`; MCP directory listings; version shown everywhere | US-05, US-14, US-23–28, US-51 |
| F8 | **Sound** | M | off by default; one global toggle; volume; explicit previews; never the only feedback | US-29 |
| F9 | **Search everywhere** | M | Ctrl/⌘ K + header button; icons, components, palettes, templates; client-side; index lazy-loaded | US-04, US-32 |
| F10 | **Support / donate** | M | `/support` + `/bn/support`: three equal tabs Card (Gumroad) · Crypto (Binance, mandatory, never hidden) · bKash; BD visitors open on bKash, others on Card; address-integrity rules | US-33–36 |
| F11 | **Bangla pages** | S (low-data part M) | `/bn` landing, `/bn/support` (M via F10), `/bn/guide`, `/bn/privacy` (M via F19); hreflang; low-data default | US-31, US-37 |
| F12 | **Community** | S (abuse part M) | request board with votes (Turnstile, rate limit, moderation); supporters wall (opt-in, verified, no amounts); real copy/install counters | US-38–40, US-52 |
| F13 | **"Tokens saved"** | S | labelled estimate = real copy+install events × documented tokens-per-item from the benchmark ⟦MEASURE: tokens_per_item⟧; hidden until benchmark exists | US-41 |
| F14 | **Hire the team** | S | `/hire` lead form (Convex) incl. "commission a pack"; optional email notification; sponsor slots [POST]; workshops [POST] | US-42, US-56, US-57 |
| F15 | **Benchmark** | S | `/benchmark` publishes date, model, prompt, time, token cost, rounds — only after Hisan runs it | US-43 |
| F16 | **Changelog, status, contributing, licences** | S | `/changelog` (from Changesets), status link, `CONTRIBUTING.md`, `/license` | US-44 |
| F17 | **Docs hub** | S | `/docs` getting started, icons, components, theming, palettes, templates, CLI, MCP | US-45 |
| F18 | **Admin & moderation** | S | `/admin` behind Cloudflare Access + Convex admin token; approve/reject requests and supporters; read leads | US-46 |
| F19 | **Legal, privacy, disclaimers** | M | `/privacy`, `/bn/privacy`, `/license`, `/about`; footer + `/agents` disclaimer | US-47 |
| F20 | **Preferences, a11y, device resilience** | M | reduced motion (system + site toggle), low-data mode, language switch, works in FB in-app + Samsung Internet | US-30, US-31, US-53 |
| F21 | **Articon v1.1 [LAUNCH]** | M | keywords EN+BN for all icons, `searchIcons` + index, 20-icon Bangladesh pack, 10 redraws, WebKit/Firefox QA, sound pass, `@tarunno/articon@1.0.0` | US-04, US-07, US-48 |
| F22 | **ArtUI v1.1 [LAUNCH]** | M | `@tarunno/artui@1.0.0`, `docs:json`, copy-paste registry, Bangla/BD components, illustration system, ≥ 14 templates, marketing motion components, behaviour tests for 60 key components, RTL pass, WebKit/Firefox smoke | US-12, US-13, US-21, US-48 |
| F23 | **Palettes package** | M | `@tarunno/artui-palettes` with licence and Tailwind/shadcn/DTCG/ThemeConfig exports | US-16, US-48 |
| F24 | **SEO & sharing** | M | real URLs, unique metadata, JSON-LD, OG images, hreflang, sitemaps, robots, IndexNow, Search Console + Bing | US-49 |
| F25 | **CLI** | M | `@tarunno/artui-cli` (bin `artui`): `init`, `add`, `create`, `theme`, `search` | US-13, US-20, US-50 |

**Counts:** 25 features — 17 Must (F1–F10, F19–F25; F11/F12 carry Must sub-parts), 8 Should (F11–F18).

## 5. Launch acceptance (Definition of "launched")
1. Every Must story's AC passes (`user-stories.md`), evidenced in `PROGRESS.md` and `review-log.md § 3`.
2. G2 thresholds met on the 5 key pages; axe 0 serious/critical across one URL per route type.
3. `/support` Crypto tab shows Hisan's real Pay ID/addresses (typed by him), and the CI hash check is green.
4. `@tarunno/*` 1.0.0 packages published with provenance (blocked by ⟦ASK: npm_org⟧).
5. `robots.txt` allows indexing, sitemaps submitted to Google and Bing, IndexNow pinged.
6. No ⟦MEASURE⟧ value is visible on any public page unless it has been measured and recorded in `PROGRESS.md`.

## 6. Out of scope (v1.0)
- Visitor accounts, logins, favourites sync (favourites live in `localStorage`).
- Paid tiers, paywalls, "pro" components, licence keys — **everything stays free**.
- React Native, Flutter, native mobile apps; Vue/Svelte/Angular component ports (icons work via web component/DOM).
- Figma plugin or Figma community file (an SVG import pack is [POST]).
- Full Bangla translation of every page (only `/bn`, `/bn/support`, `/bn/guide`, `/bn/privacy` and key microcopy).
- User-uploaded icons/components or any user-generated HTML.
- Learned (ML) draw-to-find model; PNG/WebP/GIF/WebM icon exports; Lottie.
- Sponsor slots, workshops/courses, Patreon, Open Collective (applies in week 2), SupportKori (optional, ⟦ASK: supportkori⟧).
- Public donation totals; leaderboards of supporters by amount.
- Server-side rendering per request (everything is pre-rendered; only `/mcp` runs code at the edge).
- Moving tarunno.tech's main website off Vercel (only DNS may move — ADR-02).
- Logos of third-party vendors anywhere unless their brand rules are verified and recorded.

## 7. Assumptions & constraints
**Constraints (facts):**
- Stack: Convex backend; public GitHub repo; Cloudflare hosting; **no Vercel** for this product; builders are Claude Code + Claude in Chrome `[FACT §3.5]`.
- ৳0/month at launch on free tiers `[FACT §2]`.
- Team: Hisan + Claude Code (three parallel sessions/worktrees) `[FACT §2, §9.2]`.
- npm: unscoped `artui` is taken → publish under `@tarunno` `[FACT §D4]`.
- Crypto via Binance is mandatory at launch; Hisan handles permission and tax `[FACT §5.3]`.
- tarunno.tech DNS is at get.tech; email on Titan; site on Vercel `[FACT §3.6]`.

**Assumptions (to verify in Phase 0; each has a fallback in `ADRs.md`):**
- A1 Cloudflare free-plan Workers static-asset limits fit ~7–8k files ⟦MEASURE: cf_limits⟧ ⟦MEASURE: asset_file_count⟧.
- A2 Workers can serve a Streamable-HTTP MCP endpoint with the official TypeScript SDK on the free plan.
- A3 Astro 6 static build of ~1,450 pages + OG images finishes in ≤ 10 min on GitHub Actions ⟦MEASURE: build_time⟧.
- A4 Convex free plan covers launch-week counters/forms with batching ⟦MEASURE: convex_limits⟧.
- A5 Gumroad pays out to a Bangladeshi bank account after verification (re-check fees, minimums at setup) `[FACT §6.1]`.
- A6 Hisan is available for the human checkpoints listed in `roadmap.md § 5` (sign-ins, DNS, review sheets, addresses).

## 8. Open questions (every ASK; full list with interim defaults in `OPEN-QUESTIONS.md`)
**Launch blockers:** ⟦ASK: npm_org⟧ · ⟦ASK: github_repo⟧ · ⟦ASK: dns_option⟧ · ⟦ASK: crypto_addresses⟧ · ⟦ASK: bkash_number⟧ · ⟦ASK: gumroad⟧ · ⟦ASK: cloudflare_account⟧ · ⟦ASK: convex_account⟧.
**Needed before launch, with safe defaults:** palettes_licence (MIT) · supporter_pack (4 wallpapers + badge set) · bkash_rules (personal Send Money) · refund_wording · name_clash · search_console · bing · admin_email · lead_email (none → Convex dashboard) · hire_offer (no prices) · commission_terms (quote on request) · bangla_proofread · draw_testset · benchmark_run (no numbers until run) · device_check · sr_check · bd_privacy · tarunno_link · mcp_registry_namespace · launch_posts (Hisan posts himself) · vendor brand rules (text names only).
**Non-blocking:** crypto_permission_ref · supportkori · open_collective (week 2) · cf_paid · sponsor_terms [POST].

## 9. Release definition
- Site v1.0 at `artui.tarunno.tech`; packages `@tarunno/articon`, `@tarunno/artui`, `@tarunno/artui-palettes`, `@tarunno/artui-cli`, `@tarunno/artui-mcp` at **1.0.0** `[PROXY]` (§9.2).
- `registryVersion` = `1.0.0+<8-char content hash>` printed in the site footer, MCP `serverInfo.version`, every tool result and `artui --version`.
