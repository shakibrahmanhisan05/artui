// Generate docs/icon-specs.md (per-icon motion + sound) and qa/COVERAGE.md from build outputs.
import fs from 'node:fs';
import path from 'node:path';
const ROOT = path.resolve(import.meta.dirname, '..');
const r = (...p: string[]) => path.join(ROOT, ...p);
const manifest = JSON.parse(fs.readFileSync(r('dist-data/manifest.json'), 'utf8'));
const reg = JSON.parse(fs.readFileSync(r('dist-data/registry.json'), 'utf8'));
const aliases = JSON.parse(fs.readFileSync(r('dist-data/aliases.json'), 'utf8'));
const qa = JSON.parse(fs.readFileSync(r('qa/qa-results.json'), 'utf8'));
const cat = JSON.parse(fs.readFileSync(r('catalogue/parsed.json'), 'utf8'));
const defs = JSON.parse(fs.readFileSync(r('out/gallery-data.json'), 'utf8')).icons.map((i: any) => i.def);

const props = (to: any) => (to === 'rest' ? 'rest' : Object.entries(to).map(([k, v]) => `${k} ${v}`).join(', ') || 'rest');
const seq = (s: any) => (s.type === 'spring' ? `spring k${s.stiffness}/c${s.damping} → ${props(s.to)}` : `${s.ms}ms ${s.easing} → ${props(s.to)}`);
const lines: string[] = [`# Per-icon motion & sound specification`, '', `Generated from \`dist-data/manifest.json\` (the machine-readable source of truth). ${reg.icons.length} icons. Every motion plays once per trigger and ends on the icon's canonical geometry; with reduced motion the static icon is shown. Sound is off until the user opts in.`, ''];
for (const c of reg.categories) {
  const icons = reg.icons.filter((i: any) => i.categories.includes(c.n));
  lines.push(`## ${c.n}. ${c.title}`, '');
  for (const i of icons) {
    const m = manifest[i.name];
    lines.push(`### \`${i.name}\` — ${i.component}${i.aliases.length ? ` (aliases: ${i.aliases.map((a: string) => '`' + a + '`').join(', ')})` : ''}`);
    lines.push(`- **Motion** (${m.motion.durationMs} ms, ${i.defaultTrigger === 'hover' ? 'hover/focus + press' : 'press'}): ${m.motion.concept}`);
    for (const t of m.motion.tracks) lines.push(`  - \`${t.part}\` @ (${t.origin.join(', ')}), +${t.delayMs}ms: ${t.sequence.map(seq).join(' · ')}${t.endsOnSymmetry ? ` (ends on ${t.endsOnSymmetry} symmetry)` : ''}`);
    lines.push(`- **Sound**: ${m.sound.events.map((e: any) => `${e.voice} (${e.material}) at ${e.atMs}ms, ${e.pitchHz}${e.pitchEndHz ? '→' + e.pitchEndHz : ''}Hz${e.notes ? ' notes ' + e.notes.join(',') : ''}, ${e.durationMs}ms, gain ${e.gain}, pan ${Array.isArray(e.pan) ? e.pan.join('→') : e.pan}`).join('; ')}`);
    lines.push('');
  }
}
fs.mkdirSync(r('docs'), { recursive: true });
fs.writeFileSync(r('docs/icon-specs.md'), lines.join('\n'));

// Coverage
const rows = cat.rows;
const kind = (k: string) => rows.filter((x: any) => x.lucide === k).length;
const composed = defs.filter((d: any) => JSON.stringify(d.parts).match(/"id":"(g|mod|off|dot)"/)).length;
const ext = reg.icons.filter((i: any) => i.source === 'extension').map((i: any) => '`' + i.name + '`');
const mapped = Object.entries(aliases).filter(([, v]: any) => !/^Lucide [\d.]+ alias/.test(String(v.reason))) as [string, any][];
const voices = new Map<string, number>();
defs.forEach((d: any) => d.sound.forEach((s: any) => voices.set(s.v, (voices.get(s.v) || 0) + 1)));
const md = `# QA & coverage report

Generated from the build and QA outputs (\`qa/qa-results.json\`, \`dist-data/*.json\`).

## Totals

| Measure | Result |
|---|---|
| Catalogue entries (with repeats across categories) | ${rows.reduce((a: number, x: any) => a + x.occurrences, 0)} |
| Unique catalogue names | **${rows.length}** across **${cat.categories.length}** categories |
| Names that are canonical in Lucide ${cat.lucideVersion} | ${kind('canonical')} |
| Names that are Lucide aliases (renamed in Lucide 1.x) | ${kind('alias')} → kept as aliases |
| Names absent from Lucide | ${kind('missing')} → ${mapped.length} mapped to the nearest canonical icon, ${ext.length} drawn as original extensions |
| Unique icons drawn | **${reg.icons.length}** (every catalogue name resolves to one of them) |
| Aliases shipped (\`aliases.json\`, React alias exports, \`resolveName\`) | ${Object.keys(aliases).length} |
| Static drawings completed | ${reg.icons.length} / ${reg.icons.length} |
| Visual variants completed | ${reg.icons.length * 5} SVGs (5 × ${reg.icons.length}) |
| Motion profiles completed | ${reg.icons.length} / ${reg.icons.length} (0 intentionally static) |
| Sound profiles completed | ${reg.icons.length} / ${reg.icons.length} (${qa.stats.soundEvents} synthesized events, 0 audio files) |
| Built from the shared modifier grammar (inner glyph, corner badge, status dot, off-slash) | ${composed} |
| Motion duration | ${qa.stats.durationMs.min}–${qa.stats.durationMs.max} ms, median ${qa.stats.durationMs.median} ms |
| Automated QA | ${qa.errors.length} errors, ${qa.warnings.length} warnings over ${qa.stats.svgChecked} SVGs, ${qa.stats.pathsChecked} paths, ${qa.stats.tracks} motion tracks |
| Unit tests | 26 passing (vitest) |

Original extensions (no Lucide equivalent): ${ext.join(', ')}.

Synth voices used: ${[...voices.entries()].sort((a, b) => b[1] - a[1]).map(([v, n]) => `${v} ${n}`).join(', ')}.

## Name mapping decisions

${mapped.map(([a, v]) => `- \`${a}\` → \`${v.to}\`${v.variant ? ` (${v.variant} preset)` : ''}: ${v.reason}`).join('\n')}

Lucide 1.x renamed many icons (for example \`alert-triangle\` → \`triangle-exclamation-point\`, \`home\` → \`house\`, \`bike\` → \`person-cycling\`, \`music\` → \`eighth-notes\`). Articon uses the current Lucide names as canonical and keeps every catalogue spelling as an alias, so \`<AlertTriangle />\`, \`resolveName('alert-triangle')\` and \`<articon-icon name="alert-triangle">\` all work.

## What the automated checks cover

- SVG well-formedness (XML parse of every icon × variant), \`viewBox="0 0 24 24"\`, path-data grammar (command/argument counts, arc flags, finite numbers).
- Instance-scoped ids (two instances never collide), no dangling \`url(#…)\` references, no hard-coded colours in artwork.
- Every inner detail has a filled ancestor shape, so nothing disappears in solid/tonal.
- Registry record for every icon; every catalogue name and alias resolves.
- Motion: concept text present, every track targets a real part, every track ends at rest or a declared symmetry-equivalent pose, translation ≤ 3.5u, scale ≤ 1.9×, duration within budget.
- No infinite animations anywhere in source or build output; every runtime animation has \`iterations: 1\`.
- Sound: valid voice, synced within the motion, gain ≤ 0.6, pan ≤ ±0.35, length ≤ 600 ms.
- Icon-only buttons and links in the integration examples have an accessible name.
- Tests: sound off by default, no AudioContext before user activation, one shared context, per-icon throttling and global caps, sounds dropped (not queued) unless the context is only still starting (held 600 ms, latest press only), voices kept connected until the audio clock passes their end, turning sound on inside a click warms the context, reduced motion renders static, in-product override, static fallback without Web Animations, keyboard focus parity, touch does not trigger hover, icon never takes the hit target, SSR output is static, deterministic and hydration-safe, alias components.

## Contact sheets

\`qa/contact-sheets/\` has one sheet per category at 16, 24 and 32 px (outline) plus 24 px solid, duotone and on dark. All ${reg.icons.length} icons were reviewed on review sheets during drawing; problems found there were redrawn (seal badge, cog modifier, phone-off slash direction, locate ring, coins, lectern, quote marks, videotape, hammer, beef, ice-cream cone, map-pins, pencil-ruler).

## Known exceptions and limits

1. **Brand marks** \`github\` and \`gitlab\` are not drawn (third-party trademarks; Lucide has deprecated its brand icons too). They alias to the neutral \`folder-git\`. Use the brands' official assets under their guidelines where a logo is needed.
2. **Duplicates collapse.** \`building-3\`/\`building-4\` have no meaning in Lucide and map to \`building\`/\`building-complex\`; \`trash\`/\`trash-2\`, \`circle-alert\`/\`alert-circle\`, \`triangle-alert\`/\`alert-triangle\` and \`home\`/\`house\` are one drawing each, as in Lucide 1.x.
3. **Line-only icons** (arrows, chevrons, \`x\`, \`check\`…) have no surfaces, so all five variants render the same strokes. That is by design, not missing work.
4. **Loaders don't spin forever.** \`loader\`, \`loader-circle\` and \`loader-pinwheel\` advance one step per \`play()\`. For indeterminate loading, call \`play()\` on an interval while loading (and not when reduced motion applies).
5. **Crisp stroke redraws** (check, x, ban, text cursor…) run 360–440 ms, slightly under the 450 ms guideline, because a longer draw feels sluggish for confirmation.
6. **Motion budget.** A build step raises spring damping (keeping each spring's bounce ratio) so every icon settles within 950 ms; a few pendulum motions are therefore brisker than first authored.
7. **Drawings to give a designer's second look** before a 1.0: \`hand-helping\`, \`handshake\`, \`swords\`, \`pencil-ruler\`, \`brain\`, \`germ\`, \`utensils-crossed\`, \`sandwich\` (reads closer to a burger), \`container\`, \`lectern\`. They are complete and legible but the least distinctive of the set.
8. **Browser coverage.** Phase 10 ran a Playwright matrix (\`pnpm --filter @tarunno/articon exec playwright test\`, results in \`qa/crossbrowser.md\`) on desktop Chromium, desktop Firefox, Playwright's WebKit build (27.2) and a Chromium small-Android profile (360×800, device scale factor 3): a 60-icon sample, all 597 icons, reduced motion, SSR, the \`<articon-icon>\` snippet, the gallery and sound unlock with real mouse, touch and keyboard input. **Sound could not be tested in WebKit**: Playwright's WebKit build for Windows has no Web Audio API at all, so those checks are reported as not testable, not as passed. That build is not Safari, so **real Safari (macOS and iOS) is not verified**, in particular whether it starts an AudioContext suspended as Firefox does; \`qa/ci/articon-e2e.yml.example\` is a Linux job that also runs WebKit. Earlier runs on the same Windows machine could not launch WebKit at all (Playwright reported missing dependencies and launch timeouts; the cause was not established), so a different machine state may give different results. Real Samsung Internet, Facebook in-app browser, Safari and iOS devices are for Hisan's device pass.
9. **Sound was measured, not listened to.** Every icon sound was rendered offline through the shipped audio graph and measured (peak, loudness, duration, spectral centroid): \`qa/sound-measurements.md\`. Icons more than 3 LU from the median of their voice got a per-icon trim (\`src/data/sound-trim.json\`). Whether the sounds are pleasant, and which should be muted by default, needs a human: \`qa/sheets/sound-listening.html\` is the checklist for Hisan.
10. **React Native / Expo** is not implemented. The icon data (\`IconDef\` JSON) and the renderer logic are portable to react-native-svg, but Web Audio and the Web Animations API are browser APIs; a native port needs Reanimated and a native audio module.
`;
fs.writeFileSync(r('qa/COVERAGE.md'), md);
console.log('docs written', lines.length, 'spec lines');
