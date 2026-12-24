// PrizeBoard: chapter 8, "Who gets the million?" (script rows 75-83), on the board stage.
// Pure numbers and strings (no Remotion or React), checked by test/prize-board.test.ts.
//
// glass (1 line, rows 75 and 77): the prize medal behind glass, centred, a padlock clicks shut.
//   `from: 'rules'` (row 77) starts where `rules` ended: case on the left, the three boxes
//   showing; the boxes wipe and the case slides back to the centre.
// rules (1 line, row 76): the case slides left; three chalk boxes "published", "two years",
//   "accepted" draw in as they are named; a green "Lean ✓" badge flies in and hovers over the
//   first box (which ticks), and the third box pulses empty on "that last one".
// four (5 lines, rows 78-82): line 1 four empty pedestals rise and the case shrinks to the top;
//   lines 2-5 fill pedestal i under a spotlight (the robot, the Madrid pair, the smooth-push pair,
//   the dashed ghost vortex with "?"). Earlier pedestals stay, dimmed.
// all (1 line, row 83): the four filled pedestals, all lit at once; the medal shrinks.
import { beatAt, clamp01, easeOutCubic, fit, progress, sceneTime } from './steps.ts';

export type PrizeCandidate = {
  /** Name lines on the pedestal's face (one or two). */
  name: string[];
  /** The reason, in the accent colour, under the name (one or two lines). */
  note: string[];
};

export type PrizeBoardProps = {
  mode: 'glass' | 'rules' | 'four' | 'all';
  /** glass only: 'rules' starts from the end of the rules scene (row 77). */
  from?: 'rules';
  /** rules: checkbox labels, top to bottom. */
  boxes?: string[];
  /** four / all: the four candidates, left to right. */
  candidates?: PrizeCandidate[];
  /**
   * Scene seconds that override the estimated in-line moments (set after TTS from word timings):
   * rules: [published, two years, accepted, Lean badge, "that last one"];
   * all: [medal shrinks, pedestals light]. Missing entries keep the estimate.
   */
  at?: number[];
};

export const BOXES = ['published', 'two years', 'accepted'];
export const LEAN = 'Lean ✓';

/** Script rows 79-82, as on screen. */
export const CANDIDATES: PrizeCandidate[] = [
  { name: ['OpenAI'], note: ['full proof + Lean'] },
  { name: ['Córdoba &', 'Martínez-Zoroa'], note: ['the route'] },
  { name: ['Alpöge &', 'Buckmaster'], note: ['smooth push,', 'related equations'] },
  { name: ['nobody yet'], note: ['the fluid', 'nobody pushes'] },
];

const easeInOut = (p: number): number => {
  const x = clamp01(p);
  return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
};

const ordered = (beats: number[], n: number, gap: number): number[] => {
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const has = beats[i] !== undefined && Number.isFinite(beats[i]);
    const raw = has ? beatAt(beats, i) : i ? out[i - 1] + gap : 0;
    out.push(Math.max(i ? out[i - 1] : 0, raw, 0));
  }
  return out;
};

export type PrizeBoardState = {
  T: number;
  /** Case placement: weights towards the left (rules), the top of the pedestals (four) and tiny (all). */
  toLeft: number;
  toTop: number;
  shrink: number;
  /** The case itself appearing (0..1), the padlock closing. */
  caseIn: number;
  lock: number;
  /** rules: each box drawing in, its label, the first box's tick, the Lean badge, the third box's pulse. */
  draw: number[];
  label: number[];
  tick: number;
  badge: number;
  pulse: number;
  /** four / all: pedestals rising, each figure filling, its spotlight, its dimming once the next one comes. */
  rise: number;
  fill: number[];
  light: number[];
  dim: number[];
  /** all: every spotlight on at once. */
  allLit: number;
};

const ZERO4 = [0, 0, 0, 0];

export function frameState(p: PrizeBoardProps, time: number, beats: number[], dur: number): PrizeBoardState {
  const t = sceneTime(time, dur);
  const d = Number.isFinite(dur) && dur > 0 ? dur : 1;
  const T = Number.isFinite(time) ? Math.max(0, Math.min(time, d)) : 0;
  const at = (s: number, len: number) => easeOutCubic(progress(t, fit(s, len, d), len));
  const over = (i: number, est: number) => {
    const v = p.at?.[i];
    return v !== undefined && Number.isFinite(v) ? Math.max(0, v) : est;
  };
  const n = p.mode === 'four' ? 5 : 1;
  const b = ordered(beats, n, 3);
  // Length of the scene's (last) line, for moments inside it.
  const lineLen = Math.max(1, d - 0.8 - b[n - 1]);
  const base: PrizeBoardState = {
    T,
    toLeft: 0,
    toTop: 0,
    shrink: 0,
    caseIn: 1,
    lock: 1,
    draw: [0, 0, 0],
    label: [0, 0, 0],
    tick: 0,
    badge: 0,
    pulse: 0,
    rise: 0,
    fill: [...ZERO4],
    light: [...ZERO4],
    dim: [...ZERO4],
    allLit: 0,
  };

  if (p.mode === 'glass') {
    if (p.from === 'rules') {
      const back = easeInOut(progress(t, fit(b[0] * 0.5, 0.9, d), 0.9));
      const wipe = 1 - at(b[0] * 0.5, 0.5);
      return {
        ...base,
        toLeft: 1 - back,
        draw: [wipe, wipe, wipe],
        label: [wipe, wipe, wipe],
        tick: wipe,
        badge: wipe,
      };
    }
    // Row 75 opens under the chapter card: the case is there from frame 0 and rises into place.
    return {
      ...base,
      caseIn: easeOutCubic(progress(t, 0, 0.8)),
      lock: at(b[0] + 0.6, 0.35),
    };
  }

  if (p.mode === 'rules') {
    const L = lineLen;
    const tPub = over(0, b[0] + 0.36 * L);
    const tTwo = over(1, b[0] + 0.46 * L);
    const tAcc = over(2, b[0] + 0.58 * L);
    const tLean = over(3, b[0] + 0.74 * L);
    const tLast = over(4, b[0] + 0.9 * L);
    const firstDraw = Math.min(tPub, b[0] + 0.4);
    return {
      ...base,
      toLeft: easeInOut(progress(t, fit(Math.min(b[0], 0.2), 0.9, d), 0.9)),
      // The boxes are drawn empty early (so the stage carries them), labels light as they are named.
      draw: [0, 1, 2].map((i) => progress(t, fit(firstDraw + i * 0.25, 0.5, d), 0.5)),
      label: [tPub, tTwo, tAcc].map((s) => at(s, 0.4)),
      badge: at(tLean, 0.6),
      tick: progress(t, fit(tLean + 0.6, 0.45, d), 0.45),
      pulse: Math.sin(Math.PI * clamp01(progress(t, fit(tLast, 1.4, d), 1.4))) * at(tLast, 0.2),
    };
  }

  if (p.mode === 'four') {
    const fill = [1, 2, 3, 4].map((i) => at(b[i] + 0.3, 0.7));
    const light = fill.map((f, i) => (i < 3 ? f * (1 - at(b[i + 2] + 0.1, 0.5)) : f));
    return {
      ...base,
      toTop: easeInOut(progress(t, fit(b[0], 1.1, d), 1.1)),
      rise: easeOutCubic(progress(t, fit(b[0] + 0.3, 1.0, d), 1.0)),
      fill,
      light,
      dim: fill.map((_, i) => (i < 3 ? at(b[i + 2] + 0.1, 0.5) : 0)),
    };
  }

  // all
  const tShrink = over(0, b[0] + 0.3);
  const tLit = over(1, b[0] + 0.32 * lineLen);
  const allLit = at(tLit, 0.6);
  return {
    ...base,
    toTop: 1,
    shrink: easeInOut(progress(t, fit(tShrink, 1.4, d), 1.4)),
    rise: 1,
    fill: [1, 1, 1, 1],
    light: [allLit, allLit, allLit, allLit],
    dim: [1 - allLit, 1 - allLit, 1 - allLit, 1 - allLit],
    allLit,
  };
}
