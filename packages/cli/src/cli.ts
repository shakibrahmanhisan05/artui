// @tarunno/artui-cli entry (bin `artui`): the real terminal, network, child processes and cache folder.
import { spawn } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { createInterface } from 'node:readline/promises';
import type { Context } from './context.ts';
import { run } from './run.ts';

const ctx: Context = {
  cwd: process.cwd(),
  env: process.env,
  out: (line) => process.stdout.write(`${line}\n`),
  err: (line) => process.stderr.write(`${line}\n`),
  fetch: globalThis.fetch,
  async ask(question) {
    if (!process.stdin.isTTY) return null;
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    const closed = new Promise<null>((resolve) => rl.once('close', () => resolve(null)));
    try {
      return await Promise.race([rl.question(question), closed]);
    } finally {
      rl.close();
    }
  },
  exec: (cmd, args, cwd) =>
    new Promise((resolve) => {
      // Windows needs a shell to run npm.cmd / pnpm.cmd; the arguments are package names and fixed words.
      const child = spawn(cmd, args, { cwd, stdio: 'inherit', shell: process.platform === 'win32' });
      child.on('close', (code) => resolve(code ?? 1));
      child.on('error', () => resolve(1));
    }),
  cacheDir: process.env.ARTUI_CACHE_DIR || path.join(os.homedir(), '.cache', 'artui'),
};

run(process.argv.slice(2), ctx).then((code) => { process.exitCode = code; });
