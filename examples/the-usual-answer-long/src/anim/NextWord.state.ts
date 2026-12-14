// Pure state of "guess the next word" (rows 7-8). Illustrative, not measured: the robot reads a
// pile of pages; a sentence is written word by word up to a gap; candidate words with bars appear
// and the tallest fills the gap ("sofa"); it is wrong (the text said "mat"), the bars are nudged a
// little, twice, and settle with "mat" tallest. Marks: [reading, guessing, wrong, learned].
// No Remotion or React here.
import { beatOr, ease, lerp, mark } from './usual.ts';
import { progress, sceneTime } from './steps.ts';

export type NextWordProps = { marks?: number[] };

export const WORDS = ['The', 'cat', 'sat', 'on', 'the'] as const;
export const CANDS = ['sofa', 'mat', 'floor', 'moon'] as const;
export const TRUE_WORD = 'mat';
const START = [0.4, 0.3, 0.2, 0.1];
const END = [0.18, 0.62, 0.14, 0.06];

export type NextWordState = {
  robot: number;
  pages: number;
  /** Words of the sentence shown (0..WORDS.length, fractional = the next one fading in). */
  words: number;
  cands: number;
  bars: number[];
  /** Which candidate fills the gap: 0 = the first guess (sofa), 1 = mat. */
  guess: { opacity: number; word: number; wrong: number; right: number };
  /** "the text said: mat" note. */
  truth: number;
};

export function frameState(props: NextWordProps, t: number, beats: number[], dur: number): NextWordState {
  const T = sceneTime(Number.isFinite(t) ? t : 0, dur);
  const m = props.marks;
  const b1 = beatOr(beats, 1, 3);
  const reading = mark(m, 0, b1 + 2);
  const guessing = Math.max(reading + 1, mark(m, 1, b1 + 5));
  const wrong = Math.max(guessing + 1, mark(m, 2, beatOr(beats, 2, b1 + 8) + 1.4));
  const learned = Math.max(wrong + 1.2, mark(m, 3, wrong + 4));
  const wordsStart = reading + 0.4;
  const words = WORDS.length * progress(T, wordsStart, Math.max(0.5, guessing - wordsStart - 0.2));
  // The nudges: two steps between "wrong" and "learned", then settled.
  const span = learned - wrong;
  const n1 = ease(T, wrong + 0.5, 0.4);
  const n2 = ease(T, wrong + 0.5 + span * 0.45, 0.4);
  const nudge = 0.45 * n1 + 0.55 * n2;
  const bars = START.map((v, i) => lerp(v, END[i], nudge));
  const right = ease(T, learned - 0.1, 0.4);
  return {
    robot: ease(T, Math.min(beatOr(beats, 0, 0), 1.2), 0.5),
    pages: progress(T, reading - 1.2, 2.4),
    words,
    cands: ease(T, guessing - 0.2, 0.5),
    bars,
    guess: {
      opacity: ease(T, guessing + 0.4, 0.3) * (1 - ease(T, wrong + 0.4, 0.2)) + right,
      word: right > 0 ? 1 : 0,
      wrong: ease(T, wrong - 0.1, 0.3) * (1 - right),
      right,
    },
    truth: ease(T, wrong + 0.1, 0.4) * (1 - right),
  };
}
