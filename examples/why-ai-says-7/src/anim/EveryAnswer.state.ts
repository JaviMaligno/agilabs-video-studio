// Pure state of "the same pull behind every answer" (rows 8-9). One picture across two scenes,
// drawn as it is narrated:
// - answer (row 8): the question pops in, then a big "7." under it, which shrinks into the answer
//   slot on "harmless". Then a second question comes in and, on "pull", an answer card ("The usual
//   answer") with an arrow from the 7 to it; from "every" its popularity meter climbs fast: likes,
//   reposts and a search-result count, i.e. what's written most. Marks: [harmless, every, pull].
// - verdict (row 9): starts on the answer's end picture; the chat, the second question and the
//   arrow fade, the card moves to the left and "most common" labels it (on "common"); on "supported" a
//   second card comes in on the right ("The checked answer": few likes, 3 studies, a checked badge)
//   labelled "best supported", with "≠" between the cards, and lights up; the friend with the magnifier comes in on "Finding" and
//   "up to you" on "up". Marks: [common, supported, finding, up].
// The counts on the cards are illustrative props, not measured. Nothing moves during the
// cross-fade between the two scenes (HOLD).
// No Remotion or React here.
import { beatOr, ease, mark, pickMode } from './usual.ts';
import { progress, sceneTime } from './steps.ts';
import { FPS, SCENE_TRANSITION } from '../timing.ts';

export const ANSWER_MODES = ['answer', 'verdict'] as const;
export type AnswerMode = (typeof ANSWER_MODES)[number];
export type EveryAnswerProps = { mode?: AnswerMode; marks?: number[] };

export const QUESTION = 'Pick a random number between 1 and 10.';
export const SEVEN = '7.';
/** The second question: any question, no specific topic. */
export const NEXT_Q = 'Your next question…';
export const LINE_A = 'most common';
export const NE = '≠';
export const LINE_B = 'best supported';
export const YOU = 'up to you';
export const USUAL = 'The usual answer';
export const CHECKED = 'The checked answer';
/** Illustrative popularity of the usual answer (props, not data). */
export const LIKES = 48_000;
export const REPOSTS = 12_000;
export const RESULTS = 2_340_000_000;
/** Illustrative figures of the checked answer. */
export const CHECKED_LIKES = 37;
export const STUDIES = 3;
const HOLD = SCENE_TRANSITION / FPS;

/** 48000 → "48K", 950 → "950". */
export const kCount = (n: number): string => {
  const v = Math.max(0, Math.round(Number.isFinite(n) ? n : 0));
  return v < 1000 ? String(v) : `${Math.floor(v / 1000)}K`;
};
/** 2340000000 → "2,340,000,000" (no locale dependence). */
export const commas = (n: number): string =>
  String(Math.max(0, Math.round(Number.isFinite(n) ? n : 0))).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

export type EveryAnswerState = {
  question: number;
  /** The 7 under the question: pop, and 0 = big in the middle, 1 = small in the answer slot. */
  seven: { pop: number; shrink: number };
  q2: number;
  /** The usual answer's card: shown, glow, move (0 = centred, 1 = left slot in verdict). */
  card: { opacity: number; lit: number; move: number };
  /** The popularity meter, 0..1 of its final counts. */
  meter: { likes: number; reposts: number; results: number };
  arrow: { draw: number; opacity: number };
  /** The top chat (question + 7). */
  top: number;
  big: { a: number; b: number };
  /** The checked answer's card. */
  right: { pop: number; lit: number };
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
    const harmless = Math.max(b0 + 0.7, mark(m, 0, b0 + 1.4));
    const pull = Math.max(b1 + 0.2, mark(m, 2, b1 + 0.8));
    const every = Math.max(pull + 0.3, mark(m, 1, b1 + 1.6));
    // The meter climbs from "every" until the voice ends (the scene's tail and cross-fade left).
    const climb = Math.max(0.6, dur - 1.2 - every);
    return {
      question: ease(T, b0 - 0.15, 0.3),
      seven: { pop: ease(T, b0 + 0.3, 0.3), shrink: ease(T, harmless - 0.2, 0.6) },
      q2: ease(T, b1 - 0.1, 0.35),
      card: { opacity: ease(T, pull - 0.1, 0.35), lit: ease(T, every, 0.5), move: 0 },
      meter: {
        likes: progress(T, every, climb),
        reposts: progress(T, every + 0.15, climb),
        results: progress(T, every + 0.3, climb),
      },
      arrow: { draw: ease(T, pull - 0.1, 0.6), opacity: 1 },
      top: 1,
      big: { a: 0, b: 0 },
      right: { pop: 0, lit: 0 },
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
    question: 1,
    seven: { pop: 1, shrink: 1 },
    q2: 1 - away,
    card: { opacity: 1, lit: 1 - 0.5 * away, move: ease(T, HOLD, 0.7) },
    meter: { likes: 1, reposts: 1, results: 1 },
    arrow: { draw: 1, opacity: 1 - away },
    top: 1 - away,
    big: { a: ease(T, common - 0.15, 0.4), b: ease(T, supported - 0.15, 0.4) },
    right: { pop: ease(T, supported - 0.3, 0.4), lit: ease(T, supported + 0.2, 0.4) },
    friend: ease(T, finding - 0.1, 0.5),
    you: ease(T, up - 0.05, 0.35),
  };
}
