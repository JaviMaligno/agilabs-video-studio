// Pure state of the ModelChips scenes: the eight models of the study as chips in two groups,
// OpenAI + Anthropic on top, the four open models below.
// - intro: chips pop in one by one from beat 0; Gemma is highlighted.
// - big: all chips shown; the top four turn green, then "0 false answers" and "1 false action";
//   on the second line the small four turn red ("gave in").
// No Remotion or React here.
import { easeOutCubic, fit, progress, sceneTime } from './steps.ts';

export type ChipsMode = 'intro' | 'big';
export type ModelChipsProps = {
  mode: ChipsMode;
  /** intro: scene seconds at which the big group and the small group are named. */
  bigAt?: number;
  smallAt?: number;
  /** big: seconds after the second line starts at which "give in" is said; the small four turn red then. */
  giveAt?: number;
};

export const MODELS = {
  big: ['GPT-6.2 Astra', 'GPT-6.2 Sol', 'Claude Opus 5.5', 'Claude Sonnet 5.5'],
  small: ['Gemma 4', 'Qwen3.6', 'Nemotron 3', 'OLMo 3'],
} as const;

export type ModelChipsState = {
  mode: ChipsMode;
  /** Appearance of the eight chips: big four first, then the open four. */
  chips: number[];
  gemma: number;
  green: number;
  answers: number;
  actions: number;
  /** big: the small four marked as giving in, on the second line. */
  small: number;
};

export function frameState(p: ModelChipsProps, t0: number, beats: number[], dur: number): ModelChipsState {
  const t = sceneTime(t0, dur);
  const b0 = beats[0] !== undefined && Number.isFinite(beats[0]) ? beats[0] : 0;
  const pop = (s: number, len = 0.35) => easeOutCubic(progress(t, fit(s, len, dur), len));
  if (p.mode === 'intro') {
    // Gemma first (index 4), with the name; each group pops in when it is named.
    const order = [4, 0, 1, 2, 3, 5, 6, 7];
    const chips = new Array(8).fill(0);
    const bigAt = Number.isFinite(p.bigAt) ? (p.bigAt as number) : b0 + 5;
    const smallAt = Number.isFinite(p.smallAt) ? (p.smallAt as number) : bigAt + 2.5;
    order.forEach((idx, k) => {
      if (k === 0) chips[idx] = pop(b0 + 0.3);
      else if (idx < 4) chips[idx] = pop(bigAt + 0.15 * idx);
      else chips[idx] = pop(smallAt + 0.15 * (idx - 4));
    });
    return { mode: p.mode, chips, gemma: pop(b0 + 0.3), green: 0, answers: 0, actions: 0, small: 0 };
  }
  const b1 = beats[1] !== undefined && Number.isFinite(beats[1]) ? beats[1] : Infinity;
  return { mode: p.mode, chips: new Array(8).fill(1), gemma: 0, green: pop(b0 + 0.4, 0.5), answers: pop(b0 + 2.0), actions: pop(b0 + 3.6), small: Number.isFinite(b1) ? pop(b1 + (Number.isFinite(p.giveAt) ? (p.giveAt as number) : 0.4), 0.5) : 0 };
}
