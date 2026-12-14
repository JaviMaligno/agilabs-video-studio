// Forty exams in a grid; an A+ stamp lands on each in a quick run, then the "40 of 40" line and a
// note on how much. Pure, tested.
import { beatAt, easeOutCubic, fit, progress, sceneTime } from './steps.ts';

export type FortyProps = { n?: number; stampsAt?: number; runLen?: number; stampBeat?: number };

export const frameState = (p: FortyProps, t: number, beats: number[], dur: number) => {
  const T = sceneTime(t, dur);
  const n = p.n ?? 40;
  const run = p.runLen ?? 2.4;
  const start = fit(p.stampsAt ?? beatAt(beats, p.stampBeat ?? 0) + 0.3, run + 0.3, dur);
  const examStart = Math.min(start - 0.4, fit(beatAt(beats, 0) + 0.2, 0.8, dur));
  const exams = Array.from({ length: n }, (_, i) => easeOutCubic(progress(T, examStart + (i / n) * 0.5, 0.3)));
  const stamps = Array.from({ length: n }, (_, i) => easeOutCubic(progress(T, start + (i / n) * run, 0.18)));
  const title = easeOutCubic(progress(T, fit(start + run, 0.5, dur), 0.5));
  const note = easeOutCubic(progress(T, fit(start + run + 0.8, 0.5, dur), 0.5));
  return { exams, stamps, title, note };
};
