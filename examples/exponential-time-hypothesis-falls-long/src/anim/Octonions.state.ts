// Pure state of the Octonions scenes (chapter 5: where Claude's signs come from).
//   ladder (5 beats) Degen's eight-square identity and "1818" (0); the ladder of number systems
//          (1 real, 2 complex i² = −1, 8 octonions) and the Fano plane drawing in, "1843" (1); the
//          quaternion row, i j = k and j i = −k, the minus sign flashing (2); one line of the Fano
//          plane lit, its arrows running, e₁ · e₂ = e₄ and e₂ · e₁ = −e₄ (3); the sizes 1, 2, 4, 8
//          light one by one, "1898", "only 8 leaves a saving" (4).
//   table  (2 beats) the 8×8 multiplication table fills row by row and its minus signs glow (0);
//          the key line (1).
// The table is computed from the seven Fano triples (e_a e_b = e_c along each arrow), the
// convention of Baez, "The Octonions" (2002). No Remotion or React here.
import { beatsN, durOr, fin, pop, progress, sceneTime } from './ease.ts';

export type OctonionsMode = 'ladder' | 'table';
export type OctonionsProps = { mode?: OctonionsMode };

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

export const LADDER = [
  { n: 1, en: 'real numbers', es: 'reales', rule: '1 × 1 = 1' },
  { n: 2, en: 'complex numbers', es: 'complejos', rule: 'i² = −1' },
  { n: 4, en: 'quaternions', es: 'cuaterniones', rule: 'i j = k     j i = −k' },
  { n: 8, en: 'octonions', es: 'octoniones', rule: 'e₁ … e₇' },
] as const;

export type OctonionsState = {
  mode: OctonionsMode;
  identity: number;
  dates: number[];
  rows: number[];
  minus: number;
  fano: number;
  /** The lit line e₁ → e₂ → e₄: appear, and 0..1 travel of the arrow marker. */
  line: number;
  run: number;
  /** "e₁·e₂ = e₄" on "gives e₄", then "e₂·e₁ = −e₄". */
  eq: number;
  eqNeg: number;
  sizes: number[];
  only8: number;
  tableRows: number[];
  signs: number;
  key: number;
};

const zeros = (n: number) => Array.from({ length: n }, () => 0);

export function frameState(props: OctonionsProps, t: number, beats: number[], dur: number): OctonionsState {
  const st = sceneTime(fin(t), dur);
  const d = durOr(dur);
  const blank: OctonionsState = {
    mode: 'ladder',
    identity: 0,
    dates: zeros(3),
    rows: zeros(4),
    minus: 0,
    fano: 0,
    line: 0,
    run: 0,
    eq: 0,
    eqNeg: 0,
    sizes: zeros(4),
    only8: 0,
    tableRows: zeros(8),
    signs: 0,
    key: 0,
  };
  if (props.mode === 'table') {
    const b = beatsN(beats, 2, d);
    const step = Math.max(0.12, Math.min(0.35, (b[1] - b[0] - 1.5) / 8));
    return {
      ...blank,
      mode: 'table',
      tableRows: zeros(8).map((_, i) => pop(st, b[0] + 0.1 + i * step, 0.35)),
      // "…the table of signs of the multiplication…": the minus signs glow once the table is full.
      signs: pop(st, b[0] + 0.3 + 8 * step, 0.6),
      key: pop(st, b[1], 0.6),
    };
  }
  const b = beatsN(beats, 5, d);
  return {
    ...blank,
    identity: pop(st, b[0] + 0.2, 0.6),
    dates: [pop(st, b[0] + 2.4, 0.5), pop(st, b[1] + 0.6, 0.5), pop(st, b[4] + 0.6, 0.5)],
    rows: [pop(st, b[1] + 1.2, 0.5), pop(st, b[1] + 1.6, 0.5), pop(st, b[2], 0.5), pop(st, b[1] + 2.0, 0.5)],
    // "…but j times i is minus k": the minus lands late in the line.
    minus: pop(st, b[2] + (b[3] - b[2]) * 0.55, 0.4),
    // "…and this triangle is their rulebook": the Fano plane draws in on that line, not before.
    fano: Math.min(1, progress(st, b[3] + (b[4] - b[3]) * 0.3, 1.4)),
    // "…this triangle is their rulebook: follow an arrow, and e₁ times e₂ gives e₄."
    line: pop(st, b[3] + (b[4] - b[3]) * 0.68, 0.5),
    run: progress(st, b[3] + (b[4] - b[3]) * 0.7, 1.8),
    eq: pop(st, b[3] + (b[4] - b[3]) * 0.9, 0.5),
    eqNeg: pop(st, b[3] + (b[4] - b[3]) * 0.9 + 1.2, 0.5),
    sizes: zeros(4).map((_, i) => pop(st, b[4] + 1.2 + i * 0.45, 0.4)),
    only8: pop(st, b[4] + (d - b[4]) * 0.65, 0.5),
  };
}
