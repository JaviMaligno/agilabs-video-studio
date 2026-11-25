// Small helpers shared by this video's frame states. No Remotion or React here.
import { beatAt, clamp01, easeOutCubic, progress, sceneTime } from './steps.ts';

export { beatAt, clamp01, easeOutCubic, progress, sceneTime };

export const fin = (x: number, d = 0): number => (Number.isFinite(x) ? x : d);
export const durOr = (dur: number, d = 8): number => (Number.isFinite(dur) && dur > 0 ? dur : d);

/** Beat i, or `d` when that beat is missing. */
export const beatOr = (beats: number[], i: number, d: number): number => {
  const b = beats[i];
  return b !== undefined && Number.isFinite(b) ? b : d;
};

/** Beats 0..n-1, missing ones spread evenly over the scene after the last known one. */
export const beatsN = (beats: number[], n: number, dur: number): number[] => {
  const d = durOr(dur);
  const out: number[] = [];
  let prev = beatAt(beats, 0);
  out.push(prev);
  for (let i = 1; i < n; i++) {
    const step = Math.max(0.3, (d - prev) / (n - i + 1));
    prev = beatOr(beats, i, prev + step);
    out.push(prev);
  }
  return out;
};

/** Eased appearance starting at `at`. */
export const pop = (st: number, at: number, len = 0.5): number => easeOutCubic(progress(st, at, len));

export const inOut = (p: number): number => {
  const q = clamp01(p);
  return q < 0.5 ? 4 * q * q * q : 1 - (-2 * q + 2) ** 3 / 2;
};

export const lerp = (a: number, b: number, k: number): number => a + (b - a) * clamp01(k);
