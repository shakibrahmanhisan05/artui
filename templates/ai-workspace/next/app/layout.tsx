import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '@tarunno/artui/styles.css';
import '../src/styles/artui-theme.css';
import '../src/styles/global.css';
import '@fontsource-variable/instrument-sans';
import '@fontsource-variable/martian-mono';

export const metadata: Metadata = { title: "AI workspace and developer console", description: "App layout for an AI product, a lit sheet on a night desk: the draft the assistant writes lies on paper and fills in as the reply streams, the tool calls are tickets with state stamps, the files and sources it read are small notebook sheets, the ask slot sits at the foot of the conversation, an approval gates the send, and the developer console (deployments, logs, flags, incidents, API keys, traces) is a mono strip that unfolds." };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
