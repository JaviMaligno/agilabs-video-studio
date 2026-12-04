// SatoshiChest: a dusty chest with the old brass padlock, its owner's name on a plaque, cobwebs;
// then the quantum computer appears behind it, the padlock gives and the lid opens. Pure state.
import { sceneTime } from './steps.ts';
import { beatOr, lin, ramp } from './beat.ts';

export type SatoshiChestProps = { plaqueDelay?: number; websDelay?: number; machineDelay?: number; openDelay?: number };

export type SatoshiChestFrame = {
  appear: number;
  /** "about a million coins". */
  coins: number;
  plaque: number;
  /** Cobwebs growing. */
  webs: number;
  /** The machine sketched behind the chest, then filled in. */
  draw: number;
  solid: number;
  /** The padlock opening and dropping. */
  unlock: number;
  /** The lid. */
  lid: number;
};

export const frameState = (props: SatoshiChestProps, t: number, beats: number[], dur: number): SatoshiChestFrame => {
  const T = sceneTime(t, dur);
  const m = beatOr(beats, 2, props.machineDelay ?? 0.2);
  const open = beatOr(beats, 2, props.openDelay ?? 2.92);
  return {
    appear: ramp(T, 0, 0.45, dur),
    coins: ramp(T, beatOr(beats, 0, 0.3), 0.45, dur),
    plaque: ramp(T, beatOr(beats, 0, props.plaqueDelay ?? 1.8), 0.4, dur),
    webs: ramp(T, beatOr(beats, 1, props.websDelay ?? 0.1), 0.9, dur),
    draw: lin(T, m, 1.0, dur),
    solid: ramp(T, m + 1.1, 0.5, dur),
    unlock: ramp(T, open, 0.4, dur),
    lid: ramp(T, open + 0.35, 0.7, dur),
  };
};
