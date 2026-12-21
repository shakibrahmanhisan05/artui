# AI workspace and developer console

App layout for an AI product: chat with streaming, tool calls, citations, approvals and a context column, plus a console with deployments, logs, flags, incidents, API keys and traces.

Built from the ArtUI `ai-workspace` template (Next.js). All names, prices and images are demo content: replace them before you publish.

```bash
npm install
npm run dev
```

- Page: `src/Page.tsx` (sections: Top bar, Conversation, Context, Console).
- Theme: `artui.theme.json` (palette `aubergine-night`, style pack `dark-cinematic`). Recommended palettes: `aubergine-night`, `midnight-ink-sky`, `soft-slate-teal`.
- Change the palette: `npx @tarunno/artui-cli theme --palette <slug>`.
- Docs: https://artui.tarunno.tech/templates/ai-workspace

Code: MIT. Fonts: SIL Open Font License (via @fontsource).
