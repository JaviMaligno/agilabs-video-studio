// Pure state of the second round of training (rows 11-12). Answers ride a belt under three people
// who rate them, thumbs up or down on their cards: the 7s get thumbs up from all three, the
// varied answers get mostly thumbs down and fade. Beside it, the AI bar from the survey grows to
// 900/900. Then two labels, "most likely" (lit) and "best evidence" (dim).
// Marks: [rate, helpful, pushes, likely, evidence].
// No Remotion or React here.
import { beatOr, ease, mark } from './usual.ts';
import { clamp01, sceneTime } from './steps.ts';
import { AI_ROW10, PEOPLE_PCT } from './SurveyBars.state.ts';

export type ThumbsUpProps = { marks?: number[] };

/** Answers on the belt, in order. */
export const BELT = ['3', '7', '8', '7', '5', '7', '2', '7'] as const;
/** Ratings per answer (three raters): +1 up, -1 down. The 7s get all three up. */
export const RATINGS: number[][] = BELT.map((a, i) => (a === '7' ? [1, 1, 1] : [[-1, 1, -1], [-1, -1, 1], [1, -1, -1]][i % 3]));
/** Belt geometry, in frame pixels (landscape), kept here so the state is testable as numbers. */
export const BELT_X0 = 140;
export const RATE_X = 600;
export const BELT_X1 = 1060;

export type ThumbsUpState = {
  raters: number;
  answers: { x: number; opacity: number; rated: number; lit: number }[];
  /** What each rater's card shows now: +1 up .. -1 down, scaled by how visible (0 = blank). */
  verdicts: number[];
  bar: { people: number; ai: number; done: number };
  likely: number;
  evidence: number;
};

export function frameState(props: ThumbsUpProps, t: number, beats: number[], dur: number): ThumbsUpState {
  const T = sceneTime(Number.isFinite(t) ? t : 0, dur);
  const m = props.marks;
  const b0 = beatOr(beats, 0, 0);
  const rate = mark(m, 0, b0 + 2.5);
  const pushes = Math.max(rate + 2, mark(m, 2, b0 + 8));
  const likely = Math.max(pushes + 1, mark(m, 3, beatOr(beats, 1, pushes + 4) + 1.6));
  const evidence = Math.max(likely + 0.6, mark(m, 4, beatOr(beats, 2, likely + 2) + 1.8));
  // The belt runs from "rate" for a fixed span; answers leave the left edge every GAP s.
  const GAP = Math.max(0.5, (pushes + 1.5 - rate) / BELT.length);
  const SPEED = (BELT_X1 - BELT_X0) / (GAP * 3.2);
  const Tm = Math.min(T, 1e6);
  const answers = BELT.map((a, i) => {
    const x = BELT_X0 + SPEED * (Tm - rate - i * GAP);
    const atRate = (RATE_X - BELT_X0) / SPEED + rate + i * GAP;
    const rated = clamp01((Tm - atRate) / 0.3);
    const seven = a === '7';
    const enter = clamp01((x - BELT_X0 + 60) / 120);
    const leave = seven ? 1 : 1 - clamp01((Tm - atRate - 0.4) / 0.6);
    const xx = Math.min(x, BELT_X1 + 400);
    return { x: Number.isFinite(xx) ? xx : BELT_X1, opacity: x < BELT_X0 - 60 ? 0 : clamp01(enter * leave * (xx > BELT_X1 + 100 ? 1 - clamp01((xx - BELT_X1 - 100) / 120) : 1)), rated, lit: seven ? rated : 0 };
  });
  // Each card shows the verdict on the answer currently under the raters.
  const under = answers.findIndex((a) => Math.abs(a.x - RATE_X) < 90 && a.opacity > 0.05);
  const show = under >= 0 ? answers[under].rated : 0;
  const verdicts = [0, 1, 2].map((r) => (under >= 0 ? RATINGS[under][r] * show : 0));
  const grow = ease(T, pushes - 0.4, 1.4);
  return {
    raters: ease(T, Math.min(b0, rate - 0.8), 0.5),
    answers,
    verdicts,
    bar: { people: PEOPLE_PCT / 100, ai: AI_ROW10 + (1 - AI_ROW10) * grow, done: ease(T, pushes + 0.8, 0.4) },
    likely: ease(T, likely - 0.1, 0.4),
    evidence: ease(T, evidence - 0.1, 0.4),
  };
}
