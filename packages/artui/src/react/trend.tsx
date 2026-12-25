'use client';
// Internal drawing parts shared by the charts and the number tiles. Not exported from the package index.
import { useId } from 'react';

/** A CSS name from React's useId (":r1:" → "r1"). */
export const cssId = (id: string) => id.replace(/[^a-zA-Z0-9_-]/g, '');
const pc = (n: number) => +(n * 100).toFixed(2);

/**
 * The travelling dot. The line is wiped in from the left at a steady pace (`.aui-wipe`), and these keyframes walk a
 * dot through the points at the same pace, so dot and line arrive together. Points are fractions of the drawing
 * (0…1 on both axes). Without motion the dot rests on the last point.
 */
export function TravelDot({ points, color }: { points: [number, number][]; color?: string }) {
  const name = 'aui-tr-' + cssId(useId());
  if (!points.length) return null;
  const frames = points.map(([x, y]) => `${pc(x)}%{translate:${pc(x)}% ${pc(y)}%}`);
  if (points[0][0] > 0) frames.unshift(`0%{translate:${pc(points[0][0])}% ${pc(points[0][1])}%}`);
  const [lx, ly] = points[points.length - 1];
  return (
    <>
      <style>{`@keyframes ${name}{${frames.join('')}}`}</style>
      {/* the lane clips the moved box: translated by up to its own width, it made a phone page scroll sideways */}
      <span className="aui-travel-lane" aria-hidden="true"><span className="aui-travel" style={{ animationName: name, translate: `${pc(lx)}% ${pc(ly)}%`, ['--c' as any]: color }}><i /></span></span>
    </>
  );
}

const W = 1000, H = 300, TOP = 0.16;
/**
 * The edge-to-edge line of a number tile: the main line over a fill that fades out, and an optional thinner line for
 * the period before. It stretches to any box (no measuring, so it is right before JavaScript runs).
 */
export function TrendLine({ values, previous, className }: { values: number[]; previous?: number[]; className?: string }) {
  const gid = 'aui-tg' + cssId(useId());
  const all = values.concat(previous ?? []);
  if (values.length < 2) return null;
  const lo = Math.min(...all), hi = Math.max(...all);
  const x = (i: number, n: number) => (i / Math.max(1, n - 1)) * W;
  const y = (v: number) => (TOP + (1 - (v - lo) / (hi - lo || 1)) * (1 - TOP - 0.06)) * H;
  const line = (vs: number[]) => vs.map((v, i) => `${+x(i, vs.length).toFixed(1)},${+y(v).toFixed(1)}`).join(' ');
  const main = line(values);
  return (
    <div className={className} aria-hidden="true">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" width="100%" height="100%" className="aui-trend aui-wipe">
        <defs><linearGradient id={gid} x1="0" y1="0" x2="0" y2="1"><stop offset="0" className="aui-trend__stop" style={{ stopOpacity: 0.4 }} /><stop offset="1" className="aui-trend__stop" style={{ stopOpacity: 0.03 }} /></linearGradient></defs>
        <polygon points={`0,${H} ${main} ${W},${H}`} fill={`url(#${gid})`} />
        {previous && previous.length > 1 && <polyline points={line(previous)} className="aui-trend__prev" />}
        <polyline points={main} className="aui-trend__line" />
      </svg>
      <TravelDot points={values.map((v, i) => [x(i, values.length) / W, y(v) / H])} />
    </div>
  );
}
