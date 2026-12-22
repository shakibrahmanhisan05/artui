// Non-translatable site constants: product names and code strings (same in every language).
// User-facing copy lives in i18n/; install strings come from the S-41 constants (packages/registry/src/install.ts).
import { PKG, REPO_URL as REPO, SITE, npmInstall } from 'registry/install';

export const BRAND_NAME = 'ArtUI';
export const SITE_URL = SITE;
export const REPO_URL = REPO;
export const INSTALL = { articon: npmInstall(PKG.articon) } as const;
/** Cloudflare Web Analytics (ADR-12): the site's public beacon token, from the build variable PUBLIC_CF_ANALYTICS_TOKEN
 *  (Cloudflare dashboard → Analytics & Logs → Web Analytics → the site's JS snippet). Not a secret: it is printed in every
 *  page. No token → no beacon, and /privacy does not mention Web Analytics. */
const cfToken = String(import.meta.env?.PUBLIC_CF_ANALYTICS_TOKEN ?? '').trim(); // `?.`: Node script tests import this file without Vite
export const CF_ANALYTICS_TOKEN = /^[a-f0-9]{32}$/i.test(cfToken) ? cfToken : '';
export const ANALYTICS_ON: boolean = CF_ANALYTICS_TOKEN !== '';
