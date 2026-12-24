// Pure state of the Stack scenes: the pile of papers built on the bet (chapters 2 and 8).
//   built    (1 line) a foundation block "the bet · ETH, 1999"; on "people built on it" sheets of
//            paper start dropping onto it, column by column, until the pile stands; "800+" and
//            its label land on "more than 800".
//   williams (1 line) the same pile; on "Ryan Williams" his name, on "70% chance" a bar grows to
//            70 % (true) and 30 % (false); on "would have put it higher" a marker slides past 70.
//   shelf    (1 line, chapter 8) the pile on its foundation; on "lost its foundation" the block
//            slides out and the pile sags; on "other grounds" two side supports rise and hold the
//            outer columns; on "a new reason to be true" the middle columns hang, dashed.
// Single-line scenes: each step sits at a fraction of the line (`at`). No Remotion or React here.
import { clamp01, durOr, easeOutCubic, fin, pop, progress, sceneTime } from './ease.ts';
import { beatAt } from './steps.ts';

export type StackMode = 'built' | 'williams' | 'shelf';
export type StackProps = { mode?: StackMode };

export const COLS = 5;
export const ROWS = 16;
/** Columns that end up on the side supports in the shelf scene. */
export const HELD = [0, 4];

export type StackState = {
  mode: StackMode;
  foundation: number;
  /** Per sheet (column-major, round-robin order), 0..1 drop progress. */
  sheets: number[];
  count: number;
  name: number;
  bar: number;
  higher: number;
  /** shelf: foundation sliding out, pile sag, supports rising, middle columns hanging. */
  pull: number;
  sag: number;
  supports: number;
  hang: number;
};

/** Seconds of the line from its start (beat 0) to its estimated end. */
const span = (b0: number, d: number) => Math.max(1, d - 0.9 - b0);

export function frameState(props: StackProps, t: number, beats: number[], dur: number): StackState {
  const st = sceneTime(fin(t), dur);
  const d = durOr(dur);
  const b0 = beatAt(beats, 0);
  const L = span(b0, d);
  const at = (f: number) => b0 + f * L;
  const n = COLS * ROWS;
  const full = Array.from({ length: n }, () => 1);
  const base: StackState = {
    mode: props.mode ?? 'built',
    foundation: 1,
    sheets: full,
    count: 1,
    name: 0,
    bar: 0,
    higher: 0,
    pull: 0,
    sag: 0,
    supports: 0,
    hang: 0,
  };
  if (props.mode === 'williams') {
    return {
      ...base,
      mode: 'williams',
      name: pop(st, at(0.1), 0.5),
      // "…gave it a 70% chance of being true."
      bar: easeOutCubic(progress(st, at(0.5), 1.2)),
      higher: easeOutCubic(progress(st, at(0.7), 1.0)),
    };
  }
  if (props.mode === 'shelf') {
    const pull = easeOutCubic(progress(st, at(0.3), 1.0));
    const supports = easeOutCubic(progress(st, at(0.6), 0.9));
    return {
      ...base,
      mode: 'shelf',
      foundation: 1 - pull,
      pull,
      // The whole pile sinks as the block leaves; the supports lift the outer columns back.
      sag: pull,
      supports,
      hang: easeOutCubic(progress(st, at(0.78), 1.0)),
    };
  }
  // built: "And people built on it." starts the drops; they run to near the line's end.
  const start = at(0.12);
  const end = at(0.9);
  const step = (end - start) / n;
  return {
    ...base,
    mode: 'built',
    foundation: pop(st, b0 - 0.2, 0.5),
    sheets: Array.from({ length: n }, (_, k) => clamp01(progress(st, start + k * step, 0.45))),
    // "…found more than 800 papers…"
    count: pop(st, at(0.5), 0.5),
  };
}

/** Sheet k sits in column k % COLS, row floor(k / COLS) (round-robin, so the pile rises evenly). */
export const sheetCell = (k: number): { col: number; row: number } => ({ col: k % COLS, row: Math.floor(k / COLS) });
