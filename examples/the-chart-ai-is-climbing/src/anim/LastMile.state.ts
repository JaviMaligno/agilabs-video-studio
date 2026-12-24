// LastMile: scene 11. A bank, a hospital and a power pylon still wear the old brass padlock; far
// away, the machine in dashed lines. Pure state.
import { sceneTime } from './steps.ts';
import { beatOr, clock, lin, ramp } from './beat.ts';

export type LastMileProps = { machineDelay?: number };

export type LastMileFrame = {
  /** Bank, hospital, pylon: the first is on screen from frame 0. */
  places: number[];
  /** Their brass padlocks. */
  locks: number[];
  label: number;
  /** The dashed machine, sketched from the top. */
  machine: number;
  /** A slow float of the machine, in pixels. */
  float: number;
};

export const frameState = (props: LastMileProps, t: number, beats: number[], dur: number): LastMileFrame => {
  const T = sceneTime(t, dur);
  const b = (delay: number) => beatOr(beats, 0, delay);
  return {
    places: [0, 1, 2].map((i) => (i === 0 ? 1 : ramp(T, i * 0.25, 0.4, dur))),
    locks: [0, 1, 2].map((i) => ramp(T, b(1.1 + i * 0.25), 0.35, dur)),
    label: ramp(T, b(1.4), 0.35, dur),
    machine: lin(T, b(props.machineDelay ?? 3.3), 1.2, dur),
    float: 6 * Math.sin(clock(t, dur) * 1.6),
  };
};
