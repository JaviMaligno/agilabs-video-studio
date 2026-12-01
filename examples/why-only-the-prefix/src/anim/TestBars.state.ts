// TestBars: the author's test of the obvious fix. Three documents are cached one by one, then
// pasted into one prompt; on HotpotQA the F1 bar falls from 0.50 to 0.30, and a rubber stamp that
// fixes their positions changes nothing. Few-shot mode: 32 worked examples, cached one by one,
// scatter, and accuracy falls from 0.86 to 0.24.
// Pure state: no Remotion or React, tested with `node --test`.
import { easeOutCubic, progress, sceneTime } from './steps.ts';

export type TestMode = 'test' | 'fewshot';
export type TestBarsProps = { mode: TestMode; marksAt?: Record<string, number> };

export const DOCS = 3;
export const EXAMPLES = 32;
/** Figures exactly as the article writes them. */
export const HOTPOT = { full: 0.5, pasted: 0.3 } as const;
export const FEWSHOT = { before: 0.86, after: 0.24 } as const;

export type TestFrame = {
  title: number;
  /** test: documents on (0..1 each), their "cached" ink (0..1 each), pasted together (0..1). */
  docs: number[];
  cachedEach: number[];
  pasted: number;
  /** Chart on (0..1); bar values (in score units) and whether the end value label shows (0..1). */
  chart: number;
  barA: number;
  barB: number;
  valueB: number;
  headline: number;
  /** test: the position-fix stamp's height (1 out of view .. 0 touching), its ink, "no change". */
  stampLift: number;
  fixInk: number;
  noChange: number;
  /** fewshot: example cards on (0..1 each), the answer format lit (0..1), cached ink (0..1 each), scatter (0..1). */
  cards: number[];
  format: number;
  stamps: number[];
  scatter: number;
  /** fewshot: the new question copying the format (0..1) and its answer going wrong (0..1). */
  newQ: number;
  newQBad: number;
};

const base = (): TestFrame => ({
  title: 0,
  docs: new Array(DOCS).fill(0),
  cachedEach: new Array(DOCS).fill(0),
  pasted: 0,
  chart: 0,
  barA: 0,
  barB: 0,
  valueB: 0,
  headline: 0,
  stampLift: 1,
  fixInk: 0,
  noChange: 0,
  cards: new Array(EXAMPLES).fill(0),
  format: 0,
  stamps: new Array(EXAMPLES).fill(0),
  scatter: 0,
  newQ: 0,
  newQBad: 0,
});

export const frameState = (props: TestBarsProps, t: number, beats: number[], dur: number): TestFrame => {
  const T = sceneTime(t, dur);
  const D = Number.isFinite(dur) && dur > 0 ? dur : 1;
  const beat = (i: number, fb: number) => {
    const v = beats[i];
    return v !== undefined && Number.isFinite(v) ? v : fb;
  };
  const mark = (k: string, fb: number) => {
    const v = props.marksAt?.[k];
    return v !== undefined && Number.isFinite(v) ? v : fb;
  };
  const f = base();
  const b0 = beat(0, 0);
  // the pill ("a small open model" / "few-shot: worked examples") lands on the spoken word
  f.title = easeOutCubic(progress(T, mark('title', b0), 0.4));

  if (props.mode === 'test') {
    const b1 = beat(1, D * 0.6);
    const docsAt = mark('docs', b0 + 1.4);
    const sep = mark('separately', b0 + 5.1);
    for (let i = 0; i < DOCS; i++) {
      f.docs[i] = easeOutCubic(progress(T, docsAt + 0.25 * i, 0.4));
      f.cachedEach[i] = easeOutCubic(progress(T, sep + 0.45 * i, 0.3));
    }
    f.pasted = easeOutCubic(progress(T, mark('pasted', sep + 2), 0.7));
    f.chart = easeOutCubic(progress(T, b1, 0.4));
    f.barA = HOTPOT.full * easeOutCubic(progress(T, b1 + 0.1, 0.6));
    const up = easeOutCubic(progress(T, b1 + 0.3, 0.6));
    const fall = easeOutCubic(progress(T, b1 + 1.0, 0.8));
    f.barB = HOTPOT.full * up - (HOTPOT.full - HOTPOT.pasted) * fall;
    f.valueB = fall >= 1 ? 1 : 0;
    f.headline = easeOutCubic(progress(T, b1 + 1.9, 0.4));
    const hit = mark('fixing', b1 + 1.5);
    if (T >= hit - 0.4) {
      if (T < hit) f.stampLift = 1 - easeOutCubic(progress(T, hit - 0.4, 0.4));
      else if (T < hit + 0.2) f.stampLift = 0;
      else f.stampLift = easeOutCubic(progress(T, hit + 0.2, 0.5));
    }
    f.fixInk = T >= hit ? 1 : 0;
    f.noChange = easeOutCubic(progress(T, hit + 0.8, 0.4));
    return f;
  }

  // fewshot
  const b1 = beat(1, D * 0.45);
  // the 32 cards deal in fast (under a second) so the stage is full from the start
  for (let i = 0; i < EXAMPLES; i++) f.cards[i] = easeOutCubic(progress(T, 0.02 * i, 0.2));
  const worked = mark('worked', b0 + 2.4);
  f.format = easeOutCubic(progress(T, worked, 0.5));
  f.newQ = easeOutCubic(progress(T, worked + 0.9, 0.5));
  for (let i = 0; i < EXAMPLES; i++) f.stamps[i] = easeOutCubic(progress(T, b1 + 0.035 * i, 0.2));
  f.scatter = easeOutCubic(progress(T, b1 + 0.4, 1.0));
  const fell = mark('fell', b1 + 1.6);
  f.chart = easeOutCubic(progress(T, fell - 0.5, 0.4));
  const fall = easeOutCubic(progress(T, fell, 1.6));
  f.barA = FEWSHOT.before - (FEWSHOT.before - FEWSHOT.after) * fall;
  f.valueB = fall >= 1 ? 1 : 0;
  f.newQBad = easeOutCubic(progress(T, fell + 1.0, 0.35));
  f.headline = easeOutCubic(progress(T, fell + 1.7, 0.4));
  return f;
};
