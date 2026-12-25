# Restaurant and food ordering

A grill restaurant where the menu hangs from the kitchen’s rail: every dish is a paper slip with its own picture, in courses; adding one opens portion and extras; your order is the stack of slips with the total printed under it; tables are keys on a plan of the room; the hours are a torn card beside a drawn map.

Built from the ArtUI `restaurant` template (Next.js). All names, prices and images are demo content: replace them before you publish.

```bash
npm install
npm run dev
```

- Page: `src/Page.tsx` (sections: Header, Hero, Menu, Order, Reservations, Visit, Footer).
- Theme: `artui.theme.json` (palette `food-market-tomato-basil`, style pack `press-it`). Recommended palettes: `food-market-tomato-basil`, `terracotta-linen`, `espresso-noir-caramel`.
- Change the palette: `npx @tarunno/artui-cli theme --palette <slug>`.
- Docs: https://artui.tarunno.tech/templates/restaurant

Code: MIT. Fonts: SIL Open Font License (via @fontsource).
