/** SSR import: a real Node process imports the built package (browser independent, runs once). */
import { test, expect } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { ROOT } from './sample';
import { record } from './helpers';

test('SSR: the built package imports and renders in plain Node (no DOM)', async ({ browserName: _b }, info) => {
  test.skip(info.project.name !== 'chromium', 'browser independent: run once');
  let out = '';
  let failed = false;
  try {
    out = execFileSync(process.execPath, [path.join(ROOT, 'qa/e2e/ssr-check.mjs')], { cwd: ROOT, encoding: 'utf8' });
  } catch (e: any) {
    failed = true;
    out = String(e.stdout ?? e);
  }
  const line = out.trim().split('\n').pop() ?? '{}';
  const r = JSON.parse(line.startsWith('{') ? line : '{}');
  record(info, 'ssr', { id: 'node', ok: !failed && r.ok === true, node: r.node, checks: Object.keys(r.checks ?? {}).length, failedChecks: Object.entries(r.checks ?? {}).filter(([, v]) => !v).map(([k]) => k).join('; ') });
  expect(failed, out).toBe(false);
  expect(r.ok).toBe(true);
});
