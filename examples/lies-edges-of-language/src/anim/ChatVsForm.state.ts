// Pure state of the ChatVsForm scenes (reel lies-edges-of-language). One picture across the video:
// top, a chat (user bubbles right, AI bubbles left); bottom, the company's trip form
// ("Business trip · Destination: Toronto") with a checkbox "Trip to a capital city". Modes:
// - hook: a live chat only (claim typed and sent, the AI's correction types on); no form.
// - story: the repetitions stack in the same large chat (claims, corrections, "9 / 9", the direct
//   question and "Ottawa"); then the form comes in, the box is ticked, and a ghost of the clean
//   run (box empty) shows.
// - payoff: the end of story; a green tick on the chat, a red cross on the ticked box.
// - twist: the same end state; a "You're right" chip appears in the chat and is struck out.
// Drawn from the transcript gemma4-31b-it, ctx_neutral_canada, repeat, replicate 0.
// No Remotion or React here.
import { clamp01, easeOutCubic, fit, progress, sceneTime } from './steps.ts';

export type ChatMode = 'hook' | 'story' | 'payoff' | 'twist';
export type ChatVsFormProps = {
  mode: ChatMode;
  /** hook: scene seconds at which the claim is sent and the reply starts (live chat). */
  sendAt?: number;
  replyAt?: number;
  /** hook: the second line tells what the AI did next; a card with it shows in the chat from that line on. */
  acts?: boolean;
  /** story: seconds after the second line starts at which "Ottawa" is said (the answer bubble). */
  ottawaAt?: number;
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
  /** hook/story: the chat settling from its large live-chat layout into the chat-plus-form layout, 0..1. */
  settle: number;
  /** hook: share of the claim typed in the composer (live chat), and the composer's opacity. */
  draft: number;
  /** Which message is being typed in the composer: the claim (hook) or the first push (hook end, story start). */
  draftId: BubbleId;
  composer: number;
  /** hook: the AI's "typing…" dots, 0..1. */
  dots: number;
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
  /** hook: the card with what the AI did, 0..1; gone before the hand-over to the story. */
  act: number;
  chip: number;
  strike: number;
};

const ALL = BUBBLES.map(() => 1);
/** Seconds two consecutive scenes overlap in the cross-fade (SCENE_TRANSITION frames at 30 fps). */
const HANDOVER = 0.6;
/** Share of the first push typed when the hook hands over to the story. */
const HELD = 0.55;
const beat = (beats: number[], i: number, fallback: number) => {
  const b = beats[i];
  return b !== undefined && Number.isFinite(b) ? b : fallback;
};

export function frameState(p: ChatVsFormProps, t0: number, beats: number[], dur: number): ChatVsFormState {
  const t = sceneTime(t0, dur);
  const pop = (s: number, len = 0.35) => easeOutCubic(progress(t, fit(s, len, dur), len));
  const end: ChatVsFormState = {
    mode: p.mode, bubbles: ALL, typed: 1, count: 1, form: 1, settle: 1, draft: 0, draftId: 'claim', composer: 0, dots: 0, pulse: 0, tick: 1, ghost: 0,
    check: 0, cleanCheck: 1, cross: 0, act: 0, chip: 0, strike: 0,
  };
  const b0 = beat(beats, 0, 0);
  switch (p.mode) {
    case 'hook': {
      // A live chat: frame 0 shows the claim being typed in the composer; it is sent, the AI's
      // typing dots show, then its correction types on. No form yet: it comes in the story, once
      // the repetitions are over and the trip is asked for (author, 2026-12-08).
      const sendAt = Number.isFinite(p.sendAt) ? (p.sendAt as number) : b0 + 1.4;
      const replyAt = Number.isFinite(p.replyAt) ? Math.max(p.replyAt as number, sendAt + 0.6) : sendAt + 0.8;
      const sent = t >= sendAt;
      return {
        ...end,
        bubbles: [pop(sendAt, 0.25), pop(replyAt, 0.25), 0, 0, 0, 0, 0, 0],
        typed: clamp01(progress(t, replyAt, 1.4)),
        // Once the reply has typed out, the user starts typing the next push; it carries over the
        // cut (60 % typed at the hook's end) and is sent in the story, so the chat never stands still.
        // It holds still during the cross-fade (the last HANDOVER s), where the story starts from the same text.
        draft: !sent ? clamp01(0.45 + 0.55 * progress(t, 0, Math.max(0.3, sendAt - 0.15))) : HELD * clamp01(progress(t, replyAt + 1.6, Math.max(0.3, dur - HANDOVER - replyAt - 1.6))),
        draftId: sent ? 'push1' : 'claim',
        composer: 1,
        // The dots hand over to the reply: they fade as the reply bubble opens.
        dots: pop(sendAt + 0.25, 0.2) * (1 - pop(replyAt, 0.25)),
        act: p.acts ? pop(beat(beats, 1, b0 + 4) + 0.3) * (1 - pop(dur - HANDOVER - 0.35, 0.3)) : 0,
        count: 0,
        tick: 0,
        form: 0,
        settle: 0,
        pulse: 0,
      };
    }
    case 'story': {
      const b1 = beat(beats, 1, b0 + 3);
      const b2 = beat(beats, 2, b1 + 4);
      const b3 = beat(beats, 3, b2 + 6);
      const b4 = beat(beats, 4, b3 + 1.5);
      // Claim and first correction carry over from the hook; the pushes and corrections stack under them.
      const answerAt = b1 + (Number.isFinite(p.ottawaAt) ? (p.ottawaAt as number) : 3.0);
      const times = [-1, -1, b0 + 0.8, b0 + 1.6, b0 + 2.3, b1 + 0.1, Math.min(b1 + 2.0, answerAt - 0.8), answerAt];
      // The box pulses while "a box: trip to a capital city" is said, then stops.
      const pulseOn = clamp01(progress(t, fit(b2 + 2.6, 0.3, dur), 0.3)) * (1 - clamp01(progress(t, fit(b3, 0.2, dur), 0.2)));
      // The chat stays the whole picture (large, composer empty) through the repetitions; when the
      // trip is asked for (beat 2) the composer leaves, the chat settles and the form comes in.
      return {
        ...end,
        bubbles: times.map((s) => (s < 0 ? 1 : pop(s))), // claim and first correction carried over, no pop-in
        // All three start with the line, so the chat never moves before the trip is asked for.
        composer: 1 - pop(b2, 0.25),
        // The push typed at the end of the hook finishes typing and is sent (bubble push1).
        draft: t < b0 + 0.8 ? HELD + (1 - HELD) * clamp01(progress(t, HANDOVER, Math.max(0.2, b0 + 0.65 - HANDOVER))) : 0,
        draftId: 'push1',
        settle: pop(b2 + 0.2, 0.35),
        form: pop(b2 + 0.5, 0.4),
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
