// Pure state of the BaseDial scenes: "the base", one picture carried across chapter 2.
//   factor  (1 beat) friends join in a row; above each, the work, one fixed factor taller than the
//           last, "× base" between them.
//   bases   (2 beats) the chain fades; a number line from 1 to 2 draws, the marker lands on 2
//           ("try every list") (0); it slides to 1.334 (Schöning 1999), 1.328 (Liu 2018), 1.308
//           (PPSZ + Hertli 2014), each leaving its label (1).
//   digits  (3 beats) a brace 2 ↔ 1.308, "sounds small" (0); 1.308¹⁰⁰ written out, 12 digits, then
//           2¹⁰⁰, 31 digits (1); the stretch 1 … 1.3 hatched, "nobody got near 1" (2).
//   eth1999 (1 beat) "1999 · Impagliazzo & Paturi", then a wall rises just above 1: the bet.
//   eth     (1 beat) the marker slides left and stops against the wall: "never to 1".
//   nofloor (1 beat) back on the wall; "not a base of 1"; the wall comes down; the marker keeps
//           sliding towards 1, ever slower: "a base with no floor".
//   perfriend (2 beats, chapter 5) two rulers stacked: "base per bit" (top, from the levels chart, at
//           1.38) and "base per friend" (bottom, chapter 2's ruler with the bet's floor, the marker
//           against it). Line 0: "bits ∝ friends" links them on "in proportion"; the top needle slides
//           towards 1 on "per bit that slides", the bottom one on "per friend that slides" (it presses
//           on the floor); on "no floor" the floor comes down, the bottom needle goes on towards 1 and
//           "a base with no floor" lands. Line 1: "one twelfth per level · from the octonions' table".
// Each mode starts where the previous one ends (consecutive scenes crossfade). No Remotion or React.
import { beatsN, clamp01, durOr, fin, inOut, lerp, pop, progress, sceneTime } from './ease.ts';

export type BaseDialMode = 'factor' | 'bases' | 'digits' | 'eth1999' | 'eth' | 'nofloor' | 'perfriend';
export type BaseDialProps = { mode?: BaseDialMode };

export const RECORDS = [
  { v: 1.334, label: 'Schöning (1999)' },
  { v: 1.328, label: 'Liu (2018)' },
  { v: 1.308, label: 'PPSZ + Hertli (2014)' },
] as const;
/** Where the wall of the bet is drawn: "somewhere above 1" (illustrative). */
export const WALL = 1.15;
export const AT_WALL = 1.2;
export const ROWS = [
  { base: '1.308', digits: '457,903,959,428', count: 12 },
  { base: '2', digits: '1,267,650,600,228,229,401,496,703,205,376', count: 31 },
] as const;

export type BaseDialState = {
  chain: number[];
  chainAccent: number;
  chainOut: number;
  line: number;
  pin: number;
  pinOn: number;
  tryLabel: number;
  records: number[];
  recordsOut: number;
  brace: number;
  rows: number[];
  rowsOut: number;
  near1: number;
  near1Label: number;
  year: number;
  names: number;
  wall: number;
  wallLabel: number;
  never: number;
  multiplier: number;
  notOne: number;
  wallGone: number;
  noFloor: number;
  /** "…keeps sliding towards 1 as the dinner grows" under the no-floor title. */
  noFloorSub: number;
  /** Past positions of the marker while it slides towards 1 (nofloor). */
  trail: number[];
  /** perfriend: the two stacked rulers (all 0 in the other modes). */
  pf: PerFriend;
};

export type PerFriend = {
  /** 0..1 the two rulers drawn in. */
  on: number;
  /** 0..1 the "bits ∝ friends" link between the rulers. */
  link: number;
  /** Marker values: base per bit (top), base per friend (bottom). */
  bitPin: number;
  friendPin: number;
  /** 0..1 the floor coming down on the per-friend ruler. */
  floorGone: number;
  /** 0..1 "a base with no floor". */
  noFloor: number;
  /** 0..1 the line-1 chip "one twelfth per level · from the octonions' table". */
  chip: number;
};

/** Where the per-bit marker starts: the level-10 bar of the chart before (≈ 1.38). */
export const PF_BIT_START = 1.38;
const PF_IDLE: PerFriend = { on: 0, link: 0, bitPin: PF_BIT_START, friendPin: AT_WALL, floorGone: 0, noFloor: 0, chip: 0 };

const IDLE: BaseDialState = {
  chain: [0, 0, 0, 0, 0],
  chainAccent: 0,
  chainOut: 0,
  line: 0,
  pin: 2,
  pinOn: 0,
  tryLabel: 0,
  records: [0, 0, 0],
  recordsOut: 0,
  brace: 0,
  rows: [0, 0],
  rowsOut: 0,
  near1: 0,
  near1Label: 0,
  year: 0,
  names: 0,
  wall: 0,
  wallLabel: 0,
  never: 0,
  multiplier: 0,
  notOne: 0,
  wallGone: 0,
  noFloor: 0,
  noFloorSub: 0,
  trail: [],
  pf: PF_IDLE,
};

// The settled picture at the end of each mode, which the next one starts from.
const END_FACTOR: BaseDialState = { ...IDLE, chain: [1, 1, 1, 1, 1], chainAccent: 1 };
const END_BASES: BaseDialState = { ...END_FACTOR, chainOut: 1, line: 1, pin: 1.308, pinOn: 1, tryLabel: 1, records: [1, 1, 1] };
const END_DIGITS: BaseDialState = { ...END_BASES, brace: 1, rows: [1, 1], near1: 1, near1Label: 1 };
const END_ETH1999: BaseDialState = { ...END_DIGITS, recordsOut: 1, rowsOut: 1, near1Label: 0, year: 1, names: 1, wall: 1, wallLabel: 1 };
const END_ETH: BaseDialState = { ...END_ETH1999, pin: AT_WALL, never: 1, multiplier: 1 };

/** The marker's value along a list of stops, each [start, length, value]. */
const slide = (st: number, from: number, stops: [number, number, number][]): number => {
  let v = from;
  for (const [at, len, to] of stops) v = lerp(v, to, inOut(progress(st, at, len)));
  return v;
};

export function frameState(props: BaseDialProps, t: number, beats: number[], dur: number): BaseDialState {
  const st = sceneTime(fin(t), dur);
  const d = durOr(dur);
  const mode = props.mode ?? 'factor';
  if (mode === 'factor') {
    const [b0] = beatsN(beats, 1, d);
    const L = Math.max(1, d - 0.8 - b0);
    return { ...IDLE, chain: IDLE.chain.map((_, i) => pop(st, b0 + 0.3 + i * (L * 0.15), 0.5)), chainAccent: pop(st, b0 + L * 0.85, 0.5) };
  }
  if (mode === 'bases') {
    const b = beatsN(beats, 2, d);
    const L1 = Math.max(1, d - 0.8 - b[1]);
    // "Forty years of very clever work brought it down to about 1.3."
    const stops: [number, number, number][] = [
      [b[1] + L1 * 0.2, 0.8, 1.334],
      [b[1] + L1 * 0.45, 0.5, 1.328],
      [b[1] + L1 * 0.65, 0.6, 1.308],
    ];
    const pinOn = pop(st, b[0] + (b[1] - b[0]) * 0.55, 0.4);
    return {
      ...END_FACTOR,
      chainOut: inOut(progress(st, 0, 0.8)),
      line: inOut(progress(st, b[0] + 0.2, 1.0)),
      pin: slide(st, 2, stops),
      pinOn,
      tryLabel: pinOn,
      records: stops.map(([at, len]) => pop(st, at + len - 0.1, 0.4)),
    };
  }
  if (mode === 'digits') {
    const b = beatsN(beats, 3, d);
    const span = b[2] - b[1];
    return {
      ...END_BASES,
      brace: pop(st, b[0] + 0.3, 0.5),
      // "…a 12-digit number instead of a 31-digit one."
      rows: [clamp01(progress(st, b[1] + span * 0.3, 1.0)), clamp01(progress(st, b[1] + span * 0.6, 1.4))],
      // "But nobody got the base anywhere near 1."
      near1: pop(st, b[2] + 0.5, 0.6),
      near1Label: pop(st, b[2] + 0.9, 0.5),
    };
  }
  if (mode === 'perfriend') return { ...IDLE, pf: perFriend(st, beats, d) };
  const [b0] = beatsN(beats, 1, d);
  const L = Math.max(1, d - 0.8 - b0);
  const at = (f: number) => b0 + L * f;
  if (mode === 'eth1999') {
    const out = inOut(progress(st, 0, 0.7));
    return {
      ...END_DIGITS,
      recordsOut: out,
      rowsOut: out,
      near1Label: 1 - out,
      // "In 1999 Russell Impagliazzo and Ramamohan Paturi turned that experience into a bet: …"
      year: pop(st, b0 + 0.2, 0.5),
      names: pop(st, at(0.12), 0.5),
      wall: clamp01(progress(st, at(0.55), 1.4)),
      wallLabel: pop(st, at(0.8), 0.5),
    };
  }
  if (mode === 'eth') {
    return {
      ...END_ETH1999,
      // "The base can be lowered, but never to 1."
      pin: slide(st, 1.308, [[at(0.08), 1.2, AT_WALL]]),
      never: pop(st, at(0.3), 0.5),
      // "…every extra friend costs at least some fixed multiplier."
      multiplier: pop(st, at(0.7), 0.5),
    };
  }
  // nofloor: "So breaking the bet doesn't need a base of 1. It needs a base with no floor: one that
  // keeps sliding towards 1 as the dinner grows. And every algorithm hit the same wall first."
  const slideAt = at(0.42);
  // Clamped to the scene: the marker never quite reaches 1, even on the settled last frame.
  const u = Math.max(0, Math.min(st, d) - slideAt);
  const pin = 1 + (AT_WALL - 1) * Math.exp(-0.55 * u);
  const trail = [0.8, 1.8, 3.0, 4.4].filter((k) => u > k).map((k) => 1 + (AT_WALL - 1) * Math.exp(-0.55 * k));
  return {
    ...END_ETH,
    year: 0,
    names: 0,
    never: 0,
    multiplier: 0,
    pin,
    notOne: pop(st, at(0.1), 0.5),
    wallGone: clamp01(progress(st, at(0.3), 1.0)),
    noFloor: pop(st, at(0.33), 0.5),
    noFloorSub: pop(st, at(0.45), 0.5),
    trail,
  };
}

/** Horizontal position of a base value on the board's number line (1 at x = 160, 2 at x = 1440). */
export const xOf = (v: number): number => 160 + (v - 1) * 1280;

/** A marker that heads towards 1 from `from`, starting at `at`, ever slower; never quite 1 by `d`. */
const towardsOne = (st: number, d: number, at: number, from: number, rate = 0.5): number => {
  const u = Math.max(0, Math.min(st, d) - at);
  return 1 + (from - 1) * Math.exp(-rate * u);
};

/**
 * perfriend. Line 0: "And for a hard puzzle, the bits on the lines can be kept in proportion to the
 * number of friends. So a base per bit that slides towards 1 is a base per friend that slides towards
 * 1 too. That's a base with no floor, and that's what breaks the bet." Line 1: "So in Claude's proof,
 * what broke the bet is a saving of one twelfth, taken from the octonions' multiplication table and
 * repeated level after level." Reveals sit where their words fall in each line.
 */
function perFriend(st: number, beats: number[], d: number): PerFriend {
  const [b0, b1] = beatsN(beats, 2, d);
  const L0 = Math.max(1, b1 - 0.35 - b0);
  const L1 = Math.max(1, d - 1.6 - b1);
  const at0 = (f: number) => b0 + L0 * f;
  const at1 = (f: number) => b1 + L1 * f;
  // The per-friend marker slides until it presses on the floor (just above WALL); once the floor
  // comes down it carries on towards 1.
  const floorAt = at0(0.83);
  const floorGone = clamp01(progress(st, floorAt, 1.0));
  // Pressed against the floor, the needle stays just clear of the bricks so it reads.
  const press = AT_WALL - 0.01;
  const toFloor = slide(st, AT_WALL, [[at0(0.6), 0.8, press]]);
  const friendPin = floorGone > 0 ? Math.min(toFloor, towardsOne(st, d, floorAt + 0.3, press, 0.55)) : toFloor;
  return {
    on: inOut(progress(st, 0, 0.8)),
    link: pop(st, at0(0.24), 0.6),
    // Both needles stay visibly short of the 1 mark: the base tends to 1, it never gets there.
    bitPin: Math.max(1.035, towardsOne(st, d, at0(0.43), PF_BIT_START, 0.45)),
    friendPin: Math.max(1.035, friendPin),
    floorGone,
    noFloor: pop(st, at0(0.84), 0.6),
    chip: pop(st, at1(0.38), 0.6),
  };
}
