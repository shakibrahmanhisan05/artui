# @tarunno/artui-cli

## 1.0.0

_2026-12-22_

### Major Changes

- 1f77920: First release of `@tarunno/artui-cli` (command `artui`) for Astro, Next.js and Vite projects: `init` writes the ArtUI config and installs `@tarunno/artui` and `@tarunno/articon`; `add` copies component source into your project (aliases work, e.g. `add Autocomplete` adds Combobox); `create` starts a site from a template; `theme` writes a ThemeConfig JSON and a CSS file from a palette, style pack and motion personality (`--tailwind` adds a Tailwind v4 theme); `search` finds icons and components. Every command takes `--registry <url|path>`.
