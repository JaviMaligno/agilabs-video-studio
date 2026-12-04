// NightRobot: the mathematicians asleep at their desk; a small robot keeps working through the
// night, a card shows what it closed, and the next sheet is a question mark. Pure state.
import { sceneTime } from './steps.ts';
import { beatOr, clock, ramp } from './beat.ts';

export type NightRobotProps = { robotDelay?: number; cardDelay?: number; nextDelay?: number };

export type NightRobotFrame = {
  appear: number;
  /** Loop phase of the floating z's, 0..1. */
  doze: number;
  robot: number;
  /** Card and its three lines. */
  card: number;
  lines: number[];
  /** The next sheet with its question mark. */
  next: number;
  sway: number;
};

export const frameState = (props: NightRobotProps, t: number, beats: number[], dur: number): NightRobotFrame => {
  const T = sceneTime(t, dur);
  const robotAt = beatOr(beats, 1, props.robotDelay ?? 0.1);
  const cardAt = beatOr(beats, 1, props.cardDelay ?? 1.5);
  const next = ramp(T, beatOr(beats, 2, props.nextDelay ?? 0.6), 0.45, dur);
  const c = clock(t, dur);
  return {
    appear: ramp(T, 0, 0.45, dur),
    doze: (c * 0.35) % 1,
    robot: ramp(T, robotAt, 0.5, dur),
    card: ramp(T, cardAt, 0.4, dur),
    lines: [0, 0.7, 1.4].map((d) => ramp(T, cardAt + 0.2 + d, 0.35, dur)),
    next,
    sway: next * 6 * Math.sin(c * 3.4),
  };
};
