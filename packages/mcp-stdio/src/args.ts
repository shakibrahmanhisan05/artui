// Command-line flags of artui-mcp (kept apart from cli.ts, which starts the server when loaded).
export interface Args { help?: boolean; version?: boolean; registry?: string; error?: string }

export function parseArgs(argv: string[]): Args {
  const out: Args = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    if (a === '--help' || a === '-h') out.help = true;
    else if (a === '--version' || a === '-v') out.version = true;
    else if (a === '--registry') {
      const v = argv[++i];
      if (!v) return { error: '--registry needs a URL or a folder.' };
      out.registry = v;
    } else if (a.startsWith('--registry=')) out.registry = a.slice('--registry='.length);
    else return { error: `Unknown option: ${a}` };
  }
  return out;
}
