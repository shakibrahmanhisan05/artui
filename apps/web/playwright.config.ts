// Playwright (ADR-13). Runs against the Worker (static site + /mcp) via `wrangler dev`,
// or against a deployed URL with BASE_URL=https://… (then no local server is started).
import { defineConfig, devices } from '@playwright/test';

const BASE_URL = process.env.BASE_URL ?? 'http://127.0.0.1:8787';
const local = !process.env.BASE_URL;
// The site's look changes by itself (BRAND.md §4). Every spec but brands.spec.ts runs with One line kept.
const KEPT = [{ name: 'artui:brand', value: '{"id":"line","keep":true}' }];
// Local Windows runs can use the installed Chrome (PW_CHANNEL=chrome); CI uses Playwright's Chromium.
const channel = process.env.PW_CHANNEL;

export default defineConfig({
  testDir: '../../qa/e2e',
  outputDir: '../../qa/out/playwright',
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { outputFolder: '../../qa/out/playwright-report', open: 'never' }]] : 'list',
  use: {
    baseURL: BASE_URL, trace: 'retain-on-failure',
    storageState: { cookies: [], origins: [new URL(BASE_URL).origin, 'http://127.0.0.1:4331'].map((origin) => ({ origin, localStorage: KEPT })) },
  },
  projects: [
    { name: 'mobile-390', use: { ...devices['Desktop Chrome'], channel, viewport: { width: 390, height: 844 }, hasTouch: true } },
    { name: 'desktop-1440', use: { ...devices['Desktop Chrome'], channel, viewport: { width: 1440, height: 900 } } },
  ],
  webServer: local
    ? [
        {
          command: 'pnpm --filter edge exec wrangler dev --port 8787 --ip 127.0.0.1',
          url: `${BASE_URL}/icons`,
          reuseExistingServer: true,
          timeout: 120_000,
          env: { WRANGLER_SEND_METRICS: 'false' },
        },
        {
          // support.spec.ts only: the real support values are Hisan's, so its QR and copy checks use qa/fixtures/support.ts.
          // --force: a production build leaves a Vite cache that breaks islands in dev.
          command: 'pnpm exec astro dev --host 127.0.0.1 --port 4331 --force',
          url: 'http://127.0.0.1:4331/support',
          reuseExistingServer: true,
          timeout: 120_000,
          env: { SUPPORT_FIXTURE: '1', PUBLIC_CONVEX_URL: process.env.PUBLIC_CONVEX_URL ?? 'https://convex-mock.invalid', ASTRO_TELEMETRY_DISABLED: '1' },
        },
      ]
    : undefined,
});
