// Pure state of the desk picture: the AI's sheet (A), the checked sheet (B), the robot, the author.
// Modes in order; ask -> job -> overtime and month -> compare -> match share one picture (each starts where
// the one before ended); blame and month open a new one.
//  ask:      the robot fills in A; a "?" pops on every answer, a big one over the author.
//  job:      A is a blank page now; B slides in, ticked and stamped, and is turned face down.
//  overtime: B leaves; A is this month's overtime: a crazy number is circled, 421 slips past.
//  blame:    imagined: "The AI told me" is crossed out and a hand points at the author.
//  month:    last month's checked sheet is turned face down; only the hours go to the robot.
//  compare:  B is turned over: tick, tick, one row off; this month's sheet has to wait.
//  match:    every row ticks: a good start; a colleague then ticks two rows of this month.
import { beatOr, ease, lin, mark, mix, sceneT, smooth, type MarksAt } from './kit.ts';

export const DESK_MODES = ['ask', 'job', 'overtime', 'blame', 'month', 'compare', 'match'] as const;
export type DeskMode = (typeof DESK_MODES)[number];
export type DeskProps = { mode: DeskMode; marksAt?: MarksAt };

export type Rect = { x: number; y: number; s: number };
/** Sheet design size, in its own pixels. */
export const SHEET = { w: 580, h: 560, head: 100, row: 112 };
export const BIG: Rect = { x: 70, y: 362, s: 1 };
export const LEFT: Rect = { x: 56, y: 380, s: 0.74 };
export const RIGHT: Rect = { x: 595, y: 380, s: 0.74 };
const OFF: Rect = { x: 1120, y: 380, s: 0.74 };
/** Nothing moves while a blended scene still cross-fades from the one before. */
export const SETTLE = 0.6;

const to = (a: Rect, b: Rect, p: number): Rect => ({ x: mix(a.x, b.x, p), y: mix(a.y, b.y, p), s: mix(a.s, b.s, p) });
/** The robot's row while four rows are written from `at`: it stays on a row and hops once it is done. */
const rowAt = (T: number, at: number, each: number): number => {
  const p = 4 * lin(T, at, each * 4);
  const i = Math.min(3, Math.floor(p));
  return Math.min(3, i + smooth(p - i, 0.8, 0.2));
};
const four = (f: (i: number) => number): number[] => [0, 1, 2, 3].map(f);

export type DeskState = {
  a: Rect; b: Rect;
  /** Old answers on A (ask) and the pay column: written 0..1 per row. `names`: names and hours in. */
  old: number[]; doubts: number[]; names: number; pay: number[];
  /** B: 0 = face up, 1 = face down; its ticks and stamp. */
  flip: number; bTicks: number[]; stamp: number;
  /** Row the robot is writing (0..3, fractional) and whether it writes. */
  writing: number; robot: number;
  /** Two sheets: 0 = the robot stands below A, 1 = turned round, its pencil on A's pay column. */
  reach: number;
  /** Opacity of the stamps on their way out (they fade in place, without swelling). */
  stampOut: number; goodOut: number;
  question: number; beat: number;
  /** overtime: the circle on the crazy number, its correction, the 421 row, "should be". */
  circle: number; fixed: number; focus: number; should: number; fine: number;
  /** blame */
  slip: number; wrong: number; bubble: number; crossed: number; hand: number;
  /** compare / match */
  verdicts: number[]; off: number; happy: number; wait: number; notYet: number; good: number; month: number; colleague: number; lift: number; next: number; signed: number[];
};

const zero = (): DeskState => ({
  a: LEFT, b: RIGHT, old: four(() => 0), doubts: four(() => 0), names: 0, pay: four(() => 0), flip: 0, bTicks: four(() => 0), stamp: 0,
  writing: 0, robot: 1, reach: 0, question: 0, stampOut: 1, goodOut: 1, beat: 0, circle: 0, fixed: 0, focus: 0, should: 0, fine: 0, slip: 0, wrong: 0, bubble: 0, crossed: 0, hand: 0,
  verdicts: four(() => 0), off: 0, happy: 0, wait: 0, notYet: 0, good: 0, month: 0, colleague: 0, lift: 0, next: 0, signed: [0, 0],
});

export function frameState(props: DeskProps, t: number, beats: number[], dur: number): DeskState {
  const T = sceneT(t, dur);
  const b0 = beatOr(beats, 0, 0.2);
  const M = (name: string, after: number, min = 0) => Math.max(min, mark(props.marksAt, name, b0 + after));
  const s = zero();
  /** Writes the four rows one after another from `at`, `each` seconds per row. */
  const write = (at: number, each: number) => {
    s.writing = rowAt(T, at, each);
    return four((i) => lin(T, at + i * each, each * 0.8));
  };
  switch (props.mode) {
    case 'ask': {
      const dont = M('dont', 2.3);
      s.a = BIG;
      s.b = OFF;
      s.old = write(-0.35, 0.62);
      s.doubts = four((i) => ease(T, 0.2 + i * 0.62, 0.3));
      s.question = 1;
      // The big question mark beats once on "don't" and once on "right".
      s.beat = [dont, M('right', 2.9)].reduce((a, at) => a + (T < at + 0.45 ? Math.sin(Math.PI * lin(T, at, 0.45)) : 0), 0);
      break;
    }
    case 'job': {
      const gone = 1 - ease(T, SETTLE, 0.25);
      const go = smooth(T, SETTLE, 0.45);
      const know = M('know', 1.3, SETTLE + 0.4);
      s.a = to(BIG, LEFT, go);
      s.b = to(OFF, RIGHT, go);
      s.old = four(() => gone);
      s.doubts = four(() => gone);
      s.question = gone;
      s.writing = 3;
      s.bTicks = four((i) => ease(T, know - 0.3 + i * 0.08, 0.25));
      s.stamp = ease(T, know + 0.1, 0.25);
      s.flip = smooth(T, M('answer', 1.9, know + 0.6) + 0.7, 0.45);
      break;
    }
    case 'overtime': {
      const go = smooth(T, SETTLE, 0.45);
      const start = SETTLE + 0.5;
      const crazy = M('crazy', 3), n421 = M('421', 5), n412 = M('412', 6), fine = M('fine', 7);
      s.a = to(LEFT, BIG, go);
      s.b = to(RIGHT, OFF, go);
      s.flip = 1;
      s.bTicks = four(() => 1);
      s.stamp = 1;
      s.names = ease(T, start, 0.5);
      const each = Math.max(0.2, (crazy - 0.25 - start) / 4);
      s.writing = T > SETTLE ? rowAt(T, start, each) : 3;
      s.pay = four((i) => lin(T, start + i * each, each * 0.8));
      s.circle = lin(T, crazy, 0.45);
      s.fixed = ease(T, M('spot', 3.9, crazy + 0.5) + 0.35, 0.3);
      s.focus = ease(T, n421 - 0.15, 0.35);
      s.should = ease(T, n412 - 0.1, 0.3);
      s.fine = ease(T, fine - 0.2, 0.3);
      break;
    }
    case 'blame': {
      s.slip = ease(T, 0.1, 0.4);
      s.wrong = lin(T, M('wrong', 1), 0.4);
      s.bubble = ease(T, M('told', 1.6) - 0.2, 0.3);
      s.crossed = lin(T, M('wont', 2.4), 0.45);
      s.hand = ease(T, M('You', 3.2), 0.4);
      break;
    }
    case 'month': {
      const checked = M('checked', 1.4), have = M('have', 2), work = M('work', 2.7);
      s.b = to(OFF, RIGHT, smooth(T, -0.15, 0.5));
      s.bTicks = four((i) => ease(T, checked - 0.35 + i * 0.1, 0.25));
      s.stamp = ease(T, checked + 0.1, 0.3);
      s.flip = smooth(T, have - 0.05, 0.5);
      s.a = to({ ...LEFT, x: -560 }, LEFT, smooth(T, have + 0.1, 0.5));
      s.names = ease(T, have + 0.45, 0.4);
      // Written and back below its sheet before the next scene fades in.
      const each = Math.max(0.2, Math.min(0.5, (dur - 1.25 - work) / 4));
      s.pay = write(work, each);
      s.reach = smooth(T, work - 0.45, 0.45) * (1 - smooth(T, work + 4 * each, 0.45));
      break;
    }
    case 'compare': {
      const off = M('off', 2.1), wait = M('this', 3.4);
      s.names = 1;
      s.pay = four(() => 1);
      s.writing = 3;
      s.bTicks = four(() => 1);
      s.stamp = 1;
      s.flip = 1 - smooth(T, SETTLE, 0.5);
      // Rows 0, 2 and 3 agree; row 1 is judged last, on "off".
      const order = [0, 3, 1, 2];
      s.verdicts = four((i) => (i === 1 ? 0 : ease(T, SETTLE + 0.5 + Math.max(0, order[i]) * 0.2, 0.25)));
      s.off = ease(T, off - 0.1, 0.35);
      s.wait = ease(T, wait - 0.25, 0.4);
      s.notYet = ease(T, M('yet', 3.9, wait + 0.3), 0.3);
      break;
    }
    case 'match': {
      const matches = M('matches', 0.8), good = M('good', 1.7), have = M('have', 3.5), few = M('few', 5.4);
      s.names = 1;
      s.pay = four(() => 1);
      s.writing = 3;
      s.bTicks = four(() => 1);
      // Same picture as compare: the waiting sheet leaves and the wrong row is put right.
      const gone = 1 - ease(T, SETTLE, 0.3);
      s.stamp = 1;
      s.stampOut = gone;
      s.wait = gone;
      s.notYet = 1;
      s.off = gone;
      s.fixed = T >= SETTLE + 0.15 ? 1 : 0;
      if (s.fixed) s.pay[1] = lin(T, SETTLE + 0.15, 0.3);
      s.verdicts = four((i) => (i === 1 ? ease(T, Math.max(SETTLE + 0.45, matches - 0.1), 0.25) : 1));
      s.happy = ease(T, good, 0.3);
      s.good = ease(T, good, 0.3);
      s.goodOut = 1 - ease(T, have - 0.35, 0.25);
      const out = smooth(T, have - 0.3, 0.5);
      s.a = to(LEFT, { ...LEFT, x: -560 }, out);
      s.b = to(RIGHT, OFF, out);
      s.month = smooth(T, have - 0.1, 0.5);
      s.robot = 1 - ease(T, have - 0.3, 0.3);
      s.colleague = ease(T, M('someone', 3.8), 0.4);
      s.lift = smooth(T, few - 0.6, 0.5);
      s.next = smooth(T, few + 0.35, 0.25);
      s.signed = [lin(T, few - 0.1, 0.35), lin(T, few + 0.6, 0.35)];
      break;
    }
  }
  return s;
}
