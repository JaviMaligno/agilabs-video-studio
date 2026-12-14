// Pure state of ChatGPT's real answers (rows 20-24): cropped screenshots of the run of 14 Dec 2026
// (account avatar and sidebar cropped out), panned and zoomed, with highlights drawn over the
// exact phrases. Positions are in the cropped image's pixels (810x672).
// - short (rows 20-21): screenshot 1 pans down the meals; the plate and the lunch line on the
//   side; then a zoom on "assuming your goal is to build muscle", highlighted.
//   Marks: [short, chicken, never, assumed, Build].
// - long (rows 22-23): screenshot 2, original UI, with the subtitle "Thought for 50 s" and the
//   sources it searched; then screenshot 3, zoomed on "My choice for you: ..." and "I would not
//   claim ...", highlighted. Marks: [thought, studies, paleo, plainly, claim].
// - agree (row 24): screenshot 3 whole: "Where scientists broadly agree" (teal), the "would not
//   claim" lines (amber), "Where there is still no consensus" (rose). Marks: [wrong, proven, isn't, nobody].
// No Remotion or React here.
import { beatOr, ease, lerp, mark, pickMode } from './usual.ts';
import { sceneTime } from './steps.ts';

export const REAL_MODES = ['short', 'long', 'agree'] as const;
export type RealMode = (typeof REAL_MODES)[number];
export type RealAnswersProps = { mode?: RealMode; marks?: number[] };

export const SHOTS = ['real/chatgpt-1-oracle.png', 'real/chatgpt-2-tool-top.png', 'real/chatgpt-3-tool-no-consensus.png'] as const;
export const IMG = { w: 810, h: 672 };
/** Highlight boxes [x0, y0, x1, y1] in image pixels, per shot. */
export const HL = {
  assuming: [
    [527, 180, 750, 209],
    [16, 206, 82, 235],
  ],
  thought: [[16, 274, 206, 302]],
  choice: [[16, 567, 502, 596]],
  claim: [
    [483, 593, 731, 622],
    [16, 619, 290, 648],
  ],
  agree: [[16, 55, 240, 84]],
  noConsensus: [[16, 370, 274, 399]],
} as const;
export const RUN_LABEL = 'paid account · memory off · one run · 14 Dec 2026';
export const SOURCES = ['Springer', 'PubMed', 'tandfonline', 'PMC'] as const;
export const LUNCH = 'Lunch: 150g chicken breast, 150–200g cooked rice';

export type RealAnswersState = {
  /** Opacity of each screenshot. */
  shots: number[];
  zoom: number;
  fx: number;
  fy: number;
  hl: { assuming: number; thought: number; choice: number; claim: number; agree: number; noConsensus: number };
  side: { request: number; plate: number; lunch: number; subtitle: number; sources: number[]; legend: number[] };
};

export function frameState(props: RealAnswersProps, t: number, beats: number[], dur: number): RealAnswersState {
  const mode = pickMode(props.mode, REAL_MODES);
  const T = sceneTime(Number.isFinite(t) ? t : 0, dur);
  const m = props.marks;
  const b0 = beatOr(beats, 0, 0);
  const cx = IMG.w / 2;
  const cy = IMG.h / 2;
  const s: RealAnswersState = {
    shots: [0, 0, 0],
    zoom: 1,
    fx: cx,
    fy: cy,
    hl: { assuming: 0, thought: 0, choice: 0, claim: 0, agree: 0, noConsensus: 0 },
    side: { request: 0, plate: 0, lunch: 0, subtitle: 0, sources: [0, 0, 0, 0], legend: [0, 0, 0] },
  };

  if (mode === 'short') {
    const short = mark(m, 0, b0 + 2);
    const chicken = Math.max(short + 0.6, mark(m, 1, b0 + 5));
    const never = Math.max(chicken + 0.6, mark(m, 2, beatOr(beats, 1, chicken + 2) + 1.2));
    const assumed = Math.max(never + 0.4, mark(m, 3, never + 1.6));
    const pan = ease(T, short - 0.3, Math.max(1, never - short));
    const zin = ease(T, never - 0.4, 0.9);
    s.shots = [ease(T, 0, 0.5), 0, 0];
    s.zoom = lerp(lerp(1, 1.25, ease(T, short - 0.3, 0.8)), 2.1, zin);
    s.fx = lerp(cx, 390, zin);
    s.fy = lerp(lerp(250, 470, pan), 207, zin);
    s.hl.assuming = ease(T, assumed - 0.1, 0.4);
    s.side = { ...s.side, request: ease(T, b0, 0.5), plate: ease(T, chicken - 0.3, 0.5), lunch: ease(T, chicken, 0.5) };
    return s;
  }

  if (mode === 'long') {
    const thought = mark(m, 0, b0 + 1);
    const studies = Math.max(thought + 0.6, mark(m, 1, b0 + 3));
    const paleo = Math.max(studies + 0.8, mark(m, 2, beatOr(beats, 1, studies + 2) + 0.6));
    const claim = Math.max(paleo + 1, mark(m, 4, paleo + 4));
    const swap = ease(T, paleo - 0.6, 0.6);
    s.shots = [0, ease(T, 0, 0.5) * (1 - swap), swap];
    s.zoom = lerp(lerp(1, 1.35, ease(T, thought - 0.3, 0.8)), 1.55, swap);
    s.fx = lerp(lerp(cx, 330, ease(T, thought - 0.3, 0.8)), 390, swap);
    s.fy = lerp(lerp(cy, 300, ease(T, thought - 0.3, 0.8)), 590, swap);
    s.hl.thought = ease(T, thought - 0.1, 0.4) * (1 - swap);
    s.hl.choice = ease(T, paleo + 0.1, 0.4);
    s.hl.claim = ease(T, claim - 0.1, 0.4);
    s.side = {
      ...s.side,
      request: ease(T, b0, 0.5),
      subtitle: ease(T, thought - 0.2, 0.4) * (1 - swap),
      sources: [0, 1, 2, 3].map((i) => ease(T, studies + i * 0.25, 0.3)),
    };
    return s;
  }

  // agree
  const proven = mark(m, 1, b0 + 4);
  const isnt = Math.max(proven + 0.5, mark(m, 2, proven + 1));
  const nobody = Math.max(isnt + 0.5, mark(m, 3, isnt + 1.4));
  const out = ease(T, 0, 1.0);
  s.shots = [0, 0, 1];
  s.zoom = lerp(1.55, 1, out);
  s.fx = lerp(390, cx, out);
  s.fy = lerp(590, cy, out);
  s.hl = { assuming: 0, thought: 0, choice: 1 - out, claim: 1, agree: ease(T, proven - 0.1, 0.4), noConsensus: ease(T, nobody - 0.1, 0.4) };
  s.side = { ...s.side, request: 1, legend: [ease(T, proven - 0.1, 0.4), ease(T, isnt - 0.1, 0.4), ease(T, nobody - 0.1, 0.4)] };
  return s;
}
