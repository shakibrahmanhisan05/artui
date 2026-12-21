export const SKETCH_MAX_BYTES = 16 * 1024;
/** Strokes as JSON: 1–64 strokes of [x, y] points, each 0–1, ≤ 16 KB. Returns the re-serialised JSON or null. */
export function cleanStrokes(json: unknown): string | null {
  if (typeof json !== 'string' || json.length > SKETCH_MAX_BYTES) return null;
  let data: unknown;
  try { data = JSON.parse(json); } catch { return null; }
  if (!Array.isArray(data) || data.length < 1 || data.length > 64) return null;
  for (const stroke of data) {
    if (!Array.isArray(stroke) || stroke.length < 1) return null;
    for (const p of stroke) {
      if (!Array.isArray(p) || p.length !== 2 || !p.every((n) => typeof n === 'number' && n >= 0 && n <= 1)) return null;
    }
  }
  return JSON.stringify(data);
}
