// S-36 IndexNow, run by deploy.yml only when INDEXING=on (Phase 14 flips it on launch day).
//   node scripts/indexnow.mjs snapshot  → before `wrangler deploy`: save the LIVE sitemaps' loc → lastmod (first launch: none)
//   node scripts/indexnow.mjs ping      → after the deploy: POST the URLs whose lastmod changed (or that are new) to
//                                         https://api.indexnow.org/indexnow, with the key file /{INDEXNOW_KEY}.txt
// The key is the repository variable INDEXNOW_KEY (S-40: not a secret, it is published as the key file; kept out of git).
// Options: INDEXNOW_DRY=1 prints what would be sent; INDEXNOW_ALL=1 sends every sitemap URL.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'apps/web/dist');
const SNAP = path.join(process.env.RUNNER_TEMP ?? path.join(ROOT, 'qa/out'), 'indexnow-before.json');
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const MAX = 10000; // IndexNow: at most 10,000 URLs per request
const KEY = (process.env.INDEXNOW_KEY ?? '').trim();
const UA = { 'user-agent': 'artui-deploy' };

const locs = (xml) => [...xml.matchAll(/<loc>([^<]+)<\/loc>(?:<lastmod>([^<]+)<\/lastmod>)?/g)].map((m) => [m[1], m[2] ?? '']);
const site = () => new URL(locs(readFileSync(path.join(DIST, 'sitemap-index.xml'), 'utf8'))[0][0]).origin;

async function snapshot() {
  const origin = site();
  const before = {};
  try {
    const res = await fetch(`${origin}/sitemap-index.xml`, { headers: UA });
    if (!res.ok) throw new Error(`sitemap-index.xml: HTTP ${res.status}`);
    for (const [sm] of locs(await res.text())) {
      const r = await fetch(sm, { headers: UA });
      if (!r.ok) throw new Error(`${sm}: HTTP ${r.status}`);
      for (const [loc, lastmod] of locs(await r.text())) before[loc] = lastmod;
    }
  } catch (e) {
    console.log(`indexnow: no live sitemaps to compare with (${e.message}); every URL counts as new.`);
  }
  writeFileSync(SNAP, JSON.stringify(before));
  console.log(`indexnow: saved ${Object.keys(before).length} live URLs to ${SNAP}`);
}

async function ping() {
  if (!/^[A-Za-z0-9-]{8,128}$/.test(KEY)) { console.log('::warning::INDEXNOW_KEY is not set (8–128 letters, digits or dashes): IndexNow skipped.'); return; }
  if (!existsSync(path.join(DIST, `${KEY}.txt`))) throw new Error(`the build has no /${KEY}.txt key file (was INDEXNOW_KEY set for the build?)`);
  const origin = site();
  const before = existsSync(SNAP) ? JSON.parse(readFileSync(SNAP, 'utf8')) : {};
  const changed = [];
  for (const [sm] of locs(readFileSync(path.join(DIST, 'sitemap-index.xml'), 'utf8'))) {
    const file = path.join(DIST, new URL(sm).pathname);
    for (const [loc, lastmod] of locs(readFileSync(file, 'utf8'))) {
      if (process.env.INDEXNOW_ALL === '1' || before[loc] !== lastmod) changed.push(loc);
    }
  }
  console.log(`indexnow: ${changed.length} changed or new URL(s) on ${origin}`);
  if (!changed.length) return;
  if (process.env.INDEXNOW_DRY === '1') { console.log(changed.slice(0, 50).join('\n')); return; }
  // The search engines fetch the key file from the live site: check it is there first.
  const keyRes = await fetch(`${origin}/${KEY}.txt`, { headers: UA });
  const keyText = keyRes.ok ? (await keyRes.text()).trim() : '';
  if (keyText !== KEY) throw new Error(`${origin}/${KEY}.txt is not live (HTTP ${keyRes.status}); is the domain pointed at the Worker yet?`);
  for (let i = 0; i < changed.length; i += MAX) {
    const urlList = changed.slice(i, i + MAX);
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { ...UA, 'content-type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: new URL(origin).host, key: KEY, keyLocation: `${origin}/${KEY}.txt`, urlList }),
    });
    // 200/202 accepted. 429 and 5xx are the service's side: warn, don't fail the deploy. 400/403/422 are ours: fail.
    if (res.status === 200 || res.status === 202) console.log(`indexnow: sent ${urlList.length} URL(s) (HTTP ${res.status})`);
    else if (res.status === 429 || res.status >= 500) console.log(`::warning::IndexNow answered HTTP ${res.status}; the next deploy sends the changes again.`);
    else throw new Error(`IndexNow answered HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
  }
}

const cmd = process.argv[2];
if (cmd === 'snapshot') await snapshot();
else if (cmd === 'ping') await ping();
else { console.error('usage: node scripts/indexnow.mjs snapshot|ping'); process.exit(2); }
