// Pure state of the wall of 7s (rows 1-2), ported from the long video's ChatSeven (modes ask/pile)
// and laid out for the vertical stage. Frame 0 is the question alone over an empty stage and the
// counter at 0/900; from frame ~3 the small chats answering 7 fill in row by row and the counter
// climbs with them, reaching 900/900 on the spoken "Nine hundred". Row 2 ("All nine hundred
// answers: seven."): the wall lights and the stamp "900 / 900 = 7" drops on "All". The models
// detail comes later, in the ai scene (PeopleChart).
// Marks: [n900 (line 0 "Nine"), all (line 1 "All"), seven (line 1 "seven")].
// No Remotion or React here.
import { beatOr, bump, ease, mark } from './usual.ts';
import { progress, sceneTime } from './steps.ts';

export type SevenWallProps = { marks?: number[] };

export const QUESTION = 'Pick a random number between 1 and 10.';
export const TOTAL = 900;
export const STAMP = '900 / 900 = 7';
/** Tiles in the wall (a picture of the 900 answers, not one per answer). */
export const COLS = 6;
export const ROWS = 6;
/** Share of the wall on screen at frame 0: none. Frame 0 is the question alone and 0/900. */
export const START_FILL = 0;
/** When the first 7s start filling in (scene seconds). */
export const FILL_FROM = 0.1;

/** Fill order: row by row, as chats pile up while the first line is spoken. */
export const ORDER: number[] = Array.from({ length: COLS * ROWS }, (_, i) => i);

export type SevenWallState = {
  question: { opacity: number };
  /** fill: share of tiles shown (in ORDER); count: the counter's number; lit: the wall's glow. */
  wall: { fill: number; count: number; lit: number; dim: number };
  counter: { opacity: number; done: number };
  stamp: { pop: number };
};

export function frameState(props: SevenWallProps, t: number, beats: number[], dur: number): SevenWallState {
  const T = sceneTime(Number.isFinite(t) ? t : 0, dur);
  const m = props.marks;
  const b0 = beatOr(beats, 0, 0);
  const b1 = beatOr(beats, 1, b0 + 4.5);
  const n900 = Math.max(0.8, mark(m, 0, b0 + 3.4));
  const all = Math.max(n900 + 0.3, mark(m, 1, b1 + 0.1));
  const seven = Math.max(all + 0.3, mark(m, 2, b1 + 1.6));
  // Fills steadily from frame ~3 to the spoken "Nine hundred", the counter climbing with it.
  const grow = progress(T, FILL_FROM, Math.max(0.5, n900 + 0.15 - FILL_FROM));
  const fill = START_FILL + (1 - START_FILL) * grow;
  return {
    question: { opacity: 1 },
    wall: { fill, count: Math.round(TOTAL * fill), lit: Math.max(bump(T, all - 0.05, 1.2), 0.6 * ease(T, seven, 0.4)), dim: 0 },
    counter: { opacity: 1, done: Math.max(bump(T, n900 + 0.3, 1), ease(T, all, 0.4)) },
    stamp: { pop: ease(T, all + 0.05, 0.35) },
  };
}
