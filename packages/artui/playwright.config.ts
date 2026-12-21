// ENHANCE-ARTUI §6: the gallery in Chromium, Firefox and WebKit (smoke at 320 px), axe on every route, and an RTL pass.
// Build the gallery first (`pnpm --filter @tarunno/artui build`), then `pnpm --filter @tarunno/artui exec playwright test`.
// PW_CHANNEL=chrome uses the installed Chrome for the Chromium projects; ARTUI_E2E_SKIP=webkit leaves a project out.
import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.ARTUI_E2E_PORT ?? 4183);
const channel = process.env.PW_CHANNEL;
const skip = (process.env.ARTUI_E2E_SKIP ?? '').split(',').map((x) => x.trim()).filter(Boolean);
const desktop = { viewport: { width: 1280, height: 900 } };

export default defineConfig({
  testDir: './qa/e2e',
  testMatch: '**/*.spec.ts',
  outputDir: './qa/out/playwright',
  timeout: 180_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 4,
  reporter: [['list'], ['json', { outputFile: './qa/out/e2e-results.json' }]],
  use: { baseURL: `http://127.0.0.1:${PORT}`, reducedMotion: 'reduce', trace: 'off' },
  webServer: { command: 'node qa/e2e/serve.mjs', url: `http://127.0.0.1:${PORT}/index.html`, reuseExistingServer: !process.env.CI, timeout: 30_000, env: { PORT: String(PORT) } },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], ...desktop, channel } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], ...desktop } },
    { name: 'webkit', use: { ...devices['Desktop Safari'], ...desktop } },
  ].filter((p) => !skip.includes(p.name)),
});
