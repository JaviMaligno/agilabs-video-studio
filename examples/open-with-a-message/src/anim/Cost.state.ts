// Pure state of the cost picture (lines 6-7), after a dip from the farm:
//  months: two month sheets sketched in on "It took", their days crossed off one by one, the
//          "~2 months" chip on "months".
//  price:  the sheets move up on "Hiring"; a technician and the "Hiring it out ~¥1,000,000" tag on
//          "Hiring" / "million", "(≈ $6,200)" on "dollars"; the farmer and "He spent under ¥200,000"
//          on "He" / "spent"; the two bars and "less than a fifth" on "fifth".
// No Remotion or React here.
import { beatOr, ease, lin, mark, sceneT, smooth, type MarksAt } from './kit.ts';

export type CostProps = { mode: 'months' | 'price'; marksAt?: MarksAt };

export type CostState = {
  cal: number;
  cal2: number;
  /** Share of the two months' days crossed off, 0..1. */
  days: number;
  tag: number;
  /** The sheets moved up and shrunk. */
  shrink: number;
  tech: number;
  /** The "Hiring it out" tag drawn in (its price lands on "million"). */
  hire: number;
  /** The red cost bar filling while "could have cost about" is said, full on "million". */
  bar1: number;
  price1: number;
  usd: number;
  farmer: number;
  /** The "He spent" tag drawn in (its price lands on "spent"). */
  spentTag: number;
  price2: number;
  fifth: number;
};

export function frameState(props: CostProps, t: number, beats: number[], dur: number): CostState {
  const T = sceneT(t, dur);
  const m = props.marksAt;
  const b0 = beatOr(beats, 0, 0.2);
  if (props.mode !== 'price') {
    const months = Math.max(b0 + 0.8, mark(m, 'months', b0 + 1.4));
    return {
      cal: lin(T, b0, 0.7),
      cal2: lin(T, b0 + 0.3, 0.7),
      days: lin(T, b0 + 0.5, Math.max(0.8, months + 0.5 - (b0 + 0.5))),
      tag: ease(T, months, 0.4),
      // The sheets move up once the chip has landed, so "price" can draw on its first word.
      shrink: smooth(T, months + 0.9, 0.6),
      tech: 0,
      hire: 0,
      bar1: 0,
      price1: 0,
      usd: 0,
      farmer: 0,
      spentTag: 0,
      price2: 0,
      fifth: 0,
    };
  }
  const hiring = mark(m, 'hiring', b0);
  const million = Math.max(hiring + 0.5, mark(m, 'million', b0 + 2.2));
  const dollars = Math.max(million + 0.4, mark(m, 'dollars', b0 + 4.2));
  const b1 = Math.max(dollars + 0.3, beatOr(beats, 1, dollars + 0.8));
  const spent = Math.max(b1 + 0.2, mark(m, 'spent', b1 + 0.3));
  const fifth = Math.max(spent + 0.3, mark(m, 'less', b1 + 0.8));
  return {
    cal: 1,
    cal2: 1,
    days: 1,
    tag: 1,
    shrink: 1,
    tech: lin(T, hiring - 0.05, 0.7),
    hire: ease(T, hiring + 0.25, 0.45),
    bar1: lin(T, hiring + 0.6, Math.max(0.3, million + 0.2 - (hiring + 0.6))),
    price1: ease(T, million - 0.1, 0.45),
    usd: ease(T, dollars - 0.1, 0.4),
    farmer: lin(T, b1 - 0.05, 0.6),
    spentTag: ease(T, b1 + 0.15, 0.45),
    price2: ease(T, spent, 0.45),
    fifth: ease(T, fifth, 0.5),
  };
}
