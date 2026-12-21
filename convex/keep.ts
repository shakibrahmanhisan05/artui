// S-30 retention periods in days, in one place: retention.ts deletes by them and /privacy prints them.
export const KEEP_DAYS = { leads: 365, rejected: 30, abuseLog: 30, counterShards: 60, rateLimits: 2 } as const;
