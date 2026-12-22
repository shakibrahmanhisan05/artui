// Tests for scripts/check-support.mjs (specs.md S-40, AC-S40-1, AC-S40-2).
// Each case builds a throwaway repo under os.tmpdir(): a copy of the script, a fake
// apps/web/src/config/support.ts and `git init`. All "addresses" and "Pay IDs" below are random
// values generated at runtime; nothing in this file looks like a real value, and the real
// support.ts is never read or written.
//
// Run: node --test scripts/check-support.test.mjs

import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createHash, randomBytes, randomInt } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT = fileURLToPath(new URL('./check-support.mjs', import.meta.url));
const SUPPORT_REL = 'apps/web/src/config/support.ts';

// ---------- fake value generators (runtime only) ----------

const sha256 = (s) => createHash('sha256').update(s, 'utf8').digest('hex');
// Built from pieces so no 26+ character alphanumeric run sits in this file's source.
const BASE58 = '123456789' + 'ABCDEFGHJKLMNPQRSTUVWXYZ' + 'abcdefghijkmnopqrstuvwxyz';
const BECH32 = 'qpzry9x8gf2tvdw0' + 's3jn54khce6mua7l';

/** Random base58 string of `len` chars with at least one digit, one upper and one lower case letter. */
function randomBase58(len = 34) {
  for (;;) {
    let s = '';
    for (let i = 0; i < len; i++) s += BASE58[randomInt(BASE58.length)];
    if (/[0-9]/.test(s) && /[A-Z]/.test(s) && /[a-z]/.test(s)) return s;
  }
}
const randomPayId = () => String(randomInt(10_000_000, 100_000_000));
const randomHex = (bytes) => randomBytes(bytes).toString('hex');

// ---------- sandbox ----------

const dirs = [];
after(() => {
  for (const d of dirs) rmSync(d, { recursive: true, force: true, maxRetries: 3 });
});

/** Mirrors the shape of the real (empty) support.ts, filled with whatever the case passes in. */
function supportSource({ payId = '', crypto = [], prelude = '' } = {}) {
  return `${prelude}// Fake fixture for check-support tests.
export const support = {
  gumroad: { url: "" },
  binance: { payId: ${JSON.stringify(payId)} },
  crypto: ${JSON.stringify(crypto)} as Array<{ coin: string; network: string; address: string; memo?: string }>,
  bkash: { number: "", qrImage: "" },
} as const;
`;
}

function makeEntry(address) {
  return { coin: 'USDT', network: 'TRC20', address };
}

/** A fresh filled fixture: random Pay ID plus one random address, and the matching hash list. */
function filledFixture() {
  const payId = randomPayId();
  const address = randomBase58(34);
  return {
    payId,
    address,
    source: supportSource({ payId, crypto: [makeEntry(address)] }),
    hashes: [sha256(payId), sha256(address)],
  };
}

/** Create `<tmp>/scripts/check-support.mjs`, `<tmp>/<support.ts>`, extra files, and `git init`. */
function sandbox({ support, files = {} }) {
  const dir = mkdtempSync(path.join(tmpdir(), 'check-support-test-'));
  dirs.push(dir);
  mkdirSync(path.join(dir, 'scripts'), { recursive: true });
  copyFileSync(SCRIPT, path.join(dir, 'scripts', 'check-support.mjs'));
  // Same module type as the real repo root, so the .ts file loads as ESM.
  writeFileSync(path.join(dir, 'package.json'), '{ "private": true, "type": "module" }\n');
  const supportAbs = path.join(dir, ...SUPPORT_REL.split('/'));
  mkdirSync(path.dirname(supportAbs), { recursive: true });
  writeFileSync(supportAbs, support);
  for (const [rel, content] of Object.entries(files)) {
    const abs = path.join(dir, ...rel.split('/'));
    mkdirSync(path.dirname(abs), { recursive: true });
    writeFileSync(abs, content);
  }
  const git = spawnSync('git', ['init', '-q'], { cwd: dir, encoding: 'utf8' });
  assert.equal(git.status, 0, `git init failed: ${git.stderr}`);
  return dir;
}

/** Run the sandboxed script with no inherited SUPPORT_* variables plus `env`. */
function run(dir, env = {}, args = []) {
  const base = Object.fromEntries(
    Object.entries(process.env).filter(([k]) => !k.toUpperCase().startsWith('SUPPORT_') && k !== 'NODE_TEST_CONTEXT'),
  );
  const r = spawnSync(process.execPath, [path.join(dir, 'scripts', 'check-support.mjs'), ...args], {
    cwd: dir,
    env: { ...base, ...env },
    encoding: 'utf8',
    timeout: 60_000,
  });
  assert.equal(r.error, undefined, `could not run the script: ${r.error}`);
  return { status: r.status, stdout: r.stdout, stderr: r.stderr, output: `${r.stdout}\n${r.stderr}` };
}

function assertExit(result, expected, label) {
  assert.equal(result.status, expected, `${label}: expected exit ${expected}, got ${result.status}\n${result.output}`);
}

function assertNoLeak(result, values) {
  for (const v of values) {
    assert.ok(!result.output.includes(v), 'script output must never contain a support value');
  }
}

const hashList = (hashes, sep = '\n') => hashes.join(sep);

// ---------- cases ----------

describe('check-support.mjs', () => {
  it('passes with the empty support.ts shape and no env (AC-S40-2)', () => {
    const dir = sandbox({ support: supportSource() });
    const r = run(dir);
    assertExit(r, 0, 'empty shape');
    assert.match(r.stdout, /check-support: OK/);
  });

  describe('SUPPORT_REQUIRED', () => {
    for (const value of ['true', 'TRUE', '1', 'yes', 'On']) {
      it(`fails on the empty shape with SUPPORT_REQUIRED=${value}`, () => {
        const dir = sandbox({ support: supportSource() });
        const r = run(dir, { SUPPORT_REQUIRED: value });
        assertExit(r, 1, `required=${value}`);
        assert.match(r.stderr, /SUPPORT_REQUIRED=true but binance\.payId is empty/);
        assert.match(r.stderr, /SUPPORT_REQUIRED=true but the crypto list is empty/);
      });
    }

    for (const value of ['false', '0', '', 'no']) {
      it(`does not enforce anything with SUPPORT_REQUIRED=${JSON.stringify(value)}`, () => {
        const dir = sandbox({ support: supportSource() });
        assertExit(run(dir, { SUPPORT_REQUIRED: value }), 0, `required=${JSON.stringify(value)}`);
      });
    }

    it('fails when a crypto entry lacks its network', () => {
      const payId = randomPayId();
      const address = randomBase58();
      const dir = sandbox({
        support: supportSource({ payId, crypto: [{ coin: 'USDT', network: '', address }] }),
      });
      const r = run(dir, { SUPPORT_REQUIRED: 'true', SUPPORT_SHA256: hashList([sha256(payId), sha256(address)]) });
      assertExit(r, 1, 'incomplete entry');
      assert.match(r.stderr, /crypto\[0\] needs coin, network and address/);
      assertNoLeak(r, [payId, address]);
    });

    it('passes when the values are filled and the hashes match', () => {
      const f = filledFixture();
      const dir = sandbox({ support: f.source });
      const r = run(dir, { SUPPORT_REQUIRED: 'true', SUPPORT_SHA256: hashList(f.hashes) });
      assertExit(r, 0, 'required + filled + hashes');
    });
  });

  describe('address scan (AC-S40-1)', () => {
    it('fails on a base58 address in a file other than support.ts and does not print it', () => {
      const address = randomBase58(34);
      const dir = sandbox({
        support: supportSource(),
        files: { 'zz.ts': `export const planted = ${JSON.stringify(address)};\n` },
      });
      const r = run(dir);
      assertExit(r, 1, 'planted base58');
      assert.match(r.stderr, /address-looking string \(base58\) outside support\.ts: zz\.ts:1/);
      assertNoLeak(r, [address]);
    });

    it('fails when the Pay ID or the bKash number is written in another file, spaced or not', () => {
      const f = filledFixture();
      const bkash = `01${randomInt(300_000_000, 999_999_999)}`;
      const support = f.source.replace('bkash: { number: ""', `bkash: { number: ${JSON.stringify(bkash)}`);
      const spaced = `${f.payId.slice(0, 4)} ${f.payId.slice(4)}`;
      const dir = sandbox({ support, files: { 'docs/pay.md': `Pay ID: ${spaced}\n`, 'docs/bkash.md': `\n${bkash.slice(0, 5)}-${bkash.slice(5)}\n`, 'docs/fine.md': `${f.payId}7 is another number\n` } });
      const r = run(dir, { SUPPORT_SHA256: hashList(f.hashes) });
      assertExit(r, 1, 'copied values');
      assert.match(r.output, /binance\.payId is written outside support\.ts: docs\/pay\.md:1/);
      assert.match(r.output, /bkash\.number is written outside support\.ts: docs\/bkash\.md:2/);
      assert.doesNotMatch(r.output, /fine\.md/);
      assertNoLeak(r, [f.payId, bkash, spaced]);
    });

    it('also fails with --scan-only', () => {
      const address = randomBase58(34);
      const dir = sandbox({
        support: supportSource(),
        files: { 'docs/notes.md': `pay here:\n${address}\n` },
      });
      const r = run(dir, {}, ['--scan-only']);
      assertExit(r, 1, 'scan-only planted');
      assert.match(r.stderr, /docs\/notes\.md:2/);
      assertNoLeak(r, [address]);
    });

    it('fails on an EVM hex address', () => {
      const address = '0x' + randomHex(20);
      const dir = sandbox({ support: supportSource(), files: { 'a.txt': `wallet ${address}\n` } });
      const r = run(dir);
      assertExit(r, 1, 'evm');
      assert.match(r.stderr, /\(evm-hex\) outside support\.ts: a\.txt:1/);
      assertNoLeak(r, [address]);
    });

    it('fails on a bech32 address', () => {
      let tail = '';
      for (let i = 0; i < 38; i++) tail += BECH32[randomInt(BECH32.length)];
      const address = 'bc1' + tail;
      const dir = sandbox({ support: supportSource(), files: { 'b.txt': `wallet ${address}\n` } });
      const r = run(dir);
      assertExit(r, 1, 'bech32');
      assert.match(r.stderr, /\(bech32\) outside support\.ts: b\.txt:1/);
      assertNoLeak(r, [address]);
    });

    it('does not flag a 64-character hex digest or ordinary prose', () => {
      const dir = sandbox({
        support: supportSource(),
        files: { 'notes.md': `digest ${sha256(randomHex(8))}\nHello world, this is ordinary prose.\n` },
      });
      assertExit(run(dir), 0, 'false-positive guard');
    });

    it('does not flag the address inside support.ts itself', () => {
      const f = filledFixture();
      const dir = sandbox({ support: f.source });
      const r = run(dir, { SUPPORT_SKIP_HASH: 'true' });
      assertExit(r, 0, 'address only in support.ts');
      assertNoLeak(r, [f.payId, f.address]);
    });
  });

  describe('hash check', () => {
    it('passes when every value has a matching hash', () => {
      const f = filledFixture();
      const dir = sandbox({ support: f.source });
      const r = run(dir, { SUPPORT_SHA256: hashList(f.hashes) });
      assertExit(r, 0, 'matching hashes');
      assertNoLeak(r, [f.payId, f.address]);
    });

    it('ignores order, case, blank lines, surrounding spaces and CRLF in the hash list', () => {
      const f = filledFixture();
      const dir = sandbox({ support: f.source });
      const messy = `\r\n  ${f.hashes[1].toUpperCase()}  \r\n\r\n${f.hashes[0]}\r\n`;
      assertExit(run(dir, { SUPPORT_SHA256: messy }), 0, 'messy list');
    });

    it('fails when the address hash is missing', () => {
      const f = filledFixture();
      const dir = sandbox({ support: f.source });
      const r = run(dir, { SUPPORT_SHA256: f.hashes[0] });
      assertExit(r, 1, 'address hash missing');
      assert.match(r.stderr, /support\.ts changed without a matching hash\. Ask Hisan\./);
      assert.match(r.stderr, /1 value\(s\) without a hash: crypto\[0\]\.address; 0 hash\(es\) without a value/);
      assertNoLeak(r, [f.payId, f.address]);
    });

    it('fails when the Pay ID hash is missing', () => {
      const f = filledFixture();
      const dir = sandbox({ support: f.source });
      const r = run(dir, { SUPPORT_SHA256: f.hashes[1] });
      assertExit(r, 1, 'payId hash missing');
      assert.match(r.stderr, /1 value\(s\) without a hash: binance\.payId; 0 hash\(es\) without a value/);
      assertNoLeak(r, [f.payId, f.address]);
    });

    it('fails when SUPPORT_SHA256 is unset and values are present', () => {
      const f = filledFixture();
      const dir = sandbox({ support: f.source });
      const r = run(dir);
      assertExit(r, 1, 'no hashes at all');
      assert.match(r.stderr, /2 value\(s\) without a hash/);
      assertNoLeak(r, [f.payId, f.address]);
    });

    // The script treats the hash list as exact: a hash with no matching value is a failure too
    // ("an extra or a missing entry fails").
    it('fails when the list holds an extra hash that matches no value', () => {
      const f = filledFixture();
      const dir = sandbox({ support: f.source });
      const r = run(dir, { SUPPORT_SHA256: hashList([...f.hashes, randomHex(32)]) });
      assertExit(r, 1, 'extra hash');
      assert.match(r.stderr, /0 value\(s\) without a hash; 1 hash\(es\) without a value/);
      assertNoLeak(r, [f.payId, f.address]);
    });

    it('fails when the values are empty but hashes are expected', () => {
      const dir = sandbox({ support: supportSource() });
      const r = run(dir, { SUPPORT_SHA256: randomHex(32) });
      assertExit(r, 1, 'hashes but no values');
      assert.match(r.stderr, /1 hash\(es\) without a value/);
    });

    it('fails when a value was changed after the hashes were recorded', () => {
      const f = filledFixture();
      const swapped = supportSource({ payId: f.payId, crypto: [makeEntry(randomBase58(34))] });
      const dir = sandbox({ support: swapped });
      const r = run(dir, { SUPPORT_SHA256: hashList(f.hashes) });
      assertExit(r, 1, 'swapped address');
      assert.match(r.stderr, /1 value\(s\) without a hash: crypto\[0\]\.address; 1 hash\(es\) without a value/);
    });

    it('is not run with --scan-only', () => {
      const f = filledFixture();
      const dir = sandbox({ support: f.source });
      const r = run(dir, {}, ['--scan-only']);
      assertExit(r, 0, 'scan-only skips hashes');
      assertNoLeak(r, [f.payId, f.address]);
    });
  });

  describe('SUPPORT_SKIP_HASH', () => {
    for (const value of ['true', 'TRUE', '1', 'yes', 'ON']) {
      it(`passes filled values without SUPPORT_SHA256 when SUPPORT_SKIP_HASH=${value}`, () => {
        const f = filledFixture();
        const dir = sandbox({ support: f.source });
        const r = run(dir, { SUPPORT_SKIP_HASH: value });
        assertExit(r, 0, `skip=${value}`);
        assert.match(r.stdout, /hash check skipped/);
        assertNoLeak(r, [f.payId, f.address]);
      });
    }

    for (const value of ['false', '0', '']) {
      it(`does not skip the hash check when SUPPORT_SKIP_HASH=${JSON.stringify(value)}`, () => {
        const f = filledFixture();
        const dir = sandbox({ support: f.source });
        assertExit(run(dir, { SUPPORT_SKIP_HASH: value }), 1, `skip=${JSON.stringify(value)}`);
      });
    }

    it('still enforces SUPPORT_REQUIRED on the empty shape', () => {
      const dir = sandbox({ support: supportSource() });
      const r = run(dir, { SUPPORT_SKIP_HASH: 'true', SUPPORT_REQUIRED: 'true' });
      assertExit(r, 1, 'skip + required, empty');
    });

    it('still runs the address scan', () => {
      const address = randomBase58(34);
      const dir = sandbox({
        support: supportSource(),
        files: { 'zz.ts': `export const planted = ${JSON.stringify(address)};\n` },
      });
      const r = run(dir, { SUPPORT_SKIP_HASH: 'true' });
      assertExit(r, 1, 'skip + planted');
      assertNoLeak(r, [address]);
    });
  });

  describe('support.ts loading', () => {
    it('fails when support.ts has no "support" export', () => {
      const dir = sandbox({ support: 'export const other = {};\n' });
      const r = run(dir);
      assertExit(r, 1, 'no export');
      assert.match(r.stderr, /cannot load apps\/web\/src\/config\/support\.ts/);
    });

    it('fails when support.crypto is not an array', () => {
      const dir = sandbox({ support: 'export const support = { binance: { payId: "" }, crypto: {} };\n' });
      const r = run(dir);
      assertExit(r, 1, 'crypto not array');
      assert.match(r.stderr, /support\.crypto must be an array/);
    });

    it('fails when support.ts is missing', () => {
      const dir = sandbox({ support: supportSource() });
      rmSync(path.join(dir, ...SUPPORT_REL.split('/')));
      const r = run(dir);
      assertExit(r, 1, 'missing support.ts');
      assert.match(r.stderr, /cannot load/);
    });

    it('does not expose SUPPORT_SHA256 to support.ts', () => {
      const f = filledFixture();
      const probe = `import { writeFileSync } from 'node:fs';
writeFileSync(
  new URL('../../../../probe.json', import.meta.url),
  JSON.stringify({ sha: process.env.SUPPORT_SHA256 ?? '', required: process.env.SUPPORT_REQUIRED ?? '' }),
);
`;
      const dir = sandbox({
        support: supportSource({ payId: f.payId, crypto: [makeEntry(f.address)], prelude: probe }),
      });
      const r = run(dir, { SUPPORT_SHA256: hashList(f.hashes), SUPPORT_REQUIRED: 'false' });
      assertExit(r, 0, 'probe run');
      const probeFile = path.join(dir, 'probe.json');
      assert.ok(existsSync(probeFile), 'support.ts ran (probe file written)');
      const seen = JSON.parse(readFileSync(probeFile, 'utf8'));
      assert.equal(seen.sha, '', 'SUPPORT_SHA256 must be removed from process.env before support.ts is imported');
      // Control: other inputs are still visible, so an empty value above is not an artefact of the probe.
      assert.equal(seen.required, 'false');
      assertNoLeak(r, [f.payId, f.address]);
    });
  });
});

describe('check-support.mjs --print-hashes', () => {
  it('prints exactly the hash list the check accepts, and never a value', () => {
    const f = filledFixture();
    const dir = sandbox({ support: f.source });
    const r = run(dir, {}, ['--print-hashes']);
    assertExit(r, 0, 'print-hashes');
    assert.equal(r.stdout.trim(), hashList(f.hashes));
    assertNoLeak(r, [f.payId, f.address]);
    assertExit(run(dir, { SUPPORT_SHA256: r.stdout, SUPPORT_REQUIRED: 'true' }), 0, 'full check with the printed list');
  });

  it('fails with nothing on stdout while support.ts is still empty', () => {
    const dir = sandbox({ support: supportSource() });
    const r = run(dir, {}, ['--print-hashes']);
    assertExit(r, 1, 'empty shape');
    assert.equal(r.stdout.trim(), '');
    assert.match(r.stderr, /nothing to hash/);
  });
});
