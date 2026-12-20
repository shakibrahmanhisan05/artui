// Cross-browser matrix for Articon (ENHANCE-ARTICON section 5): Chromium, Firefox, WebKit and a small-Android
// viewport (Chromium at 360x800, deviceScaleFactor 3). Run: `pnpm --filter @tarunno/articon exec playwright test`.
// Real Samsung Internet and Facebook in-app browsers are covered by Hisan's device pass and the site's QA (S-38).
import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;
const channel = process.env.PW_CHANNEL; // optional: use an installed Chrome for the Chromium projects

export default defineConfig({
  testDir: './qa/e2e',
  testMatch: '**/*.spec.ts',
  outputDir: './qa/out/playwright',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['json', { outputFile: './qa/out/playwright-results.json' }], ...(process.env.CI ? ([['html', { outputFolder: './qa/out/playwright-report', open: 'never' }]] as const) : [])],
  globalSetup: './qa/e2e/global-setup.ts',
  globalTeardown: './qa/e2e/global-teardown.ts',
  use: { baseURL: `http://127.0.0.1:${PORT}`, trace: 'retain-on-failure' },
  webServer: { command: 'node qa/e2e/serve.mjs', url: `http://127.0.0.1:${PORT}/package.json`, reuseExistingServer: !process.env.CI, timeout: 30_000, env: { PORT: String(PORT) } },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], channel, viewport: { width: 1280, height: 800 } } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], viewport: { width: 1280, height: 800 } } },
    { name: 'webkit', use: { ...devices['Desktop Safari'], viewport: { width: 1280, height: 800 } } },
    { name: 'android-360', use: { ...devices['Pixel 7'], channel, viewport: { width: 360, height: 800 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true } },
  ],
});
