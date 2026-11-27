// Pure state of the RobotFence scenes (chapter 4, rows 38-43): a small robot on a plane, a ring
// fence around a prize, and a cost meter beside it. Landscape adaptation of ReachMap + Meter from
// being-wrong-can-be-free. One map in every mode, so consecutive scenes blend without a jump: the
// end state of each mode is the start state of the next (intro → free → blind → gapfront →
// gapback → question).
//
// Paths, glow and timings are illustrative; the only data are the costs on the meter (1.116 and
// 0.029, from the article) and the meter's scale. No Remotion or React here.
import { beatAt, clamp01, fit, progress, sceneTime } from './steps.ts';

export type RobotFenceMode = 'intro' | 'free' | 'blind' | 'gapfront' | 'gapback' | 'question';

export type RobotFenceProps = {
  mode: RobotFenceMode;
  /**
   * Scene seconds (from `atMarks` in the timeline). intro: [robot appears, fence draws].
   * question: ["same mistake" pulse, card with the first question, strike + real question].
   */
  at?: (number | undefined)[];
};

// ---------------------------------------------------------------------------------------------
// The world (world units; the prize at the origin).

export const RING = { inner: 3.5, outer: 5.0 } as const;
/** Robot body radius (the sprite is the body). */
export const ROBOT_R = 0.62;
export const START = { x: -7.6, y: 0 } as const;
/** Robot centre on contact with the outer rim, on the straight route (y = 0). */
export const CONTACT_X = -RING.outer - ROBOT_R;
/** Where the robot backs off to between charges. */
export const BACK_X = -6.9;
/** free: the two robots ride in parallel lanes, this far above (truth) and below (rulebook). */
export const LANE = 0.95;
/** Contact x in a lane at height LANE. */
export const LANE_CONTACT_X = -Math.sqrt(RING.outer ** 2 - LANE ** 2) - ROBOT_R;
/** free: number of moves before the fence stops both robots (the panel shows moves + 1 stop). */
export const MOVES = 5;
/** Angular width of the gap in the fence, radians. */
export const GAP = 0.62;
export const GLOW_FULL = 13;

export type View = { x0: number; x1: number; y0: number; y1: number };
export const VIEW: View = { x0: -8.7, x1: 5.9, y0: -5.75, y1: 5.75 };

// ---------------------------------------------------------------------------------------------
// The cost meter: 0 = as good as the truth, 1.0 = acting at random, room past 1.

export const METER_MAX = 1.25;
export const COST = { blind: '1.116', front: '0.029' } as const;
export const SCALE_LABELS = { zero: '0 = as good as the truth', one: '1.0 = acting at random' } as const;
export const SAME_LABEL = 'same move, every step';
export const VERDICT_LABEL = 'same rulebook, same mistake';
export const QUESTION = { wrong: 'Is the rulebook right?', right: 'Is it wrong anywhere the game actually goes?' } as const;

// ---------------------------------------------------------------------------------------------
// Motion helpers (copied from being-wrong-can-be-free/src/anim/motion.ts, kept local).

export const lerp = (a: number, b: number, p: number): number => a + (b - a) * p;

export const easeInOut = (p: number): number => {
  const q = clamp01(p);
  return q < 0.5 ? 4 * q * q * q : 1 - (-2 * q + 2) ** 3 / 2;
};

/** A keyframe: position at scene second `t`; `hit` marks a contact (spark) on arrival. */
export type Key = { t: number; p: [number, number]; hit?: boolean };

/** Position along keyframes, eased per segment; clamped to the first / last key outside them. */
export function along(keys: Key[], t: number): [number, number] {
  if (!keys.length) return [START.x, START.y];
  if (!(t > keys[0].t)) return [keys[0].p[0], keys[0].p[1]];
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1];
    const b = keys[i];
    if (t < b.t) {
      const e = easeInOut((t - a.t) / Math.max(1e-6, b.t - a.t));
      return [lerp(a.p[0], b.p[0], e), lerp(a.p[1], b.p[1], e)];
    }
  }
  const last = keys[keys.length - 1].p;
  return [last[0], last[1]];
}

/** Charge the fence, stop, back off, charge again until the scene ends (at most `max` contacts). */
export function charges(t0: number, dur: number, from: [number, number], first = 0.75, max = 14): Key[] {
  const contact: [number, number] = [CONTACT_X, 0];
  const back: [number, number] = [BACK_X, 0];
  const keys: Key[] = [
    { t: t0, p: from },
    { t: t0 + first, p: contact, hit: true },
  ];
  let t = t0 + first;
  const end = Number.isFinite(dur) ? dur + 1 : t0 + 30;
  let n = 1;
  while (t < end && n < max) {
    keys.push({ t: t + 0.2, p: contact });
    keys.push({ t: t + 0.55, p: back });
    keys.push({ t: t + 1.0, p: contact, hit: true });
    t += 1.0;
    n++;
  }
  return keys;
}

/** Seconds the last frames of a scene stay still, so the blend into the next one shows one picture. */
export const BLEND_HOLD = 0.65;

/**
 * `charges`, cut after the last contact that lands by `dur - BLEND_HOLD`: the robot ends the scene
 * resting on the fence, where the next scene picks it up, instead of wherever a charge happens to be.
 */
export function chargesHeld(t0: number, dur: number, from: [number, number], first = 0.75): Key[] {
  const keys = charges(t0, dur, from, first);
  if (!Number.isFinite(dur)) return keys;
  let j = -1;
  keys.forEach((k, i) => {
    if (k.hit && k.t <= dur - BLEND_HOLD) j = i;
  });
  return j < 0 ? keys.slice(0, 2) : keys.slice(0, j + 1);
}

// ---------------------------------------------------------------------------------------------
// State.

export type Robot = { kind: 'truth' | 'rulebook'; x: number; y: number; opacity: number; label: number; trailX: number; trail: number };
export type Spark = { x: number; y: number; pop: number };

export type World = {
  view: View;
  /** 1: the map sits centred on the stage (intro, nothing beside it); 0: on the left, panel beside it. */
  centre: number;
  /** The real fence: drawn (intro), its gap (radians) and where the gap points. */
  ring: { draw: number; gap: number; angle: number };
  star: { pop: number };
  /** The path: warm light everywhere the robot can actually reach. `hole` lights the inside. */
  glow: { radius: number; opacity: number; hole: number };
  /** free: the rulebook's mistake, a filled disc over the whole fenced area. */
  disc: { opacity: number };
  /** The rulebook's promised route straight to the prize (it does not know the fence). */
  promised: { draw: number };
  /** Thought bubble: what the rulebook believes (an open plane, a straight way in). */
  bubble: { opacity: number };
  robots: Robot[];
  sparks: Spark[];
};

export type Panel = {
  /** free: the move-by-move comparison (truth row, rulebook row) and its label. */
  steps: { opacity: number; cells: number[]; label: number };
  meter: { opacity: number; drop: number; needle: number; value: number; text: string; tone: 'rose' | 'indigo' | 'plain' };
  verdict: { opacity: number; flash: number };
};

export type Card = { dim: number; opacity: number; first: number; strike: number; second: number };

const baseWorld = (): World => ({
  view: VIEW,
  centre: 0,
  ring: { draw: 1, gap: 0, angle: Math.PI },
  star: { pop: 1 },
  glow: { radius: GLOW_FULL, opacity: 1, hole: 0 },
  disc: { opacity: 0 },
  promised: { draw: 0 },
  bubble: { opacity: 0 },
  robots: [],
  sparks: [],
});

const robot = (kind: Robot['kind'], keys: Key[], T: number, opacity = 1, label = 1): Robot => {
  const [x, y] = along(keys, T);
  const x0 = keys[0]?.p[0] ?? START.x;
  return { kind, x, y, opacity: clamp01(opacity), label: clamp01(label), trailX: Math.min(x0, x), trail: 0 };
};

const sparksOf = (keys: Key[], T: number): Spark[] =>
  keys.filter((k) => k.hit).map((k) => ({ x: k.p[0] + ROBOT_R, y: k.p[1], pop: progress(T, k.t, 0.55) })).filter((s) => s.pop > 0 && s.pop < 1);

const meterOff = (): Panel['meter'] => ({ opacity: 0, drop: 0, needle: 0, value: 0, text: '', tone: 'plain' });

/** Meter moving from `a` to `b` (strings exactly as the article writes them) starting at `start`. */
const meterMove = (a: string, b: string, T: number, start: number, opacity = 1, drop = 1): Panel['meter'] => {
  const va = parseFloat(a);
  const vb = parseFloat(b);
  const p = progress(T, start, 1.1);
  const value = lerp(va, vb, easeInOut(p));
  const text = p >= 1 ? b : p <= 0 ? a : value.toFixed(3);
  return { opacity: clamp01(opacity), drop: clamp01(drop), needle: clamp01(value / METER_MAX), value, text, tone: value >= 0.6 ? 'rose' : value <= 0.06 ? 'indigo' : 'plain' };
};

/** Step cell progress in free: cell i lights when move i completes (the last cell is the stop). */
const stepCells = (T: number, t0: number): number[] =>
  Array.from({ length: MOVES + 1 }, (_, i) => progress(T, t0 + (i + 1) * STEP_LEN - 0.15, 0.25));

/** free: one move every STEP_LEN seconds. */
export const STEP_LEN = 0.5;

/** Lane position at scene time T in free: discrete moves, the last one stopped by the fence. */
const laneX = (T: number, t0: number): number => {
  const stepLen = (LANE_CONTACT_X - START.x) / MOVES;
  const k = (T - t0) / STEP_LEN;
  if (!(k > 0)) return START.x;
  if (k >= MOVES) return LANE_CONTACT_X;
  const whole = Math.floor(k);
  return START.x + (whole + easeInOut(k - whole)) * stepLen;
};

export function frameState(p: RobotFenceProps, t: number, beats: number[], dur: number) {
  const T = sceneTime(t, dur);
  const d = Number.isFinite(dur) ? Math.max(0, dur) : 1e6;
  const b0 = beatAt(beats, 0);
  const b1 = beatAt(beats, 1);
  const b2 = beatAt(beats, 2);
  const w = baseWorld();
  const panel: Panel = { steps: { opacity: 0, cells: Array(MOVES + 1).fill(0), label: 0 }, meter: meterOff(), verdict: { opacity: 0, flash: 0 } };
  const card: Card = { dim: 0, opacity: 0, first: 0, strike: 0, second: 0 };
  const still = (x: number = START.x, y: number = START.y): Key[] => [{ t: 0, p: [x, y] }];

  switch (p.mode) {
    case 'intro': {
      // The plane and the robot first; the fence draws round the prize; the path floods the plane.
      const okAt = (v: number | undefined) => (typeof v === 'number' && Number.isFinite(v) ? v : undefined);
      const robotAt = okAt(p.at?.[0]) ?? b0;
      const ringAt = okAt(p.at?.[1]) ?? b0 + 0.5;
      const appear = progress(T, fit(robotAt, 0.35, d), 0.35);
      w.ring.draw = easeInOut(progress(T, fit(ringAt, 1.0, d), 1.0));
      w.star.pop = easeInOut(progress(T, fit(ringAt + 0.8, 0.5, d), 0.5));
      w.glow.radius = lerp(0.6, GLOW_FULL, easeInOut(progress(T, fit(ringAt + 1.2, 2.2, d), 2.2)));
      w.glow.opacity = appear;
      w.robots = [robot('truth', still(), T, appear, 0)];
      w.centre = 1;
      break;
    }
    case 'free': {
      // The rulebook's filled disc lands over the whole fenced area; the robots split into two
      // lanes (truth above, rulebook below) and move step for step to the same stop.
      w.centre = 1 - easeInOut(progress(T, fit(b0, 0.8, d), 0.8));
      w.disc.opacity = easeInOut(progress(T, fit(b0 + 0.1, 0.6, d), 0.6));
      const split = easeInOut(progress(T, fit(b0 + 0.3, 0.6, d), 0.6));
      const t0 = fit(b0 + 1.2, (MOVES + 1) * STEP_LEN + 0.4, d);
      const x = laneX(T, t0);
      const y = LANE * split;
      w.robots = [
        { ...robot('truth', still(x, -y), T, 1, split), trailX: START.x, trail: x > START.x ? 1 : 0 },
        { ...robot('rulebook', still(x, y), T, split, split), trailX: START.x, trail: x > START.x ? 1 : 0 },
      ];
      if (T >= t0 + MOVES * STEP_LEN) {
        const hit = t0 + MOVES * STEP_LEN;
        const pop = progress(T, hit, 0.55);
        if (pop > 0 && pop < 1) w.sparks = [-y, y].map((yy) => ({ x: x + ROBOT_R, y: yy, pop }));
      }
      panel.steps = {
        opacity: easeInOut(progress(T, fit(b0 + 0.6, 0.5, d), 0.5)),
        cells: stepCells(T, t0),
        label: easeInOut(progress(T, fit(t0 + (MOVES + 1) * STEP_LEN, 0.4, d), 0.4)),
      };
      break;
    }
    case 'blind': {
      // The rulebook no longer knows the fence: the disc and the truth twin go, the rulebook's
      // promised straight route appears, and the robot charges the fence again and again.
      const out = easeInOut(progress(T, 0, 0.5));
      w.disc.opacity = 1 - out;
      w.promised.draw = easeInOut(progress(T, fit(b0 + 0.4, 0.8, d), 0.8));
      w.bubble.opacity = easeInOut(progress(T, fit(b0 + 0.2, 0.5, d), 0.5));
      const t0 = fit(b0 + 1.3, 0.75, d);
      // Off the lane and back to the straight route, then charge the fence over and over.
      const keys: Key[] = [{ t: 0, p: [LANE_CONTACT_X, LANE] }, { t: Math.max(0.05, t0 - 0.6), p: [BACK_X, 0] }, ...chargesHeld(t0, d, [BACK_X, 0]).slice(1)];
      const fade = { trailX: START.x, trail: 1 - out };
      w.robots = [{ ...robot('truth', still(LANE_CONTACT_X, -LANE), T, 1 - out, 1 - out), ...fade }, { ...robot('rulebook', keys, T), ...fade }];
      w.sparks = sparksOf(keys, T);
      panel.steps = { opacity: 1 - out, cells: Array(MOVES + 1).fill(1), label: 1 - out };
      const show = fit(b1, 0.45, d);
      panel.meter = meterMove('0', COST.blind, T, fit(b1 + 0.45, 1.1, d), progress(T, show, 0.35), easeInOut(progress(T, show, 0.45)));
      break;
    }
    case 'gapfront': {
      // A gap opens right in front; the path floods in, the robot rolls onto the prize and the
      // cost almost vanishes.
      w.promised.draw = 1;
      w.bubble.opacity = 1;
      const open = easeInOut(progress(T, fit(b0 + 0.2, 0.9, d), 0.9));
      w.ring.gap = GAP * open;
      w.glow.hole = open;
      const go = fit(Math.max(b1 + 0.1, b0 + 1.1), 1.8, d);
      const keys: Key[] = [
        { t: go, p: [CONTACT_X, 0] },
        { t: go + 1.8, p: [0, 0] },
      ];
      w.robots = [robot('rulebook', keys, T)];
      panel.meter = meterMove(COST.blind, COST.front, T, fit(go + 0.4, 1.1, d));
      break;
    }
    case 'gapback': {
      // Same gap, turned round the back: the robot is reset to its start, the fence turns, the
      // robot charges the same wall and the cost is back.
      w.promised.draw = 1;
      w.bubble.opacity = 1;
      w.ring.gap = GAP;
      const rewind = fit(b0 + 0.05, 0.9, d);
      const turn = fit(b0 + 1.0, 1.3, d);
      const rot = easeInOut(progress(T, turn, 1.3));
      w.ring.angle = Math.PI + Math.PI * rot;
      w.glow.hole = 1 - rot;
      const t0 = fit(b0 + 2.4, 0.75, d);
      const keys: Key[] = [{ t: rewind, p: [0, 0] }, { t: rewind + 0.9, p: [START.x, 0] }, ...chargesHeld(Math.max(t0, rewind + 0.95), d, [START.x, 0]).slice(1)];
      w.robots = [robot('rulebook', keys, T)];
      w.sparks = sparksOf(keys, T);
      const hitAt = keys[2].t;
      panel.meter = meterMove(COST.front, COST.blind, T, fit(hitAt, 1.1, d));
      panel.verdict = { opacity: easeInOut(progress(T, fit(hitAt + 0.6, 0.45, d), 0.45)), flash: 0 };
      break;
    }
    case 'question': {
      // The last state held; "same mistake" pulses on the first line; then the map dims under the
      // two-line card, the first question is struck and the real one written under it.
      w.promised.draw = 1;
      w.bubble.opacity = 1;
      w.ring.gap = GAP;
      w.ring.angle = 2 * Math.PI;
      // At rest on the fence, where gapback leaves it, through the blend; then it charges on.
      const keys: Key[] = [{ t: 0, p: [CONTACT_X, 0] }, { t: BLEND_HOLD + 0.1, p: [CONTACT_X, 0] }, { t: BLEND_HOLD + 0.55, p: [BACK_X, 0] }, ...charges(BLEND_HOLD + 0.55, d, [BACK_X, 0]).slice(1)];
      w.robots = [robot('rulebook', keys, T)];
      w.sparks = sparksOf(keys, T);
      panel.meter = meterMove(COST.blind, COST.blind, T, 0);
      const okAt = (v: number | undefined) => (typeof v === 'number' && Number.isFinite(v) ? v : undefined);
      const q0 = okAt(p.at?.[0]) ?? b0;
      const q1 = okAt(p.at?.[1]) ?? b1;
      const q2 = okAt(p.at?.[2]) ?? b2;
      const flashP = progress(T, fit(q0, 1.2, d), 1.2);
      panel.verdict = { opacity: 1, flash: Math.sin(Math.PI * flashP) };
      const cardIn = fit(q1, 0.5, d);
      card.dim = easeInOut(progress(T, cardIn, 0.5));
      card.opacity = easeInOut(progress(T, cardIn, 0.5));
      card.first = easeInOut(progress(T, fit(q1 + 0.15, 0.5, d), 0.5));
      const strikeAt = fit(Math.max(q2, q1 + 0.7), 1.2, d);
      card.strike = easeInOut(progress(T, strikeAt, 0.5));
      card.second = easeInOut(progress(T, fit(strikeAt + 0.5, 0.6, d), 0.6));
      break;
    }
  }
  return { mode: p.mode, world: w, panel, card };
}

export type RobotFenceState = ReturnType<typeof frameState>;
