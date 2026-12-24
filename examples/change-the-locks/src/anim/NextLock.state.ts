// NextLock: the teaser before the outro. The new steel padlock, centred; the cast robot comes in from
// the side and stops next to it, looking up at it; a bright scratch flashes across the padlock as the voice says "attack"; a
// big question mark on "How close", then the card of the next video. Word times are seconds into
// the line: the draft voice has no word timestamps. Pure state.
import { sceneTime } from './steps.ts';
import { beatOr, clock, lin, ramp } from './beat.ts';

/** The card of the next video, as two lines. */
export const NEXT_CARD = ['next:', 'the chart AI is climbing'] as const;
/** Seconds into the second line where "attack" is said, and into the third where "That is the next video" starts. */
export const ATTACK_AT = 2.28; // Cartesia: "attack" in next-02
export const CARD_AT = 1.76; // Cartesia: "That" in next-03

export type NextLockProps = { robotDelay?: number; attackDelay?: number; questionDelay?: number; cardDelay?: number };

export type NextLockFrame = {
  appear: number;
  /** The grid of dots lighting up. */
  dots: number;
  /** The robot coming in from the side. */
  robot: number;
  /** The scratch being drawn. */
  scratch: number;
  /** A short flash as the scratch appears (0 at rest). */
  flash: number;
  /** The big question mark. */
  question: number;
  /** The card of the next video. */
  card: number;
  /** A slow float of the robot and the question mark, in [-1, 1]. */
  sway: number;
};

export const frameState = (props: NextLockProps, t: number, beats: number[], dur: number): NextLockFrame => {
  const T = sceneTime(t, dur);
  const r = beatOr(beats, 1, props.robotDelay ?? 0);
  const attackAt = beatOr(beats, 1, props.attackDelay ?? ATTACK_AT);
  return {
    appear: ramp(T, 0, 0.4, dur),
    // lit from the scene's first frame, so the stage is never empty
    dots: 0.25 + 0.75 * lin(T, 0, 0.9, dur),
    robot: ramp(T, r, 0.8, dur),
    scratch: lin(T, attackAt, 0.3, dur),
    flash: Math.sin(Math.PI * lin(T, attackAt, 0.6, dur)),
    question: ramp(T, beatOr(beats, 2, props.questionDelay ?? 0.1), 0.4, dur),
    card: ramp(T, beatOr(beats, 2, props.cardDelay ?? CARD_AT), 0.4, dur),
    sway: Math.sin(clock(t, dur) * 2.2),
  };
};
