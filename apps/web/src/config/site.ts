// Non-translatable site constants: product names and code strings (same in every language).
// User-facing copy lives in i18n/; install strings come from the S-41 constants (packages/registry/src/install.ts).
import { PKG, REPO_URL as REPO, SITE, npmInstall } from 'registry/install';

export const BRAND_NAME = 'ArtUI';
export const SITE_URL = SITE;
export const REPO_URL = REPO;
export const INSTALL = { articon: npmInstall(PKG.articon) } as const;
/** Cloudflare Web Analytics (ADR-12). Phase 13 adds the beacon and turns this on; /privacy mentions it only while it is on. */
export const ANALYTICS_ON: boolean = false;
