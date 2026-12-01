// Pure state of the Interpolate scenes (OpenAI's route, the article's figure 5).
//   curve (4 beats) a door with a minus sign, "OpenAI" (0); a condition card, "a small formula in
//         1s and 0s", one friend (Bea) turning into a blend of friends weighted w(T), a dial T at 0,
//         the blend collapsing back at "just that friend", "T = 0: the original problem · hard" (1);
//         the dial turning to 1, 2, 3 … Q, the blend back on, the four friends falling from one
//         tangle into two small groups, the cheap points T = 1…Q on the T axis, "cheap" (2); the top
//         fades, the points rise onto the curve H(T) as it draws, the arrow back to T = 0, "exact",
//         "H(0) = the count" (3). Reveals sit where their words fall in each line (fractions below).
//   swaps (5 beats) two groups trading members, the groupings the blends must reach (0); a swap of
//         a and b: the sum stays (+1), the difference flips (-1) (1); dots over "parts flipped"
//         zigzagging +1, -1, +1… and a smooth curve that misses them (2); a wiggly high-degree curve
//         that hits every dot, "high degree = more readings", then a bell curve under the dots, "like
//         coin tosses" (3); a window in the middle where the curve follows the zigzag exactly, the
//         tails "paid separately", "exact" (4). Left half: groups and the swap; right half: the plot.
// No Remotion or React here.
import { beatsN, clamp01, durOr, fin, pop, progress, sceneTime } from './ease.ts';

export type InterpolateMode = 'curve' | 'swaps';
export type InterpolateProps = { mode?: InterpolateMode };

export const EASY = 5;

export type InterpolateState = {
  mode: InterpolateMode;
  /** curve: the door (line 0), the condition card and its formula, the blend (0 one friend … 1
   * a blend), the dial (appear, and T as a number 0 … EASY), the "T = 0 · hard" label, the four
   * friends (appear, and split 0 tangle … 1 two groups), "cheap", and the top fading for the curve. */
  door: number;
  card: number;
  formula: number;
  blend: number;
  dial: { appear: number; value: number };
  original: number;
  hard: number;
  friends: { appear: number; split: number };
  cheap: number;
  top: number;
  rise: number;
  h0label: number;
  draw: number;
  h0: number;
  easy: number[];
  back: number;
  swap: { appear: number; turn: number; signs: number };
  bell: { appear: number; window: number; tails: number };
  /** swaps: the two groups and their members hopping (hop is a 0..1 phase), the parity plot. */
  groups: { appear: number; hop: number };
  zig: { appear: number; dots: number; label: number; tryCurve: number; wiggle: number; degree: number; fit: number; exact: number };
};

const CURVE_OFF = {
  door: 0,
  card: 0,
  formula: 0,
  blend: 0,
  dial: { appear: 0, value: 0 },
  original: 0,
  hard: 0,
  friends: { appear: 0, split: 0 },
  cheap: 0,
  top: 0,
  rise: 0,
  h0label: 0,
};

export function frameState(props: InterpolateProps, t: number, beats: number[], dur: number): InterpolateState {
  const st = sceneTime(fin(t), dur);
  const d = durOr(dur);
  const idle = { appear: 0, turn: 0, signs: 0 };
  const noZig = { appear: 0, dots: 0, label: 0, tryCurve: 0, wiggle: 0, degree: 0, fit: 0, exact: 0 };
  if (props.mode === 'swaps') {
    const b = beatsN(beats, 5, d);
    // Scene second at fraction k of line i (the last line runs to the scene end).
    const at = (i: number, k: number) => b[i] + ((i < 4 ? b[i + 1] : d) - b[i]) * k;
    // Members hop between the groups during line 0, in a loop of 2.4 s, then settle.
    const hopT = st - (b[0] + 1.0);
    const hop = hopT <= 0 || st > b[1] ? 0 : (hopT % 2.4) / 2.4;
    const wiggleOff = 1 - pop(st, at(3, 0.55), 0.5);
    return {
      ...CURVE_OFF,
      mode: 'swaps',
      draw: 0,
      h0: 0,
      easy: Array.from({ length: EASY }, () => 0),
      back: 0,
      groups: { appear: pop(st, b[0] - 0.2, 0.5), hop: clamp01(hop) },
      // "A swap hides a sign: swap two things, and their sum stays put while their difference flips."
      swap: { appear: pop(st, b[1] - 0.1, 0.5), turn: clamp01(progress(st, at(1, 0.3), 1.2)), signs: pop(st, at(1, 0.55), 0.5) },
      zig: {
        appear: pop(st, b[2] - 0.1, 0.5),
        dots: clamp01(progress(st, b[2] + 0.4, 2.0)),
        label: pop(st, at(2, 0.4), 0.5),
        // "…a second polynomial … that copies that zigzag": a smooth try that misses the dots.
        tryCurve: pop(st, at(2, 0.75), 0.6) * (1 - pop(st, b[4] + 0.4, 0.6)),
        // "A polynomial that zigzags everywhere needs a high degree…"
        wiggle: pop(st, b[3] + 0.3, 0.5) * wiggleOff,
        degree: pop(st, at(3, 0.25), 0.5) * wiggleOff,
        fit: clamp01(progress(st, b[4] + 0.4, 1.2)),
        exact: pop(st, at(4, 0.8), 0.5),
      },
      // "…like counting heads in many coin tosses: it almost always lands near the middle."
      bell: { appear: pop(st, at(3, 0.6), 0.6), window: pop(st, b[4] + 0.3, 0.6), tails: pop(st, at(4, 0.4), 0.5) },
    };
  }
  const b = beatsN(beats, 4, d);
  // Scene second at fraction k of line i (the last line ends 0.8 s before the scene does).
  const at = (i: number, k: number) => b[i] + ((i < 3 ? b[i + 1] : d - 0.8) - b[i]) * k;
  // Where the words fall (character index / length of the spoken line), see timeline.ts curve-0x.
  const L1 = { formula: 0.125, replaces: 0.463, weighted: 0.583, dial: 0.684, zero: 0.708, just: 0.793, original: 0.853, hard: 0.96 };
  const L2 = { one: 0.06, two: 0.085, three: 0.11, more: 0.17, groups: 0.455, cheap: 0.9 };
  const L3 = { polynomials: 0.136, cheapReadings: 0.528, exactly: 0.75, readOff: 0.847 };
  // The dial: 0 through line 1, then 1, 2, 3 and on to Q as they are said.
  const steps: [number, number][] = [
    [at(2, L2.one), 1],
    [at(2, L2.two), 2],
    [at(2, L2.three), 3],
    [at(2, L2.more), EASY],
  ];
  let value = 0;
  for (const [when, v] of steps) value += (v - value) * pop(st, when - 0.15, 0.45);
  // The blend: on at "replaces", back to one friend at "just that friend", on again as T leaves 0.
  const blend = pop(st, at(1, L1.replaces), 0.8) * (1 - pop(st, at(1, L1.just), 0.6)) + pop(st, at(2, L2.one) - 0.15, 0.6);
  const top = 1 - pop(st, b[3] + 0.1, 0.6);
  return {
    mode: 'curve',
    door: pop(st, b[0] - 0.1, 0.6) * (1 - pop(st, b[1] - 0.3, 0.4)),
    card: pop(st, b[1], 0.6) * top,
    formula: pop(st, at(1, L1.formula), 0.5) * top,
    blend: Math.min(1, blend),
    dial: { appear: pop(st, at(1, L1.dial) - 0.2, 0.5) * top, value },
    original: pop(st, at(1, L1.original) - 0.2, 0.5) * (1 - pop(st, at(2, L2.one) - 0.2, 0.4)),
    hard: pop(st, at(1, L1.hard) - 0.3, 0.4) * (1 - pop(st, at(2, L2.one) - 0.2, 0.4)),
    friends: { appear: pop(st, b[2], 0.5) * top, split: clamp01(progress(st, at(2, L2.one), at(2, L2.groups) - at(2, L2.one) + 0.4)) },
    cheap: pop(st, at(2, L2.cheap), 0.5),
    top,
    // "Because the weights are polynomials in T, the result is a polynomial…": the curve draws, the
    // cheap points rise onto it; "A few cheap readings pin that curve down exactly": the arrow back.
    draw: clamp01(progress(st, at(3, L3.polynomials), 2.2)),
    rise: clamp01(progress(st, at(3, L3.polynomials) + 0.4, 1.4)),
    h0: pop(st, at(3, L3.readOff), 0.5),
    h0label: pop(st, at(3, L3.readOff), 0.5),
    easy: Array.from({ length: EASY }, (_, i) => pop(st, steps[Math.min(i, 3)][0] + (i === EASY - 1 ? 0.4 : 0) - 0.1, 0.35)),
    back: clamp01(progress(st, at(3, L3.exactly), 1.0)),
    swap: idle,
    bell: { appear: 0, window: 0, tails: 0 },
    groups: { appear: 0, hop: 0 },
    zig: noZig,
  };
}
