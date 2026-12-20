#!/usr/bin/env node
// Post-deploy smoke test (PHASE-1 T10): node scripts/smoke.mjs <baseUrl>
// Checks pages, robots (while INDEXING is off), the MCP endpoint and search_icons. Exit 1 on any failure.
const base = (process.argv[2] ?? process.env.SMOKE_URL ?? '').replace(/\/$/, '');
if (!base) { console.error('usage: node scripts/smoke.mjs <baseUrl>'); process.exit(2); }
const indexing = process.env.INDEXING === 'on';
const fails = [];
const check = async (name, fn) => {
  try { await fn(); console.log(`ok   ${name}`); } catch (e) { fails.push(name); console.log(`FAIL ${name}: ${e.message}`); }
};
const expect = (cond, msg) => { if (!cond) throw new Error(msg); };
const mcp = (body) => fetch(`${base}/mcp`, {
  method: 'POST',
  headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
  body: JSON.stringify(body),
});

await check('GET / → 200', async () => { const r = await fetch(`${base}/`); expect(r.status === 200, `status ${r.status}`); });
await check('GET /icons/bell → 200 with H1 Bell', async () => {
  const r = await fetch(`${base}/icons/bell`); const t = await r.text();
  expect(r.status === 200, `status ${r.status}`); expect(/<h1[^>]*>[^<]*Bell/.test(t), 'no Bell H1');
});
await check('unknown page → 404', async () => { const r = await fetch(`${base}/nope-${Date.now()}`); expect(r.status === 404, `status ${r.status}`); });
await check(`robots.txt ${indexing ? 'allows' : 'disallows'} crawling`, async () => {
  const t = await (await fetch(`${base}/robots.txt`)).text();
  expect(indexing ? !/^Disallow: \/\s*$/m.test(t) : /^Disallow: \/\s*$/m.test(t), t.slice(0, 80));
});
await check('GET /mcp → 405 Allow: POST', async () => {
  const r = await fetch(`${base}/mcp`); expect(r.status === 405 && r.headers.get('allow') === 'POST', `status ${r.status}`);
});
await check('MCP search_icons "bell" → bell first', async () => {
  const r = await mcp({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'search_icons', arguments: { query: 'bell', limit: 3 } } });
  const j = await r.json();
  const first = j.result?.structuredContent?.results?.[0]?.name;
  expect(first === 'bell', `first = ${first} (${JSON.stringify(j).slice(0, 120)})`);
});
if (fails.length) { console.error(`::error::smoke: ${fails.length} check(s) failed: ${fails.join('; ')}`); process.exit(1); }
console.log(`smoke: all checks passed on ${base}`);
