// The closing quote as one card: the first sentence on beat 0, the second written under it on
// beat 1, so nothing appears before it is said and there is no cross-fade between two cards.
import { beatAt, easeOutCubic, fit, progress, sceneTime } from './steps.ts';

export type QuotePairProps = { first: string; second: string };

export const frameState = (_p: QuotePairProps, t: number, beats: number[], dur: number) => {
  const T = sceneTime(t, dur);
  const first = easeOutCubic(progress(T, fit(beatAt(beats, 0), 0.4, dur), 0.4));
  const second = easeOutCubic(progress(T, fit(beatAt(beats, 1), 0.4, dur), 0.4));
  const underline = easeOutCubic(progress(T, fit(beatAt(beats, 1) + 0.5, 0.4, dur), 0.4));
  return { first, second, underline };
};
