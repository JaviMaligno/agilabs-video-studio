// Cold open: a filing cabinet throws articles into the air while a robot shows off an exam.
// The A+ stamp lands on "aced", a "?" pops on "nobody planned", and on "the order" every
// article in the air drops into one row sorted by topic colour.
import { clamp01, easeOutCubic, fit, progress } from './steps.ts';

export type HookDeskProps = {
  /** Scene seconds of the stamp, the question mark and the sorting (from the hook line's words). */
  stampAt?: number;
  questionAt?: number;
  orderAt?: number;
  /** Leave the exam blank (the stamp lands later, in another scene). */
  noStamp?: boolean;
  /** Keep the articles flying; never sort them into a row. */
  noSort?: boolean;
};

/** Articles in the air, their topic (0..3) in a mixed order, and the row slot they sort into. */
export const K = 12;
export const TOPIC_OF = [2, 0, 3, 1, 0, 2, 1, 3, 0, 3, 2, 1];
export const SLOT_OF: number[] = (() => {
  const order = TOPIC_OF.map((topic, i) => ({ topic, i })).sort((a, b) => a.topic - b.topic || a.i - b.i);
  const slot = new Array<number>(K).fill(0);
  order.forEach((o, rank) => (slot[o.i] = rank));
  return slot;
})();

const PERIOD = 2.6;
const MOUTH = { x: 330, y: 700 };
const CTRL = { x: 420, y: 60 };
const END = { x: 1150, y: 470 };
const ROW = { x0: 101, y: 300, step: 74 };

const frac = (x: number) => x - Math.floor(x);
const bez = (a: number, c: number, b: number, p: number) => (1 - p) * (1 - p) * a + 2 * (1 - p) * p * c + p * p * b;

export type FlyingCard = { x: number; y: number; rot: number; opacity: number; topic: number };

export const frameState = (p: HookDeskProps, t: number, _beats: number[], dur: number) => {
  const tt = Number.isFinite(t) ? t : 0;
  const stampStart = fit(p.stampAt ?? 0.45, 0.25, dur);
  const qStart = fit(p.questionAt ?? 2.6, 0.35, dur);
  const orderStart = fit(p.orderAt ?? 3.9, 0.9, dur);
  const stamp = p.noStamp ? 0 : easeOutCubic(progress(tt, stampStart, 0.22));
  const ring = p.noStamp ? 0 : progress(tt, stampStart + 0.22, 0.4);
  // questionAt <= 0: the "?" is already there on frame 0 (the cover frame asks the question).
  const question = (p.questionAt ?? 1) <= 0 ? 1 : easeOutCubic(progress(tt, qStart, 0.35));
  const order = p.noSort ? 0 : easeOutCubic(progress(tt, orderStart, 0.9));
  // Flight keeps its own clock (it never runs backwards before the scene starts).
  const ft = Math.max(0, tt) + 0.9;
  const cards: FlyingCard[] = Array.from({ length: K }, (_, i) => {
    const ph = frac(ft / PERIOD + i / K);
    const fx = bez(MOUTH.x, CTRL.x + (i % 3) * 120, END.x, ph);
    const fy = bez(MOUTH.y, CTRL.y + (i % 4) * 40, END.y, ph);
    const flyOpacity = clamp01(ph / 0.08) * clamp01((1 - ph) / 0.12);
    const spin = ((i * 47) % 60) - 30 + ph * 220 * (i % 2 ? 1 : -1);
    const sx = ROW.x0 + SLOT_OF[i] * ROW.step;
    return {
      x: fx + (sx - fx) * order,
      y: fy + (ROW.y - fy) * order,
      rot: spin * (1 - order),
      opacity: clamp01(flyOpacity * (1 - order) + order),
      topic: TOPIC_OF[i],
    };
  });
  return { stamp, ring, question, order, bob: Math.sin(tt * 3), cards };
};
