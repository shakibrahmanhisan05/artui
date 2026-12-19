import type { MotionIntensity, MotionPersonality } from '../theme/types';

/** Duration slots (ms). Components pick the slot that matches their purpose, never a raw number. */
export interface Durations { press: number; micro: number; control: number; menu: number; dialog: number; spatial: number; exit: number }
export interface Spring { stiffness: number; damping: number }
export interface Personality { durations: Durations; ease: string; enter: string; exit: string; spring: Spring; distance: number; stagger: number; scaleFrom: number; description: string }

/** Eight personalities, tuned inside the timing ranges from the brief (press 70–160, micro 100–220, control 160–280, menu 160–300, dialog 200–380, spatial 250–500). */
export const PERSONALITIES: Record<MotionPersonality, Personality> = {
  calm: { durations: { press: 120, micro: 180, control: 240, menu: 260, dialog: 320, spatial: 440, exit: 180 }, ease: 'cubic-bezier(.25,.1,.25,1)', enter: 'cubic-bezier(.2,.7,.3,1)', exit: 'cubic-bezier(.4,0,1,1)', spring: { stiffness: 140, damping: 22 }, distance: 6, stagger: 30, scaleFrom: 0.98, description: 'Unhurried, no overshoot, soft decelerations.' },
  precise: { durations: { press: 80, micro: 120, control: 170, menu: 180, dialog: 220, spatial: 300, exit: 120 }, ease: 'cubic-bezier(.2,0,0,1)', enter: 'cubic-bezier(.05,.7,.1,1)', exit: 'cubic-bezier(.3,0,.8,.15)', spring: { stiffness: 420, damping: 42 }, distance: 4, stagger: 18, scaleFrom: 0.985, description: 'Short, crisp, critically damped — nothing wobbles.' },
  playful: { durations: { press: 110, micro: 160, control: 240, menu: 240, dialog: 300, spatial: 420, exit: 160 }, ease: 'cubic-bezier(.3,.8,.3,1)', enter: 'cubic-bezier(.2,.9,.3,1.15)', exit: 'cubic-bezier(.5,0,.75,0)', spring: { stiffness: 260, damping: 13 }, distance: 10, stagger: 40, scaleFrom: 0.94, description: 'Visible overshoot on travel and selection; bouncy but brief.' },
  energetic: { durations: { press: 70, micro: 110, control: 180, menu: 190, dialog: 240, spatial: 320, exit: 120 }, ease: 'cubic-bezier(.2,.9,.2,1)', enter: 'cubic-bezier(.1,.9,.2,1.06)', exit: 'cubic-bezier(.6,0,.9,.2)', spring: { stiffness: 380, damping: 20 }, distance: 12, stagger: 22, scaleFrom: 0.96, description: 'Fast attack, small overshoot, decisive exits.' },
  luxurious: { durations: { press: 140, micro: 220, control: 280, menu: 300, dialog: 380, spatial: 500, exit: 220 }, ease: 'cubic-bezier(.45,0,.15,1)', enter: 'cubic-bezier(.3,0,.1,1)', exit: 'cubic-bezier(.5,0,.8,.3)', spring: { stiffness: 120, damping: 24 }, distance: 8, stagger: 45, scaleFrom: 0.99, description: 'Slow, symmetric eases; opacity leads, distance stays small.' },
  mechanical: { durations: { press: 70, micro: 100, control: 160, menu: 160, dialog: 200, spatial: 260, exit: 100 }, ease: 'cubic-bezier(.7,0,.25,1)', enter: 'cubic-bezier(.75,0,.2,1)', exit: 'cubic-bezier(.7,0,1,.5)', spring: { stiffness: 600, damping: 50 }, distance: 6, stagger: 0, scaleFrom: 1, description: 'Snaps between states with a hard ease, no scale, no stagger.' },
  organic: { durations: { press: 120, micro: 200, control: 270, menu: 290, dialog: 350, spatial: 480, exit: 200 }, ease: 'cubic-bezier(.3,.6,.3,1)', enter: 'cubic-bezier(.2,.8,.25,1.03)', exit: 'cubic-bezier(.45,0,.6,.4)', spring: { stiffness: 170, damping: 15 }, distance: 8, stagger: 35, scaleFrom: 0.97, description: 'Soft springs with gentle overshoot, growing from the origin.' },
  editorial: { durations: { press: 100, micro: 160, control: 220, menu: 240, dialog: 300, spatial: 400, exit: 160 }, ease: 'cubic-bezier(.33,0,0,1)', enter: 'cubic-bezier(.2,0,0,1)', exit: 'cubic-bezier(.4,0,1,1)', spring: { stiffness: 220, damping: 30 }, distance: 3, stagger: 25, scaleFrom: 1, description: 'Fade-led; tiny distances; lines draw rather than objects fly.' },
};

const INTENSITY: Record<MotionIntensity, { distance: number; overshoot: number }> = {
  subtle: { distance: 0.6, overshoot: 0.6 },
  standard: { distance: 1, overshoot: 1 },
  expressive: { distance: 1.4, overshoot: 1.25 },
};

/** Sample a mass-1 spring (0 → 1) into a CSS `linear()` easing so CSS transitions can carry spring character. */
export function springEasing({ stiffness, damping }: Spring, points = 32): { css: string; settleMs: number } {
  const dt = 1 / 1000;
  let x = 1, v = 0, t = 0;
  const samples: number[] = [0];
  // find settle time first
  const traj: number[] = [];
  while (t < 2) {
    v += (-stiffness * x - damping * v) * dt;
    x += v * dt;
    t += dt;
    traj.push(1 - x);
    if (Math.abs(x) < 0.001 && Math.abs(v) < 0.01) break;
  }
  for (let i = 1; i < points; i++) samples.push(traj[Math.floor((i / points) * (traj.length - 1))]);
  samples.push(1);
  return { css: `linear(${samples.map((s) => +s.toFixed(4)).join(', ')})`, settleMs: Math.round(t * 1000) };
}

export interface ResolvedMotion { durations: Durations; ease: string; enter: string; exit: string; spring: string; distance: number; stagger: number; scaleFrom: number }
export function resolveMotion(p: MotionPersonality, intensity: MotionIntensity = 'standard', durationScale = 1): ResolvedMotion {
  const base = PERSONALITIES[p];
  const k = INTENSITY[intensity];
  const scale = Math.min(2, Math.max(0.5, durationScale));
  const durations = Object.fromEntries(Object.entries(base.durations).map(([key, v]) => [key, Math.round(v * scale)])) as unknown as Durations;
  const damping = base.spring.damping / k.overshoot;
  return {
    durations,
    ease: base.ease,
    enter: base.enter,
    exit: base.exit,
    spring: springEasing({ stiffness: base.spring.stiffness, damping }).css,
    distance: +(base.distance * k.distance).toFixed(1),
    stagger: base.stagger,
    scaleFrom: 1 - (1 - base.scaleFrom) * k.distance,
  };
}
