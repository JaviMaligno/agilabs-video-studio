// LockStreet: a new steel padlock (a grid of dots inside) is ready; the old brass ones on a street
// of doors are in danger, then swapped door by door. Pure state.
import { sceneTime } from './steps.ts';
import { beatOr, clock, lin, ramp } from './beat.ts';

export const DOORS = 3;

export type LockStreetProps = { dangerDelay?: number; swapDelay?: number };

export type LockStreetFrame = {
  appear: number;
  /** The big steel lock. */
  steel: number;
  /** Its dots lighting up, 0..1. */
  dots: number;
  /** Label under it. */
  label: number;
  /** The brass locks in danger. */
  danger: number;
  /** Shake of the brass locks, degrees. */
  shake: number;
  /** Per door: 0 brass .. 1 steel. */
  swaps: number[];
};

export const frameState = (props: LockStreetProps, t: number, beats: number[], dur: number): LockStreetFrame => {
  const T = sceneTime(t, dur);
  const danger = ramp(T, beatOr(beats, 1, props.dangerDelay ?? 0.6), 0.4, dur);
  // the first door starts as "Switch now." starts; the scene holds long enough for all three
  const swapAt = beatOr(beats, 2, props.swapDelay ?? 0);
  return {
    appear: ramp(T, 0, 0.45, dur),
    steel: ramp(T, beatOr(beats, 0, 0.1), 0.45, dur),
    dots: lin(T, beatOr(beats, 0, 0.9), 1.1, dur),
    label: ramp(T, beatOr(beats, 0, 1.3), 0.4, dur),
    danger,
    shake: danger * 6 * Math.sin(clock(t, dur) * 20),
    swaps: Array.from({ length: DOORS }, (_, i) => lin(T, swapAt + i * 0.35, 0.45, dur)),
  };
};
