// Pure state of the CrossingRewrite scenes (Claude's route, the eight-square identity).
//   grid  (4 beats) big dots on a 4x4 grid with a faint line between every pair (0); one line
//         highlighted, each end showing its copy as yes/no chips, "must match" (1); the rows merge
//         into bands and the lines inside a row fade ("free"), then, on "Merge the columns" (~82 % of the line), the
//         columns merge and the lines inside a column fade (2); the diagonals light amber and stay lit
//         while the merge switches back to rows: never free (3). A legend on the right builds one
//         item per step. (The rectangle is introduced by the next scene, on "Take one rectangle".)
//   rect  (7 beats) one rectangle x, y / u, v: its four sides, faint, and its two diagonal checks,
//         drawn large in the middle of the stage (0); each corner's shared friends as yes/no chips
//         that turn into bits on "Write yes as 1", then "x = v" on "must match v" and "y = u" on
//         "must match u" (1); a row cut that both diagonals cross: the x and y strings travel down
//         their cords across the cut, "3 + 3 = 6 bits" (2); the rectangle slides left, the titles read
//         as one equation, "2 x [x = v] x [y = u] = row piece + column piece" (3); the row piece lit
//         (ties of +-1 along the rows and the four-corner check), one string crosses the row cut on
//         "Merge rows", "3 bits" on "only those three bits cross" (4); the column piece the same way
//         (5); the "+" glows, "only the sum is a count" (6). Illustrative layout of the article's
//         figure 3.
//   shrink (1 beat) "11/12 of the crossing bits" chip (start); the 4x4 grid with its rows merged
//         (level 1); on "does it all again, one level down" the merged pieces regroup into a smaller
//         grid (level 2); on "and again" a third, smaller still (level 3); on "as long as the dinner
//         is big enough", "each level needs a much bigger dinner".
// Word moments are fractions of where the word sits in the line's text (Kokoro has no timestamps).
// No Remotion or React here.
import { beatsN, durOr, fin, inOut, pop, progress, sceneTime } from './ease.ts';

export type CrossingMode = 'grid' | 'rect' | 'shrink';
export type CrossingRewriteProps = { mode?: CrossingMode };

export type CrossingRewriteState = {
  mode: CrossingMode;
  grid: {
    nodes: number; diagonals: number; rect: number;
    /** All-pairs lines fading in; one line zoomed with its two copies; "must match". */
    lines: number; zoom: number; match: number;
    /** Merge bands: rows, columns (0..1 each). Lines inside a merged band are free (they fade). */
    rows: number; cols: number;
    /** Legend items, one per step. */
    legend: number[];
  };
  rect: { appear: number; cut: number; bits: number; split: number; row: number; col: number; plus: number; note: number;
    /** Bit strings at the corners, and 0..1 travel of the x packet, the y packet, the row and the column packet. */
    strings: number; yesno: number; morph: number; px: number; py: number; prow: number; pcol: number;
    /** The rectangle's four sides; the title halves "x = v" and "y = u"; the "3 bits" of each piece. */
    sides: number; xv: number; yu: number; rowBits: number; colBits: number };
  shrink: { chip: number; levels: number[]; merge: number[]; arrows: number[]; bigger: number };
};

const LINE_GAP = 0.35;
const TAIL = 1.6;

export function frameState(props: CrossingRewriteProps, t: number, beats: number[], dur: number): CrossingRewriteState {
  const st = sceneTime(fin(t), dur);
  const d = durOr(dur);
  const noneRect = { appear: 0, cut: 0, bits: 0, split: 0, row: 0, col: 0, plus: 0, note: 0, strings: 0, yesno: 0, morph: 0, px: 0, py: 0, prow: 0, pcol: 0, sides: 0, xv: 0, yu: 0, rowBits: 0, colBits: 0 };
  const noneGrid = { nodes: 0, diagonals: 0, rect: 0, lines: 0, zoom: 0, match: 0, rows: 0, cols: 0, legend: [0, 0, 0, 0, 0] };
  const noneShrink = { chip: 0, levels: [0, 0, 0], merge: [0, 0, 0], arrows: [0, 0], bigger: 0 };
  if (props.mode === 'grid') {
    const g = beatsN(beats, 4, d);
    // Scene second at fraction k of line i (the last line runs to the scene end).
    const at = (i: number, k: number) => g[i] + ((i < 3 ? g[i + 1] : d) - g[i]) * k;
    const off = (a: number) => 1 - pop(st, a, 0.5);
    // Rows merge in the first half of line 2, columns in the second half; on line 3 the merge
    // switches back to rows while the diagonals stay lit: whichever way, they cross.
    const rows = Math.max(pop(st, g[2] + 0.3, 0.6) * off(at(2, 0.82)), pop(st, at(3, 0.45), 0.6));
    const cols = pop(st, at(2, 0.82), 0.6) * off(at(3, 0.4));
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
          pop(st, at(2, 0.84), 0.5),
          pop(st, at(3, 0.6), 0.5),
        ],
        // No rectangle here: "Take one rectangle" is the next scene's first line.
        rect: 0,
      },
      rect: noneRect,
      shrink: noneShrink,
    };
  }
  if (props.mode === 'shrink') {
    const [b0] = beatsN(beats, 1, d);
    const end = Math.max(b0 + 1, d - TAIL);
    const at = (k: number) => b0 + (end - b0) * k;
    // "Eleven twelfths of the crossing bits. Then the algorithm does it all again, one level down, on
    // the merged pieces, and again, as long as the dinner is big enough."
    return {
      mode: 'shrink',
      grid: noneGrid,
      rect: noneRect,
      shrink: {
        chip: pop(st, b0 - 0.2, 0.5),
        levels: [pop(st, b0 - 0.3, 0.6), pop(st, at(0.47), 0.6), pop(st, at(0.71), 0.6)],
        merge: [pop(st, at(0.2), 0.6), pop(st, at(0.61), 0.6), pop(st, at(0.76), 0.5)],
        arrows: [pop(st, at(0.38), 0.5), pop(st, at(0.69), 0.5)],
        bigger: pop(st, at(0.78), 0.6),
      },
    };
  }
  const B = beatsN(beats, 7, d);
  // Scene second at fraction k of line i, measured to the line's end (next line's start less the gap).
  const at = (i: number, k: number) => B[i] + Math.max(0.5, (i < 6 ? B[i + 1] - LINE_GAP : d - TAIL) - B[i]) * k;
  // B[1] is the line that turns friends' answers into bits; the rest keep their old order.
  const b = [B[0], B[2], B[3], B[4], B[5], B[6]];
  return {
    mode: 'rect',
    grid: noneGrid,
    rect: {
      appear: pop(st, b[0] - 0.3, 0.6),
      sides: pop(st, b[0] + 0.4, 0.6),
      cut: pop(st, b[1] + 0.3, 0.5),
      // "…three at a time…" chips; "Write yes as 1 and no as 0" turns them into bits.
      yesno: pop(st, at(1, 0.08), 0.5),
      morph: pop(st, at(1, 0.36), 0.6),
      strings: pop(st, at(1, 0.4), 0.6),
      xv: pop(st, at(1, 0.63), 0.5),
      yu: pop(st, at(1, 0.94), 0.5),
      px: inOut(progress(st, b[1] + 3.2, 1.4)),
      py: inOut(progress(st, b[1] + 4.4, 1.4)),
      bits: pop(st, b[1] + 6.2, 0.5),
      split: inOut(progress(st, b[2] + 0.4, 0.9)),
      row: pop(st, b[3] + 0.3, 0.5),
      // "Merge rows, and only those three bits cross."
      prow: inOut(progress(st, at(4, 0.78), 1.4)),
      rowBits: pop(st, at(4, 0.86), 0.5),
      col: pop(st, b[4] + 0.3, 0.5),
      // "Merge columns, and only those three bits cross."
      pcol: inOut(progress(st, at(5, 0.64), 1.4)),
      colBits: pop(st, at(5, 0.78), 0.5),
      plus: pop(st, b[5] + 0.3, 0.5),
      note: pop(st, b[5] + 1.5, 0.5),
    },
    shrink: noneShrink,
  };
}
