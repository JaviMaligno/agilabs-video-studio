// Pure state of the Subtraction scenes: where the minus sign comes from (article: "Count instead
// all lists, minus the lists that break it").
//   subtract (5 beats) the four Ana/Bea lists (0); the condition card with "or" lit (1);
//            "all lists − lists that break it" (2); the (Ana no, Bea yes) list crossed out (3);
//            "4 − 1 = 3" (4).
//   expand   (2 beats) a row of signed pieces (0); pairs that tie far corners fly together and
//            vanish (1). Illustrative.
// No Remotion or React here.
import { beatsN, clamp01, durOr, fin, pop, progress, sceneTime } from './ease.ts';

export type SubtractionMode = 'subtract' | 'expand';
export type SubtractionProps = { mode?: SubtractionMode };

/** The four lists of Ana and Bea; index 2 (Ana no, Bea yes) is the one that breaks the condition. */
export const LISTS = [
  { ana: true, bea: true },
  { ana: true, bea: false },
  { ana: false, bea: true },
  { ana: false, bea: false },
] as const;
export const BROKEN = 2;

/** Signed pieces of the expanded count: sign, and the partner it cancels with (-1 = stays). */
export const PIECES: { sign: 1 | -1; partner: number }[] = [
  { sign: 1, partner: -1 },
  { sign: -1, partner: 6 },
  { sign: 1, partner: -1 },
  { sign: 1, partner: 9 },
  { sign: -1, partner: -1 },
  { sign: 1, partner: 11 },
  { sign: 1, partner: 1 },
  { sign: -1, partner: -1 },
  { sign: 1, partner: -1 },
  { sign: -1, partner: 3 },
  { sign: 1, partner: -1 },
  { sign: -1, partner: 5 },
];

export type SubtractionState = {
  mode: SubtractionMode;
  lists: number[];
  card: number;
  or: number;
  equation: number;
  broken: number;
  result: number;
  pieces: number[];
  /** 0..1: cancelling pairs travel to their meeting point and fade. */
  cancel: number;
  note: number;
};

export function frameState(props: SubtractionProps, t: number, beats: number[], dur: number): SubtractionState {
  const st = sceneTime(fin(t), dur);
  const d = durOr(dur);
  if (props.mode === 'expand') {
    const b = beatsN(beats, 2, d);
    const step = Math.max(0.12, Math.min(0.3, (b[1] - b[0] - 1) / PIECES.length));
    return {
      mode: 'expand',
      lists: LISTS.map(() => 0),
      card: 0,
      or: 0,
      equation: 0,
      broken: 0,
      result: 0,
      pieces: PIECES.map((_, i) => pop(st, b[0] + 0.2 + i * step, 0.35)),
      cancel: clamp01(progress(st, b[1] + (d - b[1]) * 0.7, 1.2)),
      note: pop(st, b[0] + d * 0.3, 0.5),
    };
  }
  const b = beatsN(beats, 5, d);
  return {
    mode: 'subtract',
    lists: LISTS.map((_, i) => pop(st, b[0] + 0.3 + i * 0.25, 0.45)),
    card: pop(st, b[1] - 0.1, 0.5),
    or: pop(st, b[1] + 1.4, 0.4),
    equation: pop(st, b[2], 0.5),
    broken: pop(st, b[3] + 0.6, 0.5),
    result: pop(st, b[4], 0.5),
    pieces: PIECES.map(() => 0),
    cancel: 0,
    note: 0,
  };
}
