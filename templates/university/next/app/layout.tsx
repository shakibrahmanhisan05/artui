import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '@tarunno/artui/styles.css';
import '../src/styles/artui-theme.css';
import '../src/styles/global.css';
import '@fontsource-variable/mona-sans';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/ibm-plex-mono/600.css';

export const metadata: Metadata = { title: "University portal", description: "College site laid out as a board game: a mega menu, a campus board whose buildings are the ways in, a course finder that deals three cards for the subject you press, three roads of different length for the ways to study, a week of dated event tickets with seats to save, and the admissions rules on a rule card with the questions under it." };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
