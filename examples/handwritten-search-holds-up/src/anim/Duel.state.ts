// One real query, two result lists: keyword search (wrong articles) against the AI's code (right
// ones), then where keyword search had put the right ones. Beat 0 types the query, beat 1 shows
// the keyword column, beat 2 the AI column, beat 3 the buried ranks. Pure, tested.
import { beatAt, easeOutCubic, fit, progress, sceneTime } from './steps.ts';

export type DuelProps = {
  query: string;
  left: string[];
  right: string[];
  /** Where keyword search ranked each of the right column's articles. */
  ranks: number[];
};

export const frameState = (p: DuelProps, t: number, beats: number[], dur: number) => {
  const T = sceneTime(t, dur);
  const typeLen = Math.min(2.2, Math.max(0.6, p.query.length * 0.04));
  const typed = progress(T, fit(beatAt(beats, 0) + 0.2, typeLen, dur), typeLen);
  const col = (b: number, n: number) => {
    const start = fit(beatAt(beats, b), 0.6 + 0.25 * n, dur);
    return Array.from({ length: n }, (_, i) => easeOutCubic(progress(T, start + i * 0.25, 0.5)));
  };
  const left = col(1, p.left.length);
  const right = col(2, p.right.length);
  // The buried ranks appear one by one with the spoken ordinals, late in the fourth line.
  const rStart = fit(beatAt(beats, 3) + 1.8, 1.7, dur);
  const ranks = p.ranks.map((_, i) => easeOutCubic(progress(T, rStart + i * 0.6, 0.45)));
  const box = easeOutCubic(progress(T, fit(beatAt(beats, 3), 0.5, dur), 0.5));
  return { chars: Math.round(typed * p.query.length), typed, left, right, ranks, box };
};
