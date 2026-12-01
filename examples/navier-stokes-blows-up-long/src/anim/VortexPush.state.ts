// Chapter 6 opener (script rows 50-53): VortexCore's `push` scene with row 51's Board overlay
// (`residual`: the "equations" scale and "the push = the leftover") on top of it while row 51's
// three lines play. Pure timing of the overlay; the vortex itself is VortexCore's frameState.
import { clamp01 } from './steps.ts';

export type VortexPushProps = {
  /** Beat indices of the scene that carry the overlay (row 51's lines), in order. */
  overlayBeats?: number[];
};

/** Default: row 50 is line 0, row 51 lines 1-3, row 52 from line 4. */
export const OVERLAY_BEATS = [1, 2, 3];
const FADE = 0.4;

/**
 * The overlay's own clock: its beats (shifted to start at 0), its length (until the line after
 * the last overlay line starts), and its opacity at scene second `t`.
 */
export function overlayState(props: VortexPushProps, t: number, beats: number[], dur: number) {
  const idx = props.overlayBeats?.length ? props.overlayBeats : OVERLAY_BEATS;
  const fin = (x: number, d: number) => (Number.isFinite(x) ? x : d);
  const D = Number.isFinite(dur) && dur > 0 ? dur : 1;
  const first = Math.min(D, Math.max(0, fin(beats[idx[0]], 0)));
  const next = beats[idx[idx.length - 1] + 1];
  const end = Math.min(D, Math.max(first + 0.5, fin(next, D) - 0.1));
  const T = fin(t, 0);
  const opacity = clamp01(Math.min((T - first + 0.2) / FADE, (end - T) / FADE));
  const local = idx.map((i) => Math.max(0, fin(beats[i], first) - first));
  return { opacity, t: Math.min(Math.max(0, T - first), end - first), beats: local, dur: end - first };
}
