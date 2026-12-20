import { isColor } from './color';
import { STYLE_PACKS } from './packs';
import { getPalette } from './palettes';
import { PERSONALITIES } from '../motion/tokens';
import type { ThemeConfig } from './types';

export interface Validation { ok: boolean; errors: string[]; warnings: string[]; config?: ThemeConfig }
const oneOf = (v: unknown, list: readonly string[]) => v === undefined || list.includes(v as string);
const ENUMS: [string, string[], (c: any) => unknown][] = [
  ['mode', ['light', 'dark', 'system'], (c) => c.mode],
  ['style', Object.keys(STYLE_PACKS), (c) => c.style],
  ['density', ['compact', 'comfortable', 'spacious'], (c) => c.density],
  ['motion.personality', Object.keys(PERSONALITIES), (c) => c.motion?.personality],
  ['motion.intensity', ['subtle', 'standard', 'expressive'], (c) => c.motion?.intensity],
  ['motion.preference', ['auto', 'reduced', 'none'], (c) => c.motion?.preference],
  ['sound.policy', ['silent', 'essential', 'optional'], (c) => c.sound?.policy],
  ['depth.material', ['flat', 'paper', 'glass', 'soft', 'elevated', 'outlined', 'textured'], (c) => c.depth?.material],
  ['depth.elevation', ['none', 'subtle', 'standard', 'dramatic', 'hard'], (c) => c.depth?.elevation],
  ['shape.border', ['none', 'hairline', 'fine', 'bold'], (c) => c.shape?.border],
  ['shape.borderStyle', ['solid', 'dashed', 'double'], (c) => c.shape?.borderStyle],
  ['typography.script', ['latin', 'bengali', 'auto'], (c) => c.typography?.script],
  ['motif', ['none', 'geometric', 'organic', 'botanical', 'architectural', 'scientific', 'playful', 'technical', 'heritage', 'minimal', 'editorial'], (c) => c.motif],
];
const KNOWN = new Set(['name', 'paletteId', 'mode', 'identity', 'palette', 'darkPalette', 'colors', 'darkColors', 'style', 'shape', 'depth', 'typography', 'density', 'motion', 'sound', 'motif', 'components', 'overrides', '$schema', 'version']);

/** Validate untrusted theme input (e.g. an imported JSON file). Never throws. */
export function validateTheme(input: unknown): Validation {
  const errors: string[] = [], warnings: string[] = [];
  if (!input || typeof input !== 'object') return { ok: false, errors: ['Theme must be an object.'], warnings };
  const c = input as Record<string, any>;
  for (const k of Object.keys(c)) if (!KNOWN.has(k)) warnings.push(`Unknown key "${k}" ignored.`);
  if (c.paletteId !== undefined && !getPalette(c.paletteId)) errors.push(`paletteId "${String(c.paletteId)}" is not one of the curated palettes.`);
  if (c.palette === undefined && c.paletteId !== undefined) { /* the curated palette supplies every colour */ }
  else if (!c.palette || typeof c.palette !== 'object') errors.push('palette is required (or name a curated palette with paletteId) and must contain at least a brand colour.');
  else {
    if (!isColor(c.palette.brand)) errors.push('palette.brand must be a colour (#rgb, #rrggbb, rgb() or oklch()).');
    for (const [k, v] of Object.entries(c.palette)) if (k !== 'data' && v !== undefined && !isColor(v)) errors.push(`palette.${k} is not a valid colour: ${String(v)}`);
    if (c.palette.data && (!Array.isArray(c.palette.data) || c.palette.data.some((x: unknown) => !isColor(x)))) errors.push('palette.data must be an array of colours.');
  }
  for (const group of ['colors', 'darkColors', 'darkPalette'])
    for (const [k, v] of Object.entries(c[group] ?? {})) if (v !== undefined && !isColor(v)) errors.push(`${group}.${k} is not a valid colour.`);
  for (const [path, list, get] of ENUMS) if (!oneOf(get(c), list)) errors.push(`${path} must be one of: ${list.join(', ')}.`);
  const r = c.shape?.radius;
  if (r !== undefined && !(typeof r === 'number' && r >= 0 && r <= 48) && !['none', 'sharp', 'soft', 'round', 'pill'].includes(r)) errors.push('shape.radius must be none|sharp|soft|round|pill or a number 0–48.');
  const ds = c.motion?.durationScale;
  if (ds !== undefined && !(typeof ds === 'number' && ds >= 0.5 && ds <= 2)) errors.push('motion.durationScale must be a number between 0.5 and 2.');
  const vol = c.sound?.volume;
  if (vol !== undefined && !(typeof vol === 'number' && vol >= 0 && vol <= 1)) errors.push('sound.volume must be between 0 and 1.');
  const ty = c.typography ?? {};
  if (ty.base !== undefined && !(ty.base >= 12 && ty.base <= 22)) errors.push('typography.base must be 12–22 px.');
  if (ty.scale !== undefined && !(ty.scale >= 1.067 && ty.scale <= 1.618)) errors.push('typography.scale must be between 1.067 and 1.618.');
  for (const [k, v] of Object.entries(ty)) if (/^(display|body|ui|code)$/.test(k) && typeof v === 'string' && /[;{}<>]/.test(v)) errors.push(`typography.${k} contains unsafe characters.`);
  for (const [comp, vars] of Object.entries(c.overrides ?? {}))
    for (const [k, v] of Object.entries(vars as Record<string, string>)) if (!k.startsWith('--aui-') || /[;{}<>]/.test(String(v))) errors.push(`overrides.${comp}.${k} must be an --aui-* variable with a safe value.`);
  return { ok: errors.length === 0, errors, warnings, config: errors.length ? undefined : (c as ThemeConfig) };
}

/** Theme export / import. The JSON carries a schema marker so future versions can migrate it. */
export const THEME_SCHEMA = 'https://artui.dev/schema/theme-1.json';
export function exportTheme(config: ThemeConfig): string {
  return JSON.stringify({ $schema: THEME_SCHEMA, version: 1, ...config }, null, 2);
}
export function importTheme(json: string): Validation {
  let parsed: unknown;
  try { parsed = JSON.parse(json); } catch (e) { return { ok: false, errors: [`Not valid JSON: ${(e as Error).message}`], warnings: [] }; }
  const v = validateTheme(parsed);
  if (v.config) { const { $schema, version, ...rest } = v.config as any; v.config = rest; }
  return v;
}
