import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '@tarunno/artui/styles.css';
import '../src/styles/artui-theme.css';
import '../src/styles/global.css';
import '@fontsource/literata/400.css';
import '@fontsource/literata/600.css';
import '@fontsource/instrument-sans/400.css';
import '@fontsource/instrument-sans/500.css';
import '@fontsource/instrument-sans/600.css';
import '@fontsource/instrument-sans/700.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/ibm-plex-mono/600.css';
import '@fontsource/hind-siliguri/400.css';
import '@fontsource/hind-siliguri/500.css';
import '@fontsource/hind-siliguri/600.css';
import '@fontsource/hind-siliguri/700.css';
import '@fontsource/noto-serif-bengali/400.css';
import '@fontsource/noto-serif-bengali/600.css';
import '@fontsource/noto-serif-bengali/700.css';

export const metadata: Metadata = { title: "Coaching centre", description: "Site for a Bangladeshi coaching centre, in English or in Bangla with locale=\"bn\": batches with monthly fees in taka, a course learning path and lesson list, a practice question, a sample certificate, an admission form with a Bangladeshi phone field and FAQ." };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
