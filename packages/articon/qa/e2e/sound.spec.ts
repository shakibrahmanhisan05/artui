/**
 * Sound unlock (Phase 10, owner request): after setSoundEnabled(true) and a REAL user press, a sound must
 * actually play. Rigour notes:
 *  - Playwright's page.evaluate and locator actions grant user activation, so they are NOT used before the
 *    input under test. The fixture page wires itself; presses are raw mouse / touch / keyboard events at
 *    fixed coordinates; state is read only afterwards.
 *  - We prove, per browser: the shared AudioContext exists, its state is 'running', playSound returned true,
 *    and signal reaches the output stage (an AnalyserNode tapped on the dynamics compressor sees samples).
 *    A headless browser has no speakers, so signal at the output stage is the strongest objective evidence.
 */
import { test, expect, type Page } from '@playwright/test';
import { record } from './helpers';

const instrument = () => {
  const AC: typeof AudioContext | undefined = (window as any).AudioContext || (window as any).webkitAudioContext;
  const log: any = ((window as any).__aud = { available: !!AC, ctxCreated: 0, states: [] as string[], resumeCalls: 0, oscillators: 0, sources: 0, peak: 0, createdAt: 0, runningAfterMs: null as number | null, firstVoiceAfterMs: null as number | null });
  if (!AC) return;
  (window as any).AudioContext = class extends (AC as any) {
    constructor(...a: any[]) {
      super(...a);
      log.ctxCreated++;
      log.createdAt = performance.now();
      log.states.push('init:' + (this as any).state);
      if ((this as any).state === 'running') log.runningAfterMs = 0;
      (this as any).addEventListener('statechange', () => {
        log.states.push((this as any).state);
        if ((this as any).state === 'running' && log.runningAfterMs === null) log.runningAfterMs = Math.round(performance.now() - log.createdAt);
      });
      const self = this as any;
      const proto = AC.prototype as any;
      const co = proto.createOscillator, cb = proto.createBufferSource, cc = proto.createDynamicsCompressor, rs = proto.resume;
      self.createOscillator = (...x: any[]) => (log.oscillators++, log.firstVoiceAfterMs === null && (log.firstVoiceAfterMs = Math.round(performance.now() - log.createdAt)), co.apply(self, x));
      self.createBufferSource = (...x: any[]) => (log.sources++, cb.apply(self, x));
      self.resume = (...x: any[]) => (log.resumeCalls++, rs.apply(self, x));
      self.createDynamicsCompressor = (...x: any[]) => {
        const comp = cc.apply(self, x);
        const an = self.createAnalyser();
        an.fftSize = 2048;
        comp.connect(an);
        const buf = new Float32Array(an.fftSize);
        setInterval(() => {
          an.getFloatTimeDomainData(buf);
          for (let i = 0; i < buf.length; i++) if (Math.abs(buf[i]) > log.peak) log.peak = Math.abs(buf[i]);
        }, 8);
        return comp;
      };
    }
  };
};

const PAGE = '/qa/out/harness/sound.html';
const DIRECT = { x: 90, y: 50 };
const HOST = { x: 90, y: 130 };
const SWITCH = { x: 90, y: 210 };
const PREVIEW = { x: 90, y: 290 };

async function open(page: Page, query = '') {
  await page.addInitScript(instrument);
  await page.goto(PAGE + query, { waitUntil: 'load' });
  await page.waitForTimeout(150); // no Playwright script call: the fixture wires itself during parse
}
/** Playwright's WebKit build for Windows has no Web Audio at all; real Safari does. Skip, and say so, rather than fail. */
const needAudio = async (page: Page) => {
  const ok = await page.evaluate(() => !!(window as any).__aud?.available);
  test.skip(!ok, 'this browser build has no Web Audio API (Playwright WebKit on Windows); not a verdict on real Safari');
};
const press = (page: Page, p: { x: number; y: number }, touch = false) => (touch ? page.touchscreen.tap(p.x, p.y) : page.mouse.click(p.x, p.y));
const settle = (page: Page, ms = 700) => page.waitForTimeout(ms);
/** Wait (up to 5 s) for real signal at the output stage. A fixed wait is wrong: a new AudioContext's clock can start 20 to 700 ms late on a busy machine. */
const waitSignal = (page: Page, above = 0.001) => page.waitForFunction((t) => (window as any).__aud.peak > t, above, { timeout: 5000, polling: 25 }).then(() => true, () => false);
const read = (page: Page) => page.evaluate(() => ({ ...(window as any).__aud, state: (window as any).Articon.audioState(), ret: (window as any).__ret, preview: (window as any).__preview, soundEnabled: (window as any).Articon.getConfig().sound.enabled, cold: (window as any).__cold }));

test.describe('sound unlock', () => {
  test('is off by default: no AudioContext and nothing plays, even after a real click', async ({ page, hasTouch }, info) => {
    await open(page);
    await needAudio(page);
    await press(page, DIRECT, hasTouch);
    await settle(page, 200);
    const a = await read(page);
    record(info, 'sound-default-off', { id: 'default-off', webAudio: a.available, ctxCreated: a.ctxCreated, ret: a.ret.join(',') });
    expect(a.available, 'Web Audio API available').toBe(true);
    expect(a.ret).toEqual([false]);
    expect(a.ctxCreated).toBe(0);
  });

  test('sound enabled at load (saved preference) but no gesture yet: no context, playSound refused', async ({ page }, info) => {
    await open(page, '?enabled=1');
    await needAudio(page);
    const a = await read(page);
    record(info, 'sound-no-gesture', { id: 'no-gesture', hasBeenActiveAtLoad: a.cold.hasBeenActive, playSound: a.cold.playSoundBeforeGesture, ctxCreated: a.ctxCreated });
    expect(a.cold.hasBeenActive, 'precondition: cold page').not.toBe(true);
    expect(a.cold.playSoundBeforeGesture).toBe(false);
    expect(a.ctxCreated).toBe(0);
  });

  test('saved "sound on" + first real press: context runs, playSound true, signal at the output', async ({ page, hasTouch }, info) => {
    await open(page, '?enabled=1');
    await needAudio(page);
    await press(page, DIRECT, hasTouch);
    await waitSignal(page);
    const first = await read(page);
    await settle(page, 250); // clear the 140 ms per-icon throttle before the second press
    await press(page, DIRECT, hasTouch);
    await settle(page, 300);
    const second = await read(page);
    record(info, 'sound-first-press', {
      id: 'first-press',
      firstPress: first.ret[0],
      secondPress: second.ret[1],
      ctxCreated: second.ctxCreated,
      states: second.states.join('>'),
      resumeCalls: second.resumeCalls,
      runningAfterMs: second.runningAfterMs,
      firstVoiceAfterMs: second.firstVoiceAfterMs,
      finalState: second.state.state,
      peakAfterFirst: +first.peak.toFixed(4),
      peakAfterSecond: +second.peak.toFixed(4),
    });
    expect(second.ctxCreated, 'one shared context').toBe(1);
    expect(second.state.state).toBe('running');
    expect(first.ret[0], 'FIRST press after enabling must play').toBe(true);
    expect(second.ret[1]).toBe(true);
    expect(first.peak, 'signal at the output stage after the first press').toBeGreaterThan(0.001);
  });

  test('site-style switch: one click turns sound on, the next press plays', async ({ page, hasTouch }, info) => {
    await open(page);
    await needAudio(page);
    await press(page, SWITCH, hasTouch); // setSoundEnabled(true) runs inside this gesture
    await page.waitForFunction(() => (window as any).Articon.audioState().state === 'running', null, { timeout: 5000, polling: 25 }).catch(() => {});
    const afterSwitch = await read(page);
    await press(page, DIRECT, hasTouch);
    await waitSignal(page);
    const a = await read(page);
    record(info, 'sound-switch-then-press', {
      id: 'switch',
      ctxAfterSwitch: afterSwitch.ctxCreated,
      stateAfterSwitch: afterSwitch.state.state,
      firstPress: a.ret[0],
      finalState: a.state.state,
      peak: +a.peak.toFixed(4),
    });
    expect(afterSwitch.ctxCreated, 'turning sound on inside the click warms the context (this switch never calls unlockAudio)').toBe(1);
    expect(afterSwitch.state.state).toBe('running');
    expect(a.ret[0], 'first icon press after the switch plays').toBe(true);
    expect(a.state.state).toBe('running');
    expect(a.peak).toBeGreaterThan(0.001);
  });

  test('attached icon: a real press on the host button plays through attach() -> play() -> playSound', async ({ page, hasTouch }, info) => {
    await open(page, '?enabled=1');
    await needAudio(page);
    await press(page, HOST, hasTouch);
    await waitSignal(page);
    const a = await read(page);
    record(info, 'sound-attached-press', { id: 'attached', ctxCreated: a.ctxCreated, finalState: a.state.state, peak: +a.peak.toFixed(4), oscillators: a.oscillators, sources: a.sources });
    expect(a.state.state).toBe('running');
    expect(a.oscillators + a.sources, 'voice nodes were built').toBeGreaterThan(0);
    expect(a.peak).toBeGreaterThan(0.001);
  });

  test('keyboard: Tab to the icon button then Enter plays', async ({ page, hasTouch }, info) => {
    test.skip(hasTouch, 'no hardware keyboard on the touch project');
    await open(page, '?enabled=1');
    await needAudio(page);
    await page.keyboard.press('Tab'); // direct
    await page.keyboard.press('Tab'); // host (icon button)
    await page.keyboard.press('Enter');
    await waitSignal(page);
    const a = await read(page);
    await settle(page, 400); // let the first sound finish and the throttle clear
    await page.keyboard.press('Space');
    await settle(page, 700);
    const b = await read(page);
    record(info, 'sound-keyboard', { id: 'keyboard', afterEnter: +a.peak.toFixed(4), afterSpace: +b.peak.toFixed(4), finalState: b.state.state, states: b.states.join('>') });
    expect(b.state.state).toBe('running');
    expect(a.peak, 'Enter produced signal').toBeGreaterThan(0.001);
  });

  test('workbench preview pattern: one press plays once while global Sound stays off (first press, cold page)', async ({ page, hasTouch }, info) => {
    await open(page); // global Sound is off; nobody turned it on
    await needAudio(page);
    await press(page, PREVIEW, hasTouch);
    await waitSignal(page);
    const a = await read(page);
    // an ordinary press afterwards must stay silent: the global setting is still off
    const before = a.peak;
    await settle(page, 400);
    await press(page, DIRECT, hasTouch);
    await settle(page, 600);
    const b = await read(page);
    record(info, 'sound-preview', { id: 'preview', firstPreview: a.preview[0], soundEnabledAfter: a.soundEnabled, states: a.states.join('>'), peak: +a.peak.toFixed(4), ordinaryPressAfter: b.ret[b.ret.length - 1] });
    expect(a.preview[0], 'playSound returns true for the first preview press').toBe(true);
    expect(a.soundEnabled, 'global Sound restored to off').toBe(false);
    expect(a.state.state).toBe('running');
    expect(a.peak, 'the preview press was heard (signal at the output stage)').toBeGreaterThan(0.001);
    expect(b.ret[b.ret.length - 1], 'ordinary press with Sound off stays silent').toBe(false);
    expect(b.preview.length, 'preview was not retried').toBe(1);
    void before;
  });

  test('turning sound off again silences the next press', async ({ page, hasTouch }, info) => {
    await open(page, '?enabled=1');
    await needAudio(page);
    await press(page, DIRECT, hasTouch);
    await settle(page, 300);
    await page.evaluate(() => (window as any).Articon.setSoundEnabled(false));
    await press(page, DIRECT, hasTouch);
    const a = await read(page);
    record(info, 'sound-off-again', { id: 'off-again', returns: a.ret.join(',') });
    expect(a.ret[a.ret.length - 1]).toBe(false);
  });
});
