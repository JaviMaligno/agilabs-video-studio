// Board: the chalk-on-slate stage of chapter 1 and the board overlays of chapter 6 (script v0.3,
// rows 7-15, 51, 54, 56). Pure numbers and strings (no Remotion or React), checked by
// test/board.test.ts. Format-free: the state says how far each element has drawn in (0..1); the
// drawing (Board.tsx) decides where it sits in each format.
//
// Each mode is a list of cues. A cue is `[line, f, u]`:
// - when the scene has at least the mode's designed number of lines (LINES), the element starts
//   at fraction `f` of narration line `line` (from its beat to the next beat, or to the end of
//   the speech for the last line);
// - with fewer beats it starts at fraction `u` of the whole narration (first beat to scene end
//   minus 0.8 s), so a scene split differently still reveals in order and finishes by the end.
// At `t >= dur` every element is 1 (the finished picture). Elements carried over from an earlier
// scene of the same picture (prize lock, grid right/done) are 1 from frame 0.
import { clamp01, easeOutCubic, fit, progress, sceneTime } from './steps.ts';
import { FPS, SCENE_TRANSITION } from '../timing.ts';

export type BoardMode = 'newton' | 'continuum' | 'uses' | 'leray' | 'smooth' | 'prize' | 'grid' | 'griddone' | 'residual' | 'bubbles';

export type BoardProps = {
  mode: BoardMode;
  /** prize: the medal goes behind glass with a padlock (row 15). */
  lock?: boolean;
  /** grid: 'left' builds the frame and the left column (row 13), 'right' the right column and the crowd (row 14), 'all' both (default). */
  part?: 'left' | 'right' | 'all';
  /** Drawn over another component (row 51 on VortexCore): no slate background, a slate panel on the right half only. */
  overlay?: boolean;
};

type Cue = [line: number, f: number, u: number];
type Plan = {
  lines: number;
  cues: Record<string, Cue>;
  /** Elements already on the board at frame 0. */
  carried?: string[];
  /**
   * Elements of an earlier picture that the scene just before did not show: they chalk back in once
   * the cross-fade from that scene is over (REJOIN_AT), so they never sit on its labels.
   */
  rejoin?: string[];
  /** Seconds each element takes to draw in. */
  len?: Record<string, number>;
};

/** Scene second the `rejoin` elements start: the end of the cross-fade into the scene. */
export const REJOIN_AT = SCENE_TRANSITION / FPS;
const REJOIN_LEN = 0.5;

/** Grid elements, by the part of the grid they belong to. */
const GRID_LEFT = ['frame', 'hLeft', 'rowOpen', 'rowBox'];
const GRID_RIGHT = ['hRight', 'split', 'fillOpen', 'fillBox', 'crowd', 'bubble'];
const GRID_DONE = ['stillOpen', 'bubbleOut', 'tickOpen', 'tickBox', 'turn'];

/** Shifts cues designed for a 2-line scene onto lines `l0`.. of a longer scene, `u` into [u0, u1]. */
const shift = (cues: Record<string, Cue>, l0: number, u0: number, u1: number): Record<string, Cue> =>
  Object.fromEntries(Object.entries(cues).map(([k, [l, f, u]]) => [k, [l + l0, f, u0 + u * (u1 - u0)] as Cue]));

const GRID_LEFT_CUES: Record<string, Cue> = {
  frame: [0, 0.1, 0.04],
  hLeft: [1, 0.22, 0.45],
  rowOpen: [1, 0.68, 0.76],
  rowBox: [1, 0.86, 0.9],
};
const GRID_RIGHT_CUES: Record<string, Cue> = {
  hRight: [0, 0.1, 0.05],
  split: [0, 0.45, 0.22],
  fillOpen: [0, 0.62, 0.3],
  fillBox: [0, 0.84, 0.4],
  crowd: [1, 0.05, 0.55],
  bubble: [1, 0.55, 0.78],
};

export const PLANS: Record<string, Plan> = {
  // Row 7: "The equations are called Navier–Stokes." / "They're Newton's second law, force equals
  // mass times acceleration, applied to a fluid." The name is chalked as line 1 starts, so the
  // board is never empty while it is spoken.
  newton: {
    lines: 2,
    cues: { name: [0, 0, 0], fma: [0, 0.55, 0.22], hiF: [1, 0.3, 0.55], hiM: [1, 0.45, 0.64], hiA: [1, 0.6, 0.73], parcel: [1, 0.78, 0.84], arrow: [1, 0.86, 0.9] },
    len: { fma: 1.1 },
  },
  // Row 8: one line. Arrows sweep in, a lens zooms (more arrows), a deeper lens (still arrows),
  // one point lights as "just a speed and a direction".
  continuum: { lines: 1, cues: { field: [0, 0, 0], lens1: [0, 0.3, 0.3], lens2: [0, 0.52, 0.52], point: [0, 0.78, 0.78] }, len: { field: 1.6, lens1: 0.8, lens2: 0.8 } },
  // Row 9: one line, an icon per use.
  uses: { lines: 1, cues: { field: [0, 0, 0], wing: [0, 0.2, 0.2], cloud: [0, 0.48, 0.48], artery: [0, 0.72, 0.72] }, len: { wing: 1.0, cloud: 1.0, artery: 1.0, field: 1.2 } },
  // Row 10: one line.
  leray: { lines: 1, cues: { field: [0, 0, 0], leray: [0, 0.14, 0.14], qmark: [0, 0.45, 0.45], surge: [0, 0.72, 0.72] }, len: { leray: 1.0, surge: 1.4 } },
  // Row 11: one line. Smooth curve and its lens; the kinked one, its lens and the cross; the
  // smooth lens zooms again on "however closely you look".
  smooth: {
    lines: 1,
    cues: { curve: [0, 0, 0], lensS: [0, 0.1, 0.1], kink: [0, 0.28, 0.28], lensK: [0, 0.38, 0.38], cross: [0, 0.5, 0.5], deeper: [0, 0.8, 0.8] },
    len: { curve: 1.0, kink: 0.9, cross: 0.5, deeper: 1.0 },
  },
  // Row 12: one line.
  prize: { lines: 1, cues: { year: [0, 0.03, 0.03], clay: [0, 0.18, 0.18], medal: [0, 0.45, 0.45] } },
  // Row 15: "So, does someone get the million dollars?" / "Not yet. Maybe never. Hold on to that."
  // It follows the grid: the grid leaves first (the cross-fade shows an empty board), then the
  // medal, "2000" and the Institute come back.
  prizelock: {
    lines: 2,
    rejoin: ['medal', 'year', 'clay'],
    cues: { glint: [0, 0.55, 0.25], glass: [1, 0.04, 0.45], padlock: [1, 0.3, 0.68] },
    len: { glint: 1.2, glass: 0.8 },
  },
  // Row 13: "There are four ways to win." / "Two of them: prove ... in open space or in a box."
  gridleft: { lines: 2, cues: GRID_LEFT_CUES, len: { frame: 1.2 } },
  // Row 14: "The other two: show one that breaks ... in a box." / "Most people expected ... never break it."
  gridright: { lines: 2, carried: GRID_LEFT, cues: GRID_RIGHT_CUES },
  // Rows 13-14 as one scene of four lines.
  gridall: { lines: 4, cues: { ...shift(GRID_LEFT_CUES, 0, 0, 0.45), ...shift(GRID_RIGHT_CUES, 2, 0.5, 1) }, len: { frame: 1.2 } },
  // Row 56: one line. Left column "still open", the bubble is wiped, the right column ticks
  // "done · Sep 2026", the crowd turns round.
  griddone: {
    lines: 1,
    carried: [...GRID_LEFT, ...GRID_RIGHT],
    cues: { stillOpen: [0, 0.06, 0.06], bubbleOut: [0, 0.3, 0.3], tickOpen: [0, 0.52, 0.52], tickBox: [0, 0.62, 0.62], turn: [0, 0.82, 0.82] },
  },
  // Row 51: "Here's the honest part." / "Pick any flow you like, and you can define the push as
  // whatever is needed to make the equations hold." / "On its own, that would be cheating."
  residual: {
    lines: 3,
    cues: { scale: [0, 0.1, 0.03], flow: [1, 0.1, 0.25], tip: [1, 0.2, 0.32], weight: [1, 0.62, 0.55], balance: [1, 0.78, 0.63], label: [1, 0.7, 0.6], cheat: [2, 0.35, 0.85] },
    len: { tip: 0.9, weight: 0.7, balance: 1.1 },
  },
  // Row 54: "So some mathematicians call it a solution to the problem as written." / "Others, a
  // loophole in how it was written." / "Both are right."
  bubbles: { lines: 3, cues: { pair: [0, 0, 0], solution: [0, 0.5, 0.25], loophole: [1, 0.3, 0.6], tickSolution: [2, 0.1, 0.82], tickLoophole: [2, 0.45, 0.9] } },
};

/** The plan a set of props plays. */
export const planKey = (p: BoardProps): string => {
  if (p.mode === 'prize') return p.lock ? 'prizelock' : 'prize';
  if (p.mode === 'grid') return p.part === 'left' ? 'gridleft' : p.part === 'right' ? 'gridright' : 'gridall';
  return PLANS[p.mode] ? p.mode : 'newton';
};

/** Narration lines a mode is designed for (pass that many lines to sync every element to its words). */
export const linesFor = (p: BoardProps): number => PLANS[planKey(p)].lines;

/** Every element a plan can show (carried ones included), in a stable order. */
export const elementsOf = (key: string): string[] => {
  const pl = PLANS[key];
  return [...(pl.carried ?? []), ...(pl.rejoin ?? []), ...Object.keys(pl.cues)];
};

const DEFAULT_LEN = 0.6;

/** Start time of a cue in scene seconds (before `fit`). */
export const cueTime = (cue: Cue, lines: number, beats: number[], dur: number): number => {
  const d = Number.isFinite(dur) && dur > 0 ? dur : 1;
  const bs: number[] = [];
  for (const b of beats) {
    if (!Number.isFinite(b)) break;
    bs.push(Math.max(0, bs.length ? Math.max(b, bs[bs.length - 1]) : b));
  }
  const b0 = bs[0] ?? 0;
  const end = Math.max(b0 + 0.5, d - 0.8);
  const [line, f, u] = cue;
  if (bs.length >= lines && lines > 0) {
    const s = bs[line];
    const e = line + 1 < bs.length ? bs[line + 1] : Math.max(end, s + 0.5);
    return s + clamp01(f) * Math.max(0.3, e - s);
  }
  return b0 + clamp01(u) * (end - b0);
};

export type BoardState = {
  /** Scene seconds, clamped to [0, dur], for ambient motion. */
  T: number;
  plan: string;
  /** Draw-in progress of every element of the plan, 0..1. */
  el: Record<string, number>;
};

export function frameState(p: BoardProps, time: number, beats: number[], dur: number): BoardState {
  const key = planKey(p);
  const pl = PLANS[key];
  const d = Number.isFinite(dur) && dur > 0 ? dur : 1;
  const t = sceneTime(Number.isFinite(time) ? time : 0, dur);
  const el: Record<string, number> = {};
  for (const k of pl.carried ?? []) el[k] = 1;
  for (const k of pl.rejoin ?? []) el[k] = easeOutCubic(progress(t, fit(REJOIN_AT, REJOIN_LEN, d), REJOIN_LEN));
  for (const [k, cue] of Object.entries(pl.cues)) {
    const len = pl.len?.[k] ?? DEFAULT_LEN;
    el[k] = easeOutCubic(progress(t, fit(cueTime(cue, pl.lines, beats, d), len, d), len));
  }
  return { T: Number.isFinite(time) ? Math.max(0, Math.min(time, d)) : 0, plan: key, el };
}

/** Element `k` of a state, 0 when the plan has no such element (lets the drawing ask any plan for any part). */
export const get = (s: BoardState, k: string): number => s.el[k] ?? 0;

export { GRID_LEFT, GRID_RIGHT, GRID_DONE };
