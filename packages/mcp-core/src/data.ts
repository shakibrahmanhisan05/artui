import type { IconRecord, RegistryMeta } from 'registry/types';
/** What the handlers need from the registry (the Worker bundles it; the stdio package reads a snapshot). */
export interface RegistryData { meta: RegistryMeta; icons: IconRecord[] }
export const SITE = 'https://artui.tarunno.tech';
/** S-32 / PX-011: remote MCP calls per minute per IP (shared with the /agents copy, S-17). */
export const MCP_RATE_PER_MIN = 60;
