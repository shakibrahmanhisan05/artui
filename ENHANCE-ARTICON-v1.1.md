# Claude Code prompt — Articon v1.1 (from 0.1.0): searchable, Bangladesh-ready, cross-browser, launch-grade

> **Re-emitted by SpecPilot, 15 Dec 2026.** Original text kept word for word; additions are marked **`CHANGED:`** and win where they differ. Track: **ARTICON**. Phases: `PHASE-2-articon-search-and-packaging` (§2, §7 packaging parts) → merge **M1, end of Day 2** · `PHASE-5-articon-bd-pack-and-redraws` (§3, §4) → merge **M2, end of Day 4** · `PHASE-10-articon-crossbrowser-sound-release-prep` (§5, §6, §7 release prep) → merge **M3, end of Day 5**. Publishing to npm happens only in `PHASE-14-release-and-launch`, after Hisan's OK. See `roadmap.md` §1–§4. Work in the ARTICON worktree; you own `packages/articon/**` only.


> Paste this into Claude Code from the monorepo root, after Phase 0 has moved Articon to `packages/articon/`. It is self-contained. Work on branch `articon-v1.1`. Items marked **[LAUNCH]** must land before the public launch; **[POST]** items can follow in the first weeks.

## 0. Context (facts from the real package, 15 Dec 2026)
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

## 1. Rules (unchanged from v0.1)
- **Originality and naming:** all artwork, motion and sound stays original. Lucide supplies names only. Never draw third-party brand logos: no bKash, Nagad, Rocket, GitHub or other marks.
- **Construction:** every new icon follows the existing drawing grid, part and pivot conventions, variant roles (shape / line / detail / fill), motion budget (≤950 ms, plays once, settles exactly) and sound limits (gain ≤0.6, pan ≤±0.35, ≤600 ms).
- **Proof of quality:** no placeholders, and no "done" without QA evidence. `npm run qa` and `npm test` must stay at 0 errors.
- **Approval checkpoints:** before you draw a new set at full fidelity, render a review sheet and **stop for Hisan's approval** (template §7 human checkpoints).

- **CHANGED:** Articon lives in `packages/articon/` of the pnpm monorepo (ADR-15). Run scripts with `pnpm --filter @tarunno/articon run <script>` (the `npm run …` names below stay the script names). The site, MCP server and CLI read `dist-data/` through `packages/registry` (ADR-08) — never edit `apps/**`.

## 2. [LAUNCH] Search keywords and SEO metadata for all 597 icons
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

## 3. [LAUNCH] Bangladesh pack — 20 original icons (+ aliases)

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

## 4. [LAUNCH] Redraw the 10 flagged icons
- For each flagged icon, produce a before/after sheet (outline and solid at 16, 24 and 32 px, plus a 24 px row of neighbouring icons for consistency).
- Aim for distinctiveness at 16 px. `sandwich` must read as a sandwich (layered triangle), not a burger.
- Stop for Hisan's approval, then replace the drawings and re-run all QA.

## 5. [LAUNCH] Cross-browser verification
1. Add Playwright projects for **WebKit** and **Firefox** next to Chromium.
2. For a 60-icon sample (every family, every modifier type, all solid/tonal mask cases), check:
   - the static render;
   - `play()` reaching the exact rest pose (compare to the static frame within a pixel threshold);
   - masks following moving parts;
   - reduced-motion output.
3. Fix every difference or document it in `qa/COVERAGE.md` → Known exceptions.
4. Add the run to CI.
5. **CHANGED:** add a small-Android viewport case (Chromium project at 360×800, `deviceScaleFactor: 3`). Real Samsung Internet and Facebook in-app browsers are checked by Hisan's device pass and the site's QA (specs S-38), not here.

## 6. [LAUNCH] Objective sound pass (Claude cannot listen, so measure)
- **Measure every icon's sound:** render each icon's sound events through an `OfflineAudioContext` in a headless browser. Compute peak (dBFS), short-term loudness (LUFS approximation), duration and spectral centroid.
- **Normalise:** flag outliers more than ±3 LU from their voice's median and normalise their gains. Write `qa/sound-report.md` with a table.
- **Build `gallery/listen.html`:** play every voice and every icon's sound with a loudness meter, so Hisan can do the human listening pass on speakers and headphones. He reports problems and you fix them.
- **CHANGED:** loudness numbers go to `qa/sound-report.md` and the site only states what was measured ⟦MEASURE: sound_loudness⟧. Hisan's listening pass is a human checkpoint in Phase 10; if he hasn't done it by M3, ship with the measured normalisation and log it in `OPEN-QUESTIONS.md`.

## 7. [LAUNCH] Publishing and package hygiene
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

## 8. [POST] Designer and creator exports
- **PNG/WebP exports** at 32, 64, 128 and 256 px per variant, in a downloadable zip per category, for people who don't write code (Canva, Figma, slides). Render with resvg in a Node script.
- **Animated exports:** per icon, render a 1 s transparent WebM plus a GIF fallback through a headless browser frame capture. Lottie is optional and only if a faithful converter exists.
- **Figma:** a Figma community file is out of scope for code. Prepare an SVG import pack and instructions.

## 9. [POST] Framework reach
- **Web component:** document `<articon-icon>` for Vue, Svelte, Angular and plain HTML, with copy-paste examples, and add tests for the custom element.
- **React Native:** write a feasibility note only (react-native-svg + Reanimated; Web Audio does not exist there). Do not implement it in v1.1.

## 10. Definition of done (v1.1 launch scope)
- [ ] §2–§7 complete; `npm run qa` 0/0; all tests green in three browsers.
- [ ] 617 drawn icons (597 + 20) × 5 variants. Registry, manifest, aliases and search index regenerated.
- [ ] Contact sheets regenerated, including a new Bangladesh sheet. `qa/COVERAGE.md` updated honestly (new totals, remaining exceptions).
- [ ] `CHANGELOG.md` entry for 1.0.0. Hisan has approved the BD pack sheet and the redraw sheet.

**Report back:** done / not done / deviations / remaining known exceptions / package size table / links to sheets.
**CHANGED:** report back in the fixed format of your phase prompt §11 and update `PROGRESS.md`; new questions go to `OPEN-QUESTIONS.md`.

