// What every command gets: where it runs, how it talks to the person, and the outside world (network, child
// processes, the cache folder). Tests pass fakes; src/cli.ts passes the real ones.
export interface Context {
  cwd: string;
  env: Record<string, string | undefined>;
  out(line: string): void;
  err(line: string): void;
  fetch: typeof fetch;
  /** Asks one question. null = no answer (not a terminal, or input closed). */
  ask(question: string): Promise<string | null>;
  /** Runs a command (package installs). Resolves to its exit code. */
  exec(cmd: string, args: string[], cwd: string): Promise<number>;
  /** ~/.cache/artui unless ARTUI_CACHE_DIR is set. */
  cacheDir: string;
}

/** S-33 exit codes. */
export const EXIT = { ok: 0, error: 1, cancelled: 2, notFound: 3, notEmpty: 4 } as const;

/** A failure with a message for the person and an exit code. */
export class CliError extends Error {
  constructor(message: string, readonly code: number = EXIT.error) {
    super(message);
  }
}

/** S-33 not-found message (exact). */
export const notFoundMessage = (name: string, suggestions: string[]) =>
  suggestions.length ? `No item named "${name}". Did you mean: ${suggestions.join(', ')}?` : `No item named "${name}".`;
