// Pure state of "what kind of evidence" (rows 26-29).
// - table (row 26): the study table of the real long answer, REDRAWN (no screenshot exists) with
//   its verbatim "Evidence type" labels, "observational cohort" highlighted inside its label; a
//   question mark on "Why". Marks: [labelled, kind, Why].
// - cards (rows 27-29): my own explanation, not ChatGPT's labels: two cards, "observing people"
//   (people walking along a line of years) and "experiments" (a lab bench). The observing card
//   slides into the experiments slot under a "mixed up" stamp. Then a third card, "you": goals
//   and a calendar ticking weeks. Marks: [years, experiments, mix, observed, yours, keep].
// No Remotion or React here.
import { beatOr, ease, lerp, mark, pickMode } from './usual.ts';
import { progress, sceneTime } from './steps.ts';

export const KIND_MODES = ['table', 'cards'] as const;
export type KindMode = (typeof KIND_MODES)[number];
export type EvidenceKindsProps = { mode?: KindMode; marks?: number[] };

/** Verbatim "Evidence type" labels from the answer (respuestas.md), in the order shown. */
export const ROWS = [
  'Meta-analysis of 13 randomised clinical trials, 244 participants',
  'Meta-analysis of 19 randomised trials and 12 observational cohort studies',
  'Expert consensus informed by scientific studies',
  'Six-week pilot clinical trial, 14 male athletes',
] as const;
export const HOT = 'observational cohort';
export const TABLE_NOTE = 'redrawn from the long answer, 14 Dec 2026';

export type EvidenceKindsState = {
  table: { opacity: number; rows: number[]; hot: number; q: number };
  /** Card positions as 0..1 phases; the renderer maps them to pixels. */
  cards: { obs: number; exp: number; walk: number; lab: number; mix: number; stamp: number; you: number; weeks: number; shrink: number };
};

export function frameState(props: EvidenceKindsProps, t: number, beats: number[], dur: number): EvidenceKindsState {
  const mode = pickMode(props.mode, KIND_MODES);
  const T = sceneTime(Number.isFinite(t) ? t : 0, dur);
  const m = props.marks;
  const b0 = beatOr(beats, 0, 0);
  const s: EvidenceKindsState = {
    table: { opacity: 0, rows: [0, 0, 0, 0], hot: 0, q: 0 },
    cards: { obs: 0, exp: 0, walk: 0, lab: 0, mix: 0, stamp: 0, you: 0, weeks: 0, shrink: 0 },
  };
  if (mode === 'table') {
    const labelled = mark(m, 0, b0 + 1);
    const kind = Math.max(labelled + 0.4, mark(m, 1, b0 + 2.6));
    const why = Math.max(kind + 0.6, mark(m, 2, b0 + 3.8));
    s.table = {
      opacity: ease(T, Math.min(0.3, b0), 0.5),
      rows: [0, 1, 2, 3].map((i) => ease(T, labelled - 0.3 + i * 0.35, 0.4)),
      hot: ease(T, kind + 0.2, 0.4),
      q: ease(T, why - 0.1, 0.4),
    };
    return s;
  }
  const years = mark(m, 0, b0 + 3);
  const exps = Math.max(years + 0.8, mark(m, 1, b0 + 7));
  const mix = Math.max(exps + 0.8, mark(m, 2, beatOr(beats, 1, exps + 2) + 2));
  const observed = Math.max(mix + 0.5, mark(m, 3, mix + 1.4));
  const yours = Math.max(observed + 1, mark(m, 4, beatOr(beats, 2, observed + 3) + 1.5));
  const keep = Math.max(yours + 0.8, mark(m, 5, yours + 5));
  const back = ease(T, yours - 0.6, 0.6);
  s.cards = {
    obs: ease(T, b0 - 0.1, 0.5),
    exp: ease(T, exps - 0.4, 0.5),
    walk: progress(T, years - 1.5, 4),
    lab: ease(T, exps, 0.5),
    mix: ease(T, mix - 0.1, 0.8) * (1 - back),
    stamp: ease(T, observed - 0.1, 0.35) * (1 - back),
    you: ease(T, yours - 0.2, 0.6),
    weeks: progress(T, keep - 0.2, Math.max(1, (Number.isFinite(dur) ? dur : keep + 3) - keep - 0.6)),
    shrink: lerp(0, 1, back),
  };
  return s;
}
