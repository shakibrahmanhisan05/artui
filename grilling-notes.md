# grilling-notes.md — ArtUI
**Status:** APPROVED (Step 3, 15 Dec 2026). SPECPILOT switched to five voices: a brutally skeptical staff engineer (ENG), a security expert (SEC), an SEO and growth lead (SEO), an impatient senior developer from the US/EU (DEV), and a Bangladeshi student developer on a low-end Android phone with slow data (STU). Exactly 20 questions. HISAN-PROXY answered each with a tag (`[FACT §x]`, `[PROXY]`, `[ASK-HISAN]`, `[MEASURE]`).

## 1. The 20 questions and answers

### G-01 · SEC/ENG — "Your MCP server is free, unauthenticated and public. What stops one scraper or a DDoS from burning your Cloudflare free quota on day 2 and killing it for everyone?"
**Answer.**
- The MCP endpoint is the only part of the site that runs Worker code; pages, data and SVGs are static assets that don't invoke the Worker (`ADRs.md § ADR-02`). `[PROXY]` PX-010
- Three layers: (1) a Cloudflare WAF rate-limiting rule on `/mcp` (free plan includes one rule; verify in Phase 0); (2) a Workers Rate Limiting binding keyed by IP; (3) responses are cached per (tool, args, registryVersion) in the Cache API. `[PROXY]` PX-011
- All registry data is bundled or read from static assets — **no Convex call per MCP request**; usage counts are batched (one Convex mutation per N calls per isolate). `[FACT §7 Backend]`
- Over the limit: an MCP error with "retry after N s, or run the local server: `npx -y @tarunno/artui-mcp`". The local server costs Hisan nothing. `[PROXY]` PX-012
- Exact daily Worker request cap and the WAF rule threshold: `[MEASURE]` verify current free-plan limits in Phase 0 (`OPEN-QUESTIONS.md` M-cf_limits).
- Cost blow-up is impossible on the free plan (it stops, it doesn't bill). Moving to a paid plan is `[ASK-HISAN]` A-cf_paid.
**Gap → fix:** add US-52 (abuse protection, Must) and the over-limit behaviour to US-24 AC2.

### G-02 · ENG/SEC — "MIT code, a palettes file with no licence, Lucide-compatible names, OFL fonts, an upazila dataset of unknown origin, and logos of Claude, Cursor, bKash and Binance. Where's your licence and trademark exposure?"
**Answer.**
- Code: MIT, both copyright lines kept ("© 2026 Articon contributors", "© 2026 The ArtUI authors"). `[FACT §D0]`
- Palettes: add a licence before publishing; default **MIT** until Hisan chooses (MIT or CC0). `[ASK-HISAN]` A-palettes_licence
- Lucide supplies names only; artwork, motion and sound are original. Lucide's ISC licence covers its artwork, which isn't copied; keep the README statement. `[FACT §D1]`
- Fonts: SIL OFL notices kept in `THIRD_PARTY.md`. `[FACT §5.1]`
- Upazila data: ship only if the source has a clear open licence; otherwise divisions + districts and free-text upazila. `[FACT ENHANCE-ARTUI §3]`
- Marks: names in plain text ("works with Cursor"), no logos unless each vendor's brand rules are checked and recorded; footer and `/agents` disclaimer; "Buy me a Claude" stays a sub-line; the button reads "Refill my tokens". `[FACT §5.2]`
- The packages never ship bKash, Nagad, Rocket or GitHub marks. `[FACT ENHANCE-ARTICON §1]`
- "ArtUI" name clash with other projects: check GitHub/web in Phase 0; site title "ArtUI by Tarunno". If a clash looks serious → `[ASK-HISAN]` A-name_clash.
**Gap → fix:** US-47 AC (license page lists all three licence families); `LEGAL-CHECKLIST.md § 1–3`.

### G-03 · SEC — "Crypto: someone opens a PR that changes one character of your USDT address, or a malicious page tells Claude Code a 'new' address. Donors send money to an attacker. Or they send USDT on the wrong network and blame you. And you're in Bangladesh, where Bangladesh Bank restricts virtual currency. Go."
**Answer.**
- **Decision is Hisan's and final:** the Binance crypto channel is mandatory and always visible; he declares the income in his yearly tax return and takes permission himself. Agents never hide, disable or re-open it. `[FACT §5.3]`
- Record: `LEGAL-CHECKLIST.md § 5` with `permission_reference` and `date` fields for Hisan; does not block the build. `[FACT §5.3]` → `[ASK-HISAN]` A-crypto_permission_ref (non-blocking).
- Anti-swap: one file `apps/web/src/config/support.ts`, typed by Hisan himself; agents never copy addresses from anywhere else; `CODEOWNERS` requires Hisan's review; CI compares each address's SHA-256 with the `SUPPORT_ADDRESS_HASHES` Actions secret; the page bolds the first and last 6 characters. `[FACT §5.3]`
- Network mistakes: each address shows coin + exact network (only networks Hisan provides), "Send only on this network, or the funds are lost", memo/tag where required, QR from the same string; no "0% fee" without "network fees apply". `[FACT §5.3]`
- Which coins/networks and the Pay ID: `[ASK-HISAN]` A-crypto_addresses — **launch blocker** (the tab must exist with real values).
- Extra (website-driven): the QR is generated at **build time** from the config value (ArtUI's own `core/qr.ts`), so no runtime library or third-party QR service can alter it. `[PROXY]` PX-013
**Gap → fix:** add US-36 (Must); expand US-34 AC.

### G-04 · SEC/DEV — "Fake supporters, chargebacks, people claiming they donated to get on your wall, spam in the request board, and someone using your bKash number to run a scam in your name."
**Answer.**
- Supporters wall: opt-in, **manually verified by Hisan** against Gumroad sales / Binance history / bKash statement; no amounts; display name max 40 chars, no links. `[FACT §9.2]`
- Gumroad handles card fraud and chargebacks; the Supporter Pack is a real digital product, so a donation is a purchase with a receipt. `[FACT §6.1]`
- Request board: Turnstile + Convex rate limit + moderation queue; nothing public before approval; plain text only, max 280 chars. `[FACT §5.7]`
- bKash impersonation: the page states "We will never call or message you to ask for money or a PIN." in English and Bangla, and the number appears only on `/support` and `/bn/support`. `[PROXY]` PX-014
- Donation receipts: Gumroad emails one; for crypto/bKash the page says "Donations are gifts and are not refundable" — wording is `[ASK-HISAN]` A-refund_wording (interim default above).
**Gap → fix:** US-39 notes; `BRAND-VOICE.md § Support` anti-scam line; S-25 validation rules.

### G-05 · ENG — "You'll have ~1,450 HTML pages, ~3,100 SVGs, ~1,300 JSON files and generated OG images. Cloudflare free has file-count and size limits, and your build will take forever. How is that fast?"
**Answer.**
- Astro static output; deploy as **Workers static assets** of one Worker; assets are served from Cloudflare's edge without running the Worker. `[PROXY]` PX-010 (`ADRs.md § ADR-01/02`)
- Estimated file count ≈ 7–8k, under the free-plan per-version asset limit as documented on 15 Dec (verify exact limit in Phase 0). `[MEASURE]` M-asset_file_count, M-cf_limits
- Build time budget: ≤ 10 min in GitHub Actions; OG images cached by content hash between builds (`actions/cache`); `[MEASURE]` M-build_time. If over budget: per-category OG images for components first (cut list C-06).
- Pages are small: content pages ≤ 120 KB JS gzip; icon pages ship one icon module only. `[FACT §4.5]`
**Gap → fix:** NFR budgets in `specs.md § S-38`; cut item C-06.

### G-06 · STU/DEV — "Draw-to-find will match my circle to 'circle-check' every time. What's the real accuracy, and does it work on my phone with 2 GB RAM?"
**Answer.**
- Classical shape matching for launch: normalise → rasterise → distance transform / chamfer + shape descriptors; features precomputed at build; matching in a Web Worker. `[FACT §9.2]`
- Accuracy is measured on 50 sketches Hisan draws; published as measured. `[MEASURE]` M-draw_top5, M-draw_latency_p95. Hisan must draw the set: `[ASK-HISAN]` A-draw_testset (Day 4, 30 min).
- Offline after load and works on low-end phones: features ≤ 250 KB gzip, worker-only compute, canvas downscaled to 64×64. `[PROXY]` PX-015
- Honest framing on the page: "Draw-to-find is a shape matcher, not magic. It works best with simple outlines."
- A learned embedding model is [POST]. `[FACT §9.2]`
**Gap → fix:** US-09 (offline) and US-54 (accessible alternative) added; US-08 AC3 publishes the measured number.

### G-07 · SEO — "A subdomain of an agency site, launched a week ago, with 1,400 near-identical programmatic pages. Google will call it thin content and index nothing. Why would `artui.tarunno.tech` rank?"
**Answer.**
- Subdomains are treated as their own site; links from tarunno.tech's main site help discovery (add a footer/nav link on tarunno.tech after launch — it's on Vercel, Hisan edits it). `[ASK-HISAN]` A-tarunno_link
- Each icon page gets unique content from Articon v1.1 (`description`, 6–15 tags, Bangla keywords, motion summary, related icons, "used in templates"); component pages carry real props/anatomy/keyboard docs. `[FACT ENHANCE-ARTICON §2]`
- Real URLs, canonical, JSON-LD, hreflang en/bn, split sitemaps, IndexNow, Search Console + Bing. `[FACT §4.7]`
- Pages that would be thin (e.g. aliases) are **301 redirects**, not pages. `[PROXY]` PX-016
- Search Console property type (domain vs URL prefix): `[ASK-HISAN]` A-search_console.
- Expectation set honestly: indexing takes days to weeks; launch traffic comes from communities. `[FACT §4.7]` G5 target: ≥ 300 icon pages indexed in 30 days.
**Gap → fix:** US-49 (Must) added; SEO-PLAN.md.

### G-08 · STU — "Your site is 'motion-heavy' and 'wow'. On my Redmi in the Facebook app browser with 3G it will freeze, eat my data, and the Bangla will render as boxes."
**Answer.**
- Budgets: LCP ≤ 2.0 s, INP ≤ 200 ms, CLS ≤ 0.05 on mid-range Android/4G; content pages ≤ 120 KB JS gzip; islands lazy. `[FACT §4.5]`
- Low-data mode default on `/bn` and automatic with `Save-Data`; no Lenis, no marquee motion, no live iframes until tap, system Bengali fonts. `[FACT §4.6]` + `[PROXY]` PX-017
- The homepage icon field uses `@tarunno/articon/dom` (no React) and animates only on interaction. `[PROXY]` PX-018
- Facebook in-app and Samsung Internet are in the browser list; Hisan does one real-device check each. `[FACT §10.2 S6]` `[ASK-HISAN]` A-device_check
- Bengali fonts: Hind Siliguri (UI) and Noto Serif Bengali (headings), subset, `font-display: swap`; low-data uses system stack (Android ships Noto Sans Bengali). `[FACT ENHANCE-ARTUI §3]`
**Gap → fix:** US-31 (Must), US-53 (Must) added.

### G-09 · DEV — "Sound on a website? The first click that beeps and I close the tab."
**Answer.** Sound is off by default; one global toggle; nothing plays until the user turns it on; never the only feedback; volume control; previews only on explicit press. `[FACT §9.2]`, `[FACT §D1/§D2]`. Loudness is normalised by Articon's sound pass. `[FACT ENHANCE-ARTICON §6]`
**Gap → fix:** US-29 AC2/AC3.

### G-10 · ENG — "One person maintains 617 icons, 652 components, 68 palettes, 14 templates, a site, an MCP server, a CLI, Convex, Gumroad, Binance, bKash and a request board. That's three jobs. What breaks first?"
**Answer.**
- One registry build feeds site, MCP and CLI (`specs.md § S-34`); generated, never hand-edited. `[FACT §8]`
- CI does everything repeatable: build, qa, tests, Lighthouse, axe, link check, deploy, release with Changesets. `[PROXY]` PX-019
- Moderation is a queue at `/admin` and takes minutes a day; nothing public without approval. `[PROXY]` PX-020
- Dependencies kept small: Astro, React, Convex, the MCP SDK, Satori/resvg, Lenis — each with a reason in `ADRs.md`. `[FACT §9.1 #7]`
- Weekly 30-minute maintenance routine in `START-HERE.md § 8`. `[PROXY]` PX-021
**Gap → fix:** none new; tracked in NFRs.

### G-11 · ENG — "The site shows Articon 1.0.1, the MCP server still serves 1.0.0, and the CLI pulls main. Users get mismatched code."
**Answer.** Version-drift rule: site, MCP and CLI read the same `packages/registry` output for a release; the registry JSON carries package versions and a `registryVersion` (content hash + semver). `[FACT §8]` The MCP Worker and the site deploy in **one** `wrangler deploy` (same Worker, ADR-02), so they can't drift; the CLI fetches `https://artui.tarunno.tech/data/registry/meta.json` and pins to the versions inside. `[PROXY]` PX-022
**Gap → fix:** US-51 (Must) added.

### G-12 · ENG — "Articon v1.1 and ArtUI v1.1 are two big tracks inside the same 7 days. What if they slip? Does the site launch with no tags, no BD pack, no templates?"
**Answer.**
- The site is built to the **registry contract**, not to v1.1: it works with v0.1 data (name/alias/category search, manifest-only component pages, 8 showcases as templates) and improves automatically as v1.1 lands. `[PROXY]` PX-023
- Merge points M1 (Day 2), M2 (Day 4), M3 (Day 5) in `roadmap.md § 3`; anything not merged by **Day 6, 12:00** ships in a 1.1.x update after launch. `[PROXY]` PX-024
- Cut order for the v1.1 tracks (moves [LAUNCH]→[POST] only with an Auditor note and a PROXY decision, never removal): ArtUI 60 behaviour tests → 30 most-used; RTL pass → sample only; Articon animated exports already [POST]. `[FACT §3.3]`
- Templates: launch with those passing QA if fewer than 14. `[FACT §9.2]`
**Gap → fix:** roadmap merge rules; cut list C-08…C-10.

### G-13 · STU/DEV (assistive tech) — "A motion-heavy, canvas-based, sound-enabled site. How is it WCAG 2.2 AA?"
**Answer.**
- Reduced motion honoured everywhere + a site toggle; every scroll-linked story has a static list fallback; marquee pauses on hover/focus and is static under reduced motion. `[FACT §4.5]`
- Draw page has a text-search alternative; the canvas has an accessible name and instructions. `[PROXY]` PX-025
- Focus visible, target size ≥ 24×24 CSS px (WCAG 2.2 2.5.8), dragging is never the only way (WCAG 2.2 2.5.7): the text-search field on `/draw` is the single-pointer/keyboard alternative to sketching. `[PROXY]` PX-025
- axe in CI on every route type; a manual screen-reader script for Hisan (ArtUI `qa/MANUAL-SR-CHECKLIST.md`). `[FACT ENHANCE-ARTUI §6]` `[ASK-HISAN]` A-sr_check (30 min).
**Gap → fix:** US-30 (Must), US-54 (Must).

### G-14 · DEV/SEO — "'2 h 14 min and $7.50' — measured how? With which model? If one HN commenter reproduces it in 20 minutes, your launch is a joke."
**Answer.** Hisan's numbers are a story, not a measurement. `[FACT §4.3]` A real benchmark (fixed prompt: animated bell icon, themed pricing card, COD checkout form) runs before any number appears; `/benchmark` publishes date, model, prompt, time, token cost and rounds. `[MEASURE]` M-benchmark_*. Until then the hero subhead uses ⟦MEASURE⟧ markers in source and renders the **no-number fallback** headline/subhead (`BRAND-VOICE.md § 1.2`). Running it costs API credit, so **Hisan runs it himself** in his own Claude Code session. `[ASK-HISAN]` A-benchmark_run.
**Gap → fix:** US-43; BRAND-VOICE fallback.

### G-15 · ENG — "Convex free plan + a hot 'copies' counter document + launch traffic = write conflicts and quota exhaustion."
**Answer.** Static data never touches Convex. Counters use sharded documents (`counterShards`, 16 shards per key) and the client batches events (flush every 15 s or on `pagehide`, max 20 events per call). `[PROXY]` PX-026. Current free-plan caps verified in Phase 0 `[MEASURE]` M-convex_limits. If caps are near: counters degrade (stop updating, keep last value) and nothing else breaks.
**Gap → fix:** `specs.md § S-30/S-31`.

### G-16 · SEC/ENG — "Moving tarunno.tech's DNS to Cloudflare to get a subdomain. If one Titan DKIM record is wrong, Hisan's company email silently fails."
**Answer.** Option A only after a side-by-side record table (get.tech vs Cloudflare) that Hisan approves; MX/SPF/DKIM/DMARC copied character for character; DNSSEC is off, so no DS to remove; Vercel records DNS-only; Hisan changes nameservers himself; rollback = restore get.tech nameservers. `[FACT §7]` Verification after "Active": send/receive a test email, check DKIM pass in headers, check tarunno.tech loads. Fallback Option B (Pages + CNAME) if anything can't be copied. `[PROXY]` PX-004. Confirmation: `[ASK-HISAN]` A-dns_option (launch blocker for Phase 0).
**Gap → fix:** P-0 human checkpoint; START-HERE accounts checklist.

### G-17 · DEV — "Your enhancement prompt promises tests for `Dialog`, `ThemeSwitcher`, `ModeSwitcher` — those don't exist. And 708 of 926 components have no behaviour test. You'll ship a 'tested' badge that lies."
**Answer.** Confirmed by reading the registry (DIGEST-FIX-1). The test list is corrected: `Dialog` → `ConfirmDialog` + `AlertDialog`; `ThemeSwitcher` → `ThemePicker`; `ModeSwitcher` → the ArtUI mode control used by the site (`SegmentedControl` with light/dark/system); `PalettePicker` stays (it's an export); `ImageGallery`, `CheckoutStepper`, `FAQAccordion` are aliases, so their targets are tested. Logged as `CHANGED:` in `ENHANCE-ARTUI-v1.1.md`. Component pages show the **real** status badge (`tested` / `documented` / `implemented`) with a definition. `[PROXY]` PX-027
**Gap → fix:** US-12 AC3.

### G-18 · SEC — "Request board text, supporter names, lead-form emails and opt-in sketches: you're collecting personal data from EU and Bangladeshi users with no privacy review."
**Answer.** Collect only what a feature needs: request text (no account), opt-in supporter display name, lead form (name, email, company optional, message), opt-in sketches. IPs are never stored raw — only a salted SHA-256 hash for rate limiting, deleted after 30 days. Cookie-less analytics. Privacy page in English and Bangla. `[FACT §5.6]` Bangladesh's current data-protection rules and any EU-facing wording: `[ASK-HISAN]` A-bd_privacy (interim: the above minimisation + deletion on request via email). Leads deleted after 12 months unless a project starts. `[PROXY]` PX-028
**Gap → fix:** US-47 (Must); `specs.md § S-30` retention fields.

### G-19 · STU — "Your 'TextReveal' splits Bangla letters and breaks conjuncts; your headings use letter-spacing; half your Bangla UI will look broken."
**Answer.** Rules: no letter-spacing on Bengali text; split by word, never by character, for Bengali; line-height +0.1–0.15; no faux italic; `lang="bn"` on every Bangla node so the right font and hyphenation apply; tests with conjunct-heavy strings ("ক্ষ্ম", "স্ত্র", "ড়ি"). `[FACT ENHANCE-ARTUI §3, §5]` Bangla copy is proofread by Hisan before launch. `[ASK-HISAN]` A-bangla_proofread
**Gap → fix:** `design-reference.md § 3.3`, CLAUDE.md code conventions.

### G-20 · DEV/ENG — "What does the user see when Convex is down, the MCP is rate-limited, npm `@tarunno` doesn't exist yet, or someone typosquats `artui`?"
**Answer.**
- Convex down: counters hide (no "0"), forms show "Couldn't send — please try again in a minute." and keep the text; everything else is static and unaffected. `[PROXY]` PX-029
- MCP limited: error with retry hint + local server command (G-01).
- npm org: `@tarunno` must exist before Day 7 release — `[ASK-HISAN]` A-npm_org (**launch blocker**). Until it exists, docs show the commands but the release phase stops at its checkpoint.
- Typosquat: we never tell anyone to install unscoped `artui`; README and site say "the unscoped `artui` package on npm is not ours". Packages publish with provenance from GitHub Actions. `[FACT §D4]` `[PROXY]` PX-030
**Gap → fix:** states in `specs.md` per page; US-48 AC1.

## 2. Gaps found (summary)
| Gap | Where fixed |
|---|---|
| No abuse/rate-limit story | US-52 (M); S-31, S-32 |
| Address-integrity rules not a story | US-36 (M); S-40 |
| Draw-to-find offline + accessible alternative | US-09 (M), US-54 (M) |
| SEO had no story | US-49 (M); SEO-PLAN.md |
| Low-data and in-app browser support | US-31 (M), US-53 (M) |
| Version drift | US-51 (M); S-34 |
| Honest test-status badges; wrong names in v1.1 test list | US-12 AC3; ENHANCE-ARTUI `CHANGED:` |
| Privacy minimisation and retention | US-47 (M); S-30 |
| Failure states for Convex/MCP/npm | per-page states in specs.md; S-29 |
| Benchmark numbers unmeasured | BRAND-VOICE no-number fallback; US-43 |

## 3. Stories updated (`UPDATED: user-stories.md`)
- Added: US-36, US-49, US-51, US-52, US-53, US-54 (all Must).
- Changed: US-09 (offline), US-24 (over-limit), US-29 (never only feedback), US-31 (Must, low-data), US-34 (QR at build, memo), US-35 (QR only if Hisan supplies), US-12 (status badge).

## 4. Tags raised in this step
- **PROXY:** PX-004, PX-010 … PX-030 (see `decisions-log.md`).
- **ASK-HISAN:** A-cf_paid, A-palettes_licence, A-name_clash, A-crypto_permission_ref, A-crypto_addresses, A-refund_wording, A-draw_testset, A-tarunno_link, A-search_console, A-device_check, A-sr_check, A-benchmark_run, A-dns_option, A-bd_privacy, A-bangla_proofread, A-npm_org.
- **MEASURE:** M-cf_limits, M-asset_file_count, M-build_time, M-draw_top5, M-draw_latency_p95, M-convex_limits, M-benchmark_*.
