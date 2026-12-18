// Pure state of "guess the next word" (rows 5-6), ported from the long video's NextWord and cut
// down for the reel. Illustrative, not measured: pages written by people pour into the robot; a
// sentence is written up to a gap and the next word drops in ("mat", on "next"). Then a second
// sentence asks for a random number and "7" drops into its gap on "favourite", while the 7s printed
// on the pages light up. Marks: [next, people, learned].
// No Remotion or React here.
import { beatOr, ease, mark } from './usual.ts';
import { progress, sceneTime } from './steps.ts';

export type NextWordProps = { marks?: number[] };

export const WORDS = ['The', 'cat', 'sat', 'on', 'the'] as const;
export const NEXT = 'mat';
export const ASK = 'Random number, 1 to 10:';
export const SEVEN = '7';

export type NextWordState = {
  robot: number;
  /** Pages flowing in: 0..1 how far the flow has started; `lit` lights the 7s printed on them. */
  pages: { flow: number; lit: number };
  /** Words of sentence 1 shown (0..WORDS.length). */
  words: number;
  gap1: number;
  next: { pop: number };
  /** Sentence 1 dims when sentence 2 comes in. */
  dim1: number;
  ask: number;
  seven: { pop: number; lit: number };
};

export function frameState(props: NextWordProps, t: number, beats: number[], dur: number): NextWordState {
  const T = sceneTime(Number.isFinite(t) ? t : 0, dur);
  const m = props.marks;
  const b0 = beatOr(beats, 0, 0);
  const b1 = beatOr(beats, 1, b0 + 4);
  const next = Math.max(b0 + 0.9, mark(m, 0, b0 + 2.4));
  const people = Math.max(0.2, mark(m, 1, b0 + 3.2));
  const fav = Math.max(b1 + 0.3, mark(m, 2, b1 + 1.4));
  return {
    robot: ease(T, b0, 0.4),
    // The pages written by people pour in on "people".
    pages: { flow: progress(T, people - 0.3, 0.8), lit: ease(T, fav - 0.1, 0.4) },
    words: WORDS.length * progress(T, b0 + 0.5, Math.max(0.4, next - b0 - 0.9)),
    gap1: ease(T, next - 0.6, 0.3),
    next: { pop: ease(T, next, 0.35) },
    // Sentence 2 stays hidden until its line starts.
    dim1: 0.6 * ease(T, b1, 0.35),
    ask: ease(T, b1, 0.35),
    seven: { pop: ease(T, fav - 0.05, 0.35), lit: ease(T, fav + 0.2, 0.5) },
  };
}
