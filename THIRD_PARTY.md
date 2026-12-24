# Third-party notices

ArtUI's own code is MIT (see `LICENSE`; `packages/articon/LICENSE` and `packages/artui/LICENSE` keep their own copyright lines). This file lists third-party material the project ships or builds with. Names below are used in plain text only; no endorsement is implied.

## Fonts (SIL Open Font License 1.1)
Loaded through `@fontsource/*` and `@fontsource-variable/*` packages; each package keeps its OFL notice.

| Font | Package | Used for | Source |
|---|---|---|---|
| Mona Sans | `@fontsource-variable/mona-sans` | Site headings, UI and body text (v2, PRESS-IT.md §4.2); two static cuts of it (800, 500) draw the social preview pictures: `apps/web/scripts/og-fonts/`, made by `apps/web/scripts/og-fonts.py`, with the OFL beside them (`OFL.txt`) | https://github.com/github/mona-sans |
| Martian Mono | `@fontsource-variable/martian-mono` | Code and the numbers on keys | https://github.com/evilmartians/mono |
| Bricolage Grotesque | `@fontsource-variable/bricolage-grotesque` | `/draw` headings only | https://fonts.google.com/specimen/Bricolage+Grotesque |
| Gasoek One, Sofia Sans Extra Condensed, Bagel Fat One | subsets (Basic Latin) in `apps/web/public/brand/{folded,balloon,ride}/poster.woff2`, renamed and rescaled | One headline each in the Folded, Balloon and The ride brands (`BRAND.md` §2). © 2022 The Gasoek Project Authors, © 2019 The Sofia Sans Project Authors, © 2022 The Bagel Fat Project Authors; the OFL texts are beside the files | https://github.com/JAMO-TYPEFACE/Gasoek, https://github.com/lettersoup/Sofia-Sans, https://github.com/JAMO-TYPEFACE/BagelFat |
| Fraunces, Instrument Sans, IBM Plex Mono | `@fontsource-variable/fraunces`, `@fontsource-variable/instrument-sans`, `@fontsource/ibm-plex-mono` | v1 site fonts; no longer used by the site or its pictures (the static `@fontsource` Fraunces, Instrument Sans and IBM Plex Mono remain for the template previews below) | https://fonts.google.com/ |
| Hind Siliguri | `@fontsource/hind-siliguri` | Bangla UI and body text | https://fonts.google.com/specimen/Hind+Siliguri |
| Noto Serif Bengali | `@fontsource/noto-serif-bengali` | Bangla headings | https://fonts.google.com/specimen/Noto+Serif+Bengali |
| Archivo, Atkinson Hyperlegible, DM Serif Display, Fraunces, Instrument Sans, Literata, Nunito, Silkscreen, Syne | `@fontsource/*` (one package each) | Template previews: the families ArtUI's style packs name (`packages/artui/src/core/theme/packs.ts`), loaded by `apps/web/src/styles/template-fonts.css`. A browser downloads a file only when the page uses it. |

**Social preview pictures** (`/og/**/*.png`, `apps/web/scripts/og.mjs`) contain text drawn with Mona Sans and Hind Siliguri. The pictures are images, not font software; no font file is shipped with them. The two Mona Sans cuts in `apps/web/scripts/og-fonts/` live in the repository only (the build reads them; the site never serves them) and keep the SIL Open Font License 1.1 in `OFL.txt`.

The npm packages ship no font files. A starter made with `artui create` lists the `@fontsource/*` packages its style pack needs as its own dependencies.

Development-only: Schibsted Grotesk (Articon gallery), via `@fontsource/schibsted-grotesk` under SIL OFL 1.1.

## Data
- **Bangladesh divisions, districts and upazilas** (`packages/artui/src/components/bd-geo.ts`, used by `BDAddressFields`): generated from [nuhil/bangladesh-geocode](https://github.com/nuhil/bangladesh-geocode) at commit `c4b950b5cd2a65d42d75b12f7fad459e12777df6`. MIT licence, Copyright (c) 2014 Nuhil Mehdy. Names and BBS geocodes only. The full licence text ships with `@tarunno/artui` in `docs/BANGLA.md`.

## Bundled in the website
React and React DOM, Lenis (smooth wheel scrolling on desktops) and fflate (zip downloads), each under the MIT licence, and Astro's small client runtime for islands (MIT, https://github.com/withastro/astro). Their copyright lines are in the packages' own `LICENSE` files. The site talks to Convex over plain HTTP; the `convex` package (Apache-2.0, https://github.com/get-convex/convex-js) is used by the Convex functions and their tests.

## Bundled in `@tarunno/artui-mcp`
The stdio MCP server ships as one bundled file, so the code of these packages is inside it. Their full licence texts ship with the package in `dist/THIRD_PARTY_LICENSES.txt`, generated at build from each package's own licence file (`packages/mcp-stdio/scripts/build.ts`).

| Package | Licence |
|---|---|
| `@modelcontextprotocol/sdk` | MIT |
| `ajv`, `ajv-formats`, `fast-deep-equal`, `json-schema-traverse` | MIT |
| `fast-uri` | BSD-3-Clause |
| `zod` | MIT |
| `zod-to-json-schema` | ISC |

## Build-time tools
- `@resvg/resvg-js` (MPL-2.0, https://github.com/thx/resvg-js) renders the social preview pictures from SVG (`apps/web/scripts/og.mjs`). Used unmodified as an npm package; nothing from it ships in the site.
- `sharp` (Apache-2.0, https://github.com/lovell/sharp; its prebuilt libvips binaries are LGPL-3.0-or-later) resizes images and draws the Bangla titles of the social preview pictures, whose letters resvg cannot shape.
- `@lhci/cli` (Apache-2.0, https://github.com/GoogleChrome/lighthouse-ci) runs the S-38 Lighthouse budgets in CI (`lighthouserc.cjs`).
- `jsqr` (Apache-2.0) is a root devDependency, used only by `qa/e2e/support.spec.ts` to read the QR codes back.
- `lucide-static` (ISC) is a devDependency of `packages/articon`, read by its build scripts for icon name and alias mapping (`packages/articon/scripts/build.ts`).

## Services
Named in plain text only; no endorsement is implied. `/privacy` and `/bn/privacy` say what each one sees.

| Service | What it does here | Privacy |
|---|---|---|
| Cloudflare Workers | Serves the site and `/mcp` | https://www.cloudflare.com/privacypolicy/ |
| Cloudflare Turnstile | Bot check on the public forms | https://www.cloudflare.com/turnstile-privacy-policy/ |
| Cloudflare Web Analytics | Cookie-free page-view totals, only while the site sets its token (`PUBLIC_CF_ANALYTICS_TOKEN`) | https://www.cloudflare.com/web-analytics/ |
| Convex | Database for the copy counters, icon requests, supporters, the hire form and opt-in sketches | https://www.convex.dev/legal/privacy |
| Resend | Sends the e-mail that tells the team about a new hire-form message (only while `RESEND_API_KEY` and `LEAD_EMAIL` are set) | https://resend.com/legal/privacy-policy |

## Registry format compatibility
ArtUI's component registry (`packages/artui/registry/`, served under `/r/*.json`) follows the publicly documented shadcn registry item JSON shape so that existing tooling can read it. This is format compatibility only; ArtUI is not affiliated with or endorsed by the shadcn/ui project.
