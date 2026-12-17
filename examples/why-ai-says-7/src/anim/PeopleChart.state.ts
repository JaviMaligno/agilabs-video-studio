// Pure state of the people-vs-AI chart (rows 3, 4, 7a, 7b), ported from the long video's SurveyBars
// and laid out for the vertical stage. One picture across three scenes:
// - crowd (row 3): six drawn people hold up the number they picked (two 7s of six); the 7s light
//   on "we". Marks: [we].
// - survey (row 4): the crowd moves up into a row, the article's chart grows under it: the people's
//   share for each number 1-10 (YouGov, as in the article's figure), the 7 bar with "33%" on
//   "third", the dashed chance line "10%" on "Chance". Marks: [third, chance].
// - ai (rows 7a-7b): redraws the survey's end picture quickly (it follows a dip); on "likely" a slot opens beside the 7 and
//   the AI bar rises there (with its legend) to the people's 33% level, unlabelled, holds through
//   the people's line and jumps to "100%" on "always"; "most likely" points at the 7 and the 33%
//   pulses on "third".
//   Marks: [likely, third, always].
// Consecutive crowd → survey scenes share a picture: nothing moves during the cross-fade (HOLD).
// No Remotion or React here.
import { beatOr, bump, ease, mark, pickMode } from './usual.ts';
import { sceneTime } from './steps.ts';
import { FPS, SCENE_TRANSITION } from '../timing.ts';

export const CHART_MODES = ['crowd', 'survey', 'ai'] as const;
export type ChartMode = (typeof CHART_MODES)[number];
export type PeopleChartProps = { mode?: ChartMode; marks?: number[] };

/** The numbers the six people hold: two 7s out of six (a third). */
export const PICKS = [7, 3, 8, 7, 2, 5] as const;
/** People's picks of 1..10 in % (YouGov, n = 2,241), the bars of the article's figure. */
export const PEOPLE = [2, 4, 7, 9, 8, 14, 33, 14, 6, 4] as const;
export const PEOPLE_7 = '33%';
export const CHANCE_PCT = 10;
export const CHANCE_LABEL = 'chance: 10%';
export const AI_7 = '100%';
export const SOURCE = 'YouGov survey of 2,241 British adults';
const HOLD = SCENE_TRANSITION / FPS;

export type PeopleChartState = {
  /** 0 = the crowd in two big rows, 1 = one small row above the chart. */
  move: number;
  people: number[];
  cards: number;
  sevens: number;
  axis: number;
  /** Growth of each people bar, 0..1 of its value. */
  bars: number[];
  label7: number;
  pulse7: number;
  chance: number;
  source: number;
  likely: number;
  /** 0 = the 7 has one slot (people only), 1 = two slots, room for the AI bar beside it. */
  gap: number;
  ai: { grow: number; label: number; legend: number };
};

const end = (): PeopleChartState => ({
  move: 1,
  people: PICKS.map(() => 1),
  cards: 1,
  sevens: 1,
  axis: 1,
  bars: PEOPLE.map(() => 1),
  label7: 1,
  pulse7: 0,
  chance: 1,
  source: 1,
  likely: 0,
  gap: 0,
  ai: { grow: 0, label: 0, legend: 0 },
});

export function frameState(props: PeopleChartProps, t: number, beats: number[], dur: number): PeopleChartState {
  const mode = pickMode(props.mode, CHART_MODES);
  const T = sceneTime(Number.isFinite(t) ? t : 0, dur);
  const m = props.marks;
  const b0 = beatOr(beats, 0, 0);

  if (mode === 'crowd') {
    const we = mark(m, 0, b0 + 1.2);
    return {
      move: 0,
      // Drawn in one by one while the line is spoken, each holding up its card.
      people: PICKS.map((_, i) => ease(T, b0 + (i * Math.max(0.6, we - b0)) / PICKS.length, 0.35)),
      cards: ease(T, b0 + 0.1, 0.3),
      sevens: ease(T, we - 0.1, 0.4),
      axis: 0,
      bars: PEOPLE.map(() => 0),
      label7: 0,
      pulse7: 0,
      chance: 0,
      source: 0,
      likely: 0,
      gap: 0,
      ai: { grow: 0, label: 0, legend: 0 },
    };
  }

  if (mode === 'survey') {
    const third = Math.max(HOLD + 1.2, mark(m, 0, b0 + 2));
    const chance = Math.max(third + 0.6, mark(m, 1, beatOr(beats, 1, third + 1.2)));
    const move = ease(T, HOLD, 0.6);
    const axis = ease(T, HOLD + 0.1, 0.4);
    // The bars grow left to right, the 7 bar last, landing on "third".
    const bars = PEOPLE.map((_, i) => (i === 6 ? ease(T, third - 0.45, 0.6) : ease(T, HOLD + 0.2 + i * 0.05, 0.5)));
    return {
      move,
      people: PICKS.map(() => 1),
      cards: 1,
      sevens: 1,
      axis,
      bars,
      label7: ease(T, third, 0.35),
      pulse7: bump(T, third, 0.9),
      chance: ease(T, chance - 0.1, 0.45),
      source: ease(T, third + 0.4, 0.4),
      likely: 0,
      gap: 0,
      ai: { grow: 0, label: 0, legend: 0 },
    };
  }

  // ai: comes after the NextWord scene (a dip), so the survey's picture is drawn again quickly over
  // "And it goes for the", finished before "likely": the row of people, the axis, the bars left to
  // right, then the 33% and the chance line.
  const likely = mark(m, 0, b0 + 1.2);
  const third = Math.max(likely + 0.5, mark(m, 1, beatOr(beats, 1, likely + 1.5) + 1.2));
  const always = Math.max(third + 0.5, mark(m, 2, beatOr(beats, 2, third + 1.5) + 0.4));
  const k = Math.min(1, Math.max(0.3, likely - 0.2) / 1.25);
  const at = (x: number) => x * k;
  const s = end();
  s.people = PICKS.map((_, i) => ease(T, at(0.25 + i * 0.04), 0.3));
  s.axis = ease(T, at(0.35), 0.3);
  s.bars = PEOPLE.map((_, i) => ease(T, at(0.4 + i * 0.04), 0.35));
  s.label7 = ease(T, at(1.0), 0.25);
  s.chance = ease(T, at(1.05), 0.25);
  s.source = ease(T, at(1.1), 0.25);
  // "most likely" leaves on "third", before the rising AI bar reaches it.
  s.likely = ease(T, likely - 0.1, 0.4) * (1 - ease(T, third - 0.3, 0.3));
  s.gap = ease(T, likely - 0.3, 0.45);
  s.pulse7 = bump(T, third - 0.05, 1);
  s.ai = {
    legend: ease(T, likely - 0.1, 0.4),
    // On "likely" it rises to the people's level (33%, unlabelled: it learned our habit), holds
    // there through the people's line, and jumps to 100% on "always".
    grow: (PEOPLE[6] / 100) * ease(T, likely - 0.1, 0.6) + (1 - PEOPLE[6] / 100) * ease(T, always - 0.15, 0.7),
    label: ease(T, always + 0.25, 0.25),
  };
  return s;
}
