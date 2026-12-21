// Build-time only: is the site open to search engines? `INDEXING=on` from Phase 14 (S-36); off until then, so every page
// is noindex and robots.txt disallows everything. Never import this from an island (it reads process.env).
export const INDEXING: boolean = (import.meta.env.INDEXING ?? process.env.INDEXING ?? 'off') === 'on';
