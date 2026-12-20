#!/usr/bin/env node
// AC-S40-3 secret-pattern scan over every tracked file, Markdown included.
// The pattern is assembled from pieces so this file never matches itself.
// TEMPORARY allow-list: fake demo keys in two ArtUI gallery files (ARTUI Phase 3 replaces them with
// values that don't use a real key prefix, then this list is emptied). Only these exact fakes are allowed;
// any other match on the same line still fails.
import { execFileSync } from 'node:child_process';

// Real token shapes, not bare prefixes (a bare "x"+"ox" also matches base64 integrity hashes in the lockfile).
// Generic: Stripe secret keys, GitHub tokens (classic + fine-grained), Slack tokens, AWS access key IDs.
// This project's own secrets: Convex deploy keys, npm tokens, Cloudflare Turnstile keys (the site key is
// public but lives in a GitHub variable, never in a file), Resend API keys, PEM private keys.
const P = [
  's' + 'k_(live|test)_[A-Za-z0-9]{8,}',
  'g' + 'h[pousr]_[A-Za-z0-9]{30,}',
  'git' + 'hub_pat_[A-Za-z0-9_]{30,}',
  'x' + 'ox[abposr]-[A-Za-z0-9-]{10,}',
  'A' + 'KIA[0-9A-Z]{16}',
  '(pr' + 'od|dev|preview):[a-z0-9-]+[|][A-Za-z0-9+/=_-]{20,}',
  'n' + 'pm_[A-Za-z0-9]{36}',
  '0x4' + 'AAAAAA[A-Za-z0-9_-]{16,}',
  'r' + 'e_[A-Za-z0-9]{8,}_[A-Za-z0-9]{16,}',
  '-----BEGIN ([A-Z]+ )?PRIV' + 'ATE KEY-----',
];
const re = new RegExp(`(${P.join('|')})`);
const ALLOW = {
  'packages/artui/gallery/demos.tsx': [`"${'s' + 'k_'}live_51Hc9x2Lr8Qm4Vt7Kp0Zs"`],
  'packages/artui/gallery/demos-presets.tsx': [],
};

let out = '';
try {
  out = execFileSync('git', ['grep', '-I', '-n', '-E', `(${P.join('|')})`, '--', '.'], { encoding: 'utf8', maxBuffer: 64 << 20 });
} catch (e) {
  if (e.status === 1) { console.log('secret-scan: OK (no matches)'); process.exit(0); }
  throw e;
}
const bad = [];
for (const line of out.split('\n').filter(Boolean)) {
  const m = /^([^:]+):(\d+):(.*)$/.exec(line);
  if (!m) continue;
  const [, file, ln, text] = m;
  let rest = text;
  for (const fake of ALLOW[file] ?? []) rest = rest.split(fake).join('');
  if (re.test(rest)) bad.push(`${file}:${ln}`);
}
if (bad.length) {
  console.error(`::error::Possible secret in a tracked file:\n${bad.join('\n')}`);
  process.exit(1);
}
console.log('secret-scan: OK (only allow-listed demo placeholders matched)');
