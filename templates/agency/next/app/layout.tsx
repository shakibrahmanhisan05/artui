import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '@tarunno/artui/styles.css';
import '../src/styles/artui-theme.css';
import '../src/styles/global.css';
import '@fontsource-variable/mona-sans';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/ibm-plex-mono/600.css';

export const metadata: Metadata = { title: "Agency landing page", description: "A studio whose name fills the screen with its O drawn as a planet: a line of everything they make that you drag, four huge service rows where the pressed one opens, four windows of work in unequal sizes, the process as a planet at four points of its path, five faces in a row and one enquiry form on black." };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
