// `artui <command>`: argument parsing and dispatch. Exit codes follow S-33 (context.ts EXIT).
import { parseArgs, type ParseArgsConfig } from 'node:util';
import { PKG, SITE } from 'registry/install';
import { add, create, init, search, theme } from './commands.ts';
import { CliError, EXIT, type Context } from './context.ts';
import { openRegistry } from './registry.ts';

declare const __PKG_VERSION__: string;
export const VERSION = typeof __PKG_VERSION__ === 'string' ? __PKG_VERSION__ : '0.0.0-dev';

type Options = NonNullable<ParseArgsConfig['options']>;
const GLOBAL: Options = { registry: { type: 'string' }, help: { type: 'boolean', short: 'h' }, version: { type: 'boolean', short: 'v' } };
const COMMANDS: Record<string, { options: Options; usage: string }> = {
  init: {
    options: { yes: { type: 'boolean', short: 'y' }, pm: { type: 'string' }, palette: { type: 'string' } },
    usage: 'artui init [--yes] [--pm npm|pnpm|yarn|bun] [--palette <slug>]',
  },
  add: {
    options: { overwrite: { type: 'boolean' }, 'dry-run': { type: 'boolean' }, dir: { type: 'string' } },
    usage: 'artui add <name...> [--overwrite] [--dry-run] [--dir <path>]',
  },
  create: {
    options: { target: { type: 'string' }, dir: { type: 'string' }, palette: { type: 'string' }, pm: { type: 'string' }, 'no-install': { type: 'boolean' } },
    usage: 'artui create <template> --target astro|next|vite [--dir <name>] [--palette <slug>] [--pm <pm>] [--no-install]',
  },
  theme: {
    options: { palette: { type: 'string' }, pack: { type: 'string' }, motion: { type: 'string' }, mode: { type: 'string' }, tailwind: { type: 'boolean' } },
    usage: 'artui theme [--palette <slug>] [--pack <style pack>] [--motion <personality>] [--mode light|dark] [--tailwind]',
  },
  search: {
    options: { icons: { type: 'boolean' }, components: { type: 'boolean' }, json: { type: 'boolean' } },
    usage: 'artui search <query> [--icons] [--components] [--json]',
  },
};

export const HELP = `artui: add ArtUI components, create a site from a template, write a theme.

Usage:
${Object.values(COMMANDS).map((c) => `  ${c.usage}`).join('\n')}
  artui --version

Every command also takes --registry <url|path> to read another registry.
Docs: ${SITE}/docs/cli
`;

/** The first argument that isn't a flag or the value of --registry. */
function findCommand(argv: string[]): number {
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    if (a === '--registry') { i++; continue; }
    if (!a.startsWith('-')) return i;
  }
  return -1;
}

export async function run(argv: string[], ctx: Context): Promise<number> {
  try {
    const at = findCommand(argv);
    const name = at >= 0 ? argv[at]! : undefined;
    const command = name ? COMMANDS[name] : undefined;
    if (name && !command) throw new CliError(`Unknown command "${name}".\n\n${HELP}`);
    const rest = at >= 0 ? [...argv.slice(0, at), ...argv.slice(at + 1)] : argv;
    let parsed: ReturnType<typeof parseArgs>;
    try {
      parsed = parseArgs({ args: rest, options: { ...GLOBAL, ...command?.options }, allowPositionals: true, strict: true });
    } catch (e) {
      throw new CliError(`${(e as Error).message.split('\n')[0]}\n${command ? `Usage: ${command.usage}` : HELP}`);
    }
    const flags = parsed.values as Record<string, string | boolean | undefined>;
    const registryArg = typeof flags.registry === 'string' ? flags.registry : undefined;

    if (flags.version && !command) {
      const opened = await openRegistry(ctx, registryArg).catch(() => null);
      const reg = opened ? `registry ${opened.reg.version}${opened.from === 'cache' ? ', cached' : ''}` : 'registry unknown: offline';
      ctx.out(`${PKG.cli} ${VERSION} (${reg})`);
      return EXIT.ok;
    }
    if (flags.help || !command) {
      ctx.out(command ? `Usage: ${command.usage}` : HELP);
      return command || flags.help ? EXIT.ok : EXIT.error;
    }

    const { reg } = await openRegistry(ctx, registryArg);
    const args = parsed.positionals;
    switch (name) {
      case 'init': return await init(ctx, reg, flags);
      case 'add': return await add(ctx, reg, args, flags);
      case 'create': return await create(ctx, reg, args[0], flags);
      case 'theme': return await theme(ctx, reg, flags);
      case 'search': return await search(ctx, reg, args.join(' '), flags);
    }
    return EXIT.error;
  } catch (e) {
    if (e instanceof CliError) {
      ctx.err(e.message);
      return e.code;
    }
    ctx.err(`Something went wrong: ${(e as Error)?.message ?? String(e)}`);
    return EXIT.error;
  }
}
