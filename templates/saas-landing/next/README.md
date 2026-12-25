# SaaS landing page

A landing page for a shared shop inbox where the pile of letters empties: a giant 0 with the day’s last letters dropping into its slot, channel keys that add letters to a live pile, one letter’s way as a road with three stops, the pile through the day, pricing, letters you open for the FAQ, and sign-up.

Built from the ArtUI `saas-landing` template (Next.js). All names, prices and images are demo content: replace them before you publish.

```bash
npm install
npm run dev
```

- Page: `src/Page.tsx` (sections: Hero, Channels, Features, How it works, Pricing, FAQ, Call to action, Footer).
- Theme: `artui.theme.json` (palette `indigo-raspberry`, style pack `press-it`). Recommended palettes: `indigo-raspberry`, `cloud-dancer-persimmon`, `cool-blue-jade`.
- Change the palette: `npx @tarunno/artui-cli theme --palette <slug>`.
- Docs: https://artui.tarunno.tech/templates/saas-landing

Code: MIT. Fonts: SIL Open Font License (via @fontsource).
