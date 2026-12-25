# Mobile app layout

A phone-first events app as a wall of posters: day keys on top, one night per screen with the ticket as the button (three posters side by side on a desktop), smaller posters on their own grounds two by two, an empty state with a way back and four keys in the bottom bar.

Built from the ArtUI `mobile-app` template (Next.js). All names, prices and images are demo content: replace them before you publish.

```bash
npm install
npm run dev
```

- Page: `src/Page.tsx` (sections: Header, Search, Featured, Event list, Bottom navigation).
- Theme: `artui.theme.json` (palette `magenta-marigold-night`, style pack `press-it`). Recommended palettes: `magenta-marigold-night`, `festival-poster`, `coral-reef-pop`.
- Change the palette: `npx @tarunno/artui-cli theme --palette <slug>`.
- Docs: https://artui.tarunno.tech/templates/mobile-app

Code: MIT. Fonts: SIL Open Font License (via @fontsource).
