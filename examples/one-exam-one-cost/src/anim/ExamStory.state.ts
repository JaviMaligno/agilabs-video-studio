// Pure state of the ExamStory scenes (reel 34, script v8, 2026-11-17: "I taught a small AI one new thing.
// Afterwards, it got worse at doing what it's told. And it kept passing its exam."). From "The Forgetting
// You Don't Measure": Qwen2.5-0.5B learns to predict terminal output (exact match 0.36 → 0.90); the general
// quiz (ARC, HellaSwag, WinoGrande) drops 0.078 on average with full fine-tuning; instruction-following
// (IFEval) 0.194 → 0.123 with full fine-tuning, +0.033 with LoRA; unseen commands 0.00 vs 0.15.
// Every example on screen is real: ARC-Easy and IFEval items, commands from the experiment's generator.
// Keyed to the spoken words. No React here.
import { beatAt, easeOutCubic, fit, progress, sceneTime } from './steps.ts';

export type ExamMode = 'hook' | 'skill' | 'quiz' | 'rewrite' | 'notebook' | 'both' | 'instr' | 'instr2' | 'unseen' | 'close';
/** `cues`: scene seconds of the spoken words each mode keys off (TTS word timings, NaN before). */
export type ExamStoryProps = { mode: ExamMode; cues?: number[]; blend?: boolean };
export type Mood = 'smile' | 'smug' | 'puzzled' | 'happy' | 'proud' | 'oops' | 'focus';
export type Face = { mood: Mood; blink: number; look: number };

/** Real IFEval prompt (shortened with an ellipsis, wording kept). */
export const INSTRUCTION = ['Write a riddle for kids…', "make sure you don't", 'use any commas.'] as const;
/** Real ARC-Easy test item; answer C. */
export const QUIZ = { q: 'Plants use sunlight to make', options: ['soil.', 'minerals.', 'food.', 'water.'], answer: 2 } as const;
/** From the experiment's generator: a practised command pair, and a held-out one. */
export const PRACTISED = ['$ echo hello > notes.md', '$ cat notes.md'] as const;
export const UNSEEN = '$ echo apple | rev' as const;
/** Instruction-following (IFEval, prompt-level strict) before and after, per method. */
export const IFEVAL = { before: 19, rewrite: 12, notebook: 23 } as const;

export const blinkAt = (t: number, every = 3.2, phase = 0) => {
  if (!Number.isFinite(t)) return 0;
  const k = (((t + phase) % every) + every) % every;
  return k < 0.16 ? Math.sin((Math.PI * k) / 0.16) : 0;
};

export function frameState(p: ExamStoryProps, time: number, beats: number[], dur: number) {
  const t = sceneTime(time, dur);
  const tc = Math.min(Number.isFinite(time) ? Math.max(time, 0) : 0, Number.isFinite(dur) ? Math.max(dur, 0) : 0);
  const span = Number.isFinite(dur) && dur > 0 ? dur : 1;
  const b0 = beatAt(beats, 0);
  const cue = (i: number, fallback: number) => {
    const c = p.cues?.[i];
    return c !== undefined && Number.isFinite(c) ? c : fallback;
  };
  const P = (s: number, l: number) => progress(t, fit(s, l, dur), l);
  const E = (s: number, l: number) => easeOutCubic(P(s, l));
  const face = (mood: Mood, look = 0, phase = 0): Face => ({ mood, blink: blinkAt(tc, 3.1, phase), look });
  const base = { tc, t, dur, span };
  // Two pupils side by side: the rewrite (left) and the notebook (right).
  const pair = { skill: 1, quiz: 1, instr: 0, rw: 0, nb: 0, card: 0, unseen: 0, wrong: 0, stamp: 0, some: 0 };

  switch (p.mode) {
    case 'hook':
      // Frame 0 = the cover: the instruction card with its real drop, next to a passed report card.
      return { ...base, view: 'hook' as const, card: 1, drop: 1, pass: 1, bot: face('smile', 0.3, 0.2) };
    case 'skill':
      // The practised commands; the robot writes the answer first; the meter climbs on "90".
      return { ...base, view: 'skill' as const, type: P(b0, 1.6), guess: E(b0 + 1.4, 0.5), meter: E(cue(0, b0 + 3) - 0.2, 0.8), bot: face('focus', 0.4, 0.2) };
    case 'quiz': {
      // A real quiz question; the answer lights; then the bill with one line on "bill".
      return { ...base, view: 'quiz' as const, card: E(b0, 0.5), answer: E(cue(0, b0 + 3.4) - 0.1, 0.4), bill: E(cue(1, b0 + 6) - 0.4, 0.5), bot: face('focus', -0.3, 0.2) };
    }
    case 'rewrite':
      return { ...base, view: 'books' as const, left: E(b0, 0.5), scribble: P(cue(1, b0) + 0.2, 2.2), right: E(b0 + 0.3, 0.5), notes: 0, nameL: E(cue(0, b0 + 4) - 0.1, 0.4), nameR: 0 };
    case 'notebook':
      return { ...base, view: 'books' as const, left: 1, scribble: 1, right: 1, notes: P(b0 + 1.2, 1.8), nameL: 1, nameR: E(cue(0, b0 + 4) - 0.1, 0.4) };
    case 'both':
      // Both hit 90% on the skill; on "quiz" the rewrite's quiz bar dips, the notebook's stays.
      return { ...base, view: 'pair' as const, ...pair, skill: E(b0, 0.6), quiz: E(cue(0, b0 + 2.4) - 0.1, 0.8), bot: face('happy', 0, 0.2) };
    case 'instr':
      // The real instruction card; on "third" the rewrite's bar falls 19 → 12.
      return { ...base, view: 'pair' as const, ...pair, card: E(b0 + 0.6, 0.5), instr: 1, rw: E(cue(0, b0 + 5) - 0.2, 0.8), bot: face('focus', 0, 0.2) };
    case 'instr2':
      return { ...base, view: 'pair' as const, ...pair, card: 1, instr: 1, rw: 1, nb: E(b0, 0.8), bot: face('happy', 0, 0.2) };
    case 'unseen':
      // The held-out command; the rewrite gets it wrong and 0% on "zero", stamped on "memorised";
      // the notebook gets "some right" (15%).
      return { ...base, view: 'pair' as const, ...pair, card: 0, instr: 1, rw: 1, nb: 1, unseen: E(b0, 0.5), wrong: E(cue(0, b0 + 2.6) - 0.2, 0.4), stamp: E(cue(1, b0 + 3.6) - 0.1, 0.4), some: E(cue(2, b0 + 6) - 0.2, 0.5), bot: face('puzzled', 0, 0.2) };
    default:
      // Three cards for the rewrite turn face up.
      return { ...base, view: 'close' as const, k: [E(b0 + 0.2, 0.4), E(b0 + 0.9, 0.4), E(b0 + 1.6, 0.4)], bot: face('focus', 0, 0.2) };
  }
}

export type ExamStoryState = ReturnType<typeof frameState>;
