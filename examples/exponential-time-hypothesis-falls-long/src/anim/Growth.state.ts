// Pure state of the Growth scene (chapter 8, "P vs NP is untouched").
//   3 beats: "P vs NP: untouched" (0); the n² curve draws, then the exponential cⁿ of the bet
//   shoots off the top (1); a note on which problems the speed-up reaches (2).
// The curves are illustrative shapes, not measured data. No Remotion or React here.
import { beatsN, durOr, fin, pop, progress, sceneTime } from './ease.ts';

export type GrowthProps = Record<string, never>;

/** Curve heights (1 = top of the plot) for x in [0, 1]: n² and the bet's cⁿ. */
export const CURVES = {
  poly: (x: number) => 0.28 * x * x,
  expo: (x: number) => 0.004 * (Math.exp(8 * x) - 1),
};

export type GrowthState = { title: number; poly: number; expo: number; note: number };

export function frameState(_props: GrowthProps, t: number, beats: number[], dur: number): GrowthState {
  const st = sceneTime(fin(t), dur);
  const d = durOr(dur);
  const b = beatsN(beats, 3, d);
  const span = b[2] - b[1];
  return {
    title: pop(st, b[0], 0.5),
    poly: Math.min(1, progress(st, b[1] + 0.4, 1.6)),
    // "…far gentler than anything here": the exponential comes after n².
    expo: Math.min(1, progress(st, b[1] + span * 0.5, 1.4)),
    note: pop(st, b[2] + 0.3, 0.5),
  };
}
