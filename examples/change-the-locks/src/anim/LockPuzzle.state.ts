// LockPuzzle: inside a big padlock, 61 × 53 = 3233 is typed fast (teal); then the reverse row
// flips in, 3233 = ? × ?, and stays stuck (amber). Pure state.
import { sceneTime } from './steps.ts';
import { beatOr, clock, lin, ramp } from './beat.ts';

export const EASY = '61 × 53';
export const RESULT = '= 3233';
export const HARD = '3233 = ? × ?';

export type LockPuzzleProps = { typeDelay?: number; flipDelay?: number };

export type LockPuzzleFrame = {
  appear: number;
  /** The padlock growing from where the scene before left it (0) to the full puzzle (1). */
  grow: number;
  /** The dark panel inside the lock. */
  screen: number;
  /** Characters of "61 × 53" on screen. */
  typed: number;
  /** "= 3233" and the tick. */
  result: number;
  /** The reverse row flipping in. */
  flip: number;
  /** Label under the reverse row ("hard") and its spinner. */
  stuck: number;
  /** Wobble of the two question marks, degrees. */
  wobble: number;
  /** Spinner angle, degrees. */
  spin: number;
};

export const frameState = (props: LockPuzzleProps, t: number, beats: number[], dur: number): LockPuzzleFrame => {
  const T = sceneTime(t, dur);
  const typeAt = beatOr(beats, 1, props.typeDelay ?? 0.1);
  const flipAt = beatOr(beats, 2, props.flipDelay ?? 0.2);
  const flip = ramp(T, flipAt, 0.55, dur);
  const stuck = ramp(T, flipAt + 0.7, 0.4, dur);
  const c = clock(t, dur);
  return {
    appear: ramp(T, 0, 0.45, dur),
    grow: ramp(T, 0.36, 0.6, dur),
    screen: ramp(T, beatOr(beats, 0, 0.65), 0.5, dur),
    typed: Math.round(EASY.length * lin(T, typeAt, 0.45, dur)),
    result: ramp(T, typeAt + 0.55, 0.25, dur),
    flip,
    stuck,
    wobble: flip * 9 * Math.sin(c * 5),
    spin: (c * 220) % 360,
  };
};
