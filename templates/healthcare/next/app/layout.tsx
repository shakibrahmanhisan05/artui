import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '@tarunno/artui/styles.css';
import '../src/styles/artui-theme.css';
import '../src/styles/global.css';
import '@fontsource-variable/instrument-sans';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/ibm-plex-mono/600.css';

export const metadata: Metadata = { title: "Healthcare clinic and booking", description: "A calm clinic site that asks one question and gives three very large keys: a services list you can read when you feel unwell, a booking of day keys, time keys and a card that says it back to you, two clinic doors with hours and the way there, open results with one plain sentence on top, and a short FAQ." };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
