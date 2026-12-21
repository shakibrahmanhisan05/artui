// Lighthouse CI (ADR-13, S-38 AC-S38-1): Lighthouse "mobile" (the default: Moto G Power class, simulated slow 4G) on the
// 5 named URLs, 3 runs each, median. Run after `pnpm build`: `pnpm lhci autorun`.
// Local and CI runs serve dist through the Worker (`wrangler dev`, port 8788); LHCI_BASE=https://… measures a deployed
// site instead (the numbers recorded in PROGRESS.md come from the live Worker, with Cloudflare's compression).
// Budgets: S-38's targets; CI fails when one is exceeded by more than 10 % (scores: the S-38 minimum itself).
const BASE = process.env.LHCI_BASE ?? 'http://127.0.0.1:8788';
const local = !process.env.LHCI_BASE;
const INDEXING = (process.env.INDEXING ?? 'off') === 'on';
const PATHS = ['/', '/icons', '/icons/bell', '/components/button', '/templates/saas-landing'];

module.exports = {
  ci: {
    collect: {
      url: PATHS.map((p) => BASE + p),
      numberOfRuns: 3,
      ...(local && {
        startServerCommand: 'pnpm --filter edge exec wrangler dev --port 8788 --ip 127.0.0.1',
        startServerReadyPattern: 'Ready on',
        startServerReadyTimeout: 120000,
      }),
      settings: {
        // Before launch every page is noindex on purpose (INDEXING=off, AC-S36-3); that one SEO audit is skipped until
        // Phase 14 turns indexing on.
        ...(INDEXING ? {} : { skipAudits: ['is-crawlable'] }),
        chromeFlags: '--no-sandbox',
      },
    },
    assert: {
      assertions: {
        'categories:performance': ['error', { minScore: 0.9, aggregationMethod: 'median-run' }],
        'categories:accessibility': ['error', { minScore: 1, aggregationMethod: 'median-run' }],
        'categories:best-practices': ['error', { minScore: 0.95, aggregationMethod: 'median-run' }],
        'categories:seo': ['error', { minScore: 1, aggregationMethod: 'median-run' }],
        // S-38: LCP ≤ 2.0 s, CLS ≤ 0.05; INP has no lab value, Total Blocking Time stands in (≤ 200 ms). +10 %.
        'largest-contentful-paint': ['error', { maxNumericValue: 2200, aggregationMethod: 'median-run' }],
        'cumulative-layout-shift': ['error', { maxNumericValue: 0.055, aggregationMethod: 'median-run' }],
        'total-blocking-time': ['error', { maxNumericValue: 220, aggregationMethod: 'median-run' }],
      },
    },
    upload: { target: 'filesystem', outputDir: 'qa/out/lhci' },
  },
};
