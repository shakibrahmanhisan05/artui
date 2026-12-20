'use client';
import type { CSSProperties, ReactNode } from 'react';
import { cx } from '../react/hooks';

/**
 * Twelve original scene illustrations for templates and empty media slots (ENHANCE-ARTUI §4.1). Every fill is a theme
 * token (classes `aui-scene__…` in media.css map to --aui-c-* mixes), so a scene recolours with the palette and stays
 * legible in dark mode. Flat shapes, no gradients, no text, no faces: people are non-identifiable silhouettes.
 */
export const SCENES = ['still-life', 'workspace', 'city', 'campus', 'clinic', 'food', 'travel', 'abstract', 'nature', 'devices', 'people', 'bd-river'] as const;
export type SceneName = (typeof SCENES)[number];

export interface ScenePlaceholderProps {
  /** Which illustration to draw. */
  scene: SceneName;
  /** CSS aspect ratio of the box. The art is 16:10 and is cropped to fill (`fit="cover"`) or letterboxed (`fit="contain"`). */
  ratio?: string;
  fit?: 'cover' | 'contain';
  /** Accessible name. Without it the scene is decorative (aria-hidden). */
  label?: string;
  className?: string;
  style?: CSSProperties;
}

// Fill classes. sky = backdrop; paper = lightest surface; t1–t3 = neutral steps toward the text colour; ink = strongest
// neutral; brand / accent / a2 (= accent2) and their -soft mixes carry the palette.
type F = 'sky' | 'paper' | 't1' | 't2' | 't3' | 'ink' | 'brand' | 'brand-soft' | 'accent' | 'accent-soft' | 'a2' | 'a2-soft';
const f = (c: F) => `aui-scene__${c}`;
const s = (c: F) => `aui-scene__s-${c}`;

/** A grid of small windows (or dots of UI) for buildings and screens. */
function grid(x: number, y: number, cols: number, rows: number, w: number, h: number, gx: number, gy: number, cls: F, lit?: (c: number, r: number) => boolean): ReactNode[] {
  const out: ReactNode[] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) out.push(<rect key={`${x}-${y}-${c}-${r}`} x={x + c * (w + gx)} y={y + r * (h + gy)} width={w} height={h} rx={1.5} className={f(lit?.(c, r) ? 'brand-soft' : cls)} />);
  return out;
}
/** Simple pine: three stacked triangles and a trunk. */
const pine = (x: number, base: number, h: number, cls: F = 'a2') => (
  <g key={`pine-${x}`}>
    <rect x={x - 2.5} y={base - h * 0.18} width={5} height={h * 0.18} className={f('t3')} />
    {[0, 1, 2].map((i) => { const w = h * (0.42 - i * 0.09), top = base - h * 0.18 - h * (0.3 + i * 0.24); return <path key={i} d={`M${x} ${top} L${x + w} ${top + h * 0.42} H${x - w} Z`} className={f(cls)} />; })}
  </g>
);
/** Palm: a curved trunk and five fronds. */
const palm = (x: number, base: number, h: number, lean: number) => {
  const tx = x + lean, ty = base - h;
  const fronds = [[-26, 6], [-18, -10], [0, -16], [18, -10], [26, 6]];
  return (
    <g key={`palm-${x}`}>
      <path d={`M${x} ${base} Q${x + lean * 0.2} ${base - h * 0.6} ${tx} ${ty}`} className={s('t3')} strokeWidth={3.5} fill="none" strokeLinecap="round" />
      {fronds.map(([dx, dy], i) => <path key={i} d={`M${tx} ${ty} Q${tx + dx * 0.6} ${ty + dy - 8} ${tx + dx} ${ty + dy} Q${tx + dx * 0.5} ${ty + dy * 0.4} ${tx} ${ty} Z`} className={f('a2')} />)}
    </g>
  );
};
/** A non-identifiable person: rounded shoulders and a head, no features. */
const person = (x: number, top: number, w: number, body: F, head: F, floor = 252) => (
  <g key={`p-${x}`}>
    <path d={`M${x - w / 2} ${floor} V${top + 62} a${w / 2} ${w / 2} 0 0 1 ${w} 0 V${floor} Z`} className={f(body)} />
    <circle cx={x} cy={top + 26} r={w * 0.36} className={f(head)} />
  </g>
);

const ART: Record<SceneName, () => ReactNode> = {
  'still-life': () => <>
    <path d="M150 214 V120 A90 90 0 0 1 330 120 V214 Z" className={f('brand-soft')} />
    <rect y="214" width="480" height="86" className={f('t1')} />
    <rect y="211" width="480" height="5" className={f('t2')} />
    <ellipse cx="246" cy="224" rx="150" ry="9" className={f('t2')} opacity=".7" />
    <rect x="126" y="174" width="30" height="42" rx="6" className={f('paper')} /><rect x="126" y="186" width="30" height="6" className={f('t2')} />
    <rect x="168" y="104" width="40" height="112" rx="12" className={f('ink')} /><rect x="180" y="80" width="16" height="30" rx="4" className={f('ink')} /><rect x="178" y="72" width="20" height="12" rx="3" className={f('accent')} />
    <rect x="172" y="146" width="32" height="38" rx="3" className={f('paper')} /><rect x="178" y="156" width="20" height="3" className={f('t3')} /><rect x="178" y="164" width="14" height="3" className={f('t3')} />
    <rect x="222" y="150" width="70" height="66" rx="8" className={f('accent')} /><rect x="216" y="140" width="82" height="14" rx="5" className={f('t3')} /><rect x="222" y="178" width="70" height="8" className={f('accent-soft')} />
    <circle cx="318" cy="194" r="22" className={f('brand')} /><circle cx="311" cy="187" r="6" className={f('paper')} opacity=".45" />
    <ellipse cx="374" cy="211" rx="30" ry="7" className={f('t3')} /><ellipse cx="374" cy="208" rx="25" ry="5" className={f('paper')} />
    <path d="M374 206 C368 186 372 170 384 158 C386 176 382 192 374 206 Z" className={f('a2')} /><path d="M374 206 C380 190 392 182 404 180 C398 194 388 202 374 206 Z" className={f('a2-soft')} />
  </>,
  workspace: () => <>
    <rect x="40" y="30" width="130" height="118" rx="6" className={f('paper')} /><path d="M105 30 V148 M40 89 H170" className={s('t2')} strokeWidth={4} fill="none" /><rect x="34" y="146" width="142" height="8" rx="2" className={f('t2')} />
    <rect x="340" y="62" width="112" height="6" className={f('t3')} />
    <rect x="350" y="30" width="10" height="32" className={f('brand')} /><rect x="362" y="36" width="8" height="26" className={f('accent')} /><rect x="372" y="28" width="12" height="34" className={f('t3')} /><rect x="386" y="40" width="9" height="22" transform="rotate(14 390 62)" className={f('ink')} />
    <path d="M420 62 L417 46 H441 L438 62 Z" className={f('t3')} /><circle cx="424" cy="40" r="7" className={f('a2')} /><circle cx="434" cy="38" r="8" className={f('a2')} />
    <rect y="268" width="480" height="32" className={f('t1')} />
    <rect x="40" y="206" width="10" height="64" className={f('t3')} /><rect x="430" y="206" width="10" height="64" className={f('t3')} />
    <rect x="20" y="196" width="440" height="12" rx="3" className={f('t3')} />
    <rect x="168" y="78" width="168" height="106" rx="8" className={f('ink')} /><rect x="176" y="86" width="152" height="88" rx="3" className={f('paper')} />
    <rect x="176" y="86" width="152" height="12" className={f('brand-soft')} /><rect x="176" y="98" width="34" height="76" className={f('t1')} />
    <rect x="218" y="106" width="98" height="8" rx="2" className={f('t2')} /><rect x="218" y="120" width="62" height="6" rx="2" className={f('t1')} />
    <rect x="220" y="150" width="10" height="18" className={f('brand')} /><rect x="236" y="140" width="10" height="28" className={f('accent')} /><rect x="252" y="146" width="10" height="22" className={f('brand')} /><rect x="268" y="132" width="10" height="36" className={f('a2')} /><rect x="284" y="142" width="10" height="26" className={f('t2')} />
    <rect x="242" y="184" width="20" height="10" className={f('t3')} /><rect x="222" y="192" width="60" height="5" rx="2" className={f('ink')} />
    <rect x="110" y="188" width="84" height="8" rx="2" className={f('t2')} /><ellipse cx="304" cy="192" rx="8" ry="4" className={f('t2')} />
    <rect x="356" y="166" width="24" height="30" rx="4" className={f('accent')} /><path d="M380 174 a8 8 0 0 1 0 16" className={s('accent')} strokeWidth={4} fill="none" />
    <path d="M364 158 q-5 -8 0 -14 M373 158 q-5 -8 0 -14" className={s('t3')} strokeWidth={2.5} fill="none" strokeLinecap="round" />
    <ellipse cx="420" cy="194" rx="16" ry="4" className={f('ink')} /><path d="M420 194 L408 140 L436 118" className={s('ink')} strokeWidth={4} fill="none" strokeLinejoin="round" /><path d="M428 106 L460 122 L446 138 Z" className={f('brand')} />
    <path d="M52 196 L48 170 H80 L76 196 Z" className={f('brand')} />
    <path d="M64 170 C50 152 44 140 52 126 C62 140 68 154 64 170 Z" className={f('a2')} /><path d="M64 170 C74 148 84 140 94 136 C92 152 80 164 64 170 Z" className={f('a2')} /><path d="M64 170 C62 150 66 132 74 120 C78 140 72 156 64 170 Z" className={f('a2-soft')} />
  </>,
  city: () => <>
    <circle cx="372" cy="78" r="40" className={f('brand-soft')} />
    {[[0, 150, 60], [55, 120, 40], [90, 160, 50], [135, 100, 36], [170, 140, 60], [225, 130, 40], [262, 92, 30], [290, 150, 70], [355, 120, 40], [392, 145, 50], [438, 110, 42]].map(([x, y, w]) => <rect key={x} x={x} y={y} width={w} height={300 - y} className={f('t1')} />)}
    <rect x="20" y="170" width="70" height="100" className={f('t2')} />{grid(30, 182, 4, 6, 8, 9, 7, 6, 'paper')}
    <rect x="100" y="130" width="56" height="140" className={f('ink')} />{grid(108, 142, 3, 8, 9, 10, 7, 6, 't3', (c, r) => (c + r * 2) % 5 === 1)}
    <path d="M192 56 L200 90 H184 Z" className={f('t3')} /><rect x="170" y="90" width="44" height="180" className={f('t3')} />{grid(178, 102, 3, 10, 6, 10, 7, 6, 'paper')}
    <rect x="236" y="136" width="60" height="16" className={f('t2')} /><rect x="226" y="150" width="80" height="120" className={f('t2')} />{grid(236, 162, 5, 6, 8, 10, 7, 6, 'paper')}
    <rect x="318" y="120" width="50" height="150" className={f('brand')} />{grid(326, 132, 3, 8, 8, 9, 7, 6, 'paper')}
    <rect x="380" y="165" width="80" height="105" className={f('t3')} />{grid(390, 176, 5, 5, 8, 9, 6, 7, 'paper', (c, r) => (c * 3 + r) % 7 === 2)}
    <rect y="262" width="480" height="38" className={f('ink')} />{[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => <rect key={i} x={10 + i * 40} y="279" width="20" height="3" className={f('paper')} />)}
    <rect x="58" y="244" width="5" height="18" className={f('t3')} /><circle cx="60" cy="238" r="13" className={f('a2')} /><rect x="198" y="244" width="5" height="18" className={f('t3')} /><circle cx="200" cy="236" r="15" className={f('a2')} />
    <rect x="330" y="236" width="92" height="28" rx="6" className={f('accent')} />{grid(338, 242, 5, 1, 12, 9, 5, 0, 'paper')}<circle cx="348" cy="266" r="6" className={f('ink')} /><circle cx="404" cy="266" r="6" className={f('ink')} />
  </>,
  campus: () => <>
    <ellipse cx="90" cy="60" rx="40" ry="12" className={f('paper')} opacity=".7" /><ellipse cx="400" cy="44" rx="32" ry="10" className={f('paper')} opacity=".7" />
    <rect y="230" width="480" height="70" className={f('a2-soft')} />
    <path d="M206 300 L228 238 H252 L274 300 Z" className={f('t1')} />
    <path d="M240 70 V34" className={s('ink')} strokeWidth={3} /><path d="M240 34 h28 l-7 7 l7 7 h-28 Z" className={f('accent')} />
    <rect x="114" y="134" width="252" height="94" className={f('t1')} />
    <path d="M100 134 L240 70 L380 134 Z" className={f('t2')} /><path d="M132 128 L240 80 L348 128 Z" className={f('t1')} />
    <circle cx="240" cy="108" r="12" className={f('brand')} /><path d="M240 108 V100 M240 108 L246 111" className={s('paper')} strokeWidth={2} strokeLinecap="round" />
    <rect x="104" y="130" width="272" height="10" className={f('t3')} />
    {[130, 164, 198, 270, 304, 338].map((x) => <rect key={x} x={x} y="140" width="12" height="86" className={f('paper')} />)}
    <path d="M224 228 V196 a16 16 0 0 1 32 0 V228 Z" className={f('ink')} />
    <rect x="98" y="226" width="284" height="6" className={f('t2')} /><rect x="88" y="232" width="304" height="6" className={f('t3')} />
    <rect x="48" y="186" width="8" height="48" className={f('t3')} /><circle cx="52" cy="176" r="28" className={f('a2')} />
    <rect x="426" y="180" width="8" height="54" className={f('t3')} /><circle cx="430" cy="166" r="32" className={f('a2')} />
    {person(150, 238, 14, 'brand', 't3', 280)}{person(318, 246, 12, 'ink', 't3', 284)}
  </>,
  clinic: () => <>
    <path d="M26 64 h40 l8 -14 l10 28 l8 -14 h40" className={s('brand')} strokeWidth={3} fill="none" strokeLinejoin="round" opacity=".55" />
    <rect y="240" width="480" height="60" className={f('t1')} /><path d="M214 300 L226 240 H254 L266 300 Z" className={f('t2')} />
    <rect x="120" y="92" width="240" height="148" className={f('paper')} /><rect x="112" y="82" width="256" height="14" rx="3" className={f('t3')} />
    {[140, 182, 266, 308].map((x) => <g key={x}><rect x={x} y="108" width="34" height="28" rx="2" className={f('brand-soft')} /><rect x={x} y="152" width="34" height="28" rx="2" className={f('brand-soft')} /></g>)}
    <rect x="222" y="106" width="36" height="36" rx="8" className={f('accent')} /><rect x="236" y="112" width="8" height="24" rx="1" className={f('paper')} /><rect x="228" y="120" width="24" height="8" rx="1" className={f('paper')} />
    <rect x="204" y="168" width="72" height="10" rx="3" className={f('ink')} /><rect x="220" y="178" width="40" height="62" className={f('brand')} /><rect x="239" y="178" width="2" height="62" className={f('paper')} />
    <rect x="46" y="222" width="54" height="6" rx="2" className={f('ink')} /><rect x="52" y="228" width="4" height="12" className={f('ink')} /><rect x="90" y="228" width="4" height="12" className={f('ink')} /><rect x="46" y="210" width="54" height="4" rx="2" className={f('t3')} />
    <circle cx="410" cy="222" r="22" className={f('a2')} /><circle cx="434" cy="230" r="16" className={f('a2-soft')} /><circle cx="392" cy="232" r="12" className={f('a2-soft')} />
  </>,
  food: () => <>
    <rect width="480" height="300" className={f('t1')} />{[40, 100, 160, 220, 280].map((y) => <path key={y} d={`M0 ${y} H480`} className={s('t2')} strokeWidth={1.5} opacity=".5" />)}
    <rect x="86" y="36" width="308" height="228" rx="16" className={f('brand-soft')} />
    <circle cx="232" cy="150" r="86" className={f('paper')} /><circle cx="232" cy="150" r="72" className={s('t2')} strokeWidth={2} fill="none" />
    <ellipse cx="206" cy="138" rx="36" ry="30" className={f('t1')} /><ellipse cx="200" cy="130" rx="14" ry="8" className={f('paper')} opacity=".7" />
    <circle cx="262" cy="150" r="30" className={f('accent')} /><circle cx="254" cy="142" r="6" className={f('accent-soft')} /><circle cx="270" cy="158" r="5" className={f('accent-soft')} /><circle cx="266" cy="138" r="4" className={f('paper')} opacity=".6" />
    <path d="M210 186 C222 172 240 174 248 186 C238 194 220 194 210 186 Z" className={f('a2')} /><path d="M196 172 C200 160 212 158 220 164 C214 174 204 176 196 172 Z" className={f('a2-soft')} />
    <path d="M176 176 a20 20 0 0 1 34 -8 Z" className={f('brand')} />
    <circle cx="352" cy="84" r="30" className={f('ink')} /><circle cx="352" cy="84" r="23" className={f('brand')} /><circle cx="344" cy="78" r="5" className={f('paper')} opacity=".5" />
    <circle cx="116" cy="82" r="24" className={f('paper')} /><circle cx="116" cy="82" r="17" className={f('accent-soft')} /><path d="M138 78 a8 8 0 0 1 0 12" className={s('paper')} strokeWidth={4} fill="none" />
    <rect x="336" y="140" width="6" height="96" rx="3" className={f('t3')} /><ellipse cx="339" cy="134" rx="10" ry="15" className={f('t3')} />
    <rect x="124" y="140" width="6" height="96" rx="3" className={f('t3')} />{[0, 1, 2].map((i) => <rect key={i} x={118 + i * 7} y="116" width="3.5" height="26" rx="1.5" className={f('t3')} />)}
  </>,
  travel: () => <>
    <circle cx="120" cy="92" r="36" className={f('brand-soft')} />
    <path d="M0 200 L60 150 L110 176 L170 128 L250 190 L320 150 L400 184 L480 150 V200 Z" className={f('t1')} />
    <rect y="198" width="480" height="70" className={f('t2')} />
    {[214, 232, 250].map((y, i) => <path key={y} d={`M${20 + i * 30} ${y} q12 -5 24 0 t24 0 M${220 + i * 40} ${y + 6} q12 -5 24 0 t24 0`} className={s('paper')} strokeWidth={2} fill="none" opacity=".6" />)}
    <path d="M300 198 Q370 158 480 172 V198 Z" className={f('t3')} />
    <path d="M56 152 C130 132 210 108 292 82" className={s('t3')} strokeWidth={3} fill="none" strokeDasharray="8 9" strokeLinecap="round" />
    <g transform="rotate(-16 330 72)"><ellipse cx="330" cy="72" rx="36" ry="6.5" className={f('ink')} /><path d="M322 72 L304 46 H314 L338 72 Z M322 72 L304 98 H314 L338 72 Z M296 72 L288 60 H294 L304 72 Z" className={f('ink')} /></g>
    <rect y="262" width="480" height="38" className={f('t1')} />
    <path d="M120 250 c-14 -18 -22 -30 -22 -42 a22 22 0 0 1 44 0 c0 12 -8 24 -22 42 Z" className={f('brand')} /><circle cx="120" cy="208" r="8" className={f('paper')} />
    <path d="M352 214 v-12 h28 v12" className={s('ink')} strokeWidth={4} fill="none" />
    <rect x="330" y="212" width="72" height="56" rx="8" className={f('accent')} /><rect x="344" y="212" width="6" height="56" className={f('ink')} opacity=".7" /><rect x="382" y="212" width="6" height="56" className={f('ink')} opacity=".7" /><circle cx="366" cy="242" r="8" className={f('paper')} />
    <circle cx="342" cy="272" r="5" className={f('ink')} /><circle cx="390" cy="272" r="5" className={f('ink')} />
  </>,
  abstract: () => <>
    <circle cx="150" cy="150" r="96" className={f('brand')} />
    <rect x="232" y="54" width="120" height="120" className={f('t2')} />
    <path d="M352 174 V54 A120 120 0 0 0 232 174 Z" className={f('brand-soft')} />
    {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M372 ${52 + i * 14} H452`} className={s('t3')} strokeWidth={6} />)}
    <path d="M232 248 a60 60 0 0 1 120 0 Z" className={f('accent')} />
    <path d="M362 248 L416 140 L470 248 Z" className={f('ink')} />
    <rect y="248" width="480" height="5" className={f('ink')} />
    <circle cx="96" cy="272" r="13" className={f('a2')} /><circle cx="130" cy="272" r="13" className={f('paper')} /><circle cx="164" cy="272" r="13" className={f('accent-soft')} />
    <circle cx="150" cy="150" r="40" className={f('paper')} opacity=".22" /><rect x="40" y="36" width="44" height="44" className={f('accent-soft')} />
  </>,
  nature: () => <>
    <circle cx="364" cy="72" r="44" className={f('brand-soft')} opacity=".45" /><circle cx="364" cy="72" r="26" className={f('brand-soft')} />
    <path d="M0 176 L92 92 L150 140 L222 70 L300 150 L362 112 L480 184 V226 H0 Z" className={f('t1')} />
    <path d="M222 70 L240 88 L228 86 L218 96 L206 85 Z M92 92 L106 105 L96 104 L86 112 L78 105 Z" className={f('paper')} />
    <path d="M0 210 Q80 184 160 202 T320 198 T480 206 V230 H0 Z" className={f('t2')} />
    <rect y="226" width="480" height="40" className={f('t1')} />
    <ellipse cx="364" cy="240" rx="36" ry="4" className={f('brand-soft')} opacity=".7" /><ellipse cx="364" cy="250" rx="20" ry="3" className={f('brand-soft')} opacity=".5" />
    {[[60, 236], [170, 246], [250, 238]].map(([x, y]) => <path key={x} d={`M${x} ${y} h40`} className={s('paper')} strokeWidth={2} opacity=".6" />)}
    <path d="M0 264 Q120 254 240 262 T480 260 V300 H0 Z" className={f('t3')} />
    {pine(52, 266, 90)}{pine(84, 268, 64, 'a2-soft')}{pine(420, 264, 96)}{pine(452, 268, 60, 'a2-soft')}
    {[300, 316, 330].map((x, i) => <path key={x} d={`M${x} 266 q${2 + i} -16 ${4 - i * 3} -26`} className={s('t3')} strokeWidth={2} fill="none" />)}
    <path d="M286 52 q6 -6 12 0 q6 -6 12 0 M318 38 q5 -5 10 0 q5 -5 10 0" className={s('ink')} strokeWidth={2} fill="none" strokeLinecap="round" />
  </>,
  devices: () => <>
    <rect y="236" width="480" height="64" className={f('t1')} />
    <rect x="40" y="104" width="110" height="140" rx="12" className={f('ink')} /><rect x="48" y="112" width="94" height="124" rx="6" className={f('paper')} />
    <rect x="48" y="112" width="94" height="14" rx="3" className={f('brand-soft')} />{grid(56, 134, 2, 3, 36, 26, 6, 6, 't1', (c, r) => c === 1 && r === 0)}
    <rect x="150" y="70" width="190" height="132" rx="8" className={f('ink')} /><rect x="158" y="78" width="174" height="116" rx="3" className={f('paper')} />
    <rect x="158" y="78" width="174" height="12" className={f('brand')} /><rect x="170" y="100" width="76" height="9" rx="2" className={f('t2')} /><rect x="170" y="114" width="60" height="6" rx="2" className={f('t1')} /><rect x="170" y="126" width="34" height="12" rx="6" className={f('accent')} />
    <rect x="256" y="98" width="64" height="44" rx="3" className={f('accent-soft')} /><circle cx="276" cy="114" r="7" className={f('paper')} />
    {grid(170, 152, 3, 1, 46, 32, 6, 0, 't1')}
    <path d="M126 202 H364 L352 216 H138 Z" className={f('t3')} /><rect x="222" y="202" width="46" height="4" rx="2" className={f('ink')} />
    <rect x="360" y="122" width="64" height="116" rx="10" className={f('ink')} /><rect x="365" y="130" width="54" height="100" rx="5" className={f('paper')} />
    <circle cx="380" cy="146" r="8" className={f('accent')} /><rect x="392" y="142" width="22" height="4" rx="2" className={f('t2')} /><rect x="392" y="149" width="14" height="3" rx="1.5" className={f('t1')} />
    {grid(371, 162, 1, 3, 42, 10, 0, 6, 't1')}<rect x="371" y="212" width="42" height="10" rx="5" className={f('brand')} />
  </>,
  people: () => <>
    <circle cx="240" cy="176" r="118" className={f('brand-soft')} />
    <rect y="250" width="480" height="50" className={f('t1')} />
    {person(112, 124, 50, 't3', 't2')}{person(180, 98, 56, 'brand', 't3')}{person(250, 112, 52, 'ink', 't2')}{person(320, 92, 56, 'accent', 't3')}{person(388, 128, 48, 'a2', 't2')}
    <rect x="268" y="34" width="76" height="34" rx="12" className={f('paper')} /><path d="M286 66 l-6 14 l18 -12 Z" className={f('paper')} />
    {[288, 306, 324].map((x) => <circle key={x} cx={x} cy="51" r="4" className={f('brand')} />)}
  </>,
  'bd-river': () => <>
    <circle cx="344" cy="120" r="34" className={f('brand-soft')} />
    <path d="M300 54 q6 -6 12 0 q6 -6 12 0 M332 40 q5 -5 10 0 q5 -5 10 0" className={s('ink')} strokeWidth={2} fill="none" strokeLinecap="round" />
    <path d="M0 150 Q120 138 240 148 T480 144 V172 H0 Z" className={f('t2')} />
    <path d="M0 160 Q90 154 180 160 T360 158 T480 160 V172 H0 Z" className={f('a2-soft')} />
    <rect x="140" y="128" width="40" height="22" className={f('t3')} /><path d="M132 130 L160 110 L188 130 Z" className={f('accent')} /><rect x="156" y="136" width="9" height="14" className={f('ink')} />
    {palm(70, 156, 58, -8)}{palm(98, 158, 46, 6)}{palm(420, 154, 62, 10)}
    <rect y="170" width="480" height="130" className={f('t1')} />
    {[[30, 186, 60], [120, 198, 40], [380, 190, 70], [60, 226, 50], [400, 232, 44], [20, 272, 70], [420, 280, 40]].map(([x, y, w]) => <path key={`${x}-${y}`} d={`M${x} ${y} h${w}`} className={s('paper')} strokeWidth={2} strokeLinecap="round" opacity=".7" />)}
    {[0, 1, 2, 3].map((i) => <ellipse key={i} cx="344" cy={180 + i * 10} rx={28 - i * 6} ry="2.5" className={f('brand-soft')} opacity=".7" />)}
    <ellipse cx="240" cy="270" rx="100" ry="6" className={f('ink')} opacity=".16" />
    <path d="M240 132 V246" className={s('ink')} strokeWidth={3} />
    <path d="M243 138 L302 150 L294 220 L243 212 Z" className={f('brand')} /><path d="M243 162 L298 170 M243 188 L296 194" className={s('brand-soft')} strokeWidth={2} />
    <path d="M196 246 V224 Q232 206 268 224 V246 Z" className={f('accent')} />
    <path d="M140 226 Q156 240 180 244 H300 Q324 240 340 226 Q330 258 240 260 Q150 258 140 226 Z" className={f('ink')} />
    <circle cx="318" cy="212" r="6" className={f('ink')} /><path d="M312 242 V222 a6 6 0 0 1 12 0 V242 Z" className={f('ink')} /><path d="M326 214 L344 272" className={s('ink')} strokeWidth={2.5} strokeLinecap="round" />
    <path d="M0 284 Q60 270 130 280 V300 H0 Z" className={f('t3')} />{[16, 30, 44, 92].map((x, i) => <path key={x} d={`M${x} 282 q${2 + i} -14 ${-2 + i} -22`} className={s('a2')} strokeWidth={2} fill="none" />)}
  </>,
};

/** Original, themeable scene art (ENHANCE-ARTUI §4.1). Decorative unless `label` is given. */
export function ScenePlaceholder({ scene, ratio = '16 / 10', fit = 'cover', label, className, style }: ScenePlaceholderProps) {
  const draw = ART[scene] ?? ART.abstract;
  return (
    <svg viewBox="0 0 480 300" preserveAspectRatio={fit === 'contain' ? 'xMidYMid meet' : 'xMidYMid slice'} className={cx('aui-scene', className)} data-scene={scene} style={{ aspectRatio: ratio, ...style }}
      role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} focusable="false">
      <rect width="480" height="300" className={f('sky')} />
      {draw()}
    </svg>
  );
}
