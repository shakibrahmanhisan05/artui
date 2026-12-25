# Editorial magazine

A real front page for a monthly about land, black and white with one red for what is new today: a ruled masthead, one enormous headline over columns of unequal widths, a long read at a reading size you pick with a drop cap, a picture across and a quote that breaks the column, a cut-out coupon for the newsletter and the masthead again in the footer.

Built from the ArtUI `editorial` template (Next.js). All names, prices and images are demo content: replace them before you publish.

```bash
npm install
npm run dev
```

- Page: `src/Page.tsx` (sections: Masthead, Lead stories, Article, Newsletter, Footer).
- Theme: `artui.theme.json` (palette `paper-ink-red`, style pack `press-it`). Recommended palettes: `paper-ink-red`, `jade-plum-editorial`, `banana-editorial`.
- Change the palette: `npx @tarunno/artui-cli theme --palette <slug>`.
- Docs: https://artui.tarunno.tech/templates/editorial

Code: MIT. Fonts: SIL Open Font License (via @fontsource).
