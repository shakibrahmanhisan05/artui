// Builds the cross-browser results table from Playwright's JSON report and the per-check result rows.
// Writes qa/out/crossbrowser.md (gitignored run output); `pnpm e2e:report` also copies it to qa/crossbrowser.md.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '../..');
const RES = path.join(ROOT, 'qa/out/crossbrowser/results');
const PROJECTS = ['chromium', 'firefox', 'webkit', 'android-360'];
const LABEL = { chromium: 'Chromium', firefox: 'Firefox', webkit: 'WebKit', 'android-360': 'Android 360x800 @3x (Chromium)' };

const readJson = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
const rows = {};
for (const p of PROJECTS) {
  const dir = path.join(RES, p);
  rows[p] = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => readJson(path.join(dir, f))).filter(Boolean) : [];
}
const rowsOf = (p, check) => rows[p].filter((r) => r.check === check);

// ---- pass/fail per group from Playwright's JSON report
const pw = readJson(path.join(ROOT, 'qa/out/playwright-results.json'));
const tests = []; // { project, group, title, status, error }
const walk = (suite, trail) => {
  const t = suite.title && !suite.title.endsWith('.ts') ? [...trail, suite.title] : trail;
  for (const spec of suite.specs ?? []) for (const test of spec.tests ?? []) {
    const last = test.results?.[test.results.length - 1];
    tests.push({ project: test.projectName, file: spec.file, path: [...t, spec.title], status: test.status, error: String(last?.error?.message ?? '').split('\n')[0], skipReason: (test.annotations ?? []).find((a) => a.type === 'skip')?.description ?? '' });
  }
  for (const s of suite.suites ?? []) walk(s, t);
};
for (const s of pw?.suites ?? []) walk(s, []);
const groupOf = (t) => {
  const p = t.path.join(' > ');
  if (t.file.endsWith('icons.spec.ts')) return /reduced motion/.test(p) ? 'reduced' : /all 597/.test(p) ? 'sweep' : 'sample';
  if (t.file.endsWith('gallery.spec.ts')) return /reduced motion/.test(p) ? 'reduced' : 'gallery';
  if (t.file.endsWith('element.spec.ts')) return /reduced motion/.test(p) ? 'reduced' : 'element';
  if (t.file.endsWith('sound.spec.ts')) return 'sound';
  if (t.file.endsWith('sheet.spec.ts')) return 'sheet';
  if (t.file.endsWith('ssr.spec.ts')) return 'ssr';
  return 'env';
};
const GROUPS = [
  ['sample', 'Static render, play() rest pose, masks follow moving parts (60-icon sample x 5 variants)'],
  ['sweep', 'All 597 icons x 5 variants: render, play, finish, DOM restored'],
  ['reduced', 'Reduced motion (system preference + overrides, icons page, gallery, element)'],
  ['gallery', 'Gallery smoke (597 cells, animates, inspector, no console errors)'],
  ['element', 'Element snippet from a second origin (S-05 HTML copy template)'],
  ['sound', 'Sound unlock with real user input (8 checks, keyboard skipped on touch)'],
  ['sheet', 'Listening sheet (qa/sheets/sound-listening.html): Play sounds only on press, ticks and notes export (desktop)'],
  ['ssr', 'SSR import in plain Node (browser independent)'],
];
const NOT_LAUNCHED = /Failed to launch|missing dependencies|Executable doesn't exist|browserType\.launch: Timeout/i;
const cell = (project, group) => {
  const ts = tests.filter((t) => t.project === project && groupOf(t) === group);
  if (!tests.some((t) => t.project === project)) return 'NOT RUN: project not selected in this run';
  if (!ts.length) return group === 'ssr' && project !== 'chromium' ? 'n/a (runs once)' : 'no result';
  const run = ts.filter((t) => t.status !== 'skipped');
  if (!run.length) return ts.some((t) => /no Web Audio/.test(t.skipReason)) ? 'NOT TESTABLE: this build has no Web Audio API' : 'skipped';
  const notLaunched = run.filter((t) => t.status === 'unexpected' && NOT_LAUNCHED.test(t.error));
  if (notLaunched.length === run.length) return 'NOT RUN: browser would not launch on this host';
  const pass = run.filter((t) => t.status === 'expected' || t.status === 'flaky').length;
  return pass === run.length ? `pass ${pass}/${run.length}` : `FAIL ${run.length - pass} of ${run.length}`;
};

const out = [];
const P = (s = '') => out.push(s);
const env = Object.fromEntries(PROJECTS.map((p) => [p, rowsOf(p, 'env')[0]]));
P('# Articon cross-browser results');
P();
P(`Generated ${new Date().toLocaleDateString('en-CA')} (build machine local date) by \`pnpm --filter @tarunno/articon e2e\` (Playwright ${pw?.config?.version ?? '?'}, Node ${process.version}, ${process.platform}).`);
P('Spec: ENHANCE-ARTICON section 5. Sources: `qa/e2e/*.spec.ts`, sample list in `qa/e2e/sample.ts`. Run output lives in `qa/out/` (gitignored); this file is the committed copy.');
P();
P('## Summary');
P();
P(`| Check | ${PROJECTS.map((p) => LABEL[p]).join(' | ')} |`);
P(`|---|${PROJECTS.map(() => '---').join('|')}|`);
for (const [g, name] of GROUPS) P(`| ${name} | ${PROJECTS.map((p) => cell(p, g)).join(' | ')} |`);
P();
P('Engines and viewports actually exercised:');
P();
P('| Project | Engine version | Viewport | Device scale | Touch | Web Audio | Web Animations |');
P('|---|---|---|---|---|---|---|');
for (const p of PROJECTS) {
  const e = env[p];
  P(e ? `| ${LABEL[p]} | ${e.engine} ${e.version} | ${e.viewport} | ${e.deviceScaleFactor} | ${e.touch ? 'yes' : 'no'} | ${e.webAudio ? 'yes' : 'no'} | ${e.webAnimations ? 'yes' : 'no'} |` : `| ${LABEL[p]} | not run | | | | | |`);
}

// ---- measured values
P();
P('## Measured values (not thresholds)');
P();
P('Pass limits: rest pose <= 0.05% of pixels differing (tolerant count); mask check <= 2 blocks of 4 CSS px whose ink differs by more than 20%. A pixel "differs" when an RGB channel moves by more than 32/255; the tolerant count ignores one-pixel anti-aliasing shifts (see `qa/e2e/helpers.ts`).');
P();
P('| Project | Sample icons ok | Frame px | Rest: max raw px | Rest: max tolerant px | Mask: max differing blocks | Mask control detected | Icons with animated mask content | Anim ends vs compiled (max abs ms) |');
P('|---|---|---|---|---|---|---|---|---|');
for (const p of PROJECTS) {
  const s = rowsOf(p, 'sample');
  if (!s.length) { P(`| ${LABEL[p]} | no result | | | | | | | |`); continue; }
  const mx = (k) => Math.max(...s.map((r) => r[k]));
  const ctl = s.filter((r) => r.controlBlockDiffs !== null && r.controlBlockDiffs !== undefined);
  const det = ctl.filter((r) => r.controlBlockDiffs > 2).length;
  P(`| ${LABEL[p]} | ${s.filter((r) => r.ok).length}/${s.length} | ${s[0].pixels} | ${mx('restRawDiffPx')} | ${mx('restDiffPx')} | ${mx('maskBlockDiffs')} | ${det}/${ctl.length} | ${s.filter((r) => r.animatedInMasks > 0).length} | ${Math.max(...s.map((r) => Math.abs(r.endsAtMs - r.durMs)))} |`);
}
P();
P('"Mask control" is a deliberately wrong twin (elements inside masks left at rest while the rest of the icon moves). The check must flag it; one of the icons moves its masked detail by less than one block, so it is below the check\'s resolution.');
P();
P('| Project | Icons | SVGs rendered | Animations created | Latest animation end (ms) | Without motion | Over 950 ms | Left over | DOM changed | Blank |');
P('|---|---|---|---|---|---|---|---|---|---|');
for (const p of PROJECTS) {
  const r = rowsOf(p, 'sweep')[0];
  P(r ? `| ${LABEL[p]} | ${r.icons} | ${r.svgs} | ${r.animations} | ${r.maxEndMs} | ${r.noMotion} | ${r.overBudget} | ${r.leftover} | ${r.domChanged} | ${r.blank} |` : `| ${LABEL[p]} | no result | | | | | | | | |`);
}

// ---- static render comparison across engines (mean ink per variant, relative to Chromium)
const V = ['outline', 'solid', 'duotone', 'tonal', 'glass'];
const base = Object.fromEntries(rowsOf('chromium', 'sample').map((r) => [r.icon, r.ink]));
P();
P('## Static render compared with Chromium (mean ink per icon and variant)');
P();
P('Ink = mean darkness of the rendered slot, so it is independent of device scale. Relative difference = |engine - Chromium| / Chromium.');
P();
P('| Project | Icons compared | Median relative diff | Max relative diff | Worst icon / variant |');
P('|---|---|---|---|---|');
for (const p of PROJECTS.filter((x) => x !== 'chromium')) {
  const s = rowsOf(p, 'sample');
  if (!s.length || !Object.keys(base).length) { P(`| ${LABEL[p]} | no result | | | |`); continue; }
  const d = [];
  for (const r of s) r.ink.forEach((v, i) => { const b = base[r.icon]?.[i]; if (b) d.push({ rel: Math.abs(v - b) / b, who: `${r.icon} / ${V[i]}` }); });
  d.sort((a, b) => a.rel - b.rel);
  P(`| ${LABEL[p]} | ${s.length} | ${(d[Math.floor(d.length / 2)].rel * 100).toFixed(2)}% | ${(d[d.length - 1].rel * 100).toFixed(2)}% | ${d[d.length - 1].who} |`);
}

// ---- sound
P();
P('## Sound unlock (real user input, headless)');
P();
P('Playwright `evaluate` and locator calls grant user activation, so the fixture page wires itself and presses are raw mouse, touch and keyboard events at fixed coordinates. "Output signal" is the peak sample on an AnalyserNode tapped after the master compressor (full scale = 1). A headless browser has no speakers, so this is the strongest objective evidence available.');
P();
P('| Project | Cold page (no activation at load) | Enabled, no gesture: playSound | First real press: playSound | Context states | Context running after creation (ms) | Output peak after first press | Switch then press: playSound | Keyboard Enter: peak | Workbench preview, Sound off: playSound / peak | Touch tap |');
P('|---|---|---|---|---|---|---|---|---|---|---|');
for (const p of PROJECTS) {
  const g = (c) => rowsOf(p, c)[0];
  const ng = g('sound-no-gesture'), fp = g('sound-first-press'), sw = g('sound-switch-then-press'), kb = g('sound-keyboard'), tc = g('sound-touch'), pv = g('sound-preview');
  if (!fp) { P(`| ${LABEL[p]} | ${cell(p, 'sound').startsWith('NOT TESTABLE') ? cell(p, 'sound') : 'no result'} | | | | | | | | | |`); continue; }
  P(`| ${LABEL[p]} | ${ng ? (ng.hasBeenActiveAtLoad === false ? 'yes' : 'no') : '-'} | ${ng ? ng.playSound : '-'} | ${fp.firstPress} | ${fp.states} | ${fp.runningAfterMs ?? '-'} | ${fp.peakAfterFirst} | ${sw ? sw.firstPress : '-'} | ${kb ? kb.afterEnter : 'n/a'} | ${pv ? `${pv.firstPreview} / ${pv.peak}` : '-'} | ${tc ? tc.firstPress : 'n/a'} |`);
}

P();
P('A press held while a context starts is dropped, by design, if the context needs more than 600 ms (`GRACE_MS`). Known flake: in one full run of all four projects at once on the build machine, a single Firefox "first press" check saw no signal although `playSound` returned true. Its start-up time was not recorded in that run, so the cause (a start-up slower than 600 ms under load) is a hypothesis. It did not repeat in 48 Firefox sound runs on 8 parallel workers (context running after about 300 ms there) or in the full runs that followed, which record the start-up time in the column above.');

// ---- sample list
const sampleRows = rowsOf('chromium', 'sample').length ? rowsOf('chromium', 'sample') : rowsOf(PROJECTS.find((p) => rowsOf(p, 'sample').length) ?? 'chromium', 'sample');
P();
P('## The 60-icon sample');
P();
P('Deterministic (`qa/e2e/sample.ts`): 6 icons per modifier type that exists (inner glyph, corner badge, status dot, off-slash; only 2 status-dot icons exist in the package), icons whose masks contain animated content (detail masks over moving parts, cut masks linked to a drawing part, shifted cut groups), then one icon from each of the 23 catalogue categories not yet covered, then a spread over the registry `family` field. "Every family" is read as the 23 catalogue categories: the registry has 140+ finer `family` values, too many for 60 icons.');
P();
P('| Icon | Why it is in the sample | Mask content animated |');
P('|---|---|---|');
for (const r of sampleRows.sort((a, b) => a.icon.localeCompare(b.icon))) P(`| ${r.icon} | ${r.why} | ${r.animatedInMasks > 0 ? 'yes' : 'no'} |`);

const ran = (p) => tests.some((t) => t.project === p);
const blocked = PROJECTS.filter((p) => ran(p) && GROUPS.every(([g]) => !tests.some((t) => t.project === p && groupOf(t) === g) || cell(p, g).startsWith('NOT RUN') || cell(p, g) === 'skipped' || cell(p, g).startsWith('n/a')));
const unselected = PROJECTS.filter((p) => !ran(p));
if (blocked.length || unselected.length) {
  P();
  P('## Not run in this report');
  P();
  for (const p of blocked) {
    const sample = tests.find((t) => t.project === p && NOT_LAUNCHED.test(t.error));
    P(`- **${LABEL[p]}** could not be launched on the machine that produced this report${sample ? ` (Playwright: "${sample.error.replace(/\s+/g, ' ').slice(0, 110)}")` : ''}. No result is shown for it and none is implied.`);
  }
  for (const p of unselected) P(`- **${LABEL[p]}** was not selected in this run (ARTICON_E2E_SKIP).`);
  if (blocked.includes('webkit')) {
    P();
    P('WebKit on the Windows 11 build machine (December 2026): Smart App Control (enforcement mode) blocks Playwright\'s unsigned WebKit build. The Code Integrity log (`Microsoft-Windows-CodeIntegrity/Operational`, events 3033 and 3077) lists `WebKit2.dll` among the blocked files. This is a host security policy and was not bypassed. WebKit runs on a Linux CI runner: see `qa/ci/articon-e2e.yml.example`; `pnpm --filter @tarunno/articon exec playwright test` needs no other change.');
  }
}

const md = out.join('\n') + '\n';
fs.mkdirSync(path.join(ROOT, 'qa/out'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'qa/out/crossbrowser.md'), md);
if (process.argv.includes('--commit-copy') || process.env.ARTICON_E2E_COPY === '1') fs.writeFileSync(path.join(ROOT, 'qa/crossbrowser.md'), md);
console.log(`report: wrote qa/out/crossbrowser.md (${md.length} bytes)`);
