// A search box: the question types itself, a big pile of articles sits behind, the right ones
// fly out into a ranked list, a rival label appears, and a grade card rises. Pure, tested.
import type { Label } from '../types.ts';
import { beatAt, easeOutCubic, fit, progress, sceneTime } from './steps.ts';

export type SearchProps = {
  query: string;
  /** Ranked result titles (real articles), shown as cards. */
  results: string[];
  /** Beat index on which the results fly out (default 1). */
  resultsBeat?: number;
  /** Rival label shown from the first beat. */
  rival?: Label;
  /** Scene second the rival label appears (default: 1.2 s after the first beat). */
  rivalAt?: number;
  /** Beat index on which the grade card appears; omitted = no grade card. */
  gradeBeat?: number;
  gradeLabel?: Label;
};

export const frameState = (p: SearchProps, t: number, beats: number[], dur: number) => {
  const T = sceneTime(t, dur);
  const typeLen = Math.min(2.2, Math.max(0.6, p.query.length * 0.045));
  const typed = progress(T, fit(beatAt(beats, 0) + 0.2, typeLen, dur), typeLen);
  const rStart = fit(beatAt(beats, p.resultsBeat ?? 1), 1.4, dur);
  const results = p.results.map((_, i) => easeOutCubic(progress(T, rStart + i * 0.25, 0.6)));
  const rival = p.rival ? easeOutCubic(progress(T, fit(p.rivalAt ?? beatAt(beats, 0) + 1.2, 0.6, dur), 0.6)) : 0;
  const grade = p.gradeBeat === undefined ? 0 : easeOutCubic(progress(T, fit(beatAt(beats, p.gradeBeat), 0.8, dur), 0.8));
  return { chars: Math.round(typed * p.query.length), typed, results, rival, grade };
};
