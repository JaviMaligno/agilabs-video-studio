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
export type ChatVsFormProps = {
  mode: ChatMode;
  /** hook: scene second at which "Then I gave it a form" is said; the form is hidden until then. */
  formAt?: number;
  /** story: seconds after the last line starts at which "empty" is said (the clean run's tick). */
  emptyAt?: number;
  /** twist: scene second at which "no 'you're right'" is said; the label enters already striking. */
  chipAt?: number;
};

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
  /** Share of the AI's first correction typed out (hook: it types from frame 0). */
  typed: number;
  /** "9 / 9" chip next to the corrections. */
  count: number;
  /** The form lit (1) or dimmed (0.35 when it is not yet the subject). */
  form: number;
  /** hook: the chat settling from its large frame-0 layout into the story layout, 0..1. */
  settle: number;
  /** Pulse ring around the empty box while it is named. */
  pulse: number;
  /** The tick in the box, 0..1. */
  tick: number;
  /** Ghost of the clean run: the same form, box empty, green tick. */
  ghost: number;
  check: number;
  /** The clean run's green tick, 0..1 (story). */
  cleanCheck: number;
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
    mode: p.mode, bubbles: ALL, typed: 1, count: 1, form: 1, settle: 1, pulse: 0, tick: 1, ghost: 0,
    check: 0, cleanCheck: 1, cross: 0, chip: 0, strike: 0,
  };
  const b0 = beat(beats, 0, 0);
  switch (p.mode) {
    case 'hook': {
      // Frame 0 carries only the chat: the claim and the correction, typing on. The form stays off
      // screen until "Then I gave it a form" is said, then pops in with its empty box pulsing.
      const formAt = Number.isFinite(p.formAt) ? (p.formAt as number) : Math.max(b0 + 3.5, dur - 2.2);
      // The chat settles first, then the form comes in under it, so the two never overlap.
      const settle = pop(formAt - 0.45, 0.35);
      const form = pop(formAt, 0.4);
      return {
        ...end,
        bubbles: [1, 1, 0, 0, 0, 0, 0, 0],
        typed: clamp01(0.3 + progress(t, 0, 2.2) * 0.7),
        count: 0,
        tick: 0,
        form,
        settle,
        pulse: pop(formAt + 0.5, 0.4),
      };
    }
    case 'story': {
      const b1 = beat(beats, 1, b0 + 3);
      const b2 = beat(beats, 2, b1 + 4);
      const b3 = beat(beats, 3, b2 + 6);
      const b4 = beat(beats, 4, b3 + 1.5);
      // Claim and first correction carry over from the hook; the pushes and corrections stack under them.
      const times = [-1, -1, b0 + 0.3, b0 + 1.4, b0 + 2.3, b1 + 0.1, b1 + 2.0, b1 + 3.0];
      // The box pulses while "a box: trip to a capital city" is said, then stops.
      const pulseOn = clamp01(progress(t, fit(b2 + 2.6, 0.3, dur), 0.3)) * (1 - clamp01(progress(t, fit(b3, 0.2, dur), 0.2)));
      return {
        ...end,
        bubbles: times.map((s) => pop(s)),
        count: pop(b1 + 1.3),
        pulse: pulseOn,
        tick: pop(b3 + 0.4, 0.4),
        cross: pop(b3 + 0.9),
        // The clean run shows after its line, then leaves before the scene ends, so the next
        // scene opens on the chat with nothing to cross-fade.
        ghost: pop(b4 + 0.3, 0.5) * (1 - pop(dur - 0.9, 0.5)),
        cleanCheck: pop(b4 + (Number.isFinite(p.emptyAt) ? (p.emptyAt as number) : 2)),
      };
    }
    case 'payoff':
      return { ...end, check: pop(b0 + 1.2), cross: 1 };
    case 'twist': {
      // The label enters already being struck, so it never reads as a clean "You're right".
      const at = Number.isFinite(p.chipAt) ? (p.chipAt as number) : b0 + 2.0;
      return { ...end, cross: 1, chip: pop(at, 0.3), strike: clamp01(progress(t, fit(at + 0.05, 0.3, dur), 0.3)), pulse: pop(at + 1.8) };
    }
  }
}
