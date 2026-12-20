// Tiny validator for the JSON-Schema subset our tool inputs use (S-32: additionalProperties false).
// Workers-safe (no code generation). Returns the first problem as "<field> <rule>" for the
// JSON-RPC -32602 message `Invalid arguments: <field> <rule>`.
export interface PropSchema {
  type: 'string' | 'integer' | 'number' | 'boolean';
  minLength?: number; maxLength?: number; minimum?: number; maximum?: number;
  enum?: readonly string[]; default?: unknown; description?: string;
}
export interface ObjectSchema {
  type: 'object';
  properties: Record<string, PropSchema>;
  required?: readonly string[];
  additionalProperties: false;
}

export function validateArgs(schema: ObjectSchema, input: unknown): { ok: true; value: Record<string, unknown> } | { ok: false; error: string } {
  const args = (input ?? {}) as Record<string, unknown>;
  if (typeof args !== 'object' || Array.isArray(args)) return { ok: false, error: 'arguments must be an object' };
  for (const k of Object.keys(args)) if (!Object.hasOwn(schema.properties, k)) return { ok: false, error: `${k} is not allowed` };
  const out: Record<string, unknown> = {};
  for (const [k, p] of Object.entries(schema.properties)) {
    const v = args[k];
    if (v === undefined) {
      if (schema.required?.includes(k)) return { ok: false, error: `${k} is required` };
      if (p.default !== undefined) out[k] = p.default;
      continue;
    }
    if (p.type === 'string') {
      if (typeof v !== 'string') return { ok: false, error: `${k} must be a string` };
      if (p.minLength !== undefined && v.length < p.minLength) return { ok: false, error: `${k} must be ${p.minLength}–${p.maxLength ?? '∞'} characters` };
      if (p.maxLength !== undefined && v.length > p.maxLength) return { ok: false, error: `${k} must be ${p.minLength ?? 0}–${p.maxLength} characters` };
      if (p.enum && !p.enum.includes(v)) return { ok: false, error: `${k} must be one of: ${p.enum.join(', ')}` };
    } else if (p.type === 'integer' || p.type === 'number') {
      if (typeof v !== 'number' || !Number.isFinite(v) || (p.type === 'integer' && !Number.isInteger(v))) return { ok: false, error: `${k} must be ${p.type === 'integer' ? 'an integer' : 'a number'}` };
      if ((p.minimum !== undefined && v < p.minimum) || (p.maximum !== undefined && v > p.maximum)) return { ok: false, error: `${k} must be between ${p.minimum} and ${p.maximum}` };
    } else if (p.type === 'boolean' && typeof v !== 'boolean') return { ok: false, error: `${k} must be a boolean` };
    out[k] = v;
  }
  return { ok: true, value: out };
}
