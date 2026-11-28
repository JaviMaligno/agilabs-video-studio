// Pure state of the Octonions scenes (chapter 5: where Claude's signs come from). One narration
// line per beat; reveals sit where their word falls in the line (a fraction of the line, measured on
// the spoken text), or on `markAt[name]` when the timeline resolves that word from TTS timestamps.
//   bridge  (1 beat) "3 bits" and the eight values 000…111 as chips (0.21–0.35); the match written
//           as a sum over the eight values (0.46), one value lit as the one x and v both take (0.58);
//           two such sums multiplied (0.78).
//   ladder  (4 beats) Degen's eight-square identity and "1818" (0), the note "for pairs" (0.77);
//           mixed terms pop up and cancel in +/− pairs (1); the two-square identity with its minus,
//           the rows 1 real, 2 complex (i² = −1), 4 quaternions (i j = k, j i = −k) (2); row 8
//           octonions, "1843 · Graves", the Fano plane on "this triangle", the marker running
//           e₁ → e₂ → e₄ and "e₁·e₂ = e₄", then back and "e₂·e₁ = −e₄" (3).
//   table   (2 beats; second: one cell lit as a row tie) the 8×8 multiplication table fills and its minus signs glow; "Degen's signs =
//           this table" (0.13); the paper's quote (0.67).
//   bill    (1 beat) six groups of three friends tagged row/column (0.13); under a row merge the
//           row ones cost 3 bits, the column ones 6 (0.45, 0.56), bookkeeping +1 +1 (0.62); the
//           paper's count in the order it is said: 3 + 6 + 1 + 1 = 11 (0.84), two crossings 6 + 6 = 12 and "11/12" (0.93).
//   hurwitz (1 beat) "1898 · Hurwitz" (0.04); boxes 1, 2, 4, 8 squares with 0–3 bits (0.34);
//           "no saving" under 2 and 4 (0.54); 8 lights "11/12" (0.64); its "3 bits" highlights (0.80).
// The table is computed from the seven Fano triples (e_a e_b = e_c along each arrow), the
// convention of Baez, "The Octonions" (2002). No Remotion or React here.
import { beatsN, clamp01, durOr, fin, inOut, pop, progress, sceneTime } from './ease.ts';

export type OctonionsMode = 'ladder' | 'table' | 'bridge' | 'bill' | 'hurwitz';
export type OctonionsProps = {
  mode?: OctonionsMode;
  /** Scene seconds of named words (from `marks` in the timeline); each overrides its fraction. */
  markAt?: Record<string, number>;
};

/** e_a · e_b = e_c for each triple, read cyclically; the reverse order gives −e_c. */
export const TRIPLES: [number, number, number][] = [
  [1, 2, 4],
  [2, 3, 5],
  [3, 4, 6],
  [4, 5, 7],
  [5, 6, 1],
  [6, 7, 2],
  [7, 1, 3],
];

/** Product of basis elements a, b (0 is 1, 1..7 are e₁..e₇): [sign, index]. */
export function mul(a: number, b: number): [1 | -1, number] {
  if (a === 0) return [1, b];
  if (b === 0) return [1, a];
  if (a === b) return [-1, 0];
  for (const [x, y, z] of TRIPLES) {
    const cyc: [number, number, number][] = [
      [x, y, z],
      [y, z, x],
      [z, x, y],
    ];
    for (const [p, q, r] of cyc) {
      if (p === a && q === b) return [1, r];
      if (p === b && q === a) return [-1, r];
    }
  }
  throw new Error(`no triple holds e${a} and e${b}`);
}

/** Fano plane labels: which e_i sits on each point of the drawing (found so its 7 lines are TRIPLES). */
export const FANO_AT = { T: 1, ML: 2, MR: 3, BL: 4, BR: 7, MB: 5, O: 6 } as const;

/**
 * The seven Fano lines as drawn: six straight (point names in drawing order) and the circle through
 * ML, MR, MB (e₂, e₃, e₅), read ML → MR → MB, which is the triple (2, 3, 5).
 */
export const FANO_STRAIGHT: (keyof typeof FANO_AT)[][] = [
  ['T', 'ML', 'BL'],
  ['T', 'MR', 'BR'],
  ['BL', 'MB', 'BR'],
  ['T', 'O', 'MB'],
  ['BL', 'O', 'MR'],
  ['BR', 'O', 'ML'],
];
export const FANO_CIRCLE: (keyof typeof FANO_AT)[] = ['ML', 'MR', 'MB'];

/**
 * How far each Fano line is drawn when the plane is `draw` (0..1) in: [6 straight, circle]. The lines
 * draw in a quick stagger and the circle with them, so every line, the circle included, is complete
 * (with its arrows) well before draw = 1.
 */
export const fanoParts = (draw: number): number[] => {
  const d = clamp01(fin(draw));
  const straight = FANO_STRAIGHT.map((_, k) => clamp01(d * 1.8 - k * 0.1));
  return [...straight, clamp01(d * 1.8 - 0.3)];
};

/**
 * A mixed-term pair cancelling at progress c (0..1): the two terms slide towards each other and fade
 * out completely (gone by c = 0.7, while still apart), then the "0" fades in where they met (from
 * c = 0.75), so the glyphs never overlap.
 */
export const cancelPair = (c: number): { slide: number; terms: number; zero: number } => {
  const k = clamp01(fin(c));
  return { slide: k, terms: 1 - clamp01((k - 0.4) / 0.3), zero: clamp01((k - 0.75) / 0.25) };
};

export const LADDER = [
  { n: 1, en: 'real numbers', es: 'reales', rule: '1 × 1 = 1' },
  { n: 2, en: 'complex numbers', es: 'complejos', rule: 'i² = −1' },
  { n: 4, en: 'quaternions', es: 'cuaterniones', rule: 'i j = k     j i = −k' },
  { n: 8, en: 'octonions', es: 'octoniones', rule: '1 + e₁ … e₇' },
] as const;

export type OctonionsState = {
  mode: OctonionsMode;
  // ladder
  identity: number;
  pairs: number;
  /** Mixed terms: appearance and 0..1 cancellation per +/− pair. */
  mixed: number[];
  cancel: number[];
  rulebook: number;
  twoSq: number;
  twoMinus: number;
  dates: number[];
  rows: number[];
  /** Minus lit on the complex row (i² = −1) and on the quaternion row (j i = −k). */
  minusC: number;
  minus: number;
  fano: number;
  /** The lit line e₁ → e₂ → e₄: appear, and 0..1 position of the marker along it. */
  line: number;
  run: number;
  marker: number;
  eq: number;
  eqNeg: number;
  // table
  tableRows: number[];
  signs: number;
  key: number;
  quote: number;
  /** table: one cell lit as the row piece's tie (second line). */
  tie: number;
  // bridge
  bits: number;
  values: number[];
  sum: number;
  lit: number;
  product: number;
  // bill
  groups: number[];
  merge: number;
  cheap: number;
  full: number;
  books: number;
  twelve: number;
  eleven: number;
  // hurwitz
  hurwitz: number;
  boxes: number[];
  none: number;
  save: number;
  three: number;
};

const zeros = (n: number) => Array.from({ length: n }, () => 0);

export function frameState(props: OctonionsProps, t: number, beats: number[], dur: number): OctonionsState {
  const st = sceneTime(fin(t), dur);
  const d = durOr(dur);
  const mode = props.mode ?? 'ladder';
  const m = props.markAt ?? {};
  const blank: OctonionsState = {
    mode,
    identity: 0, pairs: 0, mixed: zeros(4), cancel: zeros(4), rulebook: 0, twoSq: 0, twoMinus: 0,
    dates: zeros(2), rows: zeros(4), minusC: 0, minus: 0, fano: 0, line: 0, run: 0, marker: 0, eq: 0, eqNeg: 0,
    tableRows: zeros(8), signs: 0, key: 0, quote: 0, tie: 0,
    bits: 0, values: zeros(8), sum: 0, lit: 0, product: 0,
    groups: zeros(6), merge: 0, cheap: 0, full: 0, books: 0, twelve: 0, eleven: 0,
    hurwitz: 0, boxes: zeros(4), none: 0, save: 0, three: 0,
  };
  const n = mode === 'ladder' ? 4 : 1;
  const b = beatsN(beats, n, d);
  // End of line i: the next line's start minus the gap, or the scene end minus the tail (TAIL, 0.8 s).
  const end = (i: number) => (i < n - 1 ? b[i + 1] - 0.35 : Math.max(b[i] + 1, d - 0.8));
  /** Scene second of a word: its mark when the timeline gives one, else a fraction of line i. */
  const w = (i: number, f: number, name: string) => {
    const mk = m[name];
    return mk !== undefined && Number.isFinite(mk) ? mk : b[i] + (end(i) - b[i]) * f;
  };

  if (mode === 'bridge') {
    return {
      ...blank,
      // The three-bit string (met in the rectangle) is up as the scene opens: no empty stage under the voice.
      bits: pop(st, Math.min(b[0], w(0, 0.2, 'bits')) - 0.1, 0.5),
      values: zeros(8).map((_, k) => pop(st, w(0, 0.27, 'values') + k * 0.12, 0.35)),
      sum: pop(st, w(0, 0.45, 'sum'), 0.5),
      lit: pop(st, w(0, 0.58, 'lit'), 0.4),
      product: pop(st, w(0, 0.77, 'product'), 0.6),
    };
  }
  if (mode === 'table') {
    return {
      ...blank,
      tableRows: zeros(8).map((_, k) => pop(st, b[0] + 0.05 + k * 0.14, 0.35)),
      signs: pop(st, b[0] + 1.4, 0.6),
      key: pop(st, w(0, 0.12, 'key'), 0.5),
      quote: pop(st, w(0, 0.66, 'quote'), 0.6),
      tie: beats.length > 1 ? pop(st, beatsN(beats, 2, d)[1] + 0.3, 0.5) : 0,
    };
  }
  if (mode === 'bill') {
    const g0 = w(0, 0.12, 'groups');
    return {
      ...blank,
      // The heading "half a piece is not half the bill" is up from the first word.
      identity: pop(st, b[0] - 0.1, 0.5),
      groups: zeros(6).map((_, k) => pop(st, g0 + k * 0.15, 0.4)),
      merge: pop(st, w(0, 0.37, 'merge'), 0.5),
      cheap: pop(st, w(0, 0.44, 'cheap'), 0.4),
      full: pop(st, w(0, 0.55, 'full'), 0.4),
      books: pop(st, w(0, 0.61, 'books'), 0.4),
      twelve: pop(st, w(0, 0.93, 'twelve'), 0.5),
      eleven: pop(st, w(0, 0.84, 'eleven'), 0.5),
    };
  }
  if (mode === 'hurwitz') {
    return {
      ...blank,
      hurwitz: pop(st, w(0, 0.03, 'hurwitz'), 0.5),
      // The 8 box answers "Why eight?" from the first word; 1, 2 and 4 join it on their words.
      boxes: zeros(4).map((_, k) => (k === 3 ? Math.max(pop(st, b[0] - 0.1, 0.5), pop(st, w(0, 0.33, 'boxes') + k * 0.35, 0.4)) : pop(st, w(0, 0.33, 'boxes') + k * 0.35, 0.4))),
      none: pop(st, w(0, 0.53, 'none'), 0.4),
      save: pop(st, w(0, 0.63, 'save'), 0.5),
      three: pop(st, w(0, 0.79, 'three'), 0.4),
    };
  }
  // ladder
  const mixed0 = w(1, 0.2, 'mixed');
  const cancel0 = w(1, 0.41, 'cancel');
  const fwd = inOut(progress(st, w(3, 0.57, 'arrow'), 1.6));
  const back = inOut(progress(st, w(3, 0.77, 'against'), 1.6));
  return {
    ...blank,
    identity: pop(st, b[0] - 0.1, 0.6),
    dates: [pop(st, w(0, 0.33, 'degen'), 0.5), pop(st, w(3, 0.19, 'graves'), 0.5)],
    // "Claude uses its version for pairs instead of squares", gone when the mixed terms come in.
    pairs: Math.min(pop(st, w(0, 0.76, 'pairs'), 0.5), 1 - pop(st, mixed0 - 0.6, 0.4)),
    mixed: zeros(4).map((_, k) => pop(st, mixed0 + k * 0.25, 0.35)),
    cancel: zeros(4).map((_, k) => inOut(progress(st, cancel0 + k * 0.35, 0.7))),
    rulebook: Math.min(pop(st, w(1, 0.86, 'rulebook'), 0.4), 1 - pop(st, b[2] + 0.2, 0.4)),
    // The two-square identity holds the right half until the octonions take it.
    twoSq: Math.min(pop(st, w(2, 0.05, 'twosq'), 0.5), 1 - pop(st, w(3, 0.36, 'twosqOut'), 0.5)),
    twoMinus: pop(st, w(2, 0.22, 'twoMinus'), 0.4),
    rows: [
      pop(st, w(2, 0.28, 'real'), 0.5),
      pop(st, w(2, 0.32, 'complex'), 0.5),
      pop(st, w(2, 0.66, 'quaternions'), 0.5),
      pop(st, w(3, 0.08, 'octonions'), 0.5),
    ],
    minusC: pop(st, w(2, 0.41, 'iSquared'), 0.4),
    minus: pop(st, w(2, 0.84, 'minusK'), 0.4),
    fano: clamp01(progress(st, w(3, 0.43, 'triangle'), 1.4)),
    line: pop(st, w(3, 0.56, 'arrow'), 0.5),
    run: clamp01(fwd - back),
    marker: (fwd > 0 && fwd < 1) || (back > 0 && back < 1) ? 1 : 0,
    eq: pop(st, w(3, 0.7, 'gives'), 0.5),
    eqNeg: pop(st, w(3, 0.93, 'minusE4'), 0.5),
  };
}
