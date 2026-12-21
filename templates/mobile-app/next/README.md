# Mobile app layout

Phone-first events app: large-title header, search with suggestions, a segmented filter with an empty state, a featured event, a saveable event list, FAB and bottom navigation.

Built from the ArtUI `mobile-app` template (Next.js). All names, prices and images are demo content: replace them before you publish.

```bash
npm install
npm run dev
```

- Page: `src/Page.tsx` (sections: Header, Search, Featured, Event list, Bottom navigation).
- Theme: `artui.theme.json` (palette `festival-poster`, style pack `playful-colorful`). Recommended palettes: `festival-poster`, `coral-reef-pop`, `magenta-marigold-night`.
- Change the palette: `npx @tarunno/artui-cli theme --palette <slug>`.
- Docs: https://artui.tarunno.tech/templates/mobile-app

Code: MIT. Fonts: SIL Open Font License (via @fontsource).
