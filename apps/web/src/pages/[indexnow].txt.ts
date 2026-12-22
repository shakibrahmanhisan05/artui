// IndexNow key file at /{INDEXNOW_KEY}.txt (S-36, S-40). The key is public by design (search engines fetch this file to
// check that submissions come from the site) but is kept as a build variable, not in the repo: deploy.yml passes
// vars.INDEXNOW_KEY. No variable, no file. Bing and Yandex read IndexNow; Google does not.
import type { APIRoute } from 'astro';

const KEY = (import.meta.env.INDEXNOW_KEY ?? process.env.INDEXNOW_KEY ?? '').trim();

export const getStaticPaths = () => (/^[A-Za-z0-9-]{8,128}$/.test(KEY) ? [{ params: { indexnow: KEY } }] : []);
export const GET: APIRoute = () => new Response(`${KEY}\n`, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
