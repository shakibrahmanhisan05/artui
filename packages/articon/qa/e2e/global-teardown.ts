import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { ROOT } from './sample';

// Build the results table even when some checks failed.
export default async function globalTeardown() {
  try {
    execFileSync(process.execPath, [path.join(ROOT, 'qa/e2e/report.mjs')], { cwd: ROOT, stdio: 'inherit' });
  } catch (e) {
    console.error('report generation failed', e);
  }
}
