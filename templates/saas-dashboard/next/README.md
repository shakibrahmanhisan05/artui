# SaaS dashboard

Admin app layout: sidebar that becomes a drawer on phones, top bar with search and notifications, number tiles with trend lines, bars, a ring, a sources table, a selectable accounts table with bulk actions, activity, goals and a command palette.

Built from the ArtUI `saas-dashboard` template (Next.js). All names, prices and images are demo content: replace them before you publish.

```bash
npm install
npm run dev
```

- Page: `src/Page.tsx` (sections: Navigation, Overview, Charts, Accounts, Activity and goals).
- Theme: `artui.theme.json` (palette `cobalt-citrus`, style pack `clean-minimal`). Recommended palettes: `cobalt-citrus`, `soft-slate-teal`, `midnight-ink-sky`.
- Change the palette: `npx @tarunno/artui-cli theme --palette <slug>`.
- Docs: https://artui.tarunno.tech/templates/saas-dashboard

Code: MIT. Fonts: SIL Open Font License (via @fontsource).
