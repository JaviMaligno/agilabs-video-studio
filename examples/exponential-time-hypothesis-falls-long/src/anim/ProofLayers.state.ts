// Pure state of the ProofLayers scenes (chapter 9, "A proof that fits in a prompt"). One picture
// carried across six scenes: each mode starts from the layout the previous one ended on and moves
// its pieces into place over its first IN seconds, then plays its own steps on its words.
//   lean      two Lean files enter (after the chapter card); a checker runs down both, each line
//             gets its tick as the checker passes it; under each file, what it proves.
//   review    the OpenAI file leaves, the Anthropic file moves left and the paper comes in on the
//             right; the gap between them "file ≟ paper", "no machine checks this" (on "no machine
//             checks"); two people walk into the gap (on "People check that"); the reviewers'
//             names (on "Impagliazzo and Paturi").
//   paragraph the file leaves, the paper moves left; its last block slides out as a card, "for AI
//             models" (on "written for AI models").
//   prove     the card becomes a prompt; "Prove it." typed on its own line (line 0); the model's
//             answer streams in (line 1), "the weaker form" caveat at the end.
//   layers    prompt and answer leave; three slabs stack bottom-up on "49 pages", "Lean file",
//             "one paragraph".
//   verdict   the stack stays; the closing line appears beside it.
// No Remotion or React here.
import { beatsN, clamp01, durOr, fin, inOut, lerp, pop, progress, sceneTime } from './ease.ts';

export type ProofMode = 'lean' | 'review' | 'paragraph' | 'prove' | 'layers' | 'verdict';
export type ProofLayersProps = { mode?: ProofMode };

export type Box = { x: number; y: number; w: number; h: number; o: number };
const B = (x: number, y: number, w: number, h: number, o = 1): Box => ({ x, y, w, h, o });

/** Pieces of the picture, laid out on the 1600x690 board. */
export type Pieces = { fileA: Box; fileB: Box; paper: Box; card: Box; answer: Box; stack: Box };

/** Where every piece sits at the end of each mode (the start of the next one). */
export const LAYOUT: Record<ProofMode, Pieces> = {
  lean: {
    fileA: B(90, 40, 640, 470),
    fileB: B(870, 40, 640, 470),
    paper: B(1700, 40, 560, 520, 0),
    card: B(900, 300, 560, 120, 0),
    answer: B(860, 60, 660, 470, 0),
    stack: B(470, 60, 660, 520, 0),
  },
  review: {
    fileA: B(-700, 40, 640, 470, 0),
    fileB: B(90, 40, 520, 470),
    paper: B(990, 40, 520, 500),
    card: B(950, 380, 560, 120, 0),
    answer: B(860, 60, 660, 470, 0),
    stack: B(470, 60, 660, 520, 0),
  },
  paragraph: {
    fileA: B(-700, 40, 640, 470, 0),
    fileB: B(-620, 40, 560, 470, 0),
    paper: B(90, 40, 470, 520, 0.55),
    card: B(660, 110, 850, 400),
    answer: B(860, 60, 660, 470, 0),
    stack: B(470, 60, 660, 520, 0),
  },
  prove: {
    fileA: B(-700, 40, 640, 470, 0),
    fileB: B(-620, 40, 560, 470, 0),
    paper: B(-560, 40, 470, 520, 0),
    card: B(90, 60, 700, 470),
    answer: B(860, 60, 650, 470),
    stack: B(470, 60, 660, 520, 0),
  },
  layers: {
    fileA: B(-700, 40, 640, 470, 0),
    fileB: B(-620, 40, 560, 470, 0),
    paper: B(-560, 40, 470, 520, 0),
    card: B(90, 60, 700, 470, 0),
    answer: B(860, 60, 650, 470, 0),
    // Built in the middle (STACK_MID), then moved left once the last slab lands, to make room for
    // the verdict.
    stack: B(90, 60, 660, 520),
  },
  verdict: {
    fileA: B(-700, 40, 640, 470, 0),
    fileB: B(-620, 40, 560, 470, 0),
    paper: B(-560, 40, 470, 520, 0),
    card: B(90, 60, 700, 470, 0),
    answer: B(860, 60, 650, 470, 0),
    stack: B(90, 60, 660, 520),
  },
};

/** Where the stack is built, before it moves left. */
export const STACK_MID = B(470, 60, 660, 520);

const ORDER: ProofMode[] = ['lean', 'review', 'paragraph', 'prove', 'layers', 'verdict'];

/** Lines drawn in each Lean file (the checker ticks them in order). */
export const FILE_LINES = 8;
/** Lines of the paragraph before "Prove it.". */
export const PARA_LINES = 6;
/** Lines of the model's answer. */
export const ANSWER_LINES = 6;

/** Seconds a mode takes to move the pieces from the previous layout to its own. */
export const IN = 0.9;
/** The scene transition (18 frames) lasts 0.6 s: both scenes must show the same picture during it. */
export const SETTLE = 0.6;
/** The chapter card covers the first seconds of the lean scene (its card: 2.9 s in the timeline). */
export const CARD_CLEAR = 2.8;

const boxLerp = (a: Box, b: Box, k: number): Box => ({
  x: lerp(a.x, b.x, k),
  y: lerp(a.y, b.y, k),
  w: lerp(a.w, b.w, k),
  h: lerp(a.h, b.h, k),
  o: lerp(a.o, b.o, k),
});

export type ProofState = {
  mode: ProofMode;
  pieces: Pieces;
  /** lean: 0..1 per file line, ticked; checker position in lines (0..FILE_LINES). */
  ticks: number[];
  checker: number;
  /** lean: the caption under each file. */
  notes: number;
  /** review: the gap marker, "no machine checks this", the people walking in (0..1), the names. */
  gap: number;
  noMachine: number;
  people: number;
  names: number;
  /** paragraph: the card's header "for AI models". */
  forModels: number;
  /** prove: 0..1 the card turning into a prompt box. */
  prompt: number;
  /** prove: "Prove it." typed (0..1 of its characters); answer lines streamed; model chip; caveat. */
  proveIt: number;
  answerLines: number[];
  model: number;
  caveat: number;
  /** layers: slabs bottom-up (49 pages, Lean file, 1 paragraph). */
  slabs: number[];
  /** verdict: the closing line and the "pending review" note. */
  quote: number;
  pending: number;
};

/** Fraction `f` of the way through a line that starts at `b` and lasts until `end`. */
const at = (b: number, end: number, f: number) => b + Math.max(0.3, end - b) * f;

export function frameState(props: ProofLayersProps, t: number, beats: number[], dur: number): ProofState {
  const st = sceneTime(fin(t), dur);
  const d = durOr(dur);
  const mode = props.mode ?? 'lean';
  const prev = ORDER[Math.max(0, ORDER.indexOf(mode) - 1)];
  // Pieces hold still while the crossfade from the previous scene runs (SETTLE), then move.
  // layers: the prompt and the answer stay until just before the first slab lands, so the stage is
  // never empty between them.
  const moveAt = mode === 'layers' ? Math.max(SETTLE, at(beatsN(beats, 1, d)[0], d - 0.8, 0.33) - 0.7) : SETTLE;
  const k = mode === 'lean' ? 1 : inOut(progress(st, moveAt, mode === 'layers' ? 0.6 : IN));
  const here = LAYOUT[mode];
  const from = LAYOUT[prev];
  const pieces = (Object.keys(here) as (keyof Pieces)[]).reduce((acc, key) => {
    acc[key] = boxLerp(from[key], here[key], k);
    return acc;
  }, {} as Pieces);
  const lineEnd = d - 0.8;
  const zero = Array.from({ length: FILE_LINES }, () => 0);
  const s: ProofState = {
    mode,
    pieces,
    ticks: zero.map(() => 1),
    checker: FILE_LINES,
    notes: 1,
    gap: 0,
    noMachine: 0,
    people: 0,
    names: 0,
    forModels: 0,
    prompt: mode === 'prove' ? k : 0,
    proveIt: 0,
    answerLines: Array.from({ length: ANSWER_LINES }, () => 0),
    model: 0,
    caveat: 0,
    slabs: [0, 0, 0],
    quote: 0,
    pending: 0,
  };
  if (mode === 'lean') {
    const [b0] = beatsN(beats, 1, d);
    const enter = Math.max(b0, CARD_CLEAR);
    const e = pop(st, enter, 0.6);
    pieces.fileA = { ...pieces.fileA, o: e, y: pieces.fileA.y + (1 - e) * 40 };
    pieces.fileB = { ...pieces.fileB, o: pop(st, enter + 0.2, 0.6), y: pieces.fileB.y + (1 - pop(st, enter + 0.2, 0.6)) * 40 };
    const runFrom = enter + 0.8;
    const runTo = Math.max(runFrom + 1.5, d - 1.2);
    const checker = clamp01(progress(st, runFrom, runTo - runFrom)) * FILE_LINES;
    return {
      ...s,
      checker,
      ticks: zero.map((_, i) => clamp01((checker - i - 0.6) / 0.3)),
      notes: pop(st, enter + 0.6, 0.5),
    };
  }
  if (mode === 'review') {
    const [b0] = beatsN(beats, 1, d);
    // "But no machine checks that the file states what the paper claims. People check that, and
    // OpenAI reportedly handed its result to Impagliazzo and Paturi themselves."
    return {
      ...s,
      gap: pop(st, Math.max(SETTLE + IN, at(b0, lineEnd, 0.05)), 0.5),
      noMachine: pop(st, at(b0, lineEnd, 0.12), 0.5),
      people: clamp01(progress(st, at(b0, lineEnd, 0.43), 1.4)),
      names: pop(st, at(b0, lineEnd, 0.78), 0.5),
    };
  }
  if (mode === 'paragraph') {
    const [b0] = beatsN(beats, 1, d);
    // "One more detail stays with me. At the end of Anthropic's notes there's a single paragraph,
    // written for AI models." The card slides out of the paper on "a single paragraph".
    const out = inOut(progress(st, at(b0, lineEnd, 0.58), 1.0));
    const inPaper = LAYOUT.paragraph.paper;
    const hidden: Box = { x: inPaper.x + 30, y: inPaper.y + inPaper.h - 150, w: inPaper.w - 60, h: 110, o: 0 };
    pieces.card = boxLerp(hidden, LAYOUT.paragraph.card, out);
    pieces.paper = boxLerp({ ...LAYOUT.review.paper }, { ...LAYOUT.paragraph.paper, o: lerp(1, 0.55, out) }, k);
    // The review's gap, people and names leave with the file.
    const leave = 1 - k;
    return { ...s, gap: leave, noMachine: leave, people: leave, names: leave, forModels: pop(st, at(b0, lineEnd, 0.86), 0.5) };
  }
  if (mode === 'prove') {
    const [b0, b1] = beatsN(beats, 2, d);
    const l1End = lineEnd;
    // 'It ends: "Prove it."' — typed in the second half of line 0.
    const typeFrom = at(b0, b1 - 0.35, 0.45);
    return {
      ...s,
      forModels: 1,
      proveIt: clamp01(progress(st, typeFrom, 0.7)),
      model: pop(st, b1, 0.5),
      answerLines: s.answerLines.map((_, i) => clamp01(progress(st, b1 + 0.6 + i * Math.max(0.25, (l1End - b1 - 2.2) / ANSWER_LINES), 0.6))),
      caveat: pop(st, at(b1, l1End, 0.55), 0.5),
    };
  }
  if (mode === 'layers') {
    const [b0] = beatsN(beats, 1, d);
    // "So a proof now comes in three layers: 49 pages for people, a Lean file for the checker,
    // and one paragraph for a model."
    // The stack is built in the middle, then slides left after the last slab has landed.
    const slide = inOut(progress(st, at(b0, lineEnd, 0.8) + 0.9, 0.8));
    pieces.stack = boxLerp(boxLerp({ ...STACK_MID, o: 0 }, STACK_MID, k), LAYOUT.layers.stack, slide);
    // Prompt and answer stay as they ended until they leave (their boxes fade with k).
    return {
      ...s,
      prompt: 1,
      proveIt: 1,
      model: 1,
      answerLines: s.answerLines.map(() => 1),
      caveat: 1,
      slabs: [pop(st, at(b0, lineEnd, 0.33), 0.6), pop(st, at(b0, lineEnd, 0.56), 0.6), pop(st, at(b0, lineEnd, 0.8), 0.6)],
    };
  }
  // verdict: "Two labs, the same week, the same bound. The bet is false, pending the human review
  // now under way."
  const [b0] = beatsN(beats, 1, d);
  return {
    ...s,
    slabs: [1, 1, 1],
    quote: pop(st, b0, 0.6),
    pending: pop(st, at(b0, lineEnd, 0.4), 0.5),
  };
}
