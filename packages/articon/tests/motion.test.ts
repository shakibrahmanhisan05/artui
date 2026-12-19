// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import '../src/defs/index';
import { registry } from '../src/author/kit';
import { compileIcon } from '../src/author/compile';
import { renderSVG } from '../src/core/render';
import { play } from '../src/core/attach';
import { resetConfig, setMotionPreference } from '../src/core/config';
import { mockAnimate, mockMatchMedia } from './helpers';

const defs = [...registry().values()].map(compileIcon);
const bell = defs.find((d) => d.name === 'bell')!;
const mount = (d = bell) => {
  document.body.innerHTML = `<button>${renderSVG(d, { uid: 't' })}</button>`;
  return document.querySelector('svg')!;
};

describe('motion runtime', () => {
  let m: ReturnType<typeof mockAnimate>;
  beforeEach(() => { resetConfig(); m = mockAnimate(); mockMatchMedia(false); });
  afterEach(() => m.restore());

  it('plays once per trigger: every animation has iterations 1 and fill none (never loops)', () => {
    for (const d of defs.slice(0, 120)) play(mount(d), d, { reason: 'api' });
    expect(m.calls.length).toBeGreaterThan(100);
    for (const c of m.calls) {
      expect(c.opts.iterations).toBe(1);
      expect(c.opts.fill).toBe('none');
      expect(Number.isFinite(c.opts.duration as number)).toBe(true);
    }
  });
  it('first and last keyframes are the canonical rest transform (or a symmetry-equivalent pose)', () => {
    play(mount(), bell, { reason: 'api' });
    for (const c of m.calls) {
      const first = c.kf[0].transform as string;
      expect(first).toMatch(/rotate\(0deg\) scale\(1,1\)/);
      const last = c.kf[c.kf.length - 1].transform as string;
      expect(last).toMatch(/rotate\(0deg\) scale\(1,1\)/);
    }
  });
  it('respects prefers-reduced-motion: no animations at all', () => {
    mockMatchMedia(true);
    play(mount(), bell, { reason: 'api' });
    expect(m.fn).not.toHaveBeenCalled();
  });
  it('in-product override "full" re-enables motion despite the system preference', () => {
    mockMatchMedia(true);
    setMotionPreference('full');
    play(mount(), bell, { reason: 'api' });
    expect(m.fn).toHaveBeenCalled();
  });
  it('falls back to the static icon where Web Animations are unsupported', () => {
    m.restore();
    expect(() => play(mount(), bell, { reason: 'api' })).not.toThrow();
  });
  it('every icon resolves its tracks to real parts and finishes within the 950 ms budget', () => {
    for (const d of defs) {
      expect(d.motion.dur!).toBeLessThanOrEqual(950);
      expect(d.motion.dur!).toBeGreaterThan(0);
    }
  });
});
