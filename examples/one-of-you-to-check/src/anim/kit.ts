// Pure timing helpers shared by this reel's bespoke scenes (no Remotion or React).
// Word-tied events come in as `marksAt` (scene seconds of a spoken word, resolved by Video.tsx from
// `marks` in the scene props); each state falls back to a beat-based guess when a mark is missing.
import { clamp01, easeOutCubic, progress, sceneTime } from './steps.ts';

export type MarksAt = Record<string, number> | undefined;

export const cl = clamp01;

/** Scene time as the states read it (finished from the scene end on). */
export const sceneT = (t: number, dur: number): number => sceneTime(Number.isFinite(t) ? t : 0, dur);

/** Linear progress of an event of `len` s starting at `start`. */
export const lin = (T: number, start: number, len: number): number => progress(T, start, len);

/** Eased (out-cubic) progress of an event. */
export const ease = (T: number, start: number, len: number): number => easeOutCubic(progress(T, start, len));

/** Smooth-step progress (eases in and out), for walks and camera moves. */
export const smooth = (T: number, start: number, len: number): number => {
  const p = progress(T, start, len);
  return p * p * (3 - 2 * p);
};

/** The scene second of mark `name`, or `fallback` when it is missing or not finite. */
export const mark = (m: MarksAt, name: string, fallback: number): number => {
  const v = m?.[name];
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback;
};

/** Beat `i`, or `fallback` when there is no such beat. */
export const beatOr = (beats: number[], i: number, fallback: number): number => {
  const b = beats[i];
  return typeof b === 'number' && Number.isFinite(b) ? b : fallback;
};

/** Linear interpolation. */
export const mix = (a: number, b: number, p: number): number => a + (b - a) * cl(p);
