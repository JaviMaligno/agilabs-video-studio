// Verdict: scene 10. The two padlocks side by side carry the scene: the new one with its one
// scratch, the old one tagged 1994. The real joint statement only passes by as a reminder, and
// "stop waiting" takes its place. Pure state.
import { clamp01, sceneTime } from './steps.ts';
import { beatOr, clock, lin, ramp } from './beat.ts';

export type VerdictProps = { postDelay?: number; postHold?: number };

/** Seconds the post stays fully on screen. */
export const POST_HOLD = 1.5;

export type VerdictFrame = {
  /** Both padlocks settle in; they are on screen from frame 0. */
  settle: number;
  /** The post, small: in, held about POST_HOLD seconds, out. 0..1. */
  post: number;
  /** The eight names of the post, highlighted, 0..1. */
  highlight: number;
  /** "STOP WAITING". */
  stop: number;
  /** "Move to the new locks": a pulse of the new padlock (0 at rest). */
  move: number;
  scratchLabel: number;
  wayIn: number;
  /** "Still beats": the halo around the new padlock. */
  tick: number;
};

export const frameState = (props: VerdictProps, t: number, beats: number[], dur: number): VerdictFrame => {
  const T = sceneTime(t, dur);
  const b = (i: number, delay = 0) => beatOr(beats, i, delay);
  const postAt = b(0, props.postDelay ?? 0.5);
  const hold = props.postHold ?? POST_HOLD;
  const gone = ramp(T, postAt + 0.3 + hold, 0.3, dur);
  return {
    settle: ramp(T, 0, 0.4, dur),
    post: ramp(T, postAt, 0.3, dur) * (1 - gone),
    highlight: lin(T, postAt + 0.4, 0.7, dur),
    stop: ramp(T, b(1, 0.05), 0.35, dur),
    move: Math.sin(Math.PI * clamp01((clock(t, dur) - b(1, 1.1)) / 0.7)),
    scratchLabel: ramp(T, b(2, 0.3), 0.35, dur),
    wayIn: ramp(T, b(2, 2.0), 0.35, dur), // on "a lock with a known way in"
    tick: ramp(T, b(2, 0.8), 0.4, dur),
  };
};
