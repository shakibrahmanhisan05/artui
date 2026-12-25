# University portal

College site laid out as a board game: a mega menu, a campus board whose buildings are the ways in, a course finder that deals three cards for the subject you press, three roads of different length for the ways to study, a week of dated event tickets with seats to save, and the admissions rules on a rule card with the questions under it.

Built from the ArtUI `university` template (Next.js). All names, prices and images are demo content: replace them before you publish.

```bash
npm install
npm run dev
```

- Page: `src/Page.tsx` (sections: Header, Hero, Course finder, Study options, Events, Admissions FAQ, Footer).
- Theme: `artui.theme.json` (palette `education-cobalt-sunshine`, style pack `press-it`). Recommended palettes: `education-cobalt-sunshine`, `ivory-bordeaux`, `midnight-ink-sky`.
- Change the palette: `npx @tarunno/artui-cli theme --palette <slug>`.
- Docs: https://artui.tarunno.tech/templates/university

Code: MIT. Fonts: SIL Open Font License (via @fontsource).
