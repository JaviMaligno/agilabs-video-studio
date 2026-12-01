// Pure state of the Subtraction scenes: where the minus sign comes from (article: "Count instead
// all lists, minus the lists that break it").
//   subtract (5 beats) the four Ana/Bea lists (0); the condition card with "or" lit (1);
//            "all lists − lists that break it" (2); the (Ana no, Bea yes) list crossed out (3);
//            "4 − 1 = 3" (4).
//   expand   (3 beats) inclusion–exclusion: all lists, minus each condition's breakers, plus
//            the doubles back, … (0); each piece easy, far too many (1); rewritten into signed pieces
//            that count nothing alone, only the total does, and the ones tying far corners cancel
//            (2; marks total, far). Illustrative.
// No Remotion or React here.
import { beatsN, clamp01, durOr, fin, pop, progress, sceneTime } from './ease.ts';

export type SubtractionMode = 'subtract' | 'expand';
export type SubtractionProps = { mode?: SubtractionMode; markAt?: Partial<Record<'head' | 'name' | 'total' | 'far', number>> };

/** The four lists of Ana and Bea; index 2 (Ana no, Bea yes) is the one that breaks the condition. */
export const LISTS = [
  { ana: true, bea: true },
  { ana: true, bea: false },
  { ana: false, bea: true },
  { ana: false, bea: false },
] as const;
export const BROKEN = 2;

/** Inclusion–exclusion pieces: sign and which conditions the lists break (empty = all lists). */
export const IE: { sign: 1 | -1; breaks: number[] }[] = [
  { sign: 1, breaks: [] },
  { sign: -1, breaks: [1] },
  { sign: -1, breaks: [2] },
  { sign: -1, breaks: [3] },
  { sign: 1, breaks: [1, 2] },
  { sign: 1, breaks: [1, 3] },
];

/** Signed pieces of the rewritten count: sign, and the partner it cancels with (-1 = stays). */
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
  /** expand: the inclusion–exclusion pieces, "easy" ticks, "far too many", the rewrite crossfade. */
  ie: number[];
  /** expand: the headline "the count = some added, some subtracted", on its word. */
  head: number;
  /** expand: the small "inclusion–exclusion" tag under the headline. */
  name: number;
  easy: number;
  many: number;
  rewrite: number;
};

export function frameState(props: SubtractionProps, t: number, beats: number[], dur: number): SubtractionState {
  const st = sceneTime(fin(t), dur);
  const d = durOr(dur);
  if (props.mode === 'expand') {
    const b = beatsN(beats, 3, d);
    const m = props.markAt ?? {};
    const ieStep = Math.max(0.2, Math.min(1.4, ((b[1] - b[0]) * 0.75) / (IE.length + 1)));
    const rw = b[2] + 0.2;
    const total = m.total ?? b[2] + (d - b[2]) * 0.45;
    const far = m.far ?? b[2] + (d - b[2]) * 0.7;
    return {
      mode: 'expand',
      lists: LISTS.map(() => 0),
      card: 0,
      or: 0,
      equation: 0,
      broken: 0,
      result: 0,
      // The first piece ("all the lists") is up from the first word; the headline waits for "sum".
      ie: [...IE.map((_, i) => pop(st, b[0] + 0.1 + i * ieStep, 0.4)), pop(st, b[0] + 0.1 + IE.length * ieStep, 0.4)],
      head: pop(st, (m.head ?? b[0] + (b[1] - b[0]) * 0.85) - 0.1, 0.5),
      name: pop(st, (m.name ?? b[1] - 0.8) - 0.3, 0.5),
      easy: pop(st, b[1] + 0.3, 0.5),
      many: pop(st, b[1] + (b[2] - b[1]) * 0.6, 0.5),
      rewrite: clamp01(progress(st, rw, 0.8)),
      pieces: PIECES.map((_, i) => pop(st, rw + 0.5 + i * 0.12, 0.35)),
      note: pop(st, total - 0.1, 0.5),
      cancel: clamp01(progress(st, far, 1.2)),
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
    ie: [...IE.map(() => 0), 0],
    head: 0,
    name: 0,
    easy: 0,
    many: 0,
    rewrite: 0,
  };
}
