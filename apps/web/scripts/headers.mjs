// S-38 security headers, after `astro build`: writes dist/_headers (Cloudflare static assets read it).
// The CSP is S-38's, with each inline <script> the build produced allowed by its sha256 (no 'unsafe-inline' for
// scripts), plus two sources the site needs that S-38 left to "verify in Phase 1":
//   worker-src 'self' blob:   draw-to-find runs its matcher in a Blob worker (src/lib/draw-pad.ts); /sw.js is 'self'
//   https://*.convex.site     the visit counter posts to Convex HTTP actions (src/lib/counter.ts)
// Fails when a page has an inline event handler (on*="…"), which no hash can allow.
// Run from apps/web after `astro build`: node scripts/headers.mjs
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');

function htmlFiles(dir) {
  const out = [];
  for (const f of readdirSync(dir)) {
    const p = path.join(dir, f);
    if (statSync(p).isDirectory()) { if (f !== '_astro' && f !== 'og') out.push(...htmlFiles(p)); } else if (f.endsWith('.html')) out.push(p);
  }
  return out;
}

const hashes = new Set();
const handlers = [];
for (const file of htmlFiles(DIST)) {
  const html = readFileSync(file, 'utf8');
  for (const [, attrs, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/\ssrc=/.test(attrs)) continue;
    const type = attrs.match(/\stype="([^"]*)"/)?.[1] ?? '';
    if (/json/.test(type)) continue; // JSON-LD and other data blocks never run
    hashes.add(`'sha256-${createHash('sha256').update(body, 'utf8').digest('base64')}'`);
  }
  // Look at attribute names only: quoted values are blanked first ("onClick = …" in a description is just text).
  const tags = html.replace(/<script\b[\s\S]*?<\/script>/g, '').match(/<[a-z](?:[^>"']|"[^"]*"|'[^']*')*>/gi) ?? []; // a '>' may sit inside a quoted value
  if (tags.some((t) => /\son[a-z]+\s*=/i.test(t.replace(/"[^"]*"|'[^']*'/g, '""')))) handlers.push(path.relative(DIST, file));
}
if (handlers.length) {
  console.error(`headers: inline event handlers (blocked by the CSP) in:\n  ${handlers.slice(0, 20).join('\n  ')}`);
  process.exit(1);
}

// Convex: the build's own deployment only (queries/mutations on .convex.cloud, the counter's /track on .convex.site).
// CI builds against a mock host that the e2e answers with page.route; that host must pass the CSP too.
const convexUrl = (process.env.PUBLIC_CONVEX_URL ?? '').trim();
const convex = convexUrl
  ? (() => { const { host } = new URL(convexUrl); return [...new Set([`https://${host}`, `wss://${host}`, `https://${host.replace(/\.convex\.cloud$/, '.convex.site')}`])]; })()
  : [];

const csp = [
  "default-src 'self'",
  `script-src 'self' ${[...hashes].sort().join(' ')} https://challenges.cloudflare.com https://static.cloudflareinsights.com`,
  `connect-src 'self' ${[...convex, 'https://cloudflareinsights.com'].join(' ')}`,
  "frame-src 'self' https://challenges.cloudflare.com",
  "img-src 'self' data: blob:", // blob: a picture the visitor picks in a live demo (PhotoCapture, AvatarUploader, ImageCropper)
  "media-src 'self' blob:", // blob: the generated tone the audio and video demos play
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  "worker-src 'self' blob:",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

const rules = `# Written by apps/web/scripts/headers.mjs after each build (S-38). Do not edit: change the script.
/*
  Content-Security-Policy: ${csp}
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()

/_astro/*
  Cache-Control: public, max-age=31536000, immutable
`;
writeFileSync(path.join(DIST, '_headers'), rules);
console.log(`headers: dist/_headers with ${hashes.size} inline-script hashes`);
