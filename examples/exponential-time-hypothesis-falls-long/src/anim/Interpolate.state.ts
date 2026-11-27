// Pure state of the Interpolate scenes (OpenAI's route, the article's figure 5).
//   curve (4 beats) axes and the curve H(T) draw (0); the point H(0) "the count: hard here" (1);
//         the easy points T = 1…Q light with their tangent marks (2); the arrow back to H(0),
//         "exact" (3).
//   swaps (5 beats) two groups trading members, the groupings the blends must reach (0); a swap of
//         a and b: the sum stays (+1), the difference flips (-1) (1); dots over "parts flipped"
//         zigzagging +1, -1, +1… and a smooth curve that misses them (2); a wiggly high-degree curve
//         that hits every dot, "high degree = more readings", then a bell curve under the dots, "like
//         coin tosses" (3); a window in the middle where the curve follows the zigzag exactly, the
//         tails "paid separately", "exact" (4). Left half: groups and the swap; right half: the plot.
// No Remotion or React here.
import { beatsN, clamp01, durOr, fin, pop, progress, sceneTime } from './ease.ts';

export type InterpolateMode = 'curve' | 'swaps';
export type InterpolateProps = { mode?: InterpolateMode };

export const EASY = 5;

export type InterpolateState = {
  mode: InterpolateMode;
  draw: number;
  h0: number;
  easy: number[];
  back: number;
  swap: { appear: number; turn: number; signs: number };
  bell: { appear: number; window: number; tails: number };
  /** swaps: the two groups and their members hopping (hop is a 0..1 phase), the parity plot. */
  groups: { appear: number; hop: number };
  zig: { appear: number; dots: number; label: number; tryCurve: number; wiggle: number; degree: number; fit: number; exact: number };
};

export function frameState(props: InterpolateProps, t: number, beats: number[], dur: number): InterpolateState {
  const st = sceneTime(fin(t), dur);
  const d = durOr(dur);
  const idle = { appear: 0, turn: 0, signs: 0 };
  const noZig = { appear: 0, dots: 0, label: 0, tryCurve: 0, wiggle: 0, degree: 0, fit: 0, exact: 0 };
  if (props.mode === 'swaps') {
    const b = beatsN(beats, 5, d);
    // Scene second at fraction k of line i (the last line runs to the scene end).
    const at = (i: number, k: number) => b[i] + ((i < 4 ? b[i + 1] : d) - b[i]) * k;
    // Members hop between the groups during line 0, in a loop of 2.4 s, then settle.
    const hopT = st - (b[0] + 1.0);
    const hop = hopT <= 0 || st > b[1] ? 0 : (hopT % 2.4) / 2.4;
    const wiggleOff = 1 - pop(st, at(3, 0.55), 0.5);
    return {
      mode: 'swaps',
      draw: 0,
      h0: 0,
      easy: Array.from({ length: EASY }, () => 0),
      back: 0,
      groups: { appear: pop(st, b[0] - 0.2, 0.5), hop: clamp01(hop) },
      // "A swap hides a sign: swap two things, and their sum stays put while their difference flips."
      swap: { appear: pop(st, b[1] - 0.1, 0.5), turn: clamp01(progress(st, at(1, 0.3), 1.2)), signs: pop(st, at(1, 0.55), 0.5) },
      zig: {
        appear: pop(st, b[2] - 0.1, 0.5),
        dots: clamp01(progress(st, b[2] + 0.4, 2.0)),
        label: pop(st, at(2, 0.4), 0.5),
        // "…a second polynomial … that copies that zigzag": a smooth try that misses the dots.
        tryCurve: pop(st, at(2, 0.75), 0.6) * (1 - pop(st, b[4] + 0.4, 0.6)),
        // "A polynomial that zigzags everywhere needs a high degree…"
        wiggle: pop(st, b[3] + 0.3, 0.5) * wiggleOff,
        degree: pop(st, at(3, 0.25), 0.5) * wiggleOff,
        fit: clamp01(progress(st, b[4] + 0.4, 1.2)),
        exact: pop(st, at(4, 0.8), 0.5),
      },
      // "…like counting heads in many coin tosses: it almost always lands near the middle."
      bell: { appear: pop(st, at(3, 0.6), 0.6), window: pop(st, b[4] + 0.3, 0.6), tails: pop(st, at(4, 0.4), 0.5) },
    };
  }
  const b = beatsN(beats, 4, d);
  return {
    mode: 'curve',
    draw: clamp01(progress(st, b[0], 1.4)),
    h0: pop(st, b[1] + 1.2, 0.5),
    easy: Array.from({ length: EASY }, (_, i) => pop(st, b[2] + 0.8 + i * 0.35, 0.35)),
    // "…Exactly, not approximately." closes the line: the label lands with it.
    back: clamp01(progress(st, Math.max(b[3] + 1, d - 2.8), 1.0)),
    swap: idle,
    bell: { appear: 0, window: 0, tails: 0 },
    groups: { appear: 0, hop: 0 },
    zig: noZig,
  };
}
