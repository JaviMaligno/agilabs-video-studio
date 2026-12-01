// Prompts: two prompts side by side as columns of five blocks. The same document is first in the
// left one (cached, green, "10 % of the price") and fifth in the right one, after blocks that keep
// changing (red, "full price"). Modes: the cold open, the stakes (coins, the obvious fix and a
// worse answer), the mechanism verdict (same notes vs notes ≠) and the closing rule (one app
// prompt built in order: instructions, manual, the customer's question last).
// Pure state: no Remotion or React, tested with `node --test`.
import { clamp01, easeOutCubic, progress, sceneTime } from './steps.ts';

export type PromptsMode = 'hook' | 'stakes' | 'verdict' | 'rule';

/** `marksAt`: scene seconds of named spoken moments (resolved from `marks` by Video.tsx). */
export type PromptsProps = { mode: PromptsMode; marksAt?: Record<string, number> };

export type PromptsFrame = {
  /** Text in the changing blocks: an integer that steps while they change (0 when frozen). */
  tick: number;
  /** How strongly the changing blocks flash amber (0..1). */
  changing: number;
  /** "?" between the prompts: on (0..1), pulse scale (around 1) and the big "why" pop (0..1). */
  qOn: number;
  qPulse: number;
  qBig: number;
  /** Highlight on the left (first) and right (fifth) document (0..1). */
  leftHi: number;
  rightHi: number;
  /** Price tags: on (0..1), and a shake angle on the red one (degrees). */
  tag10: number;
  tagFull: number;
  shake: number;
  /** Coins dropping from the red tag: on (0..1) and phase (0..1, cycling). */
  coinOn: number;
  coinPhase: number;
  /** "obvious fix" label (0..1); the green copy flying from the left document to the fifth slot (0..1). */
  fixLabel: number;
  ghost: number;
  /** Answer bubble (0..1) and its red ✗ (0..1); wobble angle (degrees) while it changes. */
  answer: number;
  answerBad: number;
  wobble: number;
  /** Verdict chips: "same notes" on the first, "notes ≠" on the fifth, the fifth greying out, ✓ exact. */
  sameNotes: number;
  notesNe: number;
  rightGrey: number;
  exact: number;
  /** "depends on the task" gauge: on (0..1) and needle angle (degrees). */
  gaugeOn: number;
  needle: number;
  /** Rule mode: card, column, bracket, the three blocks, "cached" chip, and which question is shown. */
  card: number;
  column: number;
  bracket: number;
  instr: number;
  manual: number;
  question: number;
  cached: number;
  qIndex: number;
  /** Rule mode: the question block's swap (0..1 within each new call). */
  swap: number;
  /** Hook: both documents flash together on "same document" (0..1); the bracket round the four
   * blocks in front of the fifth one (0..1) and its "changes every call" label (0..1). */
  same: number;
  front: number;
  frontLabel: number;
};

const base = (): PromptsFrame => ({
  tick: 0,
  changing: 0,
  qOn: 0,
  qPulse: 1,
  qBig: 0,
  leftHi: 0,
  rightHi: 0,
  tag10: 0,
  tagFull: 0,
  shake: 0,
  coinOn: 0,
  coinPhase: 0,
  fixLabel: 0,
  ghost: 0,
  answer: 0,
  answerBad: 0,
  wobble: 0,
  sameNotes: 0,
  notesNe: 0,
  rightGrey: 0,
  exact: 0,
  gaugeOn: 0,
  needle: 0,
  card: 0,
  column: 0,
  bracket: 0,
  instr: 0,
  manual: 0,
  question: 0,
  cached: 0,
  qIndex: 0,
  swap: 0,
  same: 0,
  front: 0,
  frontLabel: 0,
});

/** A pulse that rises fast at `at` and decays over `len` s, then holds at `hold`. */
const flash = (T: number, at: number, len: number, hold = 0.35): number => {
  if (!(T >= at)) return 0;
  const p = progress(T, at, len);
  return p < 0.25 ? p / 0.25 : 1 - (1 - hold) * ((p - 0.25) / 0.75);
};

export const frameState = (props: PromptsProps, t: number, beats: number[], dur: number): PromptsFrame => {
  const T = sceneTime(t, dur);
  const end = T >= Number.MAX_SAFE_INTEGER;
  const D = Number.isFinite(dur) && dur > 0 ? dur : 1;
  const beat = (i: number, fb: number) => {
    const v = beats[i];
    return v !== undefined && Number.isFinite(v) ? v : fb;
  };
  const mark = (k: string, fb: number) => {
    const v = props.marksAt?.[k];
    return v !== undefined && Number.isFinite(v) ? v : fb;
  };
  const live = end ? 0 : Math.max(0, T);
  const f = base();

  if (props.mode === 'rule') {
    const b1 = beat(1, D * 0.25);
    f.card = easeOutCubic(progress(T, beat(0, 0), 0.45));
    // the prompt frame and its empty slots are drawn from the first line, so the stage is never
    // bare; each slot gets its label when it is spoken
    f.column = easeOutCubic(progress(T, beat(0, 0) + 0.3, 0.45));
    f.bracket = easeOutCubic(progress(T, b1 + 0.7, 0.4));
    const instr = mark('instr', b1 + 2.1);
    f.instr = easeOutCubic(progress(T, instr, 0.4));
    f.manual = easeOutCubic(progress(T, instr + 0.55, 0.4));
    const q = mark('question', b1 + 4.2);
    f.question = easeOutCubic(progress(T, q, 0.4));
    f.cached = easeOutCubic(progress(T, q + 0.9, 0.4));
    // a new call every 1.1 s after the question lands: the question changes, the top stays cached
    const calls = end ? 0 : Math.max(0, Math.floor((T - (q + 1.2)) / 1.1) + 1);
    f.qIndex = T >= q + 1.2 && !end ? calls : 0;
    f.swap = T >= q + 1.2 && !end ? clamp01(((T - (q + 1.2)) % 1.1) / 0.35) : 1;
    return f;
  }

  // The two prompts, in every other mode.
  f.tick = end ? 0 : Math.floor(live * 2.4);
  f.changing = 1;
  f.qOn = 1;
  f.qPulse = 1 + 0.12 * Math.sin(live * 6);
  f.tag10 = 1;
  f.tagFull = 1;

  if (props.mode === 'hook') {
    // everything is on from frame 0; each spoken part lights its own piece, about one a second:
    // same document (both glow) → first (left) → a tenth (green tag) → fifth (right) → full price
    // (red tag shakes) → what sits in front (bracket round the four blocks) → changes every call
    // (the blocks flash, label) → why (the "?" grows)
    f.same = flash(T, mark('same', beat(0, 0)), 1.0, 0);
    const first = mark('first', 1.3);
    const fifth = mark('fifth', 3.7);
    f.leftHi = Math.max(f.same, flash(T, first, 1.6, 0.4));
    f.tag10 = 1 + 0.25 * flash(T, mark('tenth', first + 1.0), 0.8, 0);
    f.rightHi = Math.max(f.same, flash(T, fifth, 1.6, 0.4));
    const full = mark('full', fifth + 0.55);
    f.shake = end ? 0 : Math.sin(live * 30) * 7 * flash(T, full, 1.0, 0);
    const b1 = beat(1, D * 0.45);
    f.front = easeOutCubic(progress(T, mark('front', b1 + 1.1), 0.4));
    const changes = mark('changes', b1 + 2.2);
    f.changing = 1 + 0.6 * flash(T, changes, 1.6, 0.3);
    f.frontLabel = easeOutCubic(progress(T, changes, 0.4));
    f.qBig = easeOutCubic(progress(T, mark('why', D - 1.8), 0.35));
    return f;
  }

  if (props.mode === 'stakes') {
    // "you pay more": coins pour out of the red tag on "pay more", and stop when the fix is named
    // (so they never reach the answer bubble)
    const fix = beat(1, D * 0.25);
    const more = mark('more', beat(0, 0) + 1.1);
    f.coinOn = progress(T, more, 0.3) * (1 - progress(T, fix - 0.1, 0.4));
    f.coinPhase = (Math.max(0, T - more) % 0.55) / 0.55;
    f.shake = end ? 0 : Math.sin(live * 30) * 6 * flash(T, more, 0.9, 0);
    // the "?" makes way for the dashed path through the gap between the prompts
    f.qOn = 1 - progress(T, fix, 0.4);
    f.fixLabel = easeOutCubic(progress(T, fix, 0.4));
    f.ghost = easeOutCubic(progress(T, mark('reuse', fix + 1.5), 1.4));
    // the cached copy takes the fifth slot: "full price" fades out instead of sitting under it
    f.tagFull = 1 - clamp01((f.ghost - 0.7) / 0.3);
    const worse = mark('worse', fix + 4.3);
    f.answer = easeOutCubic(progress(T, worse, 0.4));
    f.answerBad = easeOutCubic(progress(T, worse + 0.5, 0.35));
    return f;
  }

  // verdict
  f.tag10 = 1 - progress(T, 0, 0.4);
  f.tagFull = f.tag10;
  f.qOn = 1 - progress(T, 0, 0.4);
  f.sameNotes = easeOutCubic(progress(T, beat(0, 0) + 0.5, 0.4));
  f.leftHi = 0.4 * f.sameNotes;
  f.exact = easeOutCubic(progress(T, mark('exact', beat(0, 0) + 2.1), 0.35));
  const other = beat(1, D * 0.4);
  f.ghost = easeOutCubic(progress(T, other, 0.8));
  const change = mark('change', other + 1.25);
  f.rightGrey = easeOutCubic(progress(T, change, 0.5));
  f.notesNe = easeOutCubic(progress(T, change + 0.2, 0.4));
  f.answer = easeOutCubic(progress(T, change + 0.4, 0.4));
  f.wobble = end ? 0 : Math.sin(live * 9) * 8 * f.answer;
  const task = beat(2, D * 0.7);
  f.gaugeOn = easeOutCubic(progress(T, task, 0.4));
  // the needle sweeps between a small and a large loss, never settling on a value
  f.needle = end ? 0 : -60 + 120 * (0.5 + 0.5 * Math.sin(Math.max(0, T - task) * 2.6)) * f.gaugeOn;
  return f;
};
