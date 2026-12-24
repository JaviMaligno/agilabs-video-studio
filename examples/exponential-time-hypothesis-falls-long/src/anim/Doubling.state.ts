// Pure state of the Doubling scene ("finding": why trying every guest list explodes).
//   5 beats: friends join one by one and the block of guest lists doubles with each, 2 → 1,024
//   for 10 friends (0); the block shrinks to a speck inside "≈ 1 billion" lists for 30 friends (1);
//   100 friends: a field of computers, "a million, a billion lists a second each" (2); an
//   hourglass, "≈ 40M years" (3); the question "how much better than try them all?" (4).
// Figures as the article writes them (factcheck.md). No Remotion or React here.
import { beatsN, clamp01, durOr, fin, inOut, pop, progress, sceneTime } from './ease.ts';

export type DoublingProps = Record<string, never>;

/** Friends that join before the 1,024 lists (2^10). */
export const STEPS = 10;

export type DoublingState = {
  /** Continuous doubling: k + p means step k done and the copy of step k+1 p of the way out. */
  growth: number;
  /** Friends shown in the lane: marker k (1-based) is in once friends ≥ k − 1 (it joins as its step starts). */
  friends: number;
  /** The single list before anyone is added. */
  start: number;
  /** "1,024 lists · 10 friends". */
  first: number;
  /** 0..1: the block shrinks to a speck and the billion field appears. */
  zoom: number;
  billion: number;
  /** Lists stage gone, computers coming in (0..1 each). */
  listsOut: number;
  computers: number;
  computersLabel: number;
  hourglass: number;
  /** 0..1 of sand run through the hourglass. */
  sand: number;
  years: number;
  question: number;
};

export function frameState(_props: DoublingProps, t: number, beats: number[], dur: number): DoublingState {
  const st = sceneTime(fin(t), dur);
  const d = durOr(dur);
  const b = beatsN(beats, 5, d);
  // "…every friend you add doubles the lists to try": the doubling runs over the second half of line 0.
  const g0 = b[0] + (b[1] - b[0]) * 0.32;
  const g1 = b[1] - 0.5;
  const growth = STEPS * clamp01(progress(st, g0, Math.max(0.5, g1 - g0)));
  return {
    growth,
    friends: growth,
    start: pop(st, b[0], 0.4),
    first: pop(st, g1 - 0.1, 0.4),
    // "With thirty friends, that's about a billion lists."
    zoom: inOut(progress(st, b[1] + 0.3, 1.4)),
    billion: pop(st, b[1] + (b[2] - b[1]) * 0.55, 0.5),
    // "With a hundred, a million computers, each checking a billion lists a second,"
    listsOut: inOut(progress(st, b[2], 0.6)),
    computers: clamp01(progress(st, b[2] + (b[3] - b[2]) * 0.25, 1.8)),
    computersLabel: pop(st, b[2] + (b[3] - b[2]) * 0.25, 0.5),
    // "would need some 40 million years."
    hourglass: pop(st, b[3], 0.5),
    sand: clamp01(progress(st, b[3] + 0.3, Math.max(1, d - b[3] - 0.6))),
    years: pop(st, b[3] + (b[4] - b[3]) * 0.4, 0.5),
    question: pop(st, b[4] + (d - b[4]) * 0.35, 0.6),
  };
}

/** Layout of the block of 2^k lists: columns, rows (columns double on odd steps, rows on even). */
export const blockShape = (k: number): { cols: number; rows: number } => ({ cols: 2 ** Math.ceil(k / 2), rows: 2 ** Math.floor(k / 2) });
