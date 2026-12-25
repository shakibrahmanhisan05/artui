import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '@tarunno/artui/styles.css';
import '../src/styles/artui-theme.css';
import '../src/styles/global.css';
import '@fontsource-variable/mona-sans';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/ibm-plex-mono/600.css';

export const metadata: Metadata = { title: "SaaS dashboard", description: "A shop’s till app as a dashboard: today’s takings as the biggest figure with the week’s bars as keys, the pressed day printed as a till slip beside its hourly chart, customers on account with faces and stamps, money still owed with reminder keys, and a savings goal as a jar that fills." };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
