// Pure state of "what it has closest to hand" (rows 16-17). The robot reaches for the nearest book
// on its own shelf; a door to a library ("search the web") stays shut; it lights while its
// abilities are named, a fist knocks on "ask" and it swings open. Then the usual answer comes back
// with its badges, a ribbon "well argued" and a question mark.
// Marks: [closest, search, ask, reasons, second].
// No Remotion or React here.
import { beatOr, bump, ease, mark } from './usual.ts';
import { sceneTime } from './steps.ts';

export type ShelfReachProps = { marks?: number[] };

export const ABILITIES = ['search', 'read studies', 'compare'] as const;

export type ShelfReachState = {
  scene: number;
  book: { lit: number; take: number };
  door: { lit: number; knock: number; open: number };
  abilities: number[];
  answer: number;
  dim: number;
  ribbon: number;
  q: number;
};

export function frameState(props: ShelfReachProps, t: number, beats: number[], dur: number): ShelfReachState {
  const T = sceneTime(Number.isFinite(t) ? t : 0, dur);
  const m = props.marks;
  const b0 = beatOr(beats, 0, 0);
  const closest = mark(m, 0, b0 + 2);
  const search = Math.max(closest + 0.6, mark(m, 1, beatOr(beats, 1, closest + 2) + 0.4));
  const ask = Math.max(search + 1, mark(m, 2, beatOr(beats, 2, search + 3) + 1.6));
  const reasons = Math.max(ask + 0.8, mark(m, 3, beatOr(beats, 3, ask + 2) + 1.4));
  const second = Math.max(reasons + 0.8, mark(m, 4, beatOr(beats, 4, reasons + 3) + 1));
  return {
    scene: ease(T, 0, 0.5),
    book: { lit: Math.max(bump(T, closest - 0.2, 1.2), ease(T, closest, 0.3) * 0.5), take: ease(T, closest + 0.1, 0.9) },
    door: { lit: ease(T, search - 0.2, 0.4) * 0.8, knock: bump(T, ask - 0.4, 1.0), open: ease(T, ask + 0.3, 0.9) },
    abilities: ABILITIES.map((_, i) => ease(T, search + i * 0.45, 0.35)),
    answer: ease(T, beatOr(beats, 3, reasons - 1) - 0.1, 0.6),
    dim: ease(T, beatOr(beats, 3, reasons - 1) - 0.2, 0.6),
    ribbon: ease(T, reasons - 0.1, 0.4),
    q: ease(T, second - 0.1, 0.4),
  };
}
