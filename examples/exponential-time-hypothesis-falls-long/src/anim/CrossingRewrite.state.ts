// Pure state of the CrossingRewrite scenes (Claude's route, the eight-square identity).
//   grid  (1 beat) big nodes on a 4x4 grid; straight links faint, the diagonal ones light up.
//   rect  (6 beats) one rectangle x, y / u, v with its two diagonal checks (0); a row cut that
//         both diagonals cross: each corner shows its 3-bit string, the x and y strings travel
//         down their cords across the cut one after the other, "3 + 3 = 6 bits" (1); "= row choice + column choice" (2); the row
//         choice lit, one string x⊕y crosses the row cut, "3 bits" (3); the column choice lit, one
//         string crosses the column cut, "3 bits if columns merged" (4); the
//         "+" glows, "only the sum is a count" (5). Illustrative layout of the article's figure 3.
// No Remotion or React here.
import { beatsN, durOr, fin, inOut, pop, progress, sceneTime } from './ease.ts';

export type CrossingMode = 'grid' | 'rect';
export type CrossingRewriteProps = { mode?: CrossingMode };

export type CrossingRewriteState = {
  mode: CrossingMode;
  grid: { nodes: number; diagonals: number; rect: number };
  rect: { appear: number; cut: number; bits: number; split: number; row: number; col: number; plus: number; note: number;
    /** Bit strings at the corners, and 0..1 travel of the x packet, the y packet, the row and the column packet. */
    strings: number; px: number; py: number; prow: number; pcol: number };
};

export function frameState(props: CrossingRewriteProps, t: number, beats: number[], dur: number): CrossingRewriteState {
  const st = sceneTime(fin(t), dur);
  const d = durOr(dur);
  const none = { appear: 0, cut: 0, bits: 0, split: 0, row: 0, col: 0, plus: 0, note: 0, strings: 0, px: 0, py: 0, prow: 0, pcol: 0 };
  if (props.mode === 'grid') {
    const [b0] = beatsN(beats, 1, d);
    return { mode: 'grid', grid: { nodes: pop(st, b0 - 0.2, 0.6), diagonals: pop(st, b0 + d * 0.55, 0.6), rect: pop(st, d - 1.2, 0.5) }, rect: none };
  }
  const b = beatsN(beats, 6, d);
  return {
    mode: 'rect',
    grid: { nodes: 0, diagonals: 0, rect: 0 },
    rect: {
      appear: pop(st, b[0] - 0.3, 0.6),
      cut: pop(st, b[1] + 0.3, 0.5),
      strings: pop(st, b[0] + 1.0, 0.5),
      px: inOut(progress(st, b[1] + 2.2, 1.4)),
      py: inOut(progress(st, b[1] + 3.4, 1.4)),
      bits: pop(st, b[1] + 4.8, 0.5),
      split: pop(st, b[2] + 0.4, 0.7),
      row: pop(st, b[3] + 0.3, 0.5),
      prow: inOut(progress(st, b[3] + 0.6, 1.4)),
      col: pop(st, b[4] + 0.3, 0.5),
      pcol: inOut(progress(st, b[4] + 0.6, 1.4)),
      plus: pop(st, b[5] + 0.3, 0.5),
      note: pop(st, b[5] + 1.5, 0.5),
    },
  };
}
