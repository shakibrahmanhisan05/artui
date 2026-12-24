import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '@tarunno/artui/styles.css';
import '../src/styles/artui-theme.css';
import '../src/styles/global.css';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/ibm-plex-mono/600.css';

export const metadata: Metadata = { title: "SaaS landing page", description: "A landing page for a shared shop inbox where the pile of letters empties: a giant 0 with the day’s last letters dropping into its slot, channel keys that add letters to a live pile, one letter’s way as a road with three stops, the pile through the day, pricing, letters you open for the FAQ, and sign-up." };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
