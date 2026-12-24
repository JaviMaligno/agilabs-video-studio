// Pure state of the Translate scene (Cook, 1971): four everyday problems slide in one after
// another during the first line and each sends an arrow into "3-SAT"; on beat 1 ("Solve 3-SAT
// fast…") everything lights and "fast" appears on every arrow.
// No Remotion or React here.
import { beatsN, durOr, fin, pop, sceneTime } from './ease.ts';

export type TranslateProps = Record<string, never>;

export const PROBLEMS = [
  { en: 'Timetables', es: 'Horarios' },
  { en: 'Delivery routes', es: 'Rutas de reparto' },
  { en: 'Chip bugs', es: 'Fallos en chips' },
  { en: 'Sudoku', es: 'Sudoku' },
] as const;

export type TranslateState = { cards: number[]; arrows: number[]; target: number; fast: number };

export function frameState(_props: TranslateProps, t: number, beats: number[], dur: number): TranslateState {
  const st = sceneTime(fin(t), dur);
  const d = durOr(dur);
  const b = beatsN(beats, 2, d);
  // The four names are said at the end of the first line: spread them over its last 45 %.
  const from = b[0] + (b[1] - b[0]) * 0.5;
  const step = Math.max(0.3, ((b[1] - b[0]) * 0.45) / PROBLEMS.length);
  return {
    target: pop(st, b[0] + 0.3, 0.5),
    cards: PROBLEMS.map((_, i) => pop(st, from + i * step, 0.4)),
    arrows: PROBLEMS.map((_, i) => pop(st, from + i * step + 0.3, 0.4)),
    fast: pop(st, b[1] + 0.3, 0.5),
  };
}
