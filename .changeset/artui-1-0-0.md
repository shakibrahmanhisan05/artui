---
"@tarunno/artui": major
---

First stable release as `@tarunno/artui`. Adds machine-readable docs for every component, preset and alias (`@tarunno/artui/docs/*`, props and defaults extracted from TypeScript), a shadcn-compatible copy-paste registry served by the site, package metadata and npm provenance. `ThemeRoot` moved to its own module so components that only read the theme no longer pull in the theme engine (public API unchanged).
