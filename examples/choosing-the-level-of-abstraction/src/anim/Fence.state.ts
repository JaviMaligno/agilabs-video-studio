import { clamp01, easeInOutCubic, easeOutCubic, progress } from './steps.ts';

export type FenceProps = { marksAt?: Record<string, number> };

/** Pinhole camera over flat ground: horizon line, focal length and camera height. */
export const HORIZON = 600;
const F = 900;
const CAM = 2.2;
/** Board size, in ground units. */
const WIDTH = 0.25;
export const TALL = 1.15;

export type Post = { x: number; y: number; k: number };
/** k = pixels per ground unit at that depth. */
const project = (X: number, Z: number): Post => ({ x: 540 + (F * X) / Z, y: HORIZON + (F * CAM) / Z, k: F / Z });

// Where the fence goes, as [screen x, depth]: across, away to the right, and winding to the horizon.
const WAY: [number, number][] = [
  [150, 3.16], [480, 3.18], [800, 3.5], [975, 4.6], [1000, 6.4], [860, 8.4], [500, 9.6], [170, 11.4], [80, 14.5],
  [240, 18.5], [600, 21.5], [900, 26], [960, 33], [740, 42], [470, 52], [400, 68], [520, 95], [600, 140], [560, 260],
];

const spline = (a: number, b: number, c: number, d: number, t: number) =>
  0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);

/** The posts between boards, evenly spaced on the ground (wider apart where they are under a few pixels). */
export const POSTS: Post[] = (() => {
  const ground = WAY.map(([x, Z]) => [((x - 540) * Z) / F, Z]);
  const at = (i: number) => ground[Math.min(ground.length - 1, Math.max(0, i))];
  const out: Post[] = [];
  let [px, pz] = ground[0];
  out.push(project(px, pz));
  for (let i = 0; i < ground.length - 1; i++) {
    for (let j = 1; j <= 600; j++) {
      const t = j / 600;
      const X = spline(at(i - 1)[0], at(i)[0], at(i + 1)[0], at(i + 2)[0], t);
      const Z = spline(at(i - 1)[1], at(i)[1], at(i + 1)[1], at(i + 2)[1], t);
      if (Math.hypot(X - px, Z - pz) >= WIDTH * Math.max(1, Z / 22)) {
        out.push(project(X, Z));
        [px, pz] = [X, Z];
      }
    }
  }
  return out;
})();
export const BOARDS = POSTS.length - 1;

/** Everything that moves, from the scene time and the spoken marks: plain numbers only. */
export function frameState(p: FenceProps, time: number, beats: number[], dur: number) {
  const raw = Number.isFinite(time) ? Math.max(0, time) : 0;
  const clock = Number.isFinite(dur) ? Math.min(raw, dur) : raw;
  const starts: number[] = [];
  for (let i = 0; i < 5; i++) {
    const b = beats[i];
    starts.push(b !== undefined && Number.isFinite(b) ? b : i === 0 ? 0 : starts[i - 1] + 3);
  }
  const m = (name: string, d: number) => {
    const v = p.marksAt?.[name];
    return v !== undefined && Number.isFinite(v) ? v : d;
  };
  const on = (name: string, d: number, len = 0.35) => easeOutCubic(progress(clock, m(name, d), len));

  // Close on the three boards, then the whole fence.
  const near = 1 - easeInOutCubic(progress(clock, starts[1] - 0.1, Math.max(1.7, starts[2] - starts[1] - 0.6)));
  // The wave of paint: from the fourth board to the horizon, between "asked" and "hours".
  const from = m('asked', starts[3] + 1.8);
  const wave = easeInOutCubic(progress(clock, from, Math.max(1, m('hours', from + 2.6) - from)));
  // Frame 0 finds the second board half painted.
  const painted = (i: number) =>
    i === 0 ? 1 : i === 1 ? clamp01(0.5 + clock / 0.7) : i === 2 ? progress(clock, 0.55, 0.75) : clamp01(wave * (BOARDS - 3) - (i - 3));
  return { clock, starts, near, wave, painted, front: 3 + wave * (BOARDS - 3), m, on };
}
