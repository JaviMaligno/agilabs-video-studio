// Pure state of the Rhyme scenes (chapter 7, "Same wall, same minus sign"). One line each; steps sit
// at fractions of the line.
//   bounds  the two papers slide in side by side (after the chapter card); each drops its bound
//           (the general one, 2^O(n·log log n/√log n), "3-SAT, any formula": the same for both) to the
//           middle row on "the same form of running time, the same formula", an "=" joins them; on
//           "a hint about where this family of tricks runs out" a dashed wall with "?" under them.
//   rhyme   left, Anthropic's notes: two discs swap places, then "swap = identity − signed
//           correction" builds piece by piece ("SWAP = I − 2·singlet" under it). Right, OpenAI's
//           swaps: two arrows; on "leave some directions alone" one stays (+1), on "flip the others"
//           the other turns round (−1).
//   held    left, signed numbers: + and − tokens whose pairs fly together and cancel ("so they can
//           use signed numbers"); right, counting guest lists: + tokens pile on a floor at 0 that
//           nothing goes below, and "the bet held" lands on its words.
// No Remotion or React here.
import { beatAt, clamp01, durOr, easeOutCubic, fin, inOut, pop, progress, sceneTime } from './ease.ts';

export type RhymeMode = 'bounds' | 'rhyme' | 'held';
export type RhymeProps = { mode?: RhymeMode };

export type RhymeState = {
  mode: RhymeMode;
  cards: number[];
  drops: number[];
  same: number;
  edge: number;
  left: number;
  swap: number;
  eq: number[];
  code: number;
  right: number;
  stay: number;
  flip: number;
  signed: number;
  cancel: number;
  counting: number;
  pile: number;
  held: number;
};

const ZERO: Omit<RhymeState, 'mode'> = {
  cards: [0, 0],
  drops: [0, 0],
  same: 0,
  edge: 0,
  left: 0,
  swap: 0,
  eq: [0, 0, 0],
  code: 0,
  right: 0,
  stay: 0,
  flip: 0,
  signed: 0,
  cancel: 0,
  counting: 0,
  pile: 0,
  held: 0,
};

/** Chapter card length on this scene (matches CHAPTER_CARD in timing.ts). */
const CARD = 2.6;

export function frameState(props: RhymeProps, t: number, beats: number[], dur: number): RhymeState {
  const st = sceneTime(fin(t), dur);
  const d = durOr(dur);
  const b0 = beatAt(beats, 0);
  const L = Math.max(1, d - 0.9 - b0);
  const at = (f: number) => b0 + f * L;
  const mode = props.mode ?? 'bounds';
  if (mode === 'rhyme') {
    return {
      ...ZERO,
      mode,
      // The first panel is up as the scene opens, so the stage is never empty under the first words.
      left: pop(st, 0.1, 0.5),
      swap: inOut(progress(st, at(0.2), 1.0)),
      eq: [pop(st, at(0.3), 0.4), pop(st, at(0.38), 0.4), pop(st, at(0.46), 0.4)],
      code: pop(st, at(0.52), 0.5),
      right: pop(st, at(0.58), 0.5),
      stay: pop(st, at(0.72), 0.5),
      flip: easeOutCubic(progress(st, at(0.85), 0.8)),
    };
  }
  if (mode === 'held') {
    return {
      ...ZERO,
      mode,
      signed: pop(st, b0 - 0.1, 0.5),
      cancel: clamp01(progress(st, at(0.2), 1.4)),
      counting: pop(st, at(0.52), 0.5),
      pile: clamp01(progress(st, at(0.56), 1.2)),
      held: pop(st, at(0.85), 0.5),
    };
  }
  // bounds: the scene opens a chapter, so nothing moves under the card.
  const start = Math.max(at(0.02), CARD - 0.2);
  return {
    ...ZERO,
    mode: 'bounds',
    cards: [pop(st, start, 0.6), pop(st, start + 0.3, 0.6)],
    drops: [easeOutCubic(progress(st, Math.max(start + 0.8, at(0.3)), 0.7)), easeOutCubic(progress(st, Math.max(start + 1.1, at(0.38)), 0.7))],
    same: pop(st, Math.max(start + 1.8, at(0.46)), 0.5),
    edge: pop(st, at(0.72), 0.6),
  };
}
