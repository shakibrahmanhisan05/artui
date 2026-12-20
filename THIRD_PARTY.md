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

Development-only fonts (package galleries, not shipped in the npm packages): Archivo, Atkinson Hyperlegible, DM Serif Display, Literata, Nunito, Silkscreen, Syne (ArtUI gallery) and Schibsted Grotesk (Articon gallery), all via `@fontsource/*` under SIL OFL 1.1.

## Build-time tools
- `lucide-static` (ISC) is a devDependency of `packages/articon`, read by its build scripts for icon name and alias mapping (`packages/articon/scripts/build.ts`).

## Registry format compatibility
ArtUI's component registry (`packages/artui/registry/`, served under `/r/*.json`) follows the publicly documented shadcn registry item JSON shape so that existing tooling can read it. This is format compatibility only; ArtUI is not affiliated with or endorsed by the shadcn/ui project.
