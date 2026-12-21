# Third-party notices

ArtUI's own code is MIT (see `LICENSE`; `packages/articon/LICENSE` and `packages/artui/LICENSE` keep their own copyright lines). This file lists third-party material the project ships or builds with. Names below are used in plain text only; no endorsement is implied.

## Fonts (SIL Open Font License 1.1)
Loaded through `@fontsource/*` and `@fontsource-variable/*` packages; each package keeps its OFL notice.

| Font | Package | Used for |
|---|---|---|
| Fraunces | `@fontsource-variable/fraunces` | Site display headings |
| Instrument Sans | `@fontsource-variable/instrument-sans` | Site UI and body text |
| IBM Plex Mono | `@fontsource/ibm-plex-mono` | Code |
| Hind Siliguri | `@fontsource/hind-siliguri` | Bangla UI and body text |
| Noto Serif Bengali | `@fontsource/noto-serif-bengali` | Bangla headings |
| Archivo, Atkinson Hyperlegible, DM Serif Display, Fraunces, Instrument Sans, Literata, Nunito, Silkscreen, Syne | `@fontsource/*` (one package each) | Template previews: the families ArtUI's style packs name (`packages/artui/src/core/theme/packs.ts`), loaded by `apps/web/src/styles/template-fonts.css`. A browser downloads a file only when the page uses it. |

The npm packages ship no font files. A starter made with `artui create` lists the `@fontsource/*` packages its style pack needs as its own dependencies.

Development-only: Schibsted Grotesk (Articon gallery), via `@fontsource/schibsted-grotesk` under SIL OFL 1.1.

## Data
- **Bangladesh divisions, districts and upazilas** (`packages/artui/src/components/bd-geo.ts`, used by `BDAddressFields`): generated from [nuhil/bangladesh-geocode](https://github.com/nuhil/bangladesh-geocode) at commit `c4b950b5cd2a65d42d75b12f7fad459e12777df6`. MIT licence, Copyright (c) 2014 Nuhil Mehdy. Names and BBS geocodes only. The full licence text ships with `@tarunno/artui` in `docs/BANGLA.md`.

## Bundled in the website
React and React DOM, Lenis (smooth wheel scrolling on desktops) and fflate (zip downloads), each under the MIT licence. Their copyright lines are in the packages' own `LICENSE` files.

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
- `jsqr` (Apache-2.0) is a root devDependency, used only by `qa/e2e/support.spec.ts` to read the QR codes back.
- `lucide-static` (ISC) is a devDependency of `packages/articon`, read by its build scripts for icon name and alias mapping (`packages/articon/scripts/build.ts`).

## Registry format compatibility
ArtUI's component registry (`packages/artui/registry/`, served under `/r/*.json`) follows the publicly documented shadcn registry item JSON shape so that existing tooling can read it. This is format compatibility only; ArtUI is not affiliated with or endorsed by the shadcn/ui project.
