#!/usr/bin/env node
// Support-values guard (specs.md S-40, PX-064). Owner of the values: Hisan. Agents never edit them.
//
// 1. Hash check: sha256(binance.payId) and sha256(address) for every crypto entry in
//    apps/web/src/config/support.ts must match the newline-separated list in env SUPPORT_SHA256
//    (GitHub secret). A mismatch, an extra or a missing entry fails.
//    Skipped when SUPPORT_SKIP_HASH=true (PRs from forks / Dependabot: the secret is unavailable;
//    CODEOWNERS still blocks the merge without Hisan's review).
// 2. Required switch: when SUPPORT_REQUIRED=true (GitHub repo variable Hisan sets after typing the
//    values on Day 5), an empty crypto list or an empty payId also fails. Crypto is mandatory.
// 3. Address scan: fails if a crypto-address-looking string appears in any repo file other than
//    support.ts (tracked files plus untracked files that are not gitignored), or if the Pay ID, a memo or the bKash
//    number from support.ts is written anywhere else, with or without spaces and dashes.
//
// Usage: node scripts/check-support.mjs            (all checks)
//        node scripts/check-support.mjs --scan-only (only check 3)
//        node scripts/check-support.mjs --print-hashes (for Hisan, after typing the values: prints the content of the
//          SUPPORT_SHA256 secret, one hash per line, and nothing else)
// Never prints values; only positions and counts.

import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SUPPORT_REL = 'apps/web/src/config/support.ts';
const FAIL_MSG = 'support.ts changed without a matching hash. Ask Hisan.';
// Snapshot the inputs, then remove the hash list from the environment before support.ts is imported,
// so code in support.ts can't read it.
const ENV = Object.fromEntries(['SUPPORT_SHA256', 'SUPPORT_REQUIRED', 'SUPPORT_SKIP_HASH'].map((k) => [k, (process.env[k] ?? '').trim()]));
delete process.env.SUPPORT_SHA256;
const env = (k) => ENV[k] ?? '';
const flag = (k) => ['true', '1', 'yes', 'on'].includes(env(k).toLowerCase());
const sha256 = (s) => createHash('sha256').update(s, 'utf8').digest('hex');
const problems = [];
/** Values of support.ts that don't look like an address, as patterns: { where, re }. */
const copies = [];

async function loadSupport() {
  // Node >= 22.18 / 23.6 strips TypeScript types natively; support.ts uses erasable syntax only.
  const url = pathToFileURL(path.join(ROOT, SUPPORT_REL)).href;
  const mod = await import(url);
  if (!mod.support || typeof mod.support !== 'object') throw new Error(`${SUPPORT_REL} has no "support" export`);
  return mod.support;
}

async function checkValues() {
  let support;
  try { support = await loadSupport(); } catch (e) {
    problems.push(`cannot load ${SUPPORT_REL}: ${e.message}`);
    return;
  }
  const payId = String(support?.binance?.payId ?? '');
  const crypto = Array.isArray(support?.crypto) ? support.crypto : null;
  if (crypto === null) { problems.push('support.crypto must be an array'); return; }

  const watch = (where, value) => {
    const chars = String(value ?? '').replace(/[\s-]/g, '');
    if (chars.length < 6) return; // too short to tell from any other number
    copies.push({ where, re: new RegExp(`(?<![0-9A-Za-z])${[...chars].map((c) => c.replace(/\W/g, '\\$&')).join('[\\s-]?')}(?![0-9A-Za-z])`) });
  };
  watch('binance.payId', payId);
  watch('bkash.number', support?.bkash?.number);
  crypto.forEach((c, i) => watch(`crypto[${i}].memo`, c?.memo));

  // Required switch (PX-064)
  if (flag('SUPPORT_REQUIRED')) {
    if (!payId) problems.push('SUPPORT_REQUIRED=true but binance.payId is empty (crypto is mandatory).');
    if (crypto.length === 0) problems.push('SUPPORT_REQUIRED=true but the crypto list is empty (crypto is mandatory).');
    crypto.forEach((c, i) => {
      if (!c || !String(c.address ?? '') || !String(c.coin ?? '') || !String(c.network ?? '')) {
        problems.push(`crypto[${i}] needs coin, network and address.`);
      }
    });
  }

  // Hash check
  if (flag('SUPPORT_SKIP_HASH')) {
    console.log('check-support: hash check skipped (fork or Dependabot PR; CODEOWNERS still applies).');
    return;
  }
  const actual = [];
  if (payId) actual.push({ where: 'binance.payId', hash: sha256(payId) });
  crypto.forEach((c, i) => { const a = String(c?.address ?? ''); if (a) actual.push({ where: `crypto[${i}].address`, hash: sha256(a) }); });
  const expected = env('SUPPORT_SHA256').split(/\r?\n/).map((l) => l.trim().toLowerCase()).filter(Boolean);
  const expectedSet = new Set(expected);
  const actualSet = new Set(actual.map((a) => a.hash));
  const extra = actual.filter((a) => !expectedSet.has(a.hash));
  const missing = expected.filter((h) => !actualSet.has(h));
  if (extra.length || missing.length) {
    problems.push(`${FAIL_MSG} (${extra.length} value(s) without a hash${extra.length ? ': ' + extra.map((e) => e.where).join(', ') : ''}; ${missing.length} hash(es) without a value)`);
  }
}

// ---------- address scan ----------
const BASE58 = /^[1-9A-HJ-NP-Za-km-z]+$/;
const PATTERNS = [
  { kind: 'evm-hex', re: /(?<![0-9A-Za-z])0x[0-9a-fA-F]{40}(?![0-9A-Za-z])/g },
  { kind: 'bech32', re: /(?<![0-9a-z])(?:bc1|tb1|ltc1|bnb1|cosmos1|addr1|tltc1)[02-9ac-hj-np-z]{20,}(?![0-9a-z])/g },
];
const SKIP_FILES = new Set([SUPPORT_REL]);
const SKIP_EXT = /\.(png|jpe?g|gif|webp|avif|ico|woff2?|ttf|otf|eot|zip|tgz|gz|mp3|wav|ogg|mp4|webm|pdf)$/i;

function listFiles() {
  const out = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], { cwd: ROOT, maxBuffer: 256 * 1024 * 1024 });
  return out.toString('utf8').split('\0').filter(Boolean);
}

function scanText(text) {
  const hits = [];
  for (const { kind, re } of PATTERNS) for (const m of text.matchAll(re)) hits.push({ kind, index: m.index });
  // base58 (BTC legacy, Tron, Solana, XRP…): a maximal alphanumeric run of 26–44 chars, base58 alphabet,
  // with digits, upper and lower case, not part of a long base64/base64url blob.
  for (const m of text.matchAll(/[A-Za-z0-9]{26,}/g)) {
    const t = m[0];
    if (t.length > 44 || !BASE58.test(t)) continue;
    if (!/[0-9]/.test(t) || !/[A-Z]/.test(t) || !/[a-z]/.test(t)) continue;
    let s = m.index, e = m.index + t.length;
    while (s > 0 && /[A-Za-z0-9+/=_-]/.test(text[s - 1])) s--;
    while (e < text.length && /[A-Za-z0-9+/=_-]/.test(text[e])) e++;
    const blob = text.slice(s, e);
    if (blob.length > 64 && /[+=_-]/.test(blob)) continue; // base64 / integrity hash / data URI
    if (blob.length > 96) continue;
    hits.push({ kind: 'base58', index: m.index });
  }
  return hits;
}

function scanRepo() {
  let files;
  try { files = listFiles(); } catch (e) { problems.push(`address scan: cannot list files (${e.message})`); return; }
  let scanned = 0;
  for (const rel of files) {
    const norm = rel.replace(/\\/g, '/');
    if (SKIP_FILES.has(norm) || SKIP_EXT.test(norm)) continue;
    const abs = path.join(ROOT, norm);
    let buf;
    try { if (statSync(abs).size > 8 * 1024 * 1024) continue; buf = readFileSync(abs); } catch { continue; }
    if (buf.subarray(0, 8000).includes(0)) continue; // binary
    scanned++;
    const text = buf.toString('utf8');
    for (const h of scanText(text)) {
      const line = text.slice(0, h.index).split('\n').length;
      problems.push(`address-looking string (${h.kind}) outside support.ts: ${norm}:${line}`);
    }
    for (const { where, re } of copies) {
      const m = re.exec(text);
      if (m) problems.push(`the value of ${where} is written outside support.ts: ${norm}:${text.slice(0, m.index).split('\n').length}`);
    }
  }
  console.log(`check-support: address scan read ${scanned} files.`);
}

// `--print-hashes`: the Pay ID's hash, then each crypto address's hash, exactly as the hash check reads them. Hashes
// only, never a value; nothing else on stdout, so the output can be pasted into the secret as it is.
if (process.argv.includes('--print-hashes')) {
  const support = await loadSupport();
  const crypto = Array.isArray(support?.crypto) ? support.crypto : [];
  const hashes = [String(support?.binance?.payId ?? ''), ...crypto.map((c) => String(c?.address ?? ''))].filter(Boolean).map(sha256);
  if (!hashes.length) {
    console.error(`check-support: ${SUPPORT_REL} has no Pay ID or address yet, so there is nothing to hash.`);
    process.exit(1);
  }
  console.log(hashes.join('\n'));
  process.exit(0);
}

const scanOnly = process.argv.includes('--scan-only');
if (!scanOnly) await checkValues();
scanRepo();

if (problems.length) {
  console.error('check-support: FAIL');
  for (const p of problems) console.error('  - ' + p);
  process.exit(1);
}
console.log('check-support: OK');
