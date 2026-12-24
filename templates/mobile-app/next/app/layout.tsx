import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '@tarunno/artui/styles.css';
import '../src/styles/artui-theme.css';
import '../src/styles/global.css';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/ibm-plex-mono/600.css';

export const metadata: Metadata = { title: "Mobile app layout", description: "Phone-first events app: large-title header, search with suggestions, a segmented filter with an empty state, a featured event, a saveable event list, FAB and bottom navigation." };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
