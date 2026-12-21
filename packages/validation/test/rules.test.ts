// AC-S37-2: every S-37 rule has one passing and one failing value. The list is checked against the generated keys,
// so a rule added to the spec table without a test fails here.
import { describe, expect, it } from 'vitest';
import {
  cleanLine, cleanStrokes, cleanText, isHttpsUrl, message, messages, rules, validateLead, validateRequest, validateSupporter, type ValKey,
} from '../src/index.ts';

const cases: Record<Exclude<ValKey, 'val.summary'>, { rule: () => (v: never) => ValKey | null; pass: unknown[]; fail: unknown[] }> = {
  'val.required': { rule: () => rules.required, pass: ['x'], fail: [''] },
  'val.name.length': { rule: () => rules.hireName, pass: ['Al', 'শা', 'a'.repeat(80)], fail: ['A', 'a'.repeat(81)] },
  'val.email': { rule: () => rules.email, pass: ['name@example.com'], fail: ['name@example', 'a b@example.com', 'name@example.c', `${'a'.repeat(250)}@b.co`] },
  'val.message.short': { rule: () => rules.messageShort, pass: ['a'.repeat(20)], fail: ['a'.repeat(19)] },
  'val.message.long': { rule: () => rules.messageLong, pass: ['a'.repeat(2000)], fail: ['a'.repeat(2001)] },
  'val.consent': { rule: () => rules.consent, pass: [true], fail: [false, 'true', undefined] },
  'val.choice': { rule: () => ((v: string) => rules.choice(v, ['icon', 'component'])) as never, pass: ['icon'], fail: ['', 'other', undefined] },
  'val.req.title': { rule: () => rules.requestTitle, pass: ['abc', 'a'.repeat(60)], fail: ['ab', 'a'.repeat(61)] },
  'val.req.details': { rule: () => rules.requestDetails, pass: ['', 'a'.repeat(500)], fail: ['a'.repeat(501)] },
  'val.sup.name': {
    rule: () => rules.supporterName,
    pass: ['Rahim', 'রহিম উদ্দিন', 'Md.Hasan', 'J. R. Smith'],
    fail: ['R', 'a'.repeat(41), 'https://x.co', 'www.x', 'buy at shop.com', 'site.com.bd'],
  },
  'val.url': {
    rule: () => rules.url,
    pass: ['https://example.com', 'https://example.com/a?b=1#c'],
    fail: ['http://example.com', 'example.com', 'https://localhost', 'https://', 'javascript:alert(1)', 'https://google.com@evil.example', `https://example.com/${'a'.repeat(200)}`],
  },
  'val.sup.message': { rule: () => rules.max120, pass: ['', 'a'.repeat(120)], fail: ['a'.repeat(121)] },
  'val.proof.long': { rule: () => rules.proof, pass: ['', 'A1B2', 'a'.repeat(12)], fail: ['a'.repeat(13)] },
  'val.links.max': { rule: () => rules.links, pass: ['see https://a.co and www.b.co'], fail: ['https://a.co https://b.co www.c.co'] },
};

describe('S-37 rules', () => {
  it('covers every key in the catalogue', () => {
    expect([...Object.keys(cases), 'val.summary'].sort()).toEqual(Object.keys(messages.en).sort());
    expect(Object.keys(messages.bn).sort()).toEqual(Object.keys(messages.en).sort());
  });
  for (const [key, c] of Object.entries(cases)) {
    it(`${key} passes good values and rejects bad ones`, () => {
      const rule = c.rule() as (v: unknown) => ValKey | null;
      for (const v of c.pass) expect(rule(v), `pass: ${String(v).slice(0, 40)}`).toBeNull();
      for (const v of c.fail) expect(rule(v), `fail: ${String(v).slice(0, 40)}`).toBe(key);
    });
  }
  it('fills {n} in both languages, with Bangla digits in bn', () => {
    expect(message('val.summary', 'en', { n: 2 })).toBe('Please fix 2 field(s) below.');
    expect(message('val.summary', 'bn', { n: 12 })).toContain('১২');
  });
});

describe('text cleaning', () => {
  it('trims, removes control and bidi-override characters, keeps Bangla joiners', () => {
    expect(cleanLine('  a\u0000b\n c\u202E ')).toBe('ab c');
    expect(cleanText('\r\nline 1\r\nline 2\u0007 ')).toBe('line 1\nline 2');
    expect(cleanLine('র‍্যাব')).toBe('র‍্যাব');
    expect(cleanLine(undefined)).toBe('');
    expect(cleanLine({ toString: () => 'x' })).toBe('');
  });
  it('leaves HTML as plain text (it is rendered as text, never parsed)', () => expect(cleanLine('<b>hi</b>')).toBe('<b>hi</b>'));
  it('isHttpsUrl refuses spaces', () => expect(isHttpsUrl('https://a.co/ b')).toBe(false));
});

const lead = { name: ' Rahim ', email: 'rahim@example.com', need: 'site', message: 'We need a small shop site please.', consent: true };
describe('forms', () => {
  it('validateLead returns cleaned values and leaves empty optional fields out', () => {
    expect(validateLead({ ...lead, company: ' ', budget: '' })).toEqual({ ok: true, value: { name: 'Rahim', email: 'rahim@example.com', need: 'site', message: 'We need a small shop site please.', consent: true } });
    const full = validateLead({ ...lead, company: 'Acme', country: 'BD', budget: 'bdt2', timeline: '1to3' });
    expect(full).toMatchObject({ ok: true, value: { company: 'Acme', country: 'BD', budget: 'bdt2', timeline: '1to3' } });
  });
  it('validateLead reports each broken field once, required before length', () => {
    expect(validateLead({})).toEqual({ ok: false, errors: { name: 'val.required', email: 'val.required', need: 'val.choice', message: 'val.required', consent: 'val.consent' } });
    expect(validateLead({ ...lead, name: 'R', message: 'short', country: 'Bangladesh', budget: 'lots', timeline: 'x', company: 'c'.repeat(121) })).toEqual({
      ok: false, errors: { name: 'val.name.length', message: 'val.message.short', country: 'val.choice', budget: 'val.choice', timeline: 'val.choice', company: 'val.sup.message' },
    });
  });
  it('validateRequest', () => {
    expect(validateRequest({ type: 'icon', title: ' Rickshaw ', details: '' })).toEqual({ ok: true, value: { type: 'icon', title: 'Rickshaw' } });
    expect(validateRequest({ type: 'page', title: '', details: 'd'.repeat(501) })).toEqual({ ok: false, errors: { type: 'val.choice', title: 'val.required', details: 'val.req.details' } });
  });
  it('validateSupporter (AC-S25-3: a proof hint over 12 characters is refused)', () => {
    expect(validateSupporter({ displayName: 'Rahim', channel: 'bkash', proofHint: 'A1B2' })).toEqual({ ok: true, value: { displayName: 'Rahim', channel: 'bkash', proofHint: 'A1B2' } });
    expect(validateSupporter({ displayName: 'x.com', link: 'http://x.com', message: 'm'.repeat(121), channel: '', proofHint: 'ABCDEFGHIJKLM' })).toEqual({
      ok: false, errors: { displayName: 'val.sup.name', link: 'val.url', message: 'val.sup.message', channel: 'val.choice', proofHint: 'val.proof.long' },
    });
  });
  it('cleanStrokes accepts normalised points only', () => {
    expect(cleanStrokes('[[[0,0.5],[1,1]]]')).toBe('[[[0,0.5],[1,1]]]');
    for (const bad of ['', '[]', '[[]]', '[[[0,2]]]', '[[[0]]]', '[["x"]]', '{"a":1}', 7, `[[${'[0.123456,0.123456],'.repeat(900)}[0,0]]]`]) expect(cleanStrokes(bad)).toBeNull();
  });
});
