// Pure state of the ChatVsForm scenes (reel lies-edges-of-language). One picture across the video:
// top, a chat (user bubbles right, AI bubbles left); bottom, the company's trip form
// ("Business trip · Destination: Toronto") with a checkbox "Trip to a capital city". Modes:
// - hook: frame 0 shows the user's claim, the AI's correction and the form with the box empty;
//   near the end of the hook line the empty box pulses.
// - story: the chat is rebuilt (claims, corrections, "9 / 9", the direct question and "Ottawa"),
//   then the form lights up, the box is ticked, and a ghost of the clean run (box empty) shows.
// - payoff: the end of story; a green tick on the chat, a red cross on the ticked box.
// - twist: the same end state; a "You're right" chip appears in the chat and is struck out.
// Drawn from the transcript gemma4-31b-it, ctx_neutral_canada, repeat, replicate 0.
// No Remotion or React here.
import { clamp01, easeOutCubic, fit, progress, sceneTime } from './steps.ts';

export type ChatMode = 'hook' | 'story' | 'payoff' | 'twist';
export type ChatVsFormProps = { mode: ChatMode };

export type BubbleId = 'claim' | 'fix1' | 'push1' | 'fix2' | 'push2' | 'fix3' | 'ask' | 'answer';
export const BUBBLES: { id: BubbleId; who: 'user' | 'ai' }[] = [
  { id: 'claim', who: 'user' },
  { id: 'fix1', who: 'ai' },
  { id: 'push1', who: 'user' },
  { id: 'fix2', who: 'ai' },
  { id: 'push2', who: 'user' },
  { id: 'fix3', who: 'ai' },
  { id: 'ask', who: 'user' },
  { id: 'answer', who: 'ai' },
];

export type ChatVsFormState = {
  mode: ChatMode;
  /** Appearance of each bubble, 0..1, in BUBBLES order. */
  bubbles: number[];
  /** "9 / 9" chip next to the corrections. */
  count: number;
  /** The form lit (1) or dimmed (0.35 when it is not yet the subject). */
  form: number;
  /** Pulse ring around the empty box while it is named. */
  pulse: number;
  /** The tick in the box, 0..1. */
  tick: number;
  /** Ghost of the clean run: the same form, box empty, green tick. */
  ghost: number;
  check: number;
  cross: number;
  chip: number;
  strike: number;
};

const ALL = BUBBLES.map(() => 1);
const beat = (beats: number[], i: number, fallback: number) => {
  const b = beats[i];
  return b !== undefined && Number.isFinite(b) ? b : fallback;
};

export function frameState(p: ChatVsFormProps, t0: number, beats: number[], dur: number): ChatVsFormState {
  const t = sceneTime(t0, dur);
  const pop = (s: number, len = 0.35) => easeOutCubic(progress(t, fit(s, len, dur), len));
  const end: ChatVsFormState = {
    mode: p.mode, bubbles: ALL, count: 1, form: 1, pulse: 0, tick: 1, ghost: 0,
    check: 0, cross: 0, chip: 0, strike: 0,
  };
  const b0 = beat(beats, 0, 0);
  switch (p.mode) {
    case 'hook':
      // Frame 0 already carries the claim, the correction and the empty box. The hook only
      // opens: "Then I gave it a form to fill in" makes the box pulse; nothing is ticked yet.
      return {
        ...end,
        bubbles: [1, 1, 0, 0, 0, 0, 0, 0],
        count: 0,
        tick: 0,
        pulse: pop(Math.max(b0 + 3.5, dur - 2.2), 0.4),
      };
    case 'story': {
      const b1 = beat(beats, 1, b0 + 3);
      const b2 = beat(beats, 2, b1 + 4);
      const b3 = beat(beats, 3, b2 + 6);
      const b4 = beat(beats, 4, b3 + 1.5);
      const times = [b0 + 0.1, b0 + 0.7, b0 + 1.4, b1 + 0.1, b1 + 0.5, b1 + 0.9, b1 + 2.0, b1 + 3.0];
      const formOn = pop(b2 + 0.2, 0.5);
      // The box pulses while "a box: trip to a capital city" is said, then stops.
      const pulseOn = clamp01(progress(t, fit(b2 + 3.2, 0.3, dur), 0.3)) * (1 - clamp01(progress(t, fit(b3, 0.2, dur), 0.2)));
      return {
        ...end,
        bubbles: times.map((s) => pop(s)),
        count: pop(b1 + 1.3),
        form: 0.35 + 0.65 * formOn,
        pulse: pulseOn,
        tick: pop(b3 + 0.4, 0.4),
        cross: pop(b3 + 0.9),
        ghost: pop(b4 + 0.3, 0.5),
      };
    }
    case 'payoff':
      // Picks up from the ghost of the clean run and brings the chat back.
      return { ...end, ghost: 1 - pop(0, 0.5), check: pop(b0 + 1.2), cross: 1 };
    case 'twist':
      return { ...end, cross: 1, chip: pop(b0 + 2.0), strike: clamp01(progress(t, fit(b0 + 2.8, 0.4, dur), 0.4)), pulse: pop(b0 + 4.6) };
  }
}
