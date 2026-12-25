import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '@tarunno/artui/styles.css';
import '../src/styles/artui-theme.css';
import '../src/styles/global.css';
import '@fontsource-variable/bricolage-grotesque';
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

export const metadata: Metadata = { title: "Coaching centre", description: "Site for a Bangladeshi coaching centre, laid out as an exercise book with a red margin and the teacher’s red pen, in English or in Bangla with locale=\"bn\": the week as six subject labels and a batch timetable with monthly fees in taka, the course’s contents page, a practice question that gets marked in red, a certificate with a seal, an admission form on the ruled lines with a Bangladeshi phone field, and FAQ." };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
