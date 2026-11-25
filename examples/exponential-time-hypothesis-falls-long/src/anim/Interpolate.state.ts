// Pure state of the Interpolate scenes (OpenAI's route, the article's figure 5).
//   curve (4 beats) axes and the curve H(T) draw (0); the point H(0) "the count: hard here" (1);
//         the easy points T = 1…Q light with their tangent marks (2); the arrow back to H(0),
//         "exact" (3).
//   swaps (2 beats) a swap of two things: the sum stays (+1), the difference flips (−1) (0); a
//         bell curve with the window where the polynomial copies the flips, the tails "paid
//         separately" (1).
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
};

export function frameState(props: InterpolateProps, t: number, beats: number[], dur: number): InterpolateState {
  const st = sceneTime(fin(t), dur);
  const d = durOr(dur);
  const idle = { appear: 0, turn: 0, signs: 0 };
  if (props.mode === 'swaps') {
    const b = beatsN(beats, 2, d);
    return {
      mode: 'swaps',
      draw: 0,
      h0: 0,
      easy: Array.from({ length: EASY }, () => 0),
      back: 0,
      swap: { appear: pop(st, b[0] - 0.2, 0.5), turn: clamp01(progress(st, b[0] + 2.2, 1.2)), signs: pop(st, b[0] + 3.6, 0.5) },
      bell: { appear: pop(st, b[1], 0.6), window: pop(st, b[1] + 2.0, 0.6), tails: pop(st, b[1] + 4.0, 0.5) },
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
  };
}
