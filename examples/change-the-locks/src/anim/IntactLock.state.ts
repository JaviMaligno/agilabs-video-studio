// IntactLock: an intact brass padlock, the stamp "NOTHING BROKEN", then a question mark and a
// gold coin that rolls in next to it. Pure state.
import { sceneTime } from './steps.ts';
import { beatOr, clock, ramp } from './beat.ts';

export type IntactLockProps = { stampDelay?: number; coinDelay?: number };

export type IntactLockFrame = {
  appear: number;
  /** Stamp slam, 0..1. */
  stamp: number;
  /** The lock steps aside for the coin, 0..1. */
  shift: number;
  /** The "?" over the lock. */
  question: number;
  /** Coin roll, 0 (off stage) .. 1 (in place). */
  roll: number;
  /** Coin label. */
  label: number;
  /** Small sway of the "?" in degrees. */
  sway: number;
};

export const frameState = (props: IntactLockProps, t: number, beats: number[], dur: number): IntactLockFrame => {
  const T = sceneTime(t, dur);
  const coinAt = beatOr(beats, 1, props.coinDelay ?? 2.0);
  const question = ramp(T, beatOr(beats, 1, 0.15), 0.35, dur);
  return {
    appear: ramp(T, 0, 0.4, dur),
    stamp: ramp(T, beatOr(beats, 0, props.stampDelay ?? 0.5), 0.28, dur),
    shift: ramp(T, beatOr(beats, 1, 0), 0.6, dur),
    question,
    roll: ramp(T, coinAt, 0.9, dur),
    label: ramp(T, coinAt + 0.6, 0.35, dur),
    sway: question * 7 * Math.sin(clock(t, dur) * 3.2),
  };
};

