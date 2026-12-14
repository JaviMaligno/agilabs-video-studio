// The robot holds up the code it wrote; on beat 1 it steps aside and the author's ordinary laptop
// comes in with a chip. Pure, tested.
import { beatAt, easeOutCubic, fit, progress, sceneTime } from './steps.ts';

export type HandoffProps = { chipsAt?: number[] };

export const frameState = (_p: HandoffProps, t: number, beats: number[], dur: number) => {
  const T = sceneTime(t, dur);
  const enter = easeOutCubic(progress(T, 0, 0.45));
  const swap = easeOutCubic(progress(T, fit(beatAt(beats, 1), 0.6, dur), 0.6));
  const b1 = beatAt(beats, 1);
  const chips = (_p.chipsAt ?? [0.2, 2.0]).map((a) => easeOutCubic(progress(T, fit(b1 + a, 0.4, dur), 0.4)));
  const w0 = fit(beatAt(beats, 0) + 0.6, 1.6, dur);
  const code = Array.from({ length: 6 }, (_, i) => progress(T, w0 + i * 0.25, 0.3));
  return { enter, swap, chips, code, bob: Math.sin(T * 3) };
};
