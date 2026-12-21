// Shared by the S-31 functions: environment, session keys, error shape, secret comparison and Turnstile.
import { ConvexError } from 'convex/values';
import type { FieldErrors } from 'validation';

// Convex functions read deployment env vars through process.env (set in the Convex dashboard); this tsconfig has no Node types.
declare const process: { env: Record<string, string | undefined> };
export const env = (name: string): string => process.env[name]?.trim() ?? '';

export type ErrorCode = 'INVALID' | 'TURNSTILE' | 'RATE_LIMITED' | 'NOT_FOUND' | 'UNAUTHORIZED';
export const fail = (code: ErrorCode, message: string) => new ConvexError({ code, message });
/** INVALID with the S-37 key per field, so the form shows the same message the browser would have shown. */
export const invalidFields = (errors: FieldErrors) => new ConvexError({ code: 'INVALID', message: 'Some fields need fixing.', errors: errors as Record<string, string> });
export const rateLimited = () => fail('RATE_LIMITED', 'Too many requests; try again later.');

export const SESSION_RE = /^[A-Za-z0-9-]{16,64}$/;
export function checkSession(sessionKey: string) {
  if (!SESSION_RE.test(sessionKey)) throw fail('INVALID', 'Bad session key.');
}

const hex = async (s: string) =>
  [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, '0')).join('');
/** Compares digests, not the raw strings, so the time taken says nothing about how much of the secret matched. */
export async function sameSecret(given: string, secret: string) {
  const [a, b] = await Promise.all([hex(given), hex(secret)]);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

const SITE_HOST = 'artui.tarunno.tech';
const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
/** S-31: every form action starts here. Fails closed: no secret, no token, a wrong host or an unreachable Cloudflare all throw TURNSTILE. */
export async function requireHuman(token: string) {
  const no = (why: string) => fail('TURNSTILE', why);
  const secret = env('TURNSTILE_SECRET');
  if (!secret) throw no('Turnstile is not configured.');
  if (!token || token.length > 2048) throw no('Missing Turnstile token.');
  let result: { success?: boolean; hostname?: string };
  try {
    const res = await fetch(VERIFY_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ secret, response: token }).toString(),
    });
    result = (await res.json()) as typeof result;
  } catch {
    throw no('Turnstile could not be reached.');
  }
  const hosts = [SITE_HOST, ...env('TURNSTILE_HOSTS').split(/[\s,]+/).filter(Boolean)];
  if (result.success !== true || !result.hostname || !hosts.includes(result.hostname)) throw no('The Turnstile check failed.');
}
