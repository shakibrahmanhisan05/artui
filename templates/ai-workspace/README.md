# AI workspace and developer console

App layout for an AI product, a lit sheet on a night desk: the draft the assistant writes lies on paper and fills in as the reply streams, the tool calls are tickets with state stamps, the files and sources it read are small notebook sheets, the ask slot sits at the foot of the conversation, an approval gates the send, and the developer console (deployments, logs, flags, incidents, API keys, traces) is a mono strip that unfolds.

Live preview: https://artui.tarunno.tech/templates/ai-workspace

One starter per framework. Copy a folder, or let the CLI write it for you:

- `vite/` (Vite): `npx @tarunno/artui-cli create ai-workspace --target vite`
- `next/` (Next.js): `npx @tarunno/artui-cli create ai-workspace --target next`
- `astro/` (Astro): `npx @tarunno/artui-cli create ai-workspace --target astro`

Generated from the ArtUI registry by scripts/sync-templates.mjs. Change the template in packages/artui, not here.
