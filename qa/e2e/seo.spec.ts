// PHASE-13 T1/T6: S-38 security headers and CSP on the served Worker, S-36 robots/sitemaps/JSON-LD/OG on real responses.
// The static checks over every built page live in scripts/check-seo.mjs (pnpm seo:check); this spec checks what a browser
// and a crawler actually get from `wrangler dev` (dist/_headers applied).
import { expect, test } from '@playwright/test';
import { watchConsole } from './_helpers.ts';

const SECURITY = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'permissions-policy': 'camera=(), microphone=(), geolocation=()',
};
const INDEXING = (process.env.INDEXING ?? 'off') === 'on';

test.describe('S-38 headers', () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 1000, 'headers do not depend on the viewport');

  for (const url of ['/', '/icons/bell', '/support', '/robots.txt', '/sitemap-index.xml', '/og/icon/bell.png']) {
    test(`AC-S38-4: ${url} carries the CSP and the security headers`, async ({ request }) => {
      const res = await request.get(url);
      expect(res.status()).toBe(200);
      const h = res.headers();
      for (const [k, v] of Object.entries(SECURITY)) expect(h[k], k).toBe(v);
      const csp = h['content-security-policy'] ?? '';
      for (const d of ["default-src 'self'", "base-uri 'self'", "form-action 'self'", "img-src 'self' data:"]) expect(csp).toContain(d);
      expect(csp).not.toMatch(/script-src[^;]*'unsafe-inline'/);
    });
  }

  test('hashed build files are cached for a year; pages are not', async ({ request, page }) => {
    await page.goto('/');
    const asset = await page.locator('script[src^="/_astro/"], link[rel="stylesheet"][href^="/_astro/"]').first()
      .evaluate((el) => el.getAttribute('src') ?? el.getAttribute('href'));
    expect((await request.get(asset!)).headers()['cache-control']).toBe('public, max-age=31536000, immutable');
    expect((await request.get('/')).headers()['cache-control'] ?? '').not.toContain('immutable');
  });

  test('BD visitors to /support get the same headers (rewritten page)', async ({ request }) => {
    const res = await request.get('/support', { headers: { 'cf-ipcountry': 'BD' } });
    expect(res.headers()['content-security-policy']).toContain("default-src 'self'");
    expect(res.headers()['x-content-type-options']).toBe('nosniff');
  });
});

test.describe('CSP: no page breaks under the policy', () => {
  const URLS = ['/', '/icons', '/icons/bell', '/icons/category/bangladesh', '/draw', '/components', '/components/button',
    '/palettes', '/palettes/dhaka-rickshaw-art', '/templates', '/templates/bd-cod-storefront', '/theme-lab', '/agents',
    '/docs', '/support', '/bn', '/bn/support', '/hire', '/requests'];
  for (const url of URLS) {
    test(`${url}: no "Refused" or Content Security Policy errors`, async ({ page }) => {
      const csp: string[] = [];
      page.on('console', (m) => { if (/Content Security Policy|Refused to/i.test(m.text())) csp.push(m.text()); });
      const errors = watchConsole(page);
      await page.goto(url, { waitUntil: 'load' });
      await page.mouse.wheel(0, 1600);
      await page.waitForTimeout(600);
      expect(csp).toEqual([]);
      expect(errors()).toEqual([]);
    });
  }

  test('an injected inline script is blocked (the policy is enforced, not report-only)', async ({ page }) => {
    await page.goto('/');
    const ran = await page.evaluate(() => {
      const s = document.createElement('script');
      s.textContent = 'window.__inlineRan = 1';
      document.head.append(s);
      return (window as unknown as { __inlineRan?: number }).__inlineRan ?? 0;
    });
    expect(ran).toBe(0);
  });
});

test.describe('S-36 crawl surface', () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 1000, 'not viewport-dependent');

  test(`AC-S36-3: robots.txt and the robots meta follow INDEXING=${INDEXING ? 'on' : 'off'}`, async ({ request, page }) => {
    const robots = await (await request.get('/robots.txt')).text();
    if (INDEXING) expect(robots).toContain('Disallow: /admin');
    else expect(robots.trim()).toBe('User-agent: *\nDisallow: /');
    await page.goto('/icons/bell');
    const meta = await page.locator('meta[name="robots"]').getAttribute('content').catch(() => null);
    if (INDEXING) expect(meta ?? '').not.toContain('noindex');
    else expect(meta).toContain('noindex');
  });

  test('AC-S36-4: the sitemap index lists 8 sitemaps; sampled URLs answer 200 with a matching canonical', async ({ request }) => {
    const index = await (await request.get('/sitemap-index.xml')).text();
    const maps = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
    expect(maps).toHaveLength(8);
    for (const map of maps) {
      const res = await request.get(map);
      expect(res.status(), map).toBe(200);
      expect(res.headers()['content-type']).toContain('xml');
      const locs = [...(await res.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
      // First, middle and last of each sitemap: a real page, not a redirect, whose canonical is the listed URL.
      for (const loc of [...new Set([locs[0], locs[Math.floor(locs.length / 2)], locs.at(-1)!])]) {
        const page = await request.get(new URL(loc).pathname, { maxRedirects: 0 });
        expect(page.status(), loc).toBe(200);
        expect(await page.text()).toContain(`<link rel="canonical" href="${loc}"`);
      }
    }
  });

  test('JSON-LD parses on every page type and the OG picture is a real PNG', async ({ request }) => {
    const samples: [string, string[]][] = [
      ['/', ['WebSite', 'Organization']],
      ['/icons/bell', ['ImageObject', 'SoftwareSourceCode', 'BreadcrumbList']],
      ['/components/button', ['SoftwareSourceCode', 'BreadcrumbList']],
      ['/palettes/cloud-dancer-persimmon', ['CreativeWork', 'BreadcrumbList']],
      ['/templates/saas-landing', ['SoftwareSourceCode', 'CreativeWork', 'BreadcrumbList']],
      ['/docs/getting-started', ['TechArticle', 'BreadcrumbList']],
      ['/icons/category/accounts', ['BreadcrumbList']],
    ];
    for (const [url, types] of samples) {
      const html = await (await request.get(url)).text();
      const blocks = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
      expect(blocks, url).toHaveLength(1);
      const ld = JSON.parse(blocks[0][1]) as { '@graph': { '@type': string }[] };
      expect(ld['@graph'].map((n) => n['@type']), url).toEqual(expect.arrayContaining(types));
      expect(blocks[0][1]).not.toMatch(/AggregateRating|"Review"/);
      const og = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
      expect(og, url).toBeTruthy();
      const img = await request.get(new URL(og!).pathname);
      expect(img.status(), og).toBe(200);
      expect(img.headers()['content-type']).toBe('image/png');
      expect((await img.body()).length).toBeLessThan(150 * 1024);
    }
  });
});
