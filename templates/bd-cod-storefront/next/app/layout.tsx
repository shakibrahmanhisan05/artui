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

export const metadata: Metadata = { title: "Bangladeshi COD storefront", description: "A shop painted like a rickshaw panel, in English or in Bangla with locale=\"bn\": scalloped trim, products in painted arches with their taka prices as stamps, delivery inside and outside Dhaka as two tickets you press, a four-step cash-on-delivery order on one tall slip with Bangladeshi phone and address fields, an optional mobile-wallet advance and questions behind painted doors." };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
