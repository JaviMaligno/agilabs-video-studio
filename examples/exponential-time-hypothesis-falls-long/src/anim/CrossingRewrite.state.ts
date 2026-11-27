// Pure state of the CrossingRewrite scenes (Claude's route, the eight-square identity).
//   grid  (4 beats) big dots on a 4x4 grid with a faint line between every pair (0); one line
//         highlighted, each end showing its copy as yes/no chips, "must match" (1); the rows merge
//         into bands and the lines inside a row fade ("free"), then, from mid-line ("...columns"), the
//         columns merge and the lines inside a column fade (2); the diagonals light amber and stay lit
//         while the merge switches back to rows: never free (3). A legend on the right builds one
//         item per step; at the very end one rectangle is outlined for the next scene.
//   rect  (7 beats) one rectangle x, y / u, v with its two diagonal checks (0); each corner's
//         shared friends as yes/no chips that turn into bits, 1 for yes and 0 for no (1); a row cut that
//         both diagonals cross: each corner shows its 3-bit string, the x and y strings travel
//         down their cords across the cut one after the other, "3 + 3 = 6 bits" (2); the titles read
//         as one equation, "2 x [x = v] x [y = u] = row piece + column piece" (3); the row piece lit
//         (ties of +-1 along the rows and the four-corner check), one string x xor y crosses the row
//         cut, "3 bits" (4); the column piece lit (ties along the columns, the same four-corner
//         check), one string crosses the column cut, "3 bits" (5); the "+" glows, "only the sum is a
//         count" (6). Illustrative layout of the article's figure 3.
// No Remotion or React here.
import { beatsN, durOr, fin, inOut, pop, progress, sceneTime } from './ease.ts';

export type CrossingMode = 'grid' | 'rect';
export type CrossingRewriteProps = { mode?: CrossingMode };

export type CrossingRewriteState = {
  mode: CrossingMode;
  grid: {
    nodes: number; diagonals: number; rect: number;
    /** All-pairs lines fading in; one line zoomed with its two copies; "must match". */
    lines: number; zoom: number; match: number;
    /** Merge bands: rows, columns (0..1 each). Lines inside a merged band fade ("free"). */
    rows: number; cols: number;
    /** Legend items, one per step. */
    legend: number[];
  };
  rect: { appear: number; cut: number; bits: number; split: number; row: number; col: number; plus: number; note: number;
    /** Bit strings at the corners, and 0..1 travel of the x packet, the y packet, the row and the column packet. */
    strings: number; yesno: number; morph: number; px: number; py: number; prow: number; pcol: number };
};

export function frameState(props: CrossingRewriteProps, t: number, beats: number[], dur: number): CrossingRewriteState {
  const st = sceneTime(fin(t), dur);
  const d = durOr(dur);
  const none = { appear: 0, cut: 0, bits: 0, split: 0, row: 0, col: 0, plus: 0, note: 0, strings: 0, yesno: 0, morph: 0, px: 0, py: 0, prow: 0, pcol: 0 };
  if (props.mode === 'grid') {
    const g = beatsN(beats, 4, d);
    // Scene second at fraction k of line i (the last line runs to the scene end).
    const at = (i: number, k: number) => g[i] + ((i < 3 ? g[i + 1] : d) - g[i]) * k;
    const off = (a: number) => 1 - pop(st, a, 0.5);
    // Rows merge in the first half of line 2, columns in the second half; on line 3 the merge
    // switches back to rows while the diagonals stay lit: whichever way, they cross.
    const rows = Math.max(pop(st, g[2] + 0.3, 0.6) * off(at(2, 0.5)), pop(st, at(3, 0.45), 0.6));
    const cols = pop(st, at(2, 0.5), 0.6) * off(at(3, 0.4));
    return {
      mode: 'grid',
      grid: {
        nodes: pop(st, g[0] - 0.2, 0.6),
        lines: pop(st, g[0] + 0.6, 0.8),
        zoom: pop(st, g[1] + 0.2, 0.5) * off(g[2]),
        match: pop(st, at(1, 0.6), 0.5) * off(g[2]),
        rows,
        cols,
        diagonals: pop(st, g[3] + 0.2, 0.6),
        legend: [
          pop(st, g[0] + 1.2, 0.5),
          pop(st, at(1, 0.5), 0.5),
          pop(st, at(2, 0.25), 0.5),
          pop(st, at(2, 0.62), 0.5),
          pop(st, at(3, 0.6), 0.5),
        ],
        rect: pop(st, d - 1.2, 0.5),
      },
      rect: none,
    };
  }
  const B = beatsN(beats, 7, d);
  // B[1] is the line that turns friends' answers into bits; the rest keep their old order.
  const b = [B[0], B[2], B[3], B[4], B[5], B[6]];
  const yb = B[1];
  const yspan = B[2] - B[1];
  return {
    mode: 'rect',
    grid: { nodes: 0, diagonals: 0, rect: 0, lines: 0, zoom: 0, match: 0, rows: 0, cols: 0, legend: [0, 0, 0, 0, 0] },
    rect: {
      appear: pop(st, b[0] - 0.3, 0.6),
      cut: pop(st, b[1] + 0.3, 0.5),
      // "…they must agree on whether each one comes. Write yes as 1 and no as 0…"
      yesno: pop(st, yb + yspan * 0.15, 0.5),
      morph: pop(st, yb + yspan * 0.6, 0.6),
      strings: pop(st, yb + yspan * 0.6, 0.6),
      px: inOut(progress(st, b[1] + 3.2, 1.4)),
      py: inOut(progress(st, b[1] + 4.4, 1.4)),
      bits: pop(st, b[1] + 6.2, 0.5),
      split: pop(st, b[2] + 0.4, 0.7),
      row: pop(st, b[3] + 0.3, 0.5),
      prow: inOut(progress(st, b[3] + 2.8, 1.6)),
      col: pop(st, b[4] + 0.3, 0.5),
      pcol: inOut(progress(st, b[4] + 1.6, 1.6)),
      plus: pop(st, b[5] + 0.3, 0.5),
      note: pop(st, b[5] + 1.5, 0.5),
    },
  };
}
