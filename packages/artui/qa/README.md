# QA

Everything here runs against the built gallery. Build it, then serve the folder that contains it:

```sh
node scripts/build.mjs gallery
cp -r gallery/dist /tmp/gal && (cd /tmp && python3 -m http.server 8765)   # the scripts expect http://127.0.0.1:8765/gal/
```

| Script | What it checks |
| --- | --- |
| `npx vitest run` | theme derivation and contrast (68 curated palettes × 15 packs × 2 modes, native-mode exactness, pairs), colour lint, token references, motion ranges, sound bus rules, keyboard and ARIA behaviour of interactive components, SSR + hydration of every demo and showcase |
| `python3 qa/smoke.py [width]` | every gallery route: runtime errors, controls rendered at zero size, horizontal page overflow |
| `python3 qa/narrow.py 320` | every component demo inside a 320 px frame: content spilling past the frame outside a scroll container (`ROUTES=` to limit) |
| `python3 qa/a11y.py [themeJSON] [out.json]` | axe-core WCAG 2.0/2.1/2.2 A and AA rules on every route (`ROUTES=/a,/b` to limit) |
| `sh qa/a11y-matrix.sh` | axe in light and dark, plus eight pack × curated palette × mode combinations on a 29-route sample |
| `python3 qa/a11y_merge.py out.json part*.json` | merge axe results run in chunks (`ROUTES=$(cat chunk.txt)`) |
| `python3 qa/matrix.py packs out.png` | contact sheet: one specimen under all 15 style packs × light/dark (`node scripts/preview.mjs qa/dev/specimen.tsx /tmp/spec` first) |
| `python3 qa/matrix.py palettes out.png '["slug", ...]'` | contact sheet: specimen across curated palettes (`qa/dev/specimen.tsx` reads `?palette=`) |
| `python3 qa/new_sheets.py` | 16-per-sheet contact sheets of component demos (`THEME='{json}'` seeds the gallery theme) |
| `npx tsx scripts/bd-sheet.tsx` | writes the Bangladesh components review sheet to `qa/sheets/bd-components/index.html` (9 specimens × light/dark × 390/1280 px, Bangla text; git-ignored, never deployed) |
| `QA_CHANNEL=chrome node qa/bd_shots.mjs` | opens that sheet in a real browser, saves one screenshot per specimen to `qa/out/<date>/phase-6/`, and checks Bengali text for clipped glyph ink (conjuncts), overflow, letter-spacing, line-height floors and font loading. Needs `@playwright/test`'s browser, or `QA_CHANNEL=chrome` for the installed Chrome |
| `node qa/template_shots.mjs [slug ...]` | the 14 templates in a real browser (`qa/template-preview.tsx`, bundled by `scripts/preview.mjs`): committed screenshots `templates/screenshots/{slug}-desktop.png` (1280×800) and `-phone.png` (390×844), axe in light and dark, console errors, layout shift, overflow at 390 px, reduced-motion visibility and Bengali font loading. Writes `templates/qa.json` and a review sheet to `<repo>/qa/out/<date>/phase-9/` (gitignored). `QA_CHANNEL=chrome` for the installed Chrome |
| `npx tsx qa/template-exports.ts [--targets vite,next,astro] [--slugs a,b]` | packs the local `@tarunno/artui` and `@tarunno/articon` builds, exports the starters to a folder outside the repo, installs once and runs each starter's `npm run build`; records `exportBuilds` in `templates/qa.json` |
| `python3 qa/shots.py '{json}'` | screenshots of chosen routes, with an optional contact sheet |

Results from the last run are in `qa/out/` and summarised in `docs/COVERAGE.md` and `docs/ACCESSIBILITY.md`.
