// Pure state of the YouTube end-screen tail (script row 65), copied from the long videos
// (how-ai-learns-long ShopRecipe 'endtail', navier-stokes-blows-up-long VortexCore 'endtail';
// plugin rule, PR #32). It opens on the last picture of the close (the kitchen board with the
// glow on the decisive squares, row 64) and holds it while "More at javieraguilar.ai" is spoken;
// then, for the last END_TAIL seconds (no narration), the board dims and slides out of the
// end-screen boxes to the middle left, the author's avatar comes up on the left pointing at the
// free upper right (YouTube's next-video box, x 1000-1720, y 120-525, and the subscribe circle at
// 1360, 690), and the site and credits rise in a low band.
// No Remotion or React here.
import { progress, easeOutCubic, sceneTime } from './steps.ts';

/** Seconds of the silent end-screen tail at the end of the scene. */
export const END_TAIL = 18;

export type EndScreenProps = {
  /** Credit rows in the low band (two short rows). */
  credits?: string[];
  /** Length of the silent tail in seconds (default END_TAIL). */
  tail?: number;
};

export type EndScreenState = {
  /** The board's glow on the decisive squares (the close's picture), 1 from frame 0. */
  glow: number;
  /** The picture dimming, 0..1. */
  dim: number;
  /** The board sliding to the middle left, out of the end-screen boxes, 0..1. */
  slide: number;
  /** The pointing avatar rising, 0..1. */
  avatar: number;
  /** The low band with the site and credits, 0..1. */
  band: number;
};

export const DEFAULT_CREDITS = ['It Passed Every Test. It Still Lost. · from my own experiments', 'Every source and paper is linked in the description'];

export function frameState(props: EndScreenProps, t: number, _beats: number[], dur: number): EndScreenState {
  const T = sceneTime(Number.isFinite(t) ? t : 0, dur);
  const tailLen = props?.tail !== undefined && Number.isFinite(props.tail) && props.tail > 0 ? props.tail : END_TAIL;
  const D = Number.isFinite(dur) && dur > 0 ? dur : tailLen;
  const start = Math.max(0, D - tailLen);
  return {
    glow: 1,
    dim: easeOutCubic(progress(T, start + 0.4, 1.0)),
    slide: easeOutCubic(progress(T, start + 0.4, 1.2)),
    avatar: easeOutCubic(progress(T, start + 0.7, 0.7)),
    band: easeOutCubic(progress(T, start + 0.9, 0.6)),
  };
}
