// Pure state of the random-number survey (rows 9-10). Six people hold up the number they picked;
// two of the six (a third) hold a 7. The 7s light and a bar rises to "33%", beside a dashed line
// "10% by chance". Then a second bar, "AI", grows past the people's bar (no number: row 11 takes
// it to 900/900). Marks: [people, third, chance, harder].
// No Remotion or React here.
import { beatOr, bump, ease, mark } from './usual.ts';
import { sceneTime } from './steps.ts';

export type SurveyBarsProps = { marks?: number[] };

/** The numbers the six people hold: two 7s out of six. */
export const PICKS = [7, 3, 8, 7, 2, 5] as const;
export const PEOPLE_PCT = 33;
export const CHANCE_PCT = 10;
/** How far the AI bar grows in row 10, as a share of the axis (illustrative; no label). */
export const AI_ROW10 = 0.68;
export const SOURCE = 'YouGov survey of 2,241 British adults';

export type SurveyBarsState = {
  people: number[];
  cards: number;
  sevens: number;
  /** Bar heights as shares of the axis (0..1). */
  bar: { people: number; ai: number };
  label: number;
  chance: number;
  source: number;
  aiLabel: number;
};

export function frameState(props: SurveyBarsProps, t: number, beats: number[], dur: number): SurveyBarsState {
  const T = sceneTime(Number.isFinite(t) ? t : 0, dur);
  const m = props.marks;
  const b0 = beatOr(beats, 0, 0);
  const people = mark(m, 0, b0 + 0.5);
  const third = Math.max(people + 0.8, mark(m, 1, beatOr(beats, 1, b0 + 4) + 1.2));
  const chance = Math.max(third + 0.4, mark(m, 2, third + 2));
  const harder = Math.max(chance + 0.6, mark(m, 3, beatOr(beats, 2, chance + 2) + 3));
  const grow = ease(T, third - 0.1, 0.9);
  return {
    people: [0, 1, 2, 3, 4, 5].map((i) => ease(T, Math.min(people - 0.4, b0) + i * 0.12, 0.4)),
    cards: ease(T, people + 0.4, 0.4),
    sevens: Math.max(bump(T, b0 + 2.2, 1.6), ease(T, third - 0.3, 0.4)),
    bar: { people: (PEOPLE_PCT / 100) * grow, ai: AI_ROW10 * ease(T, harder - 0.6, 1.6) },
    label: ease(T, third + 0.5, 0.4),
    chance: ease(T, chance - 0.2, 0.5),
    source: ease(T, third, 0.5),
    aiLabel: ease(T, harder - 0.8, 0.4),
  };
}
