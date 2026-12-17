// Pure state of "the same pull behind every answer" (rows 8-9). One picture across two scenes:
// - answer (row 8): the question on top from frame 0 and a big "7." under it, which shrinks into
//   the answer slot on "harmless"; under it a
//   longer question and a long answer (text blurred into bars) come in on "every"; on "pull" a
//   dashed arrow runs from the 7 to the long answer, which lights up. Marks: [harmless, every, pull].
// - verdict (row 9): starts on the answer's end picture; the small chat and the arrow fade, the long
//   answer moves under the big line "most common" (on "common") "≠ best supported" (on
//   "supported"); the friend with a magnifier comes in on "Finding", "up to you" on "up".
//   Marks: [common, supported, finding, up].
// Nothing moves during the cross-fade between the two scenes (HOLD).
// No Remotion or React here.
import { beatOr, ease, mark, pickMode } from './usual.ts';
import { sceneTime } from './steps.ts';
import { FPS, SCENE_TRANSITION } from '../timing.ts';

export const ANSWER_MODES = ['answer', 'verdict'] as const;
export type AnswerMode = (typeof ANSWER_MODES)[number];
export type EveryAnswerProps = { mode?: AnswerMode; marks?: number[] };

export const QUESTION = 'Pick a random number between 1 and 10.';
export const SEVEN = '7.';
export const LINE_A = 'most common';
export const NE = '≠';
export const LINE_B = 'best supported';
export const YOU = 'up to you';
const HOLD = SCENE_TRANSITION / FPS;

export type EveryAnswerState = {
  /** 0 = the big 7 alone in the middle, 1 = the small chat at the top. */
  shrink: number;
  question: number;
  /** The second exchange: question bars, answer bars, the answer's glow, the arrow. */
  q2: number;
  answer: { opacity: number; lit: number; move: number };
  arrow: { draw: number; opacity: number };
  top: number;
  big: { a: number; b: number };
  friend: number;
  you: number;
};

export function frameState(props: EveryAnswerProps, t: number, beats: number[], dur: number): EveryAnswerState {
  const mode = pickMode(props.mode, ANSWER_MODES);
  const T = sceneTime(Number.isFinite(t) ? t : 0, dur);
  const m = props.marks;
  const b0 = beatOr(beats, 0, 0);

  if (mode === 'answer') {
    const b1 = beatOr(beats, 1, b0 + 2.2);
    const harmless = Math.max(0.4, mark(m, 0, b0 + 1.4));
    const every = Math.max(b1, mark(m, 1, b1 + 1.6));
    const pull = Math.max(b1 + 0.3, mark(m, 2, b1 + 0.8));
    return {
      shrink: ease(T, harmless - 0.2, 0.6),
      // The question is there from the first frame; the 7 below it is its answer.
      question: 1,
      q2: ease(T, Math.min(b1 - 0.1, pull - 0.3), 0.4),
      answer: { opacity: ease(T, Math.min(every, pull) - 0.1, 0.4), lit: ease(T, every + 0.2, 0.5), move: 0 },
      arrow: { draw: ease(T, pull - 0.1, 0.7), opacity: 1 },
      top: 1,
      big: { a: 0, b: 0 },
      friend: 0,
      you: 0,
    };
  }

  // verdict
  const b1 = beatOr(beats, 1, b0 + 4);
  const common = Math.max(HOLD + 0.2, mark(m, 0, b0 + 1.8));
  const supported = Math.max(common + 0.5, mark(m, 1, b0 + 3.4));
  const finding = Math.max(b1, mark(m, 2, b1));
  const up = Math.max(finding + 0.3, mark(m, 3, finding + 1.6));
  const away = ease(T, HOLD, 0.5);
  return {
    shrink: 1,
    question: 1,
    q2: 1 - away,
    answer: { opacity: 1, lit: 1 - 0.6 * away, move: ease(T, HOLD, 0.7) },
    arrow: { draw: 1, opacity: 1 - away },
    top: 1 - away,
    big: { a: ease(T, common - 0.15, 0.4), b: ease(T, supported - 0.15, 0.4) },
    friend: ease(T, finding - 0.1, 0.5),
    you: ease(T, up - 0.05, 0.35),
  };
}
