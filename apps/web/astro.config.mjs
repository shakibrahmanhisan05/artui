// ADR-01: Astro 6 static output + React islands. No SSR adapter: the Worker in apps/edge serves dist/.
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  site: 'https://artui.tarunno.tech',
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [react()],
  vite: { ssr: { noExternal: ['@tarunno/artui', '@tarunno/articon'] } },
});
