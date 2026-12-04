// Beat helpers for the bespoke scenes of this video (pure, no Remotion or React).
import { easeOutCubic, fit, progress } from './steps.ts';

/**
 * Scene second of beat `i` plus `delay`. A missing beat falls 0.6 s after the last known one per
 * missing step, so its step still plays before the scene ends.
 */
export const beatOr = (beats: number[], i: number, delay = 0): number => {
  const b = beats[i];
  if (b !== undefined && Number.isFinite(b)) return b + delay;
  const last = beats.length ? beats[beats.length - 1] : 0;
  return (Number.isFinite(last) ? last : 0) + 0.6 * (i - beats.length + 1) + delay;
};

/** Linear progress of a step of `len` seconds from `start`, fitted to finish by the scene end. */
export const lin = (T: number, start: number, len: number, dur: number): number => progress(T, fit(start, len, dur), len);

/** The same, eased out. */
export const ramp = (T: number, start: number, len: number, dur: number): number => easeOutCubic(lin(T, start, len, dur));

/** A clock for loops (wobbles, floats): scene seconds, held at the scene length from the end on. */
export const clock = (t: number, dur: number): number => {
  const d = Number.isFinite(dur) ? Math.max(0, dur) : 0;
  return Number.isFinite(t) ? Math.min(Math.max(0, t), d) : 0;
};
