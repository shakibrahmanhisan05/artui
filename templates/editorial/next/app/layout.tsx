import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '@tarunno/artui/styles.css';
import '../src/styles/artui-theme.css';
import '../src/styles/global.css';
import '@fontsource-variable/fraunces';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/ibm-plex-mono/600.css';

export const metadata: Metadata = { title: "Editorial magazine", description: "A real front page for a monthly about land, black and white with one red for what is new today: a ruled masthead, one enormous headline over columns of unequal widths, a long read at a reading size you pick with a drop cap, a picture across and a quote that breaks the column, a cut-out coupon for the newsletter and the masthead again in the footer." };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
