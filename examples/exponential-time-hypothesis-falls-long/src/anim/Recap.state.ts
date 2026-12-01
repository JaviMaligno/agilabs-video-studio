// Pure state of the Recap scene (the closer): the whole video in four drawn tiles.
//   line 0 "The puzzle was a dinner. The bet said its cost would always explode. The wall was the
//          tangle, and the way through was a minus sign: …": four tile frames sit faint from the
//          start (the stage is never empty); each drawing (dinner table, base dial with its floor,
//          tangled drawing with a cut, the minus sign) and its one-word label light on the word that
//          names it (markAt: dinner, bet, wall, minus), the newest one glowing until the next lands.
//   line 1 "In 2019, one of the field's leading experts put this at seventy to thirty against. Now
//          it's something the models can find.": a "70 : 30 against (2019)" chip on "seventy",
//          then "→ found by models" on "Now".
// Without marks, the steps sit at fractions of each spoken line. No Remotion or React here.
import { beatsN, durOr, fin, pop, sceneTime } from './ease.ts';

export type RecapKey = 'dinner' | 'bet' | 'wall' | 'minus';
export type RecapProps = { markAt?: Partial<Record<RecapKey, number>> };

export const KEYS: RecapKey[] = ['dinner', 'bet', 'wall', 'minus'];
/** Where each word sits in line 0, as a fraction of its spoken length (fallback without marks). */
const FRACTION: Record<RecapKey, number> = { dinner: 0.11, bet: 0.16, wall: 0.38, minus: 0.6 };
const GAP = 0.35;
const TAIL = 1.6;

export type RecapState = {
  /** Tile frames (faint outlines), on from the start. */
  frames: number;
  /** Per tile: 0..1 drawing and label lit. */
  tiles: number[];
  /** Per tile: 0..1 glow while it is the newest one named. */
  glow: number[];
  /** "70 : 30 against (2019)", then "→ found by models". */
  odds: number;
  found: number;
};

export function frameState(props: RecapProps, t: number, beats: number[], dur: number): RecapState {
  const st = sceneTime(fin(t), dur);
  const d = durOr(dur);
  // The closer may end on line 0 alone (the odds line was cut): then no chips, last tile keeps glowing.
  const two = beats.length >= 2;
  const [b0, b1] = two ? beatsN(beats, 2, d) : [beatsN(beats, 1, d)[0], d + GAP];
  const L0 = Math.max(1, b1 - GAP - b0);
  const L1 = Math.max(1, d - TAIL - b1);
  const m = props.markAt ?? {};
  const at = KEYS.map((k) => fin(m[k] ?? Number.NaN, b0 + FRACTION[k] * L0));
  const tiles = at.map((a) => pop(st, a - 0.1, 0.5));
  return {
    frames: pop(st, 0, 0.4),
    tiles,
    glow: tiles.map((v, i) => (i < KEYS.length - 1 ? v * (1 - pop(st, at[i + 1] - 0.1, 0.4)) : v * (1 - pop(st, b1, 0.6)))),
    odds: two ? pop(st, b1 + 0.42 * L1, 0.5) : 0,
    found: two ? pop(st, b1 + 0.68 * L1, 0.5) : 0,
  };
}
