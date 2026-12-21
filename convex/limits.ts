// S-31 rate limits (ADR-10), all through the @convex-dev/rate-limiter component.
import { HOUR, MINUTE, RateLimiter } from '@convex-dev/rate-limiter';
import { components } from './_generated/api';
import type { MutationCtx } from './_generated/server';

const DAY = 24 * HOUR;

export const limiter = new RateLimiter(components.rateLimiter, {
  // counters.track: 30 calls/min per sessionKey; 2,000/min global token bucket.
  trackSession: { kind: 'fixed window', rate: 30, period: MINUTE },
  trackGlobal: { kind: 'token bucket', rate: 2000, period: MINUTE, shards: 10 },
  // mcpStats.flush: 10/min (each Worker isolate flushes at most once a minute).
  mcpStats: { kind: 'fixed window', rate: 10, period: MINUTE },
  // Forms, per sessionKey.
  requestSubmit: { kind: 'fixed window', rate: 10, period: HOUR },
  requestVote: { kind: 'fixed window', rate: 60, period: HOUR },
  supporterSubmit: { kind: 'fixed window', rate: 3, period: DAY },
  leadSubmit: { kind: 'fixed window', rate: 5, period: DAY },
  sketchSubmit: { kind: 'fixed window', rate: 10, period: DAY },
});
export type FormLimit = 'requestSubmit' | 'requestVote' | 'supporterSubmit' | 'leadSubmit' | 'sketchSubmit';

/** True when this call may go ahead. A refusal is logged in the same transaction, so the caller must return, not throw. */
export async function allow(ctx: MutationCtx, name: FormLimit, sessionKey: string): Promise<boolean> {
  const { ok } = await limiter.limit(ctx, name, { key: sessionKey });
  if (!ok) await ctx.db.insert('abuseLog', { action: name, sessionKey, createdAt: Date.now() });
  return ok;
}
