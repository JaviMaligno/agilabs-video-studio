// The robot holds up the code it wrote; on beat 1 it steps aside and the author's ordinary laptop
// comes in with a chip. Pure, tested.
import { beatAt, easeOutCubic, fit, progress, sceneTime } from './steps.ts';

export type HandoffProps = Record<string, never>;

export const frameState = (_p: HandoffProps, t: number, beats: number[], dur: number) => {
  const T = sceneTime(t, dur);
  const enter = easeOutCubic(progress(T, 0, 0.45));
  const swap = easeOutCubic(progress(T, fit(beatAt(beats, 1), 0.6, dur), 0.6));
  const chip = easeOutCubic(progress(T, fit(beatAt(beats, 1) + 0.4, 0.4, dur), 0.4));
  return { enter, swap, chip, bob: Math.sin(T * 3) };
};
