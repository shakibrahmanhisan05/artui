/** The human listening sheet (qa/sheets/sound-listening.html): plays only on a click, records ticks, exports a summary. */
import { test, expect } from '@playwright/test';
import { record } from './helpers';

const URL = '/qa/sheets/sound-listening.html';

test.describe('listening sheet', () => {
  test('Play button makes sound only when pressed; mute ticks and notes reach the export', async ({ page, context, hasTouch }, info) => {
    test.skip(hasTouch, 'desktop flow');
    await context.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
    await page.addInitScript(() => {
      const AC: any = (window as any).AudioContext;
      const log: any = ((window as any).__aud = { created: 0, peak: 0 });
      (window as any).AudioContext = class extends AC {
        constructor(...a: any[]) {
          super(...a);
          log.created++;
          const self = this as any;
          const cc = AC.prototype.createDynamicsCompressor;
          self.createDynamicsCompressor = () => {
            const comp = cc.call(self);
            const an = self.createAnalyser();
            comp.connect(an);
            const buf = new Float32Array(an.fftSize);
            setInterval(() => { an.getFloatTimeDomainData(buf); for (const v of buf) if (Math.abs(v) > log.peak) log.peak = Math.abs(v); }, 8);
            return comp;
          };
        }
      };
    });
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(URL);
    test.skip(!(await page.evaluate(() => typeof (window as any).AudioContext !== 'undefined' || typeof (window as any).webkitAudioContext !== 'undefined')), 'this browser build has no Web Audio API (Playwright WebKit on Windows); not a verdict on real Safari');
    await expect(page.locator('#voices .row')).toHaveCount(17);
    const rows = await page.locator('details').count();
    const icons = await page.evaluate(() => (window as any).SOUND_DATA.icons.length);
    const voicesWithIcons = await page.evaluate(() => new Set((window as any).SOUND_DATA.icons.map((i: any) => i.v)).size);
    await page.waitForTimeout(600);
    const silentAtLoad = await page.evaluate(() => (window as any).__aud.created === 0 && (window as any).__aud.peak === 0);

    await page.locator('#voices .row[data-key="voice:tick"] button.play').click();
    await page.waitForTimeout(700);
    const played = await page.evaluate(() => ({ created: (window as any).__aud.created, peak: (window as any).__aud.peak, state: (window as any).Articon.audioState().state }));

    await page.locator('#voices .row[data-key="voice:thud"] .muteBox').check();
    await page.locator('#voices .row[data-key="voice:thud"] .note').fill('too heavy');
    const first = (await page.locator('#quick .row').first().getAttribute('data-key'))!;
    await page.locator(`#quick .row[data-key="${first}"] .muteBox`).check();
    await page.locator('#exportBtn').click();
    const text = await page.locator('#out').inputValue();
    const status = await page.locator('#status').innerText();

    // ticks survive a reload (localStorage) when the browser allows it
    await page.reload();
    const keptThud = await page.locator('#voices .row[data-key="voice:thud"] .muteBox').isChecked();

    const ok = silentAtLoad && played.created === 1 && played.peak > 0.001 && played.state === 'running' && /MUTE BY DEFAULT, sound types \(1\): thud/.test(text) && text.includes('voice thud: too heavy') && text.includes(first.replace('icon:', '')) && errors.length === 0 && icons === 597 && rows === voicesWithIcons;
    record(info, 'sheet', { id: 'listening-sheet', ok, voiceRows: 17, icons, groups: rows, voicesWithIcons, silentUntilPressed: silentAtLoad, contextAfterPlay: played.state, outputPeak: +played.peak.toFixed(4), exportHasMuteAndNote: /thud/.test(text) && /too heavy/.test(text), tickKeptAfterReload: keptThud, pageErrors: errors.length, status });
    expect(errors).toEqual([]);
    expect(icons).toBe(597);
    expect(rows, 'one group per voice that has icons').toBe(voicesWithIcons);
    expect(silentAtLoad, 'nothing plays or even creates audio before a press').toBe(true);
    expect(played.created).toBe(1);
    expect(played.state).toBe('running');
    expect(played.peak, 'Play produced signal').toBeGreaterThan(0.001);
    expect(text).toMatch(/MUTE BY DEFAULT, sound types \(1\): thud/);
    expect(text).toContain('voice thud: too heavy');
    expect(text).toContain(first.replace('icon:', ''));
  });
});
