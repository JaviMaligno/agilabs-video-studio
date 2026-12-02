// TestBars: the author's test of the obvious fix, drawn as situations and consequences (no bar
// charts). Test mode: a question needs two of ten article cards (linked to both, and the two joined);
// cached one by one, the cards drift apart, the join between the two breaks and more of the answers
// get a red ✗; a page-number stamp fixes the positions and the ✗ stay. Few-shot mode: example cards
// teach a format ("Type: place"); cached one by one they scatter, the format fades, and the answers
// come out off-format with ✗. Figures only as small written labels, exactly as the article has them.
// Pure state: no Remotion or React, tested with `node --test`.
import { easeOutCubic, progress, sceneTime } from './steps.ts';

export type TestMode = 'test' | 'fewshot';
export type TestBarsProps = { mode: TestMode; marksAt?: Record<string, number> };

export const ARTICLES = 10;
/** The two articles the question needs (indices into the 2 x 5 grid, both in the top row). */
export const NEEDED = [1, 3] as const;
export const ANSWERS = 10;
/** Illustrative answer marks: half right with the full prompt, three in ten once pasted (score 0.50 → 0.30). */
export const RIGHT_BEFORE = [0, 2, 4, 6, 8] as const;
export const FLIPS = [2, 6] as const;
export const EXAMPLES = 6;
export const OUTPUTS = 4;
/** Figures exactly as the article writes them, shown as small labels only. The article's metric is
 * F1; the label says "score" so no jargon goes unexplained on screen. */
export const HOTPOT_LABEL = 'score 0.50 → 0.30';
export const FEWSHOT_LABEL = '0.86 → 0.24 · 32 examples';

export type TestFrame = {
  title: number;
  /** test: the question card (0..1) and its pulse when "questions" is said (0..1). */
  question: number;
  qHi: number;
  /** test: article cards on (0..1); links question → the two needed, and the join between them. */
  articles: number;
  links: number;
  /** test: "cached" stamp per article (0..1), drift apart (0..1), the join breaking (0..1). */
  cached: number[];
  apart: number;
  broken: number;
  /** test: answer row on (0..1); each flip from ✓ to ✗ (0..1); small figure label (0..1). */
  answers: number;
  flips: number[];
  figure: number;
  /** test: the page-number stamp (1 out of view .. 0 touching), its ink on the cards, "still ✗". */
  stampLift: number;
  fixInk: number;
  still: number;
  /** fewshot: example cards on (0..1 each), their format lit (0..1), cached dots (0..1 each), scatter (0..1). */
  cards: number[];
  format: number;
  stamps: number[];
  scatter: number;
  /** fewshot: the format fading (0..1), the new question (0..1), each output line (0..1), their ✗ (0..1). */
  forgot: number;
  newQ: number;
  outputs: number[];
  bad: number;
};

const base = (): TestFrame => ({
  title: 0,
  question: 0,
  qHi: 0,
  articles: 0,
  links: 0,
  cached: new Array(ARTICLES).fill(0),
  apart: 0,
  broken: 0,
  answers: 0,
  flips: new Array(FLIPS.length).fill(0),
  figure: 0,
  stampLift: 1,
  fixInk: 0,
  still: 0,
  cards: new Array(EXAMPLES).fill(0),
  format: 0,
  stamps: new Array(EXAMPLES).fill(0),
  scatter: 0,
  forgot: 0,
  newQ: 0,
  outputs: new Array(OUTPUTS).fill(0),
  bad: 0,
});

/** A pulse that rises at `at` and falls back to 0 over `len` s. */
const pulse = (T: number, at: number, len: number): number => {
  if (!(T >= at)) return 0;
  const p = progress(T, at, len);
  return p < 0.3 ? p / 0.3 : 1 - (p - 0.3) / 0.7;
};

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
  // the pill ("a small open model" / "few-shot: worked examples") lands on the spoken words
  f.title = easeOutCubic(progress(T, mark('title', b0), 0.4));

  if (props.mode === 'test') {
    const b1 = beat(1, D * 0.25);
    const b2 = beat(2, D * 0.8);
    // the question and the ten articles enter on their mark (v4: the colon after "a small open
    // model", the pause before "with documents cached separately"); before that only the title and
    // the cameo
    const q = mark('question', b1);
    f.question = easeOutCubic(progress(T, q, 0.3));
    // the articles and the answers wait for the big test-01 cameo, which stands where they sit, to
    // leave (gone ≈ 0.25 s into test-02); the question card at the top enters at once
    f.articles = easeOutCubic(progress(T, q + 0.3, 0.4));
    f.qHi = pulse(T, q, 1.0);
    f.answers = easeOutCubic(progress(T, q + 0.5, 0.4));
    f.links = easeOutCubic(progress(T, mark('two', b1 + 1.2), 0.5));
    const cached = mark('cached', b1 + 3.6);
    for (let i = 0; i < ARTICLES; i++) f.cached[i] = easeOutCubic(progress(T, cached + 0.12 * i, 0.25));
    f.apart = easeOutCubic(progress(T, cached + 0.2, 1.0));
    f.broken = easeOutCubic(progress(T, cached + 1.0, 0.4));
    const wrong = mark('wrong', b1 + 6.0);
    FLIPS.forEach((_, k) => (f.flips[k] = easeOutCubic(progress(T, wrong + 0.35 * k, 0.3))));
    f.figure = easeOutCubic(progress(T, wrong + 0.8, 0.4));
    // the stamp starts down on "Fixing" (test-03 start), never before the line; it lands 0.4 s later
    // ("positions"), the two page numbers appear as it touches, and "still ✗" follows on "didn't help"
    const fixing = mark('fixing', b2);
    const hit = fixing + 0.4;
    if (T >= fixing) {
      if (T < hit) f.stampLift = 1 - easeOutCubic(progress(T, fixing, 0.4));
      else if (T < hit + 0.2) f.stampLift = 0;
      else f.stampLift = easeOutCubic(progress(T, hit + 0.2, 0.5));
    }
    f.fixInk = T >= hit ? 1 : 0;
    f.still = easeOutCubic(progress(T, hit + 0.5, 0.4));
    return f;
  }

  // fewshot
  const b1 = beat(1, D * 0.5);
  // the example cards deal in fast so the stage is full from the start
  for (let i = 0; i < EXAMPLES; i++) f.cards[i] = easeOutCubic(progress(T, 0.08 * i, 0.3));
  f.format = easeOutCubic(progress(T, mark('format', b0 + 3.9), 0.4));
  const cached = mark('cached', b1);
  for (let i = 0; i < EXAMPLES; i++) f.stamps[i] = easeOutCubic(progress(T, cached + 0.12 * i, 0.25));
  f.scatter = easeOutCubic(progress(T, cached + 0.3, 1.0));
  const forgot = mark('forgot', b1 + 1.5);
  f.forgot = easeOutCubic(progress(T, forgot, 0.5));
  f.newQ = easeOutCubic(progress(T, forgot, 0.4));
  const answers = mark('answers', b1 + 2.8);
  for (let i = 0; i < OUTPUTS; i++) f.outputs[i] = easeOutCubic(progress(T, answers + 0.25 * i, 0.3));
  f.bad = easeOutCubic(progress(T, mark('wrong', answers + 1.0), 0.35));
  // the small figure lands with the answers, so it has its reading time before the cut
  f.figure = easeOutCubic(progress(T, answers + 0.3, 0.4));
  return f;
};
