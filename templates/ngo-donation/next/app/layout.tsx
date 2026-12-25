import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '@tarunno/artui/styles.css';
import '../src/styles/artui-theme.css';
import '../src/styles/global.css';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/ibm-plex-mono/600.css';

export const metadata: Metadata = { title: "NGO donation campaign", description: "A charity page where your money is books: thirty books for a school with none, a shelf that fills as you press an amount, once or monthly giving, what one, three and ten books do as piles, one school on one page, three ways to help as tickets, and questions and links as book spines." };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
