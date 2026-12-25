# SaaS dashboard

A shop’s till app as a dashboard: today’s takings as the biggest figure with the week’s bars as keys, the pressed day printed as a till slip beside its hourly chart, customers on account with faces and stamps, money still owed with reminder keys, and a savings goal as a jar that fills.

Built from the ArtUI `saas-dashboard` template (Next.js). All names, prices and images are demo content: replace them before you publish.

```bash
npm install
npm run dev
```

- Page: `src/Page.tsx` (sections: Navigation, Overview, Charts, Accounts, Activity and goals).
- Theme: `artui.theme.json` (palette `cobalt-citrus`, style pack `press-it`). Recommended palettes: `cobalt-citrus`, `soft-slate-teal`, `midnight-ink-sky`.
- Change the palette: `npx @tarunno/artui-cli theme --palette <slug>`.
- Docs: https://artui.tarunno.tech/templates/saas-dashboard

Code: MIT. Fonts: SIL Open Font License (via @fontsource).
