import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '@tarunno/artui/styles.css';
import '../src/styles/artui-theme.css';
import '../src/styles/global.css';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/ibm-plex-mono/600.css';

export const metadata: Metadata = { title: "Restaurant and food ordering", description: "A grill restaurant where the menu hangs from the kitchen’s rail: every dish is a paper slip with its own picture, in courses; adding one opens portion and extras; your order is the stack of slips with the total printed under it; tables are keys on a plan of the room; the hours are a torn card beside a drawn map." };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
