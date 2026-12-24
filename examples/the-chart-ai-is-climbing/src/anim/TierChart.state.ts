// TierChart: scenes 2–9 of the script as ONE scene, so the chart, its marks and the marker are
// the same elements from the first line to the last: the marker travels from row to row, the row
// being told lights up, and each mark appears on the line that tells it. Three close-ups go over
// the chart and come back to it: the new padlock (script scene 7), the old one and the machine
// (8b), the years it takes (end of 9). Pure state; times hang from the line beats (LINE).
import { clamp01, sceneTime } from './steps.ts';
import { beatOr, clock, lin, ramp } from './beat.ts';
import { BY_DATE, HOOK_TO, MARKS, rowY } from './chart.ts';

/** Line index (beat) where each part of the script starts. */
export const LINE = {
  bottom: 0,
  video: 1,
  million: 2,
  solved: 3,
  checked: 4,
  textbooks: 5,
  october: 6,
  locks: 7,
  unused: 8,
  dented: 9,
  newLocks: 10,
  attack: 11,
  onPaper: 12,
  atoms: 13,
  topRow: 14,
  untouched: 15,
  wayIn: 16,
  machine: 17,
  notBroken: 18,
  count: 19,
  years: 20,
} as const;

export const STAGES = ['2', '3', '4', '5', '5b', '6', '7', '8', '8b', '9'] as const;
export type Stage = (typeof STAGES)[number];
/** The line each stage (script scene) starts on. */
const STARTS: Record<Stage, number> = {
  '2': LINE.bottom,
  '3': LINE.million,
  '4': LINE.textbooks,
  '5': LINE.locks,
  '5b': LINE.unused,
  '6': LINE.newLocks,
  '7': LINE.onPaper,
  '8': LINE.topRow,
  '8b': LINE.wayIn,
  '9': LINE.notBroken,
};
export type TierChartProps = Record<string, never>;

/** Row the marker sits at during each stage (it never reaches the top row). */
export const AT: Record<Stage, number> = { '2': 0, '3': 1, '4': 2, '5': 3, '5b': 3, '6': 4, '7': 4, '8': 4, '8b': 4, '9': 4 };
const LIT: Record<Stage, number> = { '2': 0, '3': 1, '4': 2, '5': 3, '5b': 3, '6': 4, '7': 4, '8': 5, '8b': 5, '9': -1 };

/** Brightness of row r once stage `s` has settled: lit 1, already climbed 0.5, not reached 0.22. */
export const glowOf = (s: Stage | null, r: number): number => {
  if (s === null) return 0.7;
  if (s === '9') return 0.92;
  if (s === '5') return r >= 3 ? 0.8 : 0.5;
  const lit = LIT[s];
  return r === lit ? 1 : r < lit ? 0.5 : 0.22;
};

/**
 * The hand-over from the real chart: for HANDOVER_WAIT seconds (the cross-fade) the redrawn chart
 * has the capture's geometry, then it grows to its own over HANDOVER_TRIP while the marker settles
 * on the bottom row, which is where the hook left it.
 */
export const HANDOVER_WAIT = 0.65;
export const HANDOVER_TRIP = 0.7;

export type TierChartFrame = {
  /** Marker height in the chart's own geometry (the component squeezes it with the chart while `grow` < 1). */
  markerY: number;
  /** 0: the chart has the real capture's top, bottom and row heights; 1: its own. */
  grow: number;
  glow: number[];
  /** The drawing of each row, 0..1 (rows 3–5: their padlocks). */
  icon: number[];
  /** The words of each row, 0..1. */
  desc: number[];
  /** Pulse of the play button ("makes a video"). */
  play: number;
  /** The five marks, in the order of MARKS. */
  marks: number[];
  /** "A computer checked the proofs": the tick on the two million-dollar marks. */
  checked: number;
  /** Legend entries: solved, attacked. */
  legend: number[];
  /** The page torn out of the textbook: it falls and is gone at 1. */
  torn: number;
  bench: number;
  dent: number;
  dots: number;
  /** Close-up of the new padlock (script scene 7). */
  zoom7: number;
  notch: number;
  panel: number;
  /** The step counter racing, 0..1. */
  count: number;
  /** The counter has gone past "atoms in the universe". */
  passed: number;
  /** Bank, chat bubble and the two names on the top row. */
  extras: number;
  /** The marker nudging the top row and staying under it (0 at rest). */
  bump: number;
  tag: number;
  /** Close-up of the old padlock and the machine (script scene 8b). */
  zoom8: number;
  machine: number;
  notBuilt: number;
  /** The two chips of that close-up: gone before the padlock travels back. */
  chips8: number;
  /** Script scene 9: each mark pulses in date order (0 at rest). */
  pulse: number[];
  five: number;
  /** Close-up of the calendar and the doors (last line). */
  years: number;
  swaps: number[];
  /** Calendar pages flipped so far (not a 0..1 value). */
  flips: number;
};

const bell = (T: number, start: number, len: number): number => Math.sin(Math.PI * clamp01((T - start) / len));

export const frameState = (_props: TierChartProps, t: number, beats: number[], dur: number): TierChartFrame => {
  const T = sceneTime(t, dur);
  const c = clock(t, dur);
  const b = (i: number, delay = 0) => beatOr(beats, i, delay);
  const ev = (line: number, delay: number, len = 0.4) => ramp(T, b(line, delay), len, dur);
  // one move per stage: the marker and the lighting travel just before the stage's first word
  const moves = STAGES.map((s, k) => (k === 0 ? ramp(T, 0.05, 0.5, dur) : ramp(T, b(STARTS[s], -0.3), 0.6, dur)));
  const trips = STAGES.map((s, k) => (k === 0 ? lin(T, HANDOVER_WAIT, HANDOVER_TRIP, dur) : moves[k]));
  let markerY = rowY(HOOK_TO);
  const glow = [0, 1, 2, 3, 4, 5].map((r) => glowOf(null, r));
  STAGES.forEach((s, k) => {
    const prev = k === 0 ? null : STAGES[k - 1];
    const fromY = prev === null ? rowY(HOOK_TO) : rowY(AT[prev]);
    const ease = k === 0 ? trips[k] * trips[k] * (3 - 2 * trips[k]) : trips[k];
    markerY += (rowY(AT[s]) - fromY) * ease;
    for (let r = 0; r < 6; r++) glow[r] += (glowOf(s, r) - glowOf(prev, r)) * moves[k];
  });
  const bump = bell(c, b(LINE.untouched, 0.15), 0.7);
  const out7 = ramp(T, b(LINE.topRow, -0.45), 0.5, dur);
  const out8 = ramp(T, b(LINE.notBroken, -0.45), 0.5, dur);
  return {
    markerY: markerY - 34 * bump,
    grow: ramp(T, HANDOVER_WAIT, HANDOVER_TRIP, dur),
    glow: glow.map(clamp01),
    icon: [ev(LINE.bottom, 0.2), ev(LINE.million, 0.2), ev(LINE.textbooks, 0.2), ev(LINE.locks, 0.4), ev(LINE.locks, 1.4), ev(LINE.locks, 2.4)],
    desc: [ev(LINE.bottom, 0.5), 0, ev(LINE.october, 1.3), ev(LINE.unused, 0.4), ev(LINE.newLocks, 0.5), ev(LINE.topRow, 1.7)],
    play: bell(c, b(LINE.video, 0.5), 0.8),
    marks: [ev(LINE.solved, 0.4), ev(LINE.solved, 1.7), ev(LINE.october, 4.6), ev(LINE.dented, 0.5), ev(LINE.attack, 1.45)], // "ETH · Oct" on "Exponential", "30 Nov" on "found"
    checked: ev(LINE.checked, 0.3),
    legend: [ev(LINE.solved, 2.3), ev(LINE.dented, 0.9)],
    torn: lin(T, b(LINE.october, 3.56), 0.9, dur), // the page falls on "fell"
    bench: ev(LINE.unused, 0.3),
    dent: ev(LINE.dented, 0.5, 0.3),
    dots: ev(LINE.newLocks, 0.6, 0.8),
    zoom7: ramp(T, b(LINE.onPaper, -0.5), 0.5, dur) * (1 - out7),
    notch: ev(LINE.onPaper, -0.15, 0.3),
    panel: ev(LINE.atoms, 0) * (1 - ramp(T, b(LINE.topRow, -0.9), 0.35, dur)), // gone before the veil lifts
    // Cartesia word times: the counter passes "atoms" (2.14 s into the line) as the word is said
    // two legs: up to the flag (0.38, 10^80) as "atoms" is said, then a sprint to the end (10^3130)
    // that finishes with time to read it before the panel goes
    count: 0.38 * lin(T, b(LINE.atoms, 0.92), 1.22, dur) + 0.62 * lin(T, b(LINE.atoms, 2.14), 0.6, dur),
    passed: ev(LINE.atoms, 2.14, 0.3),
    extras: ev(LINE.topRow, 1.3),
    bump,
    tag: ev(LINE.wayIn, 2.0), // "thirty"
    zoom8: ramp(T, b(LINE.machine, -0.1), 0.6, dur) * (1 - out8),
    machine: lin(T, b(LINE.machine, 0.5), 0.9, dur),
    notBuilt: ev(LINE.machine, 2.2, 0.35), // "machine nobody has built yet"
    chips8: 1 - ramp(T, b(LINE.notBroken, -0.8), 0.3, dur),
    pulse: MARKS.map((_, m) => Math.max(bell(c, b(LINE.count, 0.15 + BY_DATE.indexOf(m) * 0.45), 0.5), m === BY_DATE[BY_DATE.length - 1] ? bell(c, b(LINE.count, 3.5), 0.7) : 0)),
    five: ev(LINE.count, 2.5, 0.35),
    years: ramp(T, b(LINE.years, -0.1), 0.5, dur),
    swaps: [lin(T, b(LINE.years, 0.6), 0.8, dur), lin(T, b(LINE.years, 1.5), 1.6, dur) * 0.55],
    flips: Math.max(0, c - b(LINE.years, 0.2)) * 3,
  };
};
