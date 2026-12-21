# SaaS dashboard

Admin app layout: collapsible sidebar, top bar with search and notifications, KPI cards, charts, a selectable accounts table with bulk actions, activity, goals and a command palette.

Built from the ArtUI `saas-dashboard` template (Next.js). All names, prices and images are demo content: replace them before you publish.

```bash
npm install
npm run dev
```

- Page: `src/Page.tsx` (sections: Navigation, Overview, Charts, Accounts, Activity and goals).
- Theme: `artui.theme.json` (palette `soft-slate-teal`, style pack `clean-minimal`). Recommended palettes: `soft-slate-teal`, `cool-blue-jade`, `midnight-ink-sky`.
- Change the palette: `npx @tarunno/artui-cli theme --palette <slug>`.
- Docs: https://artui.tarunno.tech/templates/saas-dashboard

Code: MIT. Fonts: SIL Open Font License (via @fontsource).
