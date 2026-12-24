// The author with an ordinary laptop; two chips pop beside him. Pure, tested.
import { easeOutCubic, fit, progress, sceneTime } from './steps.ts';

export type LaptopProps = { chipsAt?: number[] };

export const frameState = (p: LaptopProps, t: number, _beats: number[], dur: number) => {
  const T = sceneTime(t, dur);
  const enter = easeOutCubic(progress(T, 0, 0.5));
  const chips = (p.chipsAt ?? [0.4, 2.2]).map((a) => easeOutCubic(progress(T, fit(a, 0.4, dur), 0.4)));
  return { enter, chips };
};
