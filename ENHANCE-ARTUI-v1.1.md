# Claude Code prompt — ArtUI v1.1 (from 0.1.0): Bangla-ready, template-rich, copy-paste friendly, tested where it matters

> **Re-emitted by SpecPilot, 15 Dec 2026.** Original text kept word for word; additions are marked **`CHANGED:`** and win where they differ. Track: **ARTUI**. Phases: `PHASE-3-artui-packaging-docs-registry` (§2, §7) → merge **M1, end of Day 2** · `PHASE-6-artui-bangla-bd-components` (§3) → merge **M2, end of Day 4** · `PHASE-9-artui-templates-illustrations-motion` (§4, §5) → merge **M3, end of Day 5** · `PHASE-12-artui-tests-rtl-crossbrowser` (§6) → before the **Day 6 12:00 cut-off**. See `roadmap.md` §1–§4. Work in the ARTUI worktree; you own `packages/artui/**` and `packages/palettes/**` only.


> Paste this into Claude Code from the monorepo root, after Phase 0 has moved ArtUI to `packages/artui/` (and Articon to `packages/articon/`). It is self-contained. Work on branch `artui-v1.1`. **[LAUNCH]** items land before the public launch; **[POST]** items follow.

## 0. Context (facts from the real package, 15 Dec 2026)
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

## 1. Rules (unchanged from v0.1)
- Original designs only. No copying of shadcn, MUI, Radix themes or other libraries' visuals or code. Studying public *formats* (for example the shadcn registry JSON schema) for interoperability is fine.
- No hard-coded colours in component CSS (the lint gate stays). Every motion has a rest state, an interruption rule and a reduced-motion fallback. Sound stays off by default and is never the only feedback.
- A component counts as "tested" only with real behaviour tests. Never inflate `docs/COVERAGE.md`.
- Stop for Hisan's approval at the review sheets named below.

## 2. [LAUNCH] Packaging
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

## 3. [LAUNCH] Bangla and Bangladesh readiness (the differentiator)
- **Script-aware typography:** add `typography.script: 'latin' | 'bengali' | 'auto'` to `ThemeConfig`.
  - **Bengali stacks:** "Hind Siliguri", "Noto Sans Bengali", "Anek Bangla", system fallbacks; headings "Noto Serif Bengali".
  - **Bengali metrics:** line-height +0.1–0.15, no letter-spacing on Bengali text, no faux-italic.
  - **Fonts are not bundled:** document `@fontsource` installs.
  - **Tests:** contrast and clipping on conjunct-heavy strings (e.g. "ক্ষ্ম", "স্ত্র", "ড়ি").
- **Number and money helpers** (`artui/core/format`):
  - `formatNumber(n, { digits: 'latin' | 'bn' })` (০–৯);
  - `formatBDT(n, { grouping: 'western' | 'south-asian', digits })` (e.g. ৳1,50,000 with south-asian grouping);
  - `parseBanglaDigits(str)`.
  - Unit tests.
- **New components** (original visuals, full states, keyboard, motion, reduced motion, tests, gallery pages):
  1. `BDPhoneField` — normalises +880/880, spaces and Bangla digits; validates `^01[3-9]\d{8}$`; shows operator-neutral hints.
  2. `BDAddressFields` — division → district → upazila cascading selects plus a free-text line. Bundle a small JSON (8 divisions, 64 districts, upazila list) from a source with a clear open licence. Record the source and licence in `THIRD_PARTY.md`; if the licence is unclear, ship divisions and districts only and leave upazila as free text.
  3. `DeliveryZonePicker` — radio cards with fee and ETA, e.g. inside/outside Dhaka (data-driven, no hard-coded fees).
  4. `MobileWalletPicker` — brand-neutral list of mobile-banking options. Logos and names are passed in by the app, and the package ships **no** bKash, Nagad or Rocket marks. Instruction text for "send money and enter transaction ID" flows, with a TrxID field.
  5. `CODNotice` and a `CashOnDeliveryCheckout` recipe (summary → zone → contact → confirm, plus a "we will call to confirm" step).
  6. `BanglaDateDisplay` [POST] — Bangla calendar (বঙ্গাব্দ) display utility, only if a well-tested algorithm is used.
- **Recipe and template:** "Bangladeshi storefront (COD)" — Bangla-first copy, BDT, a palette from the Bangladesh group.
- **Review sheet (stop for Hisan):** the new components in light and dark, with Bangla text, at 390 and 1280 px.
- **CHANGED:** `BanglaDateDisplay` stays [POST] and is not in any launch phase. BD phone validation messages must match `specs.md` S-37 exactly ("Enter an 11-digit mobile number starting with 01." / "০১ দিয়ে শুরু ১১ অঙ্কের মোবাইল নম্বর দিন।"). `MobileWalletPicker` demo data uses neutral names ("Wallet A") — no bKash/Nagad/Rocket marks anywhere in the package or gallery (LEGAL-CHECKLIST §3).
- **CHANGED:** the review sheet is a static HTML page under `qa/sheets/bd-components/` (never deployed) — stop, post its path, wait for Hisan's "approved" in chat.

## 4. [LAUNCH] Templates for the website (the site's "Templates" section depends on these)
Templates are complete, responsive pages composed only of ArtUI and Articon, with original copy and imagery labelled as demo content.

1. **Illustration system first.** Replace the grey placeholder landscapes with 12 original, themeable SVG scene illustrations that recolour through palette tokens and stay legible in dark mode: product still-life, workspace, city, campus, clinic, food, travel, abstract-geometric, nature, devices, people-silhouette (non-identifiable), Bangladesh river scene. Export them as a `ScenePlaceholder` component with a `scene` prop.
2. **Upgrade the 8 existing showcases**, especially **AI workspace** and **Healthcare**, which look sparse. Give them realistic density and complete states.
3. **Add at least 6 new templates:**

   | Template | Content |
   |---|---|
   | SaaS landing page | Hero, features, pricing, FAQ, CTA |
   | Agency / portfolio landing | — |
   | Restaurant / food ordering | — |
   | **Bangladeshi COD storefront** | From §3 |
   | NGO / donation campaign | — |
   | Course / coaching centre | Bangla-first variant |

   [POST] Real-estate listing, event landing, personal blog, docs site, admin dashboard v2, mobile-app landing.
   - **CHANGED:** template slugs are fixed (PX-052): existing `ai-workspace`, `editorial`, `healthcare`, `mobile-app`, `portfolio`, `saas-dashboard`, `storefront`, `university`; new `saas-landing`, `agency`, `restaurant`, `bd-cod-storefront`, `ngo-donation`, `coaching-centre`. The site URL is `/templates/{slug}`. `bd-cod-storefront` is never cut (roadmap §6).
4. **Each template:**
   - is a module exporting a page component and metadata (`name`, `slug`, `description`, `recommendedPalettes[]`, `stylePack`, `sections[]`, `componentsUsed[]`);
   - works in any of the 68 palettes and both modes;
   - passes axe;
   - has a 390 / 1280 screenshot pair;
   - can be exported as a **standalone starter** (`npm run template:export <slug> --target vite|next|astro`) that produces a runnable project folder;
   - must not depend on the gallery shell.
   - **CHANGED:** metadata also has `tags[]` (PX-055) and `iconsUsed[]` (Articon names used), and each template ships `screenshots/{slug}-desktop.png` (1280×800) and `{slug}-phone.png` (390×844) for the registry (specs S-34 `templates/index.json`). The same export is exposed to users as `npx @tarunno/artui-cli create {slug} --target astro|next|vite` (S-33); keep `template:export` as the engine the CLI calls.
5. **Review sheet (stop for Hisan):** all templates at 1280 and 390 px.

## 5. [LAUNCH] Motion components for marketing pages (needed by the website, used with restraint)
Add these, each respecting `prefers-reduced-motion` and the product preference, with no infinite loops except `Marquee` (which pauses on hover/focus and is **static under reduced motion**):
- `ScrollReveal` — one-time entrance on intersection;
- `ScrollProgress` — exists; verify it;
- `NumberTicker` — counts once to a real value;
- `TextReveal` — split by word, never by character for Bengali (conjuncts);
- `Marquee`;
- `SpotlightCard` — pointer-follow highlight; static on touch;
- `StickyStorySection` — scroll-linked steps with an accessible fallback list.
- **CHANGED:** `Marquee`, `ScrollReveal`, `NumberTicker`, `TextReveal`, `SpotlightCard` and `StickyStorySection` are **new** (not in the 0.1.0 registry); `ScrollProgress` exists — verify only. `NumberTicker` must never animate to a value it wasn't given (no fake counts). Until M3 the site uses static fallbacks for these (design-reference §6).

**Anti-"AI slop" rules from the palette file still apply:** no purple→blue gradient heroes, no glowing orbs, no glassmorphism everywhere.

## 6. [LAUNCH] Tests where users will feel it
- **Behaviour tests** (keyboard, ARIA, controlled/uncontrolled, focus restore) for the **60 components the website and templates use most** — at least: Button, IconButton, TextField, Textarea, Select, Combobox, Checkbox, RadioGroup, Switch, Slider, Tabs, Accordion, Dialog, AlertDialog, Drawer, BottomSheet, DropdownMenu, ContextMenu, Popover, Tooltip, Toast, SiteHeader, MegaMenu, MobileNavigationDrawer, BottomNavigationBar, Sidebar, CollapsibleSidebar, Breadcrumbs, Pagination, Stepper, CommandPalette, Carousel, ImageGallery, Lightbox, DataTable, DatePicker, FileDropzone, ProductCard, ProductVariantPicker, CartDrawer, CheckoutStepper, PricingCard, Hero, FAQAccordion, SiteFooter, ThemeSwitcher, ModeSwitcher, PalettePicker, plus the §3 components.
- **Status report:** update the registry statuses (`tested`/`documented`) from real results.
- **CHANGED (name fixes, DIGEST-FIX-1):** five names in the list above are not registry components. Test instead: `Dialog` → **`ConfirmDialog`** (and `AlertDialog`, a preset, through its base); `ThemeSwitcher` → **`ThemePicker`**; `ModeSwitcher` → **`SegmentedControl`** used as light/dark/system switch; `PalettePicker` → the **`PalettePicker` export in `src/components/extras.tsx`** (tested as an export, not a registry item); `ImageGallery` → **`MasonryGallery`** (its target); `CheckoutStepper` and `FAQAccordion` are aliases of `Stepper` and `Accordion` (already listed), so add **`CopyButton`** and **`CodeBlock`** (the site's most-used pieces) to keep the count at ≥ 60 distinct components. Presets (`AlertDialog`, `MobileNavigationDrawer`, `CollapsibleSidebar`) count through their base component plus a preset-props test.
- **CHANGED:** if Day 6 runs short, cut list C-10 allows 60 → 30 behaviour tests only with an Auditor note and a PROXY entry in `decisions-log.md`; a11y (axe) and the §3 component tests are never cut.
- **RTL pass:** render every gallery route with `dir="rtl"`. Fix indicators, drawers, carousels and steppers that assume left-to-right (use logical properties). Add an RTL axe and screenshot sample.
- **Cross-browser:** a Playwright smoke over all routes in **WebKit and Firefox** (no errors, no horizontal overflow at 320 px). Port the Python QA scripts to Node where that is simpler for CI.
- **Manual (Hisan):** generate `qa/MANUAL-SR-CHECKLIST.md` — a 30-minute VoiceOver/TalkBack script for 10 key flows. Claude cannot do this part.

## 7. [LAUNCH] Palettes package
- **Package:** move `palettes.json`, `palettes.css` and `COLOR-PALETTES-AI-INSTRUCTIONS.md` into `packages/palettes` (`@tarunno/artui-palettes`), and add a licence file (MIT unless Hisan picks CC0).
- **Generated exports** for each palette: Tailwind v4 `@theme` CSS; shadcn-style CSS variables (`--background`, `--foreground`, `--primary`…); W3C Design Tokens JSON; an ArtUI `ThemeConfig` snippet.
- **Test:** ArtUI's built-in `PALETTES` and the package JSON must never drift.
- **CHANGED:** package name `@tarunno/artui-palettes` 1.0.0; exports written to `packages/palettes/dist/{tailwind,shadcn,tokens,themeconfig}/{slug}.{css,json,ts}` plus `dist/all.*`; licence MIT unless Hisan answers ⟦ASK: palettes_licence⟧ with CC0. The registry copies these into `palettes/index.json` `exports{}` (S-34).

## 8. [POST]
- **Optional `artui/tailwind` preset** mapping `--aui-*` to utilities.
- **Vue/Svelte:** document that ArtUI is React-only, and point non-React users to the copy-paste HTML/CSS recipes for ~20 core components (buttons, fields, cards, header, footer, dialog via `<dialog>`).
- **Figma:** export a styles/tokens JSON from the palettes.

## 9. Definition of done (v1.1 launch scope)
- [ ] §2–§7 complete; typecheck, lint, vitest and axe all green; WebKit, Firefox and RTL samples green.
- [ ] `dist/docs/*.json` and `dist/registry/r/*.json` generated for every component and preset; one item installs via `npx shadcn add` in CI.
- [ ] ≥14 templates (8 upgraded + ≥6 new), each exportable as a standalone starter.
- [ ] Hisan approved the BD-components sheet and the templates sheet.
- [ ] `docs/COVERAGE.md` and `CHANGELOG.md` (1.0.0) updated honestly.

**Report back:** done / not done / deviations / new coverage numbers / bundle-size table / sheet links.
**CHANGED:** report back in the fixed format of your phase prompt §11 and update `PROGRESS.md`; new questions go to `OPEN-QUESTIONS.md`.

