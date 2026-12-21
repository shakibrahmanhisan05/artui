// S-26 RSS feed of /changelog.
import { changes, inline } from '../lib/changelog.ts';
import { SITE_URL } from '../config/site.ts';
import { t } from '../i18n/index.ts';

const x = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const html = (s: string) => inline(s).replace(/href="\//g, `href="${SITE_URL}/`);

export function GET() {
  const items = changes(t('log.site')).map((c) => {
    const title = [c.pkg, c.version].filter(Boolean).join(' ');
    const link = c.href ?? `${SITE_URL}/changelog`;
    return `    <item>
      <title>${x(title)}</title>
      <link>${x(link)}</link>
      <guid isPermaLink="false">${x(`${c.pkg}@${c.version ?? c.date}`)}</guid>
      <pubDate>${new Date(`${c.date}T00:00:00Z`).toUTCString()}</pubDate>
      <description>${x(`<ul>${c.items.map((i) => `<li>${html(i)}</li>`).join('')}</ul>`)}</description>
    </item>`;
  });
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${x(t('seo.title.page', { title: t('log.h1') }))}</title>
    <link>${SITE_URL}/changelog</link>
    <atom:link href="${SITE_URL}/changelog.xml" rel="self" type="application/rss+xml" />
    <description>${x(t('log.intro'))}</description>
    <language>en</language>
${items.join('\n')}
  </channel>
</rss>
`;
  return new Response(body, { headers: { 'content-type': 'application/rss+xml; charset=utf-8' } });
}
