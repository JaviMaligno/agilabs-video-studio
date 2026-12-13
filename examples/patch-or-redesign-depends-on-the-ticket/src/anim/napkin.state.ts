// Timing helpers shared by this video's napkin scenes. Pure (no Remotion or React).
import { clamp01, easeOutCubic, progress } from './steps.ts';

/** Scene seconds of a named mark, or `fallback` when the mark is missing or not finite. */
export const at = (marks: Record<string, number> | undefined, key: string, fallback: number): number => {
  const v = marks?.[key];
  return v !== undefined && Number.isFinite(v) ? v : fallback;
};

/** Eased 0 → 1 over `len` seconds from `start`. */
export const ease = (t: number, start: number, len: number): number => easeOutCubic(progress(t, start, len));

/** Linear 0 → 1 over `len` seconds from `start`. */
export const lin = (t: number, start: number, len: number): number => progress(t, start, len);

/** 1 from `start` for `len` seconds, then back to 0 (each edge `edge` s long). */
export const pulse = (t: number, start: number, len: number, edge = 0.2): number =>
  clamp01(Math.min(progress(t, start, edge), 1 - progress(t, start + len - edge, edge)));

/** A slow breathing value around 1 (for a pulsing "?"), defined at every t. */
export const breathe = (t: number, period = 1.1, depth = 0.08): number => 1 + depth * Math.sin(((Number.isFinite(t) ? t : 0) / period) * Math.PI * 2);

/** Turns of a gear that spins from `start` at `rps` turns a second (0 before). */
export const spinFrom = (t: number, start: number, rps = 0.35): number => (Number.isFinite(t) && t > start ? Math.min(1e6, (t - start) * rps) % 1 : 0);

/** How many pieces of an input of `n` pieces have been read, reading from `start`, `each` s apiece. */
export const readPieces = (t: number, start: number, n: number, each = 0.38): number =>
  Number.isFinite(t) && t > start ? Math.min(n, (t - start) / each) : 0;

/** Cycling phase 0..1 with period `period`, from `start` (0 before), for loops and glows. */
export const cycle = (t: number, start: number, period: number): number =>
  Number.isFinite(t) && t > start ? 0.5 - 0.5 * Math.cos(((((t - start) % period) + period) % period) / period * Math.PI * 2) : 0;
