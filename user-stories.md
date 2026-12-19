# user-stories.md — ArtUI
**Status:** APPROVED (Step 2, 15 Dec 2026) · **UPDATED** after Step 3 grilling (changes marked `⟨G-nn⟩`, see `grilling-notes.md § 3`).
**Priority tags:** **M** = Must-Have (launch blocker), **S** = Should-Have (launch if time allows; cut order in `roadmap.md § 6`), **N** = Nice-to-Have / [POST].
**Traceability:** every story links to a feature (`F-nn`, `PRD.md § 4`). Must stories carry acceptance criteria (AC). Spec sections (`S-nn`) and phases (`P-n`) are mapped in `review-log.md § 3`.

## 1. Personas
| ID | Persona | Context | Top need | Source |
|---|---|---|---|---|
| PER-1 | **AI-first builder** | Builds with Claude Code, Cursor or Codex; US/EU/Asia; desktop | One-click MCP install; agent-ready code | §4.2 |
| PER-2 | **Front-end / React developer** | Impatient senior dev from the US or EU; skeptical of "free" kits; keyboard user | Copy/install fast; per-component docs; honest claims | §4.2, §2 Step 3 |
| PER-3 | **Designer / no-code maker** | Canva, Figma, slides; doesn't write code | SVG downloads; palettes; Theme Lab | §4.2 |
| PER-4 | **Bangladeshi student developer** | Low-end Android, slow/expensive data, often in the Facebook in-app browser; reads Bangla and English | Bangla pages; low data use; Bangla-ready components; bKash | §4.2, §4.6 |
| PER-5 | **Agency / freelancer** (incl. Tarunno's team) | Builds client sites quickly | Templates for client work | §4.2 |
| PER-6 | **Company** | Developer-tool company or SME | Sponsorship and custom commissions; hire Tarunno | §4.2, §6.2 |
| PER-7 | **AI agent** | An MCP client acting for PER-1/PER-2 | Stable, typed, read-only tools; `llms.txt` | §4.4 F7 |
| PER-8 | **Supporter / donor** | International (card, crypto) or Bangladeshi (bKash) | A safe, quick way to give | §6.1 |
| PER-9 | **Maintainer (Hisan)** | One person + Claude Code | Low-effort moderation; safe money config; drift-free releases | §9.1 |
| PER-10 | **Assistive-tech / motion-sensitive user** | Screen reader, keyboard only, vestibular sensitivity | Everything usable without motion, sound or a mouse | §10.1 |

## 2. Stories by feature

### F1 — Icons hub
- **US-01 (M) — PER-2.** As a front-end developer, I want to browse icons by category and see them move on hover and focus, so that I can judge the motion before I use one.
  - AC1: `/icons` lists every icon in the current registry (597 at Phase 1, 617 after Articon v1.1) with category filter chips (24 categories after v1.1) and variant/size/stroke/colour controls.
  - AC2: hover, focus or tap plays the icon's motion once; under `prefers-reduced-motion` or the site's "Reduce motion" setting no icon animates.
  - AC3: the grid stays responsive while scrolling on a mid-range Android (no long task > 200 ms in a Chrome trace ⟦MEASURE: icons_grid_longtask⟧).
- **US-02 (M) — PER-2.** As a front-end developer, I want to copy an icon as React, JSX, SVG, HTML web component or Vue, so that I can paste it into any stack.
  - AC1: `/icons/[name]` has a copy menu with React, JSX, SVG, HTML (`<articon-icon>`), Vue snippet and "Copy as agent prompt".
  - AC2: each copy shows "Copied" for 2 s, announces it to screen readers, and records one anonymous `copy` event.
  - AC3: the copied React snippet compiles in a fresh Vite + React app with `@tarunno/articon` installed (CI fixture).
- **US-03 (M) — PER-3.** As a designer, I want to download an icon as SVG in my chosen variant, size and colour, so that I can use it in Figma or Canva.
  - AC1: "Download SVG" saves `<name>-<variant>.svg` with the chosen colour baked in (or `currentColor` if "Theme colour" is chosen).
  - AC2: the file opens in a browser and in Figma without errors (manual check by Hisan on 3 icons).
- **US-04 (M) — PER-4.** As a Bangladeshi student, I want to search icons in Bangla, so that I find "টাকা" or "ঘণ্টা" without knowing the English name.
  - AC1: searching "টাকা" returns `taka-sign` in the top 5; "ঘণ্টা" returns `bell` in the top 5 (Articon v1.1 fixture set of 40 queries, 10 Bangla).
  - AC2: search results appear within 100 ms of typing on desktop and within 200 ms on a mid-range Android ⟦MEASURE: search_latency⟧.
- **US-05 (M) — PER-1.** As an AI-first builder, I want "Copy as agent prompt" on every icon page, so that I can paste exact install-and-use instructions into my agent.
  - AC1: the copied text names the package, the import line, the props used and the accessibility rule (`label` when meaningful, otherwise decorative).
- **US-06 (S) — PER-2.** As a developer, I want each icon page to show its motion and sound spec, related icons and the templates that use it, so that I can pick consistently.
- **US-07 (M) — PER-4.** As a Bangladeshi developer, I want a Bangladesh category with taka, rickshaw, CNG and boat icons, so that I can build local products.
  - AC1: `/icons/category/bangladesh-south-asia` lists the 20 Bangladesh-pack icons once Articon v1.1 merges (M3, `roadmap.md § 3`).
  - AC2: worship-place and monument icons never play playful motion (static or calm reveal only).
- **US-55 (N, [POST]) — PER-3.** As a designer, I want PNG/WebP downloads at 32–256 px, so that I can use icons where SVG isn't accepted.

### F2 — Draw to find
- **US-08 (M) — PER-3.** As anyone, I want to sketch an icon with mouse, touch or stylus and see the closest matches while I draw, so that I find an icon whose name I don't know.
  - AC1: `/draw` has a canvas with Undo and Clear; results update at most 150 ms after each stroke ends and show the top 12 with a similarity percentage.
  - AC2: matching runs in a Web Worker; the main thread never blocks for more than 50 ms during matching ⟦MEASURE: draw_main_thread⟧.
  - AC3: top-5 accuracy on Hisan's 50-sketch test set is measured and published on `/draw` ("How well does this work?") — the number shown is the measured one ⟦MEASURE: draw_top5⟧.
- **US-09 (M) — PER-4.** As a student on a slow connection, I want draw-to-find to keep working after the page has loaded, even offline, so that a dropped connection doesn't break it. ⟨G-06⟩
  - AC1: after the first load, turning on airplane mode and drawing still returns results (features and worker cached by the service worker scoped to `/draw`).
  - AC2: the draw feature file is ≤ 250 KB gzip ⟦MEASURE: draw_features_size⟧; on `/bn` low-data mode it loads only after the user taps "Start drawing".
- **US-10 (S) — PER-3.** As a designer, I want "None of these? Request it" under the results, so that I can ask for an icon that doesn't exist.
- **US-11 (M) — PER-10 / any.** As a visitor, I want my sketch to stay on my device unless I choose to share it, so that drawing is private.
  - AC1: no network request carries stroke data unless the "Share this sketch to improve matching" checkbox is ticked and the user presses Submit.
  - AC2: the privacy page states this in English and Bangla.
- **US-54 (M) — PER-10.** As a keyboard or screen-reader user, I want an equivalent way to find icons on `/draw`, so that the feature doesn't exclude me. ⟨G-13⟩
  - AC1: `/draw` shows a labelled "Prefer typing? Search icons" field above the canvas that runs the same icon search; the canvas has an accessible name and instructions.

### F3 — Components hub
- **US-12 (M) — PER-2.** As a developer, I want a page per component and preset with a live themed demo, a states playground, a props table, anatomy, keyboard and ARIA notes, so that I know how it behaves before I install it.
  - AC1: `/components/[name]` exists for every component and preset (652 pages); every alias name redirects (301) to its target.
  - AC2: props, anatomy, states, keyboard and ARIA come from `docs/<Name>.json` (ArtUI v1.1); if that JSON is missing the page still renders from `registry/manifest.json` and shows "Full docs coming soon".
  - AC3: the page shows the component's test status honestly (`tested` / `documented` / `implemented`) with a link to what each means.
- **US-13 (M) — PER-2.** As a developer, I want to install a component by package import, by copying its source, with `npx shadcn add <url>` or with `npx @tarunno/artui-cli add <name>`, so that I choose my own trade-off.
  - AC1: all four tabs are present; each command is copyable; the shadcn URL returns valid registry-item JSON at `/r/<name>.json`.
  - AC2: CI installs one generated item into a clean Vite app and a clean Next.js app (ArtUI v1.1 §2.5).
- **US-14 (M) — PER-7.** As an AI agent, I want `get_component` to return the import snippet or the full source plus props, so that I can use the component correctly without browsing.
  - AC1: see `specs.md § S-32` tool contract; response includes `version` equal to the site's registry version.

### F4 — Theme Lab
- **US-15 (M) — PER-3.** As a designer, I want to pick a palette, style pack, motion personality, density and mode and see the whole site or a template re-theme live, then export it, so that I get a theme I can use.
  - AC1: `/theme-lab` controls: 68 palettes, 15 style packs, 8 motion personalities × 3 intensities, 3 densities, light/dark/system.
  - AC2: changes apply in < 100 ms without a page reload; the preview switcher offers "This site" and every template.
  - AC3: Export gives ThemeConfig JSON, CSS variables and Tailwind v4 `@theme`; "Share" copies a URL that restores the same theme.
- **US-18 (S) — any.** As a visitor, I want a "Shuffle palette" button on the homepage, so that I see the kit re-skin itself instantly.

### F5 — Palettes hub
- **US-16 (M) — PER-3.** As a designer, I want a page per palette with a component preview, a contrast table and copy buttons for CSS, JSON, Tailwind and shadcn variables, so that I can use it anywhere.
  - AC1: `/palettes/[slug]` exists for all 68 palettes; contrast values come from `palettes.json` (`contrast.*`), not recomputed copy.
  - AC2: four copy formats are byte-identical to `@tarunno/artui-palettes` generated exports.
- **US-17 (S) — PER-4.** As a Bangladeshi developer, I want the 8 Bangladesh palettes spotlighted, so that I can find local identity colours fast.

### F6 — Templates
- **US-19 (M) — PER-5.** As an agency developer, I want a live desktop and mobile preview of each template in any palette, so that I can show a client options.
  - AC1: `/templates/[slug]` shows desktop and mobile previews (iframe of `/templates/[slug]/preview`) with a palette picker and light/dark toggle.
  - AC2: on low-data mode or `saveData`, previews show static screenshots until "Load live preview" is pressed.
- **US-20 (M) — PER-5.** As an agency developer, I want "Use template" to give me a one-line command and a GitHub template link, so that I can start a client project in a minute.
  - AC1: the command `npx @tarunno/artui-cli create <slug> --target astro|next|vite` produces a runnable project (CI runs `install && build` for each target on one template).
- **US-21 (M) — PER-4.** As a Bangladeshi developer, I want a Bangladeshi COD storefront template in Bangla with BDT prices and BD address fields, so that I can launch a local shop.
  - AC1: the template uses `formatBDT` (south-asian grouping), `BDPhoneField`, `BDAddressFields`, `DeliveryZonePicker`, `MobileWalletPicker` (no third-party logos) and a COD confirmation step.
- **US-22 (N) — PER-5.** As a developer, I want "Open in StackBlitz", so that I can try a template without installing anything.

### F7 — "Add to my AI agent"
- **US-23 (M) — PER-1.** As an AI-first builder, I want copyable one-line installs for Claude Code, Cursor (deeplink), Codex and a generic JSON config, so that my agent can use ArtUI in under 2 minutes.
  - AC1: `/agents` shows a card per client with the exact command or deeplink and a manual JSON fallback under every one-click option.
  - AC2: Hisan completes each of the three installs and a first tool call within 2 minutes ⟦MEASURE: mcp_install_time⟧.
  - AC3: client names appear as text only; no vendor logos unless their brand rules were checked and recorded in `LEGAL-CHECKLIST.md § 3`.
- **US-24 (M) — PER-7.** As an AI agent, I want a remote, read-only MCP server with tools to search and get icons, components, palettes and templates, build a theme and read design rules, so that I can produce good UI for my user. ⟨G-01⟩
  - AC1: `https://artui.tarunno.tech/mcp` (Streamable HTTP) lists exactly the 10 tools in `specs.md § S-32` with JSON Schemas.
  - AC2: no auth; rate-limited per IP; over-limit calls return the MCP error described in S-32 with a retry hint and a pointer to the local server.
- **US-25 (M) — PER-1.** As an AI-first builder, I want a local stdio MCP server via `npx`, so that my agent works offline or behind a firewall.
  - AC1: `npx -y @tarunno/artui-mcp` starts a stdio server with the same 10 tools and identical outputs for the same registry version.
- **US-26 (M) — PER-7.** As an AI agent, I want `/llms.txt` and `/llms-full.txt`, so that I can learn the kit from one URL.
  - AC1: both files are generated from the registry at build; `llms.txt` follows the llms.txt convention (H1, summary, sections of links).
- **US-27 (S) — PER-1.** As a Claude Code user, I want a plugin from a marketplace that bundles the MCP server and an ArtUI skill, so that my agent knows the design rules too.
- **US-28 (S) — PER-1.** As a VS Code or Claude Desktop user, I want a one-click install, so that setup is as easy as Cursor's (shown only after Phase 0 verification).
- **US-51 (M) — PER-7.** As an AI agent, I want every response to carry the registry version and to match what the site shows, so that I never mix versions. ⟨G-11⟩
  - AC1: site footer, MCP `server.version`, every tool result and the CLI `--version` print the same `registryVersion`.

### F8 — Sound
- **US-29 (M) — any.** As a visitor, I want sound off by default with one global toggle and a volume control, so that the site never surprises me. ⟨G-09⟩
  - AC1: no audio plays before the user turns sound on; the toggle state persists in `localStorage`.
  - AC2: sound is never the only feedback (every sound has a visual equivalent).
  - AC3: previews on icon and component pages play only on explicit press while sound is on.

### F9 — Search everywhere
- **US-32 (M) — PER-2.** As a developer, I want instant search across icons, components, palettes and templates from any page (Ctrl/⌘ K and a header button), so that I jump straight to what I need.
  - AC1: results grouped by type, keyboard navigable, opening a result navigates to its page.
  - AC2: the search index loads on first open (not on page load); ≤ 150 KB gzip for icons, ≤ 60 KB gzip for the rest ⟦MEASURE: search_index_size⟧.

### F10 — Support / donate
- **US-33 (M) — PER-8 (international).** As an international supporter, I want to pay by card, Apple Pay or Google Pay, so that supporting takes seconds.
  - AC1: the Card tab links to the Gumroad Supporter Pack (pay what you want, from $3) and explains what the pack contains; no payment script is loaded on the site.
- **US-34 (M) — PER-8 (crypto).** As a crypto donor, I want the Binance Pay ID and wallet addresses with their exact network, a QR code and a clear warning, so that my donation isn't lost. ⟨G-03⟩
  - AC1: the Crypto tab is always visible (never hidden or disabled); each address shows its coin and network, "Send only on this network, or the funds are lost", a memo/tag line where the network needs one, a QR generated from the same string, and the first and last 6 characters in bold.
  - AC2: any fee mention reads "network fees apply"; the page never says "0% fee" alone.
- **US-35 (M) — PER-8 (Bangladesh).** As a Bangladeshi supporter, I want to send money by bKash with preset amounts and Bangla instructions, so that it feels familiar.
  - AC1: visitors whose `CF-IPCountry` is BD (via a header injected for `/support` only) or who use `/bn/support` open on the bKash tab; others open on Card.
  - AC2: presets ৳50 / ৳100 / ৳500; the number has a copy button; a QR is shown only if Hisan provides his bKash QR image.
- **US-36 (M) — PER-9.** As the maintainer, I want wallet addresses to live in one file that only I can change and that CI checks against my stored hashes, so that nobody can silently swap them. ⟨G-03⟩
  - AC1: `apps/web/src/config/support.ts` is the only source; `CODEOWNERS` requires `@<hisan>` review; CI fails if any address's SHA-256 is not in the `SUPPORT_ADDRESS_HASHES` secret.

### F11 — Bangla pages
- **US-37 (S) — PER-4.** As a Bangladeshi student, I want a Bangla landing page and a Bangla "how to use with Claude Code / Cursor" guide, so that I can start in my language.
- **US-31 (M) — PER-4.** As a student on expensive data, I want low-data mode on by default on `/bn` pages and whenever my browser asks to save data, so that the site is cheap to use. ⟨G-08⟩
  - AC1: in low-data mode: no autoplay, no marquee animation, no smooth-scroll library, no live template iframes until tapped, system Bengali fonts only.
  - AC2: `/bn` transfers ≤ 300 KB on first load ⟦MEASURE: bn_first_load_bytes⟧.

### F12 — Community
- **US-38 (S) — PER-3.** As a designer, I want to request an icon or component and vote on others' requests, so that the most wanted items get made.
- **US-39 (S) — PER-8.** As a supporter, I want to appear on a supporters wall if I opt in, so that I'm thanked publicly (no amounts shown).
- **US-40 (S) — PER-2.** As a developer, I want to see real copy and install counters, so that I can tell what others use.
- **US-52 (M) — PER-9.** As the maintainer, I want every public form and the MCP endpoint protected against spam, scraping and cost blow-ups, so that free tiers survive launch week. ⟨G-01, G-04⟩
  - AC1: Turnstile on every form; Convex rate limits per IP-hash and per action; MCP rate limit per IP; no user-generated HTML; moderation before anything is public.

### F13 — "Tokens saved"
- **US-41 (S) — any.** As a visitor, I want a labelled estimate of tokens saved, based on real copy and install events and a documented method, so that the claim is honest.

### F14 — Hire the team / commissions
- **US-42 (S) — PER-6.** As a company or SME, I want to send Tarunno a project brief or commission an icon/template pack, so that I can get custom work built with ArtUI.
- **US-56 (N, [POST]) — PER-6.** As a developer-tool company, I want a clearly labelled sponsor slot, so that I can reach ArtUI's audience.
- **US-57 (N, [POST]) — PER-4.** As a Bangladeshi student, I want a paid Bangla workshop, so that I can learn to build with Claude Code + ArtUI.

### F15 — Benchmark
- **US-43 (S) — PER-2.** As a skeptical developer, I want a benchmark page with the date, model, prompt, time, token cost and correction rounds, so that I can check the hero's claim.

### F16 — Changelog, status, contributing, licences
- **US-44 (S) — PER-2.** As a developer, I want a changelog, a status link, a contribution guide and licence pages, so that I can trust and contribute to the project.

### F17 — Docs hub
- **US-45 (S) — PER-2.** As a developer, I want getting-started, theming, CLI, MCP and package docs at `/docs/*`, so that I can go beyond copy-paste.

### F18 — Admin & moderation
- **US-46 (S) — PER-9.** As the maintainer, I want a protected `/admin` page to approve or reject requests and supporter entries, so that moderation takes minutes a day.

### F19 — Legal, privacy, disclaimers
- **US-47 (M) — any.** As a visitor, I want a plain-language privacy page in English and Bangla and clear "not affiliated" disclaimers, so that I know what's collected and who runs the site.
  - AC1: `/privacy` and `/bn/privacy` exist; the footer and `/agents` show "Not affiliated with Anthropic, OpenAI, Cursor or any agent vendor."; `/license` lists MIT (both copyright lines), the palettes licence and font OFL notices.

### F20 — Preferences, accessibility and device resilience
- **US-30 (M) — PER-10.** As a motion-sensitive user, I want the site to honour my reduced-motion setting everywhere and offer its own "Reduce motion" switch, so that nothing moves unless I want it to.
  - AC1: with reduced motion: no smooth-scroll library, no marquee, no scroll-linked animation, no icon motion; static equivalents shown.
- **US-53 (M) — PER-4.** As a student using the Facebook in-app browser or Samsung Internet, I want the site to work fully, so that a shared link isn't a dead end. ⟨G-08⟩
  - AC1: Chrome QA smoke passes in Chrome Android, Samsung Internet (UA emulation + one real-device check by Hisan), Facebook in-app (real-device check), Safari iOS, Firefox.

### F21–F23 — Packages (Articon v1.1, ArtUI v1.1, palettes)
- **US-48 (M) — PER-2.** As a developer, I want `@tarunno/articon`, `@tarunno/artui`, `@tarunno/artui-palettes`, `@tarunno/artui-cli` and `@tarunno/artui-mcp` on npm at 1.0.0 with provenance, so that I can install them normally.
  - AC1: `npm view @tarunno/<pkg>@1.0.0` shows provenance; README links to the site; `artui` (unscoped) is never referenced as an install name.

### F24 — SEO & sharing
- **US-49 (M) — PER-2.** As a developer searching Google for "animated bell icon svg", I want a real, fast page for that icon with a clear title and preview image, so that I can find ArtUI from search.
  - AC1: every programmatic page has a unique `<title>`, meta description, H1, canonical URL, JSON-LD and OG image; sitemaps list every indexable URL; no hash routes anywhere.

### F25 — CLI
- **US-50 (M) — PER-2.** As a developer, I want `npx @tarunno/artui-cli` with `init`, `add`, `create`, `theme` and `search`, so that I can work from my terminal.
  - AC1: commands and outputs as in `specs.md § S-33`; `artui --version` prints the CLI and registry versions.

## 3. Coverage of Hisan's asks (`[FACT §3.7]`)
| # | Hisan's ask | Stories |
|---|---|---|
| 1 | Ready-made icons, UI, templates with sound and perfect palettes | US-01–03, US-12–13, US-16, US-19–21, US-29 |
| 2 | Easy to use | US-02, US-13, US-20, US-23, US-32, US-50 |
| 3 | Usable by any AI agent via MCP / one-click installs | US-05, US-14, US-23–28, US-51 |
| 4 | Beautiful site built from the elements themselves | US-01, US-15, US-18, US-19 (+ `design-reference.md`) |
| 5 | Everything free for everyone | US-13, US-20, US-48 (no paywall anywhere; `PRD.md § 6`) |
| 6 | Draw the icon to find one | US-08–11, US-54 |
| 7 | Donations: crypto (Binance, mandatory) + bKash | US-34, US-35, US-36 (+ US-33 card) |
| 8 | Earn money worldwide, especially Bangladesh | US-33–35, US-42, US-56–57 |
| 9 | Strong SEO | US-49, US-37 (hreflang), US-44 |
| 10 | Prompts to keep improving icons/UI | US-07, US-21, US-48 (ENHANCE tracks scheduled in `roadmap.md`) |

## 4. Counts
- **Total stories:** 57 — **Must 37**, **Should 16**, **Nice/[POST] 4**.
- Personas covered: all 10 (PER-7 AI agent included).
