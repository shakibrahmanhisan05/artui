# OPEN-QUESTIONS.md — every ASK-HISAN and MEASURE, once

Agents append new items at the bottom (same format) and continue with the interim default. Hisan answers in one line each; the owning phase applies the answer. **🛑 launch blocker** = the launch can't happen without Hisan's answer.

## 1. ASK-HISAN

| Key | Status | Question | Interim default | Needed by | Phase | Answer |
|---|---|---|---|---|---|---|
| `npm_org` | 🛑 launch blocker | Create the npm org `tarunno` and enable trusted publishing (or `NPM_TOKEN`). | None — packages can't publish without it; site can still launch with install lines hidden behind the release. | Day 6 | P14 | |
| `github_repo` | 🛑 launch blocker | GitHub org/repo name and Hisan's GitHub handle (for CODEOWNERS). | `tarunno/artui`, public. | Day 1 (before P0) | P0 | |
| `dns_option` | 🛑 launch blocker | DNS Option A (move tarunno.tech DNS to Cloudflare) or Option B (Pages + CNAME). | Option A, with the record table Hisan approves (PX-004). | Day 1 | P0 | |
| `cloudflare_account` | 🛑 launch blocker | Cloudflare account + API token + Account ID. | None. | Day 1 | P0–P1 | |
| `convex_account` | 🛑 launch blocker | Convex project + deploy key. | None. | Day 1 | P1 | |
| `crypto_addresses` | 🛑 launch blocker | Binance Pay ID and the coin/network/address list, typed by Hisan into `support.ts`, plus `SUPPORT_SHA256` and `SUPPORT_REQUIRED=true`. | None — crypto is mandatory; `/support` shows its empty state until then and P14 won't release. | Day 5 | P11, P14 | |
| `bkash_number` | 🛑 launch blocker | bKash personal number (and optional QR image) for `/support`. | Hide the bKash tab until given (crypto and card stay). | Day 5 | P11 | |
| `gumroad` | 🛑 launch blocker | Gumroad Supporter Pack product URL; payouts verified. | Card tab links to the product even if payouts are still pending (ADR-14 fallback). | Day 5 | P11 | |
| `palettes_licence` | before launch (safe default) | Palettes licence: MIT or CC0. | MIT. | Day 2 | P3 | |
| `supporter_pack` | before launch (safe default) | What the Supporter Pack contains. | "A supporter wallpaper and icon-badge pack, and your name on the supporters wall if you want". | Day 5 | P11 | |
| `bkash_rules` | before launch (safe default) | Is a personal bKash number allowed for donations under bKash's rules? | Personal Send Money, worded as gifts; Hisan checks the rules. | Day 5 | P11 | |
| `refund_wording` | before launch (safe default) | Refund wording for crypto/bKash. | "Donations are gifts and are not refundable." | Day 6 | P11 | |
| `name_clash` | before launch (safe default) | Is the name "ArtUI" clashing seriously with another project? | Site title "ArtUI by Tarunno"; Phase 0 checks GitHub/web. | Day 1 | P0 | |
| `search_console` | before launch (safe default) | Is there a Domain property for tarunno.tech in Search Console? | Add a URL-prefix property for the subdomain in P14. | Day 7 | P14 | |
| `bing` | before launch (safe default) | Bing Webmaster: import from Search Console or verify separately. | Import from Search Console. | Day 7 | P14 | |
| `admin_email` | before launch (safe default) | E-mail for Cloudflare Access on `/admin` and privacy requests. | Hisan's main e-mail (he types it in the dashboard). | Day 5 | P11 | |
| `lead_email` | before launch (safe default) | Should `/hire` leads be e-mailed (Resend)? | No e-mail; leads in Convex dashboard/admin (C-02). | Day 5 | P11 | |
| `hire_offer` | before launch (safe default) | `/hire` offer wording and prices. | Interim copy in S-23, no prices. | Day 6 | P11 | |
| `commission_terms` | before launch (safe default) | Custom icon/component commission terms. | "Quote on request". | Day 6 | P11 | |
| `bangla_proofread` | before launch (safe default) | Bangla proofread of all `bn` copy. | Agents' Bangla, marked for review; Hisan proofreads Day 6 (~2 h). | Day 6 | P11 | |
| `draw_testset` | before launch (safe default) | 50 hand-drawn sketches with expected icon names for draw-to-find eval. | 10 self-drawn sketches; draw accuracy stays ⟦MEASURE⟧ and is not shown. | Day 4 | P8 | |
| `benchmark_run` | before launch (safe default) | Hisan runs the benchmark in his own Claude Code session (it costs API credit). | No benchmark numbers; C-05 hero alternative (PX-053). | Day 5 | P13 | |
| `device_check` | before launch (safe default) | Real-device check on Hisan's Android + Facebook in-app browser. | Emulated small-Android viewport only, noted as such. | Day 6 | P13 | |
| `sr_check` | before launch (safe default) | Manual screen-reader pass (30–45 min). | axe only, noted as such. | Day 6 | P13 | |
| `bd_privacy` | before launch (safe default) | Bangladesh data-protection wording on the privacy page. | Plain statement of the practices (minimisation, deletion on request); no compliance claims. | Day 6 | P11 | |
| `tarunno_link` | before launch (safe default) | Add a link to ArtUI on tarunno.tech (Vercel site Hisan edits). | Add after launch. | After launch | — | |
| `mcp_registry_namespace` | before launch (safe default) | Namespace for listing in the MCP registry. | Skip the listing at launch; list in week 2. | After launch | P14 | |
| `launch_posts` | before launch (safe default) | Final wording of launch posts. | Drafts in `launch/drafts/`; Hisan edits and posts himself. | Day 7 | P14 | |
| `component_count_wording` | before launch (safe default) | Keep "650+ components" in the hero or word it another way. | "650+ components" / "৬৫০+ কম্পোনেন্ট" (PX-057). | Day 6 | P11 | |
| `cf_paid` | non-blocking | Move to a paid Cloudflare plan? | Free plan (it stops at limits; doesn't bill). | Only if limits hit | — | |
| `crypto_permission_ref` | non-blocking | Permission reference and date for the crypto decision record (`LEGAL-CHECKLIST.md §5`). | Blank until Hisan fills it; does not block the build. | Any time | — | |
| `supportkori` | non-blocking | Add SupportKori? | Not at launch. | Optional | — | |
| `open_collective` | non-blocking | Apply to Open Source Collective. | Week 2. | Week 2 | — | |
| `sponsor_terms` | non-blocking | Sponsor slot terms. | [POST]. | After launch | — | |

**34 ASK items** (8 launch blockers).

## 2. MEASURE (shown on the site only once measured; never estimated)

| Key | What | Measured in | Until measured |
|---|---|---|---|
| `benchmark` | Benchmark time, cost and rounds (Hisan's run) | P13 (Hisan runs D5) | Hero uses no-number copy |
| `mcp_install_time` | Time from copy to first tool call in a client | P8 | Not shown |
| `draw_top5` | Draw-to-find top-5 accuracy on the test set | P8 | Not shown |
| `draw_latency_p95` | Draw query p95 latency on a mid Android | P8 | Not shown |
| `draw_main_thread` | Main-thread time during a draw query | P8 | Budget check only |
| `draw_features_size` | Draw features file size (gzip, target ≤ 250 KB) | P8 | Budget check only |
| `search_index_size` | `search/all.json` size (gzip, target ≤ 120 KB) | P4 | Budget check only |
| `search_latency` | Search query latency | P4 | Budget check only |
| `icons_grid_longtask` | Long tasks on `/icons` grid | P4/P13 | Budget check only |
| `lighthouse_mobile` | Lighthouse mobile scores on 5 URLs | P13 | Not shown publicly |
| `cwv` | Core Web Vitals (lab, then field after launch) | P13 | Not shown |
| `page_js_kb` | JS KB per page type | P13 | Budget check only |
| `bn_first_load_bytes` | First-load bytes on `/bn` in low-data mode | P13 | Budget check only |
| `og_build_time` | OG image build time (cached) | P13 | — |
| `build_time` | Full CI build time (target ≤ 20 min) | P1 onward | — |
| `asset_file_count` | Static asset file count vs Cloudflare limits | P1/P13 | — |
| `cf_limits` | Cloudflare free-plan static asset limits (count/size) | P0 | — |
| `convex_limits` | Convex free-plan usage at launch traffic | P14 watch | — |
| `tokens_per_item` | Tokens per MCP response item | P8 | Not shown until measured |
| `sound_loudness` | Loudness/peak/duration of each Articon sound | P10 | Sound stays off by default |

**20 MEASURE items.** Results go to `PROGRESS.md → Measurements` with date, tool and conditions.

## 3. New items from phases

| Date | Phase | Key | Type | Question | Interim default | Answer |
|---|---|---|---|---|---|---|
| 20 Dec | P0 | `astro_major` | ASK | Astro 7.5.2 is current (since 22 Jun 2026); spec pins 6.x (last release 6.4.8, 17 Jun 2026). Move to 7? | Stay on Astro 6.4.8 (+ @astrojs/react 5.0.7, @astrojs/mdx 6.0.3): static output, so Astro only runs at build time; all phase prompts are written for 6. Revisit after launch (1.1.x). | |
| 20 Dec | P0 | `github_repo` (detail) | ASK | No GitHub org `tarunno` exists on Hisan's account. Create the org (github.com/organizations/new, Free) and transfer the repo, or keep it under `shakibrahmanhisan05`? Public or private? | Repo created **private** as `shakibrahmanhisan05/artui` so CI can run tonight; Hisan creates the `tarunno` org and transfers it, and makes it public, when he decides (GitHub redirects old URLs). CODEOWNERS uses `@shakibrahmanhisan05`. Package `repository`/`bugs`/`homepage` URLs (Articon P2, later ArtUI) point at this repo for npm provenance — Phase 14 updates them if the repo moves, before the first publish. | |
| 20 Dec | P0 | `launch_weekday` | ASK | With the +4 day shift, launch day is **Sat 26 Dec** (the day after Christmas). Post on Sat 26 or hold the LinkedIn/X posts to Mon 28 Dec? | Site goes live Sat 26 Dec; Hisan decides when to post (LAUNCH-PLAN times unchanged). | |
| 20 Dec | P0 | `s41_corrections` | ASK | Vendor docs differ from S-41 in 3 places (Claude Code marketplace.json must be at repo root; Cursor config needs URL-encoding after base64; VS Code deeplink form). Details: PROGRESS → Verify notes. Accept the corrected forms? | P8 uses the vendor-verified forms; Cursor and VS Code deeplinks stay hidden until click-tested in the real apps (S-17). | |
| 20 Dec | P0 | `node_local` | ASK | Hisan's PC runs Node 25.6.1 (not the pinned 24). Install Node 24 LTS? | Non-blocking: install/build/tests pass on 25; CI uses 24. Install 24.x from nodejs.org when convenient. | |
| 20 Dec | P0 | `node_major` | ASK | Node 24 is now maintenance LTS (26 is active LTS) and pnpm 12 exists; ADR-15 pins Node 24 LTS + pnpm 10.x. Move up? | Stay on Node 24 + pnpm 10.34.10 for launch (both supported, lockfile stable); revisit after launch. | |
| 20 Dec | P1 | `copy_key_cyrillic` | ASK | specs.md S-01 copy key `shell.footer.bylinе` ends in a Cyrillic "е" (U+0435), not Latin "e". Fix the key in specs.md (owner edit)? | Generator keeps the key exactly as written and warns; components use the generated key, so nothing breaks. | |
| 20 Dec | P1 | `copy_keys_missing` | ASK | S-01 prose names UI text that has no copy key: "by Tarunno" (wordmark), footer column titles (Library, Build, Tarunno, Legal) and their link labels (Docs, CLI, Changelog, GitHub repo, Hire the team, About, Support, Supporters, Requests, Privacy, Licence). Add `shell.*` keys (en + bn) to specs.md? | `apps/web/src/i18n/pending.ts` holds these English strings verbatim from S-01 (no bn yet, English pages only), each marked with its spec line; moved into specs.md tables when Hisan adds them. | |
| 20 Dec | P1 | `artui_sound_policy` | ASK | design-reference §1 says ArtUI sound policy `on-interaction`; ArtUI 0.1.0 only has `silent` / `essential` / `optional`. | Use `optional` (plays only after the visitor turns Sound on). | |
| 20 Dec | P1 | `seo_title_separator` | ASK | Icon page title: S-05 says `{displayName} animated icon — free SVG & React \| ArtUI`, the S-36 table says `… · ArtUI`. Which separator? | S-05's `\|` (page spec); one template in `apps/web/src/i18n/pending.ts` so it changes in one place. | |
| 20 Dec | P1 | `convex_counter_api` | ASK | Phase 1 needs a counter before S-31's full batching exists. OK to ship `counters.track` + `counters.item` now (S-31 names and limits: 30/min per session, 2,000/min global) and add the client queue, `POST /track` beacon, `totals` and the rollup cron in Phase 4? | Yes (interim); keys follow the S-31 pattern so data carries over. Without the global limit, a script could burn the Convex Free monthly call cap — that's why the limits ship now. | |
| 20 Dec | P1 | `js_budget_icon_pages` | ASK | Icon pages ship 132.5 KB gzip JS vs S-38's 120 KB: React DOM 65.8 KB is fixed, ArtUI `SiteHeader` pulls a ~38 KB shared chunk (fields, menus, core), IconPreview 20.5 KB. OK to hold a 133 KB CI ratchet while ARTUI trims the header chunk? | Yes: CI fails above 133 KB so it can't get worse; ARTUI asked to split SiteHeader's optional parts (search field, mega-menu) so the plain header stays small; the ratchet is lowered as it improves and deleted at 120 KB. | **Resolved 20 Dec (no answer needed):** PR #7 cut icon pages to 106.4 KB; ratchet removed. |
| 20 Dec | P2 | `articon_author_field` | ASK | `@tarunno/articon` package.json `author` (shown on npm). | `{ name: "Tarunno", url: "https://artui.tarunno.tech" }` — no personal name or e-mail. | |
| 20 Dec | P2 | `articon_readme_counts` | ASK | `packages/articon/README.md` types today's counts (597 icons, 620 names, 23 categories, 62 aliases, 2,985 SVGs). | Phase 5 updates them from the registry (617 / 24 / 65 / 3,085 expected) together with the Bangladesh paragraph; Phase 14 checks before `npm pack`. | |
| 20 Dec | P2 | `motion_summary_display` | ASK | Some Articon `motionSummary` values keep authoring notes ("(symmetric)", "no random bobbing"). Show them raw on icon pages? | No: Phase 4 shows trigger, duration and moving parts (S-05 table); `motionSummary` feeds search and the agent prompt only until the copy is cleaned. | |
| 20 Dec | P2 | `keywords_bn_proofread` | ASK | Optional: Hisan (or a Bangla speaker) skims the ~3,400 Bangla keywords in `../artui-articon/packages/articon/qa/out/keywords-*.csv` for spelling and naturalness. | Ship as written; fixes are data-only edits in `packages/articon/src/data/keywords/`. Does not block. | |
| 20 Dec | P7 | `demo_frame_budget` | ASK | S-08's live demo reuses ArtUI's gallery demos (~330 KB gzip JS). Putting them in each component page would break S-38 (120 KB). Phase 7 serves them from one shared, noindexed `/frame/component` page in a lazy iframe, capped at 60 KB CSS / 360 KB JS in `check-budgets.mjs`. OK? | Keep the shared frame with its own cap; content pages stay ≤ 120 KB (worst 113.6 KB). | |
| 20 Dec | P7 | `component_states_playground` | ASK | S-08 asks for a states playground, but the gallery has one demo per component, not one per state. | Show each component's states as tags, with a note; ask ARTUI for per-state demos (v1.1). | |
| 20 Dec | P7 | `component_thumbnails` | ASK | S-35.5 card screenshots (`/shots/components/*.webp`) aren't generated yet. | Cards show the component name on a sunken tile; a later phase renders the shots from the frame page. | |
| 20 Dec | P7 | `lab_template_target` | ASK | S-16 preview target "Template" needs templates, which come in a later phase. | Omitted; the lab offers "Component sheet" and "This site". Add it with the templates phase. | |
| 20 Dec | P7 | `lab_script_control` | ASK | S-16 names a typography "script" control. ArtUI 0.1.0 has no `typography.script`; PR #9 (Phase 6) adds it. | Omitted until PR #9 is merged; then add Latin / Auto / Bengali. | |
| 20 Dec | P7 | `lab_peek` | ASK | S-16 at 390 px wants a BottomSheet with a 120 px peek. ArtUI's BottomSheet is modal, so an always-open peek would block the page. | Controls open from a "Theme controls" button into the sheet at 60% height. Ask ARTUI for a non-modal peek sheet. | |
| 20 Dec | P7 | `lab_contrast_warning` | ASK | AC-S16-4 wants a warning when text-on-background contrast is below 4.5. With the 68 built-in palettes the lab's lowest is 10.7:1, so the warning can't appear until custom colours exist. | Keep the check in code; the test asserts it stays hidden. | |
| 20 Dec | P7 | `lab_site_mode_reset` | ASK | "Back to the ArtUI theme" clears the lab's colours but keeps the mode (light/dark/system) the lab set. | Keep the mode (it's the visitor's choice in the header too). | |
| 20 Dec | P7 | `display_menu` | RESOLVED (P4) | S-01's Display menu isn't built yet. | Built in Phase 4 with the five S-01 controls (Sound, Volume, Motion, Theme, Low-data), header + mobile drawer. Deviation: a `Popover`, not `DropdownMenu` — an APG menu can't hold switches and sliders. | |
| 20 Dec | P7 | `registry_json_schemas` | ASK | AC-S34-1 asks for JSON Schemas for `packages/registry/out/*`. Not written yet. | Types in `packages/registry/src/types.ts` are the contract; schemas follow in the MCP phase. | |
| 20 Dec | P7 | `artui_validate_dark_data` | ASK | ArtUI bug (ARTUI track): `validateTheme` rejects `darkPalette.data` (a colour list that ArtUI's own `withPalette` writes), so the Theme Lab's exported ThemeConfig fails validation on that one field. Also: BottomSheet renders its title heading twice. | ARTUI fixes both in `core/theme/validate.ts` and `overlays.tsx`; the e2e test tolerates only that one error. | |
| 20 Dec | P6 | `artui_script_default` | ASK | Default of ArtUI's new `typography.script` (`latin` / `auto` / `bengali`)? | `latin` in the package; the site's `/bn` pages set `auto` (Phase 11). | |
| 20 Dec | P6 | `bdt_default_grouping` | ASK | No default digit grouping in the spec. | `formatBDT` groups the South Asian way (1,00,000); `formatNumber` the Western way (100,000). | |
| 20 Dec | P6 | `bd_phone_msg_key` | ASK | S-37 gives the Bangladesh phone error text but no copy key. | Text used as written in ArtUI's `BD_STRINGS`; suggested key `val.bd.phone`. | |
| 20 Dec | P6 | `qa_sheet_path` | ASK | Review sheets in root `qa/sheets/` or `packages/artui/qa/sheets/`? | `packages/artui/qa/sheets/` (git-ignored). | |
| 20 Dec | P6 | `trx_pattern` | ASK | Mobile-wallet transaction ID format isn't specified. | `/^[A-Za-z0-9]{6,24}$/`, overridable by prop. | |
| 20 Dec | P6 | `bd_geo_source` | INFO | Address data (divisions, districts, upazilas) comes from nuhil/bangladesh-geocode (MIT, pinned commit; THIRD_PARTY.md). Boundaries change. | Recheck the source before each release. | |
| 20 Dec | P4 | `prefs_volume` | ASK | S-01 has a Volume slider but the S-00 prefs shape has no volume field. | Stored as `artui:prefs.volume` (0–100, default 60), applied to Articon's master volume. | |
| 20 Dec | P4 | `jsx_conversion` | ASK | S-05 JSX tab: "the variant SVG with `className` instead of `class`". Hyphenated attributes and `style` strings would not compile in JSX. | Also camel-case hyphenated attributes (not `data-`/`aria-`) and turn `style` strings into objects. | |
| 20 Dec | P4 | `articon_element_entry` | ASK | S-05 HTML tab names `dist/element.js`; Articon 0.1.0 has no self-registering element entry. | Phase 10 (ARTICON) adds `@tarunno/articon/element` → `dist/element.js`; the HTML/Vue tabs point at it. Confirm the file name when PR lands. | |
| 20 Dec | P4 | `icons_stroke_default` | ASK | S-03 Stroke default is 2, but Articon's authored optical stroke is 1.75 at 24 px and 1.6 at 32 px, so outline tiles look a little bolder than drawn. | Follow the spec (2). Hisan: keep 2, or default to the optical stroke? | |
| 20 Dec | P4 | `icon_category_names` | ASK | S-04 H1/intro use "{category} icons", but Articon category titles are sentences ("Universal icons — needed in almost every website"). | Short names in `pending.ts` (`iconcat.name.*`, e.g. Universal, Finance, Bangladesh & South Asia); the full title stays in the registry. | |
| 20 Dec | P4 | `bd_category_empty` | INFO | Phase 5 skipped for now: `/icons/category/bangladesh` has no icons. | Shows `iconcat.bd.note` + "No icons in this category yet." + Request link (`iconcat.empty`, pending key). AC-S03-1 and AC-S05-3 deferred to Phase 5. | |
| 20 Dec | P4 | `copy_keys_missing_p4` | ASK | Phase 4 UI text with no copy key: rail label, 5 variant names, "Custom" colour + picker label, Copy-tabs label, Vue register note, "{n} copies", controls-group label, tags label, empty category. | English drafts in `apps/web/src/i18n/pending.ts` (Phase 4 block); Bangla with `/bn` (Phase 11). | |
| 20 Dec | P4 | `sprite_engines` | ASK | Tiles use external `<use href="/sprites/{variant}.svg#name">`. Glass gradients and "-off" masks render in Chromium; Playwright's Firefox/WebKit don't launch on this Windows machine. | Verify on real Safari + Firefox in Phase 12/13 cross-browser QA; fallback = inline sprite for glass if a browser drops the gradient. Hovered/focused tiles already swap to inline Articon icons. | |
| 20 Dec | P4 | `data_registry_partial` | INFO | S-00 route `/data/registry/*`: only `svg/{name}-{variant}.svg` is served so far (downloads + JSON-LD `contentUrl`). | The rest of `out/` follows with the MCP/agents phase (Phase 8). | |
| 20 Dec | P4 | `icon_og_images` | INFO | S-05 "OG image per icon (ADR-11)" is not generated yet. | `pnpm og:build` in Phase 13; pages use the site default image until then. | |
| 20 Dec | P8 | `templates_empty` | ASK | The registry has 0 templates until Phase 9, so `artui create` and the MCP template tools find no templates today; AC-S33-1 can't be checked. | The CLI tests use a fixture template; re-run AC-S33-1 when Phase 9 lands. | |
| 20 Dec | P8 | `template_export_contract` | ASK | No spec defines the exported template file. `artui create` and `get_template` read `templates/{slug}/{target}.json` = `{ files: [{ path, content }] }`. | Phase 9's `template:export` writes that shape (told to ARTUI in the PR). | |
| 20 Dec | P8 | `stdio_snapshot_r` | INFO | The stdio package bundles `meta.json`, icons, components, palettes and templates but not `r/` (component source), to keep the tarball at 1.17 MB. | Component source is fetched from the site when asked for; offline stdio use gets docs without source. | |
| 20 Dec | P8 | `plugin_repo_public` | ASK | `/plugin marketplace add shakibrahmanhisan05/artui` only works for people who can read the repo; it is private today. The repo name also stands in for ⟦ASK: github_repo⟧. | Make the repo public at launch (Phase 14, Hisan's OK); until then only Hisan can install the plugin. | |
| 20 Dec | P8 | `cursor_deeplink_test` | ASK | The Cursor button is tested by decoding its link, not by installing into Cursor (that changes Hisan's local config). | Hisan clicks it once when he wants; nothing to confirm in Cursor until he asks. | |
| 20 Dec | P8 | `mcp_stats_secret` | ASK | MCP call counts reach Convex only when Hisan sets `MCP_STATS_SECRET` (same value) as a Worker secret and in Convex prod, and Convex is deployed from this phase. | Unset = counts stay in Worker memory and are lost; the MCP server works either way. Steps go in the report. | |
| 20 Dec | P8 | `mcp_cache_workers_dev` | INFO | S-32's 1-hour result cache uses the Cache API, which does nothing on `*.workers.dev`. | Works once `artui.tarunno.tech` is live (⟦ASK: dns_option⟧); every call is computed until then. | |
| 20 Dec | P8 | `install_domain_not_live` | INFO | Every install string uses `https://artui.tarunno.tech/mcp`, which doesn't resolve until DNS is done. | Tests run against the workers.dev URL; already a launch blocker (`dns_option`). | |
| 20 Dec | P8 | `copy_keys_missing_p8` | ASK | Phase 8 UI text with no copy key: `/agents` (tab names, tool table, limits and version lines), docs chrome (section nav, "On this page"), `/draw` (`draw.live` = S-06's announcement text, `draw.tools`, `draw.stroke.label`). | English in `apps/web/src/i18n/pending.ts`; keys + Bangla go into specs, then `copy:gen`. | |
| 20 Dec | P8 | `link_check_pending` | INFO | `pnpm links:check` (CI) skips 10 routes that later phases build: /templates, /bn, /changelog, /hire, /about, /support, /supporters, /requests, /privacy, /license. | Each phase removes its route from `PENDING` in `scripts/check-links.mjs`. | |
| 20 Dec | P8 | `draw_testset_interim` | ASK | The prompt asks for 10 self-drawn sketches; an agent can't draw by hand, so the interim set is 12 program-generated sketches with jitter (`qa/draw/make-sketches.ts`). Results are optimistic and set `dMax`. | Hisan's 50 sketches (`draw_testset`): one JSON per sketch in `qa/draw/sketches/` (`{ expected[], label, author, strokes }`); `pnpm draw:build && pnpm draw:eval`. | |
| 20 Dec | P8 | `draw_share_phase` | ASK | S-06's "Send sketch" opt-in needs Turnstile and `sketches.submit` (Phase 11). `/draw` ships without it. | Phase 11 adds the opt-in, the share button and its offline/empty states; nothing leaves the browser until then (AC-S06-4). | |
| 20 Dec | P8 | `artui_cue_bus` | ASK | ArtUI's sound cues (`configureSound`) are separate from Articon's sound, and the site only wires Articon to the Display menu. `/draw` wires ArtUI's cues itself. | Wire it site-wide in `site.ts` in Phase 11 (home), so every ArtUI cue follows Sound/Volume. | |
| 20 Dec | P8 | `docs_conduct_files` | ASK | `/docs/contributing` has no Code of Conduct link: the repo has no `CODE_OF_CONDUCT.md` or `CONTRIBUTING.md`. | Phase 14 adds both if Hisan wants them; the docs page stands alone until then. | |
| 20 Dec | P8 | `artui_repo_urls` | ASK | ARTUI track: `packages/artui` and `packages/palettes` `package.json` `repository` URLs point at `tarunno/artui`, not the repo in use. | Fix with the `github_repo` answer (ARTUI owns those files). | |
| 20 Dec | P8 | `no_root_readme` | ASK | There is no root `README.md`, so the GitHub repo page is blank. | Phase 14 writes it with the release; the package READMEs exist. | |
| 20 Dec | P8 | `plugin_no_version` | INFO | `plugin.json` has no `version` on purpose: Claude Code then updates the plugin with the repo's commits. | Keep; add a version only if Hisan wants pinned releases. | |
| 20 Dec | P8 | `validation_package` | INFO | CLAUDE.md §5 lists `packages/validation`; it doesn't exist and Phase 8 didn't need it. | Created by the phase that first needs shared validators. | |
| 21 Dec | P8 | `draw_score_spread` | ASK | S-06 sets 0 % at the 99th-percentile distance over the eval set (every sketch against every icon). Real top matches then score 78–90 % (bell 87 %, chess-knight 84 %), so `draw.weak` (best < 35 %) never shows and the bars look alike. | Keep S-06's rule for launch; with Hisan's 50 sketches, try dMax from the spread of each sketch's own top-12 distances and compare on `pnpm draw:eval`. | |
| 21 Dec | P8 | `csp_worker_blob` | ASK | The S-38 CSP has no `worker-src`, so workers fall back to `script-src 'self'`. That blocks the /draw matcher, which starts from a Blob URL so it works offline (PROGRESS §7 "S-06 offline"). | Phase 13 adds `worker-src 'self' blob:` to the `_headers` CSP; the /draw e2e tests (AC-S06-1/3) fail if it's missing. | |
| 21 Dec | P8 | `mcp_notfound_hint` | INFO | S-32's not-found text is `Try search_{kind}s with "{name}".`, but there is no `search_palettes` or `search_templates` tool. | Palettes and templates say `Try list_palettes.` / `Try list_templates.` (mcp-core tools.ts); icons and components follow S-32 exactly. | |
| 21 Dec | P8 | `plugin_privacy_url` | INFO | The plugin's `privacyPolicyUrl` is `/privacy` (S-27), which Phase 11 builds. | Fine: the plugin can only be installed once the repo is public (Phase 14, `plugin_repo_public`), after /privacy is live. | |
| 21 Dec | P8 | `cursor_deeplink_hidden` | INFO | The "Add to Cursor" deeplink isn't click-tested in real Cursor (PROGRESS §5, PARTIAL). | The Cursor tab shows the verified mcp.json entry; the button appears when Hisan click-tests it and the §5 row becomes ✅ (`CURSOR_DEEPLINK_SHOWN` in install.ts; tested). | |
| 21 Dec | P9 | `bd_storefront_icons` | ASK → answered | Phase 9's Bangladeshi COD storefront expects the Articon BD pack (Phase 5), which Hisan skipped on 20 Dec. | **Answered by Hisan, 21 Dec:** build it now with the existing Articon icons; swap in BD icons later if Phase 5 runs. | Use existing icons |
| 21 Dec | P10 | `sound_listening` | ASK | Articon's sound loudness is measured and normalised within each voice (PROGRESS §6), but nobody has listened to it yet. | Ship the measured normalisation; log it as unheard until Hisan does the listening pass (`packages/articon/qa/sheets/sound-listening.html`). Sound stays off by default. | |
| 21 Dec | P10 | `webkit_ci` | ASK | WebKit (Safari engine) can't launch on the build machine: Windows Smart App Control blocks Playwright's unsigned WebKit build. Not bypassed. | SITE adds a Linux CI job (from `packages/articon/qa/ci/articon-e2e.yml.example`) after PR #14 merges; Safari is not claimed as tested until it passes. | |
| 21 Dec | P10 | `pack_1_0_scope` | ASK | Phase 10 assumed 617 icons including the Bangladesh pack; Phase 5 is skipped, so the package has 597. | Ship `@tarunno/articon` 1.0.0 with 597 icons; no 617 claim anywhere; the README says the BD pack is not in 1.0.0. | |
| 21 Dec | P10 | `mute_list` | ASK | The listening sheet lets Hisan tick sounds to mute by default, but the library has no per-icon "muted by default" setting yet. | Ticks are only a record for now; a follow-up adds the setting once Hisan reports. | |
