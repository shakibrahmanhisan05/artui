// Cross-browser matrix for Articon (ENHANCE-ARTICON section 5): Chromium, Firefox, WebKit and a small-Android
// viewport (Chromium at 360x800, deviceScaleFactor 3). Run: `pnpm --filter @tarunno/articon exec playwright test`.
// Real Samsung Internet and Facebook in-app browsers are covered by Hisan's device pass and the site's QA (S-38).
import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;
const channel = process.env.PW_CHANNEL; // optional: use an installed Chrome for the Chromium projects
// Comma-separated project names to leave out, e.g. ARTICON_E2E_SKIP=webkit on a machine where WebKit cannot start.
const skip = (process.env.ARTICON_E2E_SKIP ?? '').split(',').map((x) => x.trim()).filter(Boolean);
// Projects whose browser has no audio output on this machine, e.g. ARTICON_NO_AUDIO_OUT=firefox on a Linux CI runner
// (no sound device: Firefox's AudioContext stays "suspended", and a PulseAudio null sink still gave no signal).
// Only the checks that need real signal at the output are left out, and only for those projects; every other check,
// including "off by default" and "no context before a gesture", still runs. They pass in Firefox on Windows.
const noAudioOut = (process.env.ARTICON_NO_AUDIO_OUT ?? '').split(',').map((x) => x.trim()).filter(Boolean);
const NEEDS_AUDIO_OUT = /signal at the output|one click turns sound on|plays through attach|then Enter plays|one press plays once|makes sound only when pressed/;
// Tracing every test snapshots the DOM at each action; with 597 inline SVGs on the gallery page that made Firefox
// take 50+ s per test, so traces are only recorded on the CI retry.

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
  use: { baseURL: `http://127.0.0.1:${PORT}`, trace: 'on-first-retry' },
  webServer: { command: 'node qa/e2e/serve.mjs', url: `http://127.0.0.1:${PORT}/package.json`, reuseExistingServer: !process.env.CI, timeout: 30_000, env: { PORT: String(PORT) } },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], channel, viewport: { width: 1280, height: 800 } } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], viewport: { width: 1280, height: 800 } } },
    { name: 'webkit', use: { ...devices['Desktop Safari'], viewport: { width: 1280, height: 800 }, launchOptions: { timeout: 20_000 } } }, // short launch timeout: a WebKit that cannot start should fail in seconds, not minutes
    { name: 'android-360', use: { ...devices['Pixel 7'], channel, viewport: { width: 360, height: 800 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true } },
  ].filter((p) => !skip.includes(p.name)).map((p) => (noAudioOut.includes(p.name) ? { ...p, grepInvert: NEEDS_AUDIO_OUT } : p)),
});
