// PhoneAndCoin: the phone swaps its padlock on its own (a tick); the gold coin keeps the old brass
// one, and only the owner's key moves it. Pure state.
import { sceneTime } from './steps.ts';
import { beatOr, lin, ramp } from './beat.ts';

export type PhoneAndCoinProps = { swapDelay?: number; crossDelay?: number; keyDelay?: number };

export type PhoneAndCoinFrame = {
  appear: number;
  /** Magnified view of the browser bar's padlock. */
  lens: number;
  /** Brass to steel, 0..1. */
  swap: number;
  tick: number;
  coin: number;
  /** "Cannot": the red cross on the coin. */
  cross: number;
  key: number;
  label: number;
};

export const frameState = (props: PhoneAndCoinProps, t: number, beats: number[], dur: number): PhoneAndCoinFrame => {
  const T = sceneTime(t, dur);
  const swapAt = beatOr(beats, 0, props.swapDelay ?? 0.76);
  const keyAt = beatOr(beats, 1, props.keyDelay ?? 2.6);
  return {
    appear: ramp(T, 0, 0.45, dur),
    lens: ramp(T, beatOr(beats, 0, 0.25), 0.4, dur),
    swap: lin(T, swapAt, 0.6, dur),
    tick: ramp(T, swapAt + 0.65, 0.3, dur),
    coin: ramp(T, beatOr(beats, 1, 0), 0.5, dur),
    cross: ramp(T, beatOr(beats, 1, props.crossDelay ?? 0.55), 0.3, dur),
    key: ramp(T, keyAt, 0.5, dur),
    label: ramp(T, keyAt + 0.5, 0.35, dur),
  };
};
