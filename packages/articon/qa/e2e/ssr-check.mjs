// True Node import of the built package (no DOM). Prints one JSON line; exits 1 on any failed check.
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(import.meta.dirname, '../..');
const dist = (f) => pathToFileURL(path.join(ROOT, 'dist', f)).href;
const require = createRequire(path.join(ROOT, 'package.json'));
const out = { node: process.version, checks: {} };
const check = (name, ok) => { out.checks[name] = !!ok; };

check('no window or document in Node', typeof window === 'undefined' && typeof document === 'undefined' && typeof customElements === 'undefined');
const core = await import(dist('index.js'));
check('index.js imports without side effects', Object.keys(core).length > 20 && core.audioState().created === false);
const bell = await core.loadIcon('bell');
const svg1 = core.renderSVG(bell, { variant: 'duotone', size: 32, uid: 'ssr' });
const svg2 = core.renderSVG(bell, { variant: 'duotone', size: 32, uid: 'ssr' });
check('renderSVG returns an svg string', typeof svg1 === 'string' && svg1.startsWith('<svg') && svg1.includes('data-ac="bell"'));
check('renderSVG is deterministic (hydration safe)', svg1 === svg2);
check('playSound with sound off (the default) returns false and creates no AudioContext', core.playSound(bell.sound, {}) === false && core.audioState().created === false);
core.setSoundEnabled(true);
check('playSound with sound on but no Web Audio (Node) still returns false and creates no AudioContext', core.playSound(bell.sound, {}) === false && core.audioState().created === false);
core.setSoundEnabled(false);
check('motion preference defaults to allowed in Node', core.prefersReducedMotion() === false);
check('searchIcons works in Node', core.searchIcons('notification').some((r) => r.name === 'bell'));
const el = await import(dist('element.js'));
check('element.js is inert without customElements', Object.keys(el).length === 0);
await import(dist('dom/index.js'));
const React = require('react');
const { renderToString } = await import(pathToFileURL(require.resolve('react-dom/server')).href);
const react = await import(dist('react/index.js'));
const h1 = renderToString(React.createElement(react.Bell, { label: 'Alerts' }));
const h2 = renderToString(React.createElement(react.Bell, { label: 'Alerts' }));
check('react renderToString renders <Bell />', h1.includes('<svg') && h1.includes('aria-label="Alerts"'));
check('react server output is stable', h1 === h2);
out.ok = Object.values(out.checks).every(Boolean);
console.log(JSON.stringify(out));
process.exit(out.ok ? 0 : 1);
