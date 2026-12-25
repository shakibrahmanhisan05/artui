# AI workspace and developer console

App layout for an AI product, a lit sheet on a night desk: the draft the assistant writes lies on paper and fills in as the reply streams, the tool calls are tickets with state stamps, the files and sources it read are small notebook sheets, the ask slot sits at the foot of the conversation, an approval gates the send, and the developer console (deployments, logs, flags, incidents, API keys, traces) is a mono strip that unfolds.

Built from the ArtUI `ai-workspace` template (Next.js). All names, prices and images are demo content: replace them before you publish.

```bash
npm install
npm run dev
```

- Page: `src/Page.tsx` (sections: Top bar, Paper, Conversation, Context, Console).
- Theme: `artui.theme.json` (palette `ultraviolet-apricot`, style pack `press-it`). Recommended palettes: `ultraviolet-apricot`, `aubergine-night`, `midnight-ink-sky`.
- Change the palette: `npx @tarunno/artui-cli theme --palette <slug>`.
- Docs: https://artui.tarunno.tech/templates/ai-workspace

Code: MIT. Fonts: SIL Open Font License (via @fontsource).
