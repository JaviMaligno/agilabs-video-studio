// Pure state of the wall of 7s (rows 1-2), ported from the long video's ChatSeven (modes ask/pile)
// and laid out for the vertical stage. Frame 0 already shows the question and a third of the wall
// (small chats answering 7) with the counter running; the wall and the counter reach 900/900 on the
// spoken "Nine hundred". Row 2: nine model chips (5 Claude, 4 GPT) pop in on "Nine models", the wall
// lights on "All" and the stamp "900 / 900 = 7" drops on "seven".
// Marks: [n900 (line 0 "Nine"), models (line 1 "Nine"), all (line 1 "All"), seven (line 1 "seven")].
// No Remotion or React here.
import { beatOr, bump, ease, mark } from './usual.ts';
import { progress, sceneTime } from './steps.ts';

export type SevenWallProps = { marks?: number[] };

export const QUESTION = 'Pick a random number between 1 and 10.';
export const TOTAL = 900;
/** The nine models, as the article counts them: five Claude and four GPT, 100 times each. */
export const MODELS = ['Claude', 'Claude', 'Claude', 'Claude', 'Claude', 'GPT', 'GPT', 'GPT', 'GPT'] as const;
export const EACH_NOTE = '5 Claude + 4 GPT models, 100 times each';
export const STAMP = '900 / 900 = 7';
/** Tiles in the wall (a picture of the 900 answers, not one per answer). */
export const COLS = 6;
export const ROWS = 6;
/** Share of the wall already on screen at frame 0, so the first frame is the wall of 7s. */
export const START_FILL = 18 / (COLS * ROWS);

/** Fill order: row by row, as chats pile up; frame 0 shows the top half already full. */
export const ORDER: number[] = Array.from({ length: COLS * ROWS }, (_, i) => i);

export type SevenWallState = {
  question: { opacity: number };
  /** fill: share of tiles shown (in ORDER); count: the counter's number; lit: the wall's glow. */
  wall: { fill: number; count: number; lit: number; dim: number };
  counter: { opacity: number; done: number };
  chips: { pop: number }[];
  note: { opacity: number };
  stamp: { pop: number };
};

export function frameState(props: SevenWallProps, t: number, beats: number[], dur: number): SevenWallState {
  const T = sceneTime(Number.isFinite(t) ? t : 0, dur);
  const m = props.marks;
  const b0 = beatOr(beats, 0, 0);
  const b1 = beatOr(beats, 1, b0 + 4.5);
  const n900 = Math.max(0.8, mark(m, 0, b0 + 3.4));
  const models = Math.max(n900 + 0.3, mark(m, 1, b1));
  const all = Math.max(models + 0.8, mark(m, 2, b1 + 2.6));
  const seven = Math.max(all + 0.3, mark(m, 3, b1 + 4));
  const grow = progress(T, 0, n900 + 0.4);
  const fill = START_FILL + (1 - START_FILL) * grow;
  // The chips sit over the middle of the wall; it dims under them so they read.
  const chipsIn = ease(T, models - 0.1, 0.4);
  return {
    question: { opacity: 1 },
    wall: { fill, count: Math.round(TOTAL * fill), lit: Math.max(bump(T, all - 0.05, 1.2), 0.6 * ease(T, seven, 0.4)), dim: 0.6 * chipsIn * (1 - ease(T, seven - 0.15, 0.3)) },
    counter: { opacity: 1, done: Math.max(bump(T, n900 + 0.3, 1), ease(T, all, 0.4)) },
    chips: MODELS.map((_, i) => ({ pop: ease(T, models - 0.1 + i * 0.12, 0.35) * (1 - ease(T, seven - 0.15, 0.3)) })),
    note: { opacity: ease(T, models + 1.1, 0.4) },
    stamp: { pop: ease(T, seven - 0.05, 0.35) },
  };
}
