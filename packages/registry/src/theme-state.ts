// Theme Lab state and share links (S-16): pure, no theme engine, so the island's first load stays small. Shared by the
// site, the MCP build_theme tool (share URL) and the CLI.
export const PACKS = ['clean-minimal', 'editorial', 'swiss-modernist', 'soft-friendly', 'premium-luxury', 'neo-brutalist', 'glass-layered', 'dark-cinematic', 'retro-digital', 'organic-botanical', 'technical-industrial', 'playful-colorful', 'academic-institutional', 'clinical-trustworthy', 'commerce-conversion', 'press-it'] as const;
export const PERSONALITIES = ['calm', 'precise', 'playful', 'energetic', 'luxurious', 'mechanical', 'organic', 'editorial'] as const;
export const INTENSITIES = ['subtle', 'standard', 'expressive'] as const;
export const DENSITIES = ['compact', 'comfortable', 'spacious'] as const;
export const SOUNDS = ['silent', 'essential', 'optional'] as const;
export const MODES = ['light', 'dark', 'system'] as const;

export interface LabState {
  palette: string; mode: (typeof MODES)[number]; pack: (typeof PACKS)[number]; personality: (typeof PERSONALITIES)[number];
  intensity: (typeof INTENSITIES)[number]; density: (typeof DENSITIES)[number]; sound: (typeof SOUNDS)[number]; volume: number;
}
export const DEFAULTS: LabState = {
  palette: 'cloud-dancer-persimmon', mode: 'system', pack: 'clean-minimal', personality: 'precise', intensity: 'standard',
  density: 'comfortable', sound: 'silent', volume: 0.6,
};
const ENUMS: Partial<Record<keyof LabState, readonly string[]>> = { mode: MODES, pack: PACKS, personality: PERSONALITIES, intensity: INTENSITIES, density: DENSITIES, sound: SOUNDS };

/** Share link payload: base64url(JSON of changed fields only), ≤ 2 KB (S-16). */
export function encodeShare(s: LabState): string {
  const diff = Object.fromEntries(Object.entries(s).filter(([k, v]) => DEFAULTS[k as keyof LabState] !== v));
  const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(diff))));
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
/** Decode a share payload; null when it is not a valid, known set of fields (caller shows lab.share.invalid). */
export function decodeShare(t: string, paletteSlugs: readonly string[]): LabState | null {
  try {
    if (t.length > 2048) return null;
    const json = decodeURIComponent(escape(atob(t.replace(/-/g, '+').replace(/_/g, '/'))));
    const diff = JSON.parse(json) as Record<string, unknown>;
    if (!diff || typeof diff !== 'object' || Array.isArray(diff)) return null;
    const out: LabState = { ...DEFAULTS };
    for (const [k, v] of Object.entries(diff)) {
      if (!(k in DEFAULTS)) return null;
      if (k === 'palette') { if (typeof v !== 'string' || !paletteSlugs.includes(v)) return null; }
      else if (k === 'volume') { if (typeof v !== 'number' || v < 0 || v > 1) return null; }
      else if (!ENUMS[k as keyof LabState]?.includes(v as string)) return null;
      (out as unknown as Record<string, unknown>)[k] = v;
    }
    return out;
  } catch { return null; }
}

