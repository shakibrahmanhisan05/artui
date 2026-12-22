// Build-time only (never import from an island): the day a file last changed in git, for TechArticle dateModified
// (SEO-PLAN §3). Needs a full clone in CI (`fetch-depth: 0` in ci.yml and deploy.yml); undefined when git can't say.
import { execFileSync } from 'node:child_process';

export function gitDate(file: string): string | undefined {
  try {
    return execFileSync('git', ['log', '-1', '--format=%cs', '--', file], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim() || undefined;
  } catch {
    return undefined;
  }
}
