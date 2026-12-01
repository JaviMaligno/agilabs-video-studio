// Pure state of the FixLoses scenes (reel 24, script v9, 2026-11-16: "The fix that loses"). Each scene
// is a Codex illustration of one kitchen (public/scenes/r24-*.png) with the words, the robot's face and
// the motion drawn in code: the chat on the laptop, the proud robot's wrong booking card, the whole
// chat as one long list with the fix and the old plan in it, the restated message, the fresh chat.
// No Remotion or React here.
import { beatAt, easeOutCubic, fit, progress, sceneTime } from './steps.ts';

export type FixMode = 'hook' | 'books' | 'there' | 'four' | 'restate' | 'fresh' | 'close';
/** `cues`: scene seconds of the spoken words each mode keys off (TTS word timings, NaN before). */
export type FixLosesProps = { mode: FixMode; cues?: number[]; blend?: boolean };
export type Mood = 'smile' | 'smug' | 'puzzled' | 'happy' | 'proud' | 'oops' | 'focus';
export type Face = { mood: Mood; blink: number; look: number };

export type Msg = { me: boolean; text: string };
/** The chat on the laptop: the plan, the fix, then the small talk that buries the fix. */
export const CHAT: readonly Msg[] = [
  { me: true, text: 'Book dinner for 4, Saturday' },
  { me: false, text: 'Sure! Dinner for 4 on Saturday.' },
  { me: true, text: 'Plans changed: 6 people, not 4' },
  { me: false, text: 'Got it, 6 people!' },
  { me: true, text: 'Somewhere Italian?' },
  { me: false, text: "Luigi's has a table." },
  { me: true, text: '8 pm works' },
  { me: true, text: "One of us is gluten-free" },
  { me: false, text: 'Booked! Table for 4 ✓' },
];
/** How many chat messages are in by the end of the hook (the plan and the fix). */
export const HOOK_MSGS = 4;
export const OLD_MSG = 0;
export const FIX_MSG = 2;
export const WRONG_MSG = 8;
/** The restated message and the answers that get it right. */
export const RESTATE = 'Saturday, 8 pm, 6 people, gluten-free';
export const RIGHT = 'Booked! Table for 6 ✓';

const pulse = (t: number, start: number, len: number) => {
  const p = progress(t, start, len);
  return p <= 0 || p >= 1 ? 0 : Math.sin(Math.PI * p);
};
export const blinkAt = (t: number, every = 3.2, phase = 0) => {
  if (!Number.isFinite(t)) return 0;
  const k = (((t + phase) % every) + every) % every;
  return k < 0.16 ? Math.sin((Math.PI * k) / 0.16) : 0;
};

export function frameState(p: FixLosesProps, time: number, beats: number[], dur: number) {
  const t = sceneTime(time, dur);
  const tc = Math.min(Number.isFinite(time) ? Math.max(time, 0) : 0, Number.isFinite(dur) ? Math.max(dur, 0) : 0);
  const b0 = beatAt(beats, 0);
  const b1 = beats.length > 1 && Number.isFinite(beats[1]) ? beats[1] : b0 + dur * 0.5;
  const cue = (i: number, fallback: number) => {
    const c = p.cues?.[i];
    return c !== undefined && Number.isFinite(c) ? c : fallback;
  };
  const P = (s: number, l: number) => progress(t, fit(s, l, dur), l);
  const E = (s: number, l: number) => easeOutCubic(P(s, l));
  const Pu = (s: number, l: number) => pulse(t, fit(s, l, dur), l);
  const span = Math.max(dur, 0.001);
  const push = (from: number, by = 0.03) => from + by * progress(t, 0, span);
  // Blended joins cross-fade two scenes for 0.6 s: both hold the SAME still face there, or the eyes double.
  const JOIN = 0.75;
  const inJoin = t < JOIN;
  const outJoin = t > dur - JOIN;
  const face = (mood: Mood, look = 0, phase = 0): Face => ({ mood, blink: blinkAt(tc, 3.1, phase), look });
  const still = (mood: Mood, look = 0): Face => ({ mood, blink: 0, look });

  switch (p.mode) {
    case 'hook': {
      // Frame 0 = the cover: the proud robot already holds "Table for 4 ✓". The chat writes the plan
      // ("book") and then the fix (line 2), the fix lighting up on "tell".
      const book = cue(0, b0 + 0.6);
      const fix = cue(1, b1);
      const msgs = [E(book - 0.2, 0.3), E(book + 0.6, 0.3), E(fix + 0.2, 0.3), E(cue(2, fix + 2) - 0.1, 0.3)];
      return {
        view: 'hook' as const,
        zoom: push(1),
        msgs,
        fixGlow: E(cue(2, fix + 2) - 0.2, 0.35),
        faces: [outJoin ? still('proud') : face('proud', 0, 0.3)],
      };
    }
    case 'books': {
      // The small talk piles in (place, time, allergy) and scrolls the fix away; on "books" the wrong
      // booking arrives and the card on the robot flashes red.
      const place = cue(0, b0 + 1);
      const time_ = cue(1, place + 0.7);
      const allergy = cue(2, time_ + 0.7);
      const books = cue(3, allergy + 1.4);
      return {
        view: 'books' as const,
        zoom: push(1.03),
        more: [E(place - 0.1, 0.3), E(place + 0.4, 0.3), E(time_ - 0.1, 0.3), E(allergy - 0.1, 0.3), E(books - 0.1, 0.3)],
        wrong: Pu(books, 1.2),
        faces: [inJoin ? still('proud') : face('proud', 0, 0.3)],
      };
    }
    case 'there': {
      // The whole chat as one list in the robot's hands; the fix lights up green on "fix".
      return {
        view: 'there' as const,
        zoom: push(1),
        list: E(b0 - 0.1, 0.5),
        fix: E(cue(0, b0 + 1.4) - 0.1, 0.35),
        faces: [outJoin ? still('smile', 0) : face('smile', 0, 0.5)],
      };
    }
    case 'four': {
      // "four" further up lights amber; on "win" it grows and the fix shrinks back.
      const four = cue(0, b0 + 0.4);
      const win = cue(2, b1 + 1.8);
      return {
        view: 'four' as const,
        zoom: push(1.03),
        old: E(four - 0.15, 0.35),
        win: E(win - 0.25, 0.5),
        faces: [inJoin ? still('smile', 0) : face(t >= win - 0.25 ? 'smug' : 'puzzled', -0.4, 0.5)],
      };
    }
    case 'restate': {
      // Back at the laptop: one new message types itself (the current facts); the answer is right.
      const again = cue(0, b0 + 1.4);
      const sat = cue(1, again + 0.8);
      const gluten = cue(2, sat + 2);
      return {
        view: 'restate' as const,
        zoom: push(1),
        typed: P(sat - 0.2, Math.max(0.6, gluten - sat + 0.6)),
        sent: E(gluten + 0.5, 0.3),
        right: E(gluten + 1, 0.35),
      };
    }
    case 'fresh': {
      // A fresh chat slides over the old one with only the current facts; "pick": right again.
      const nw = cue(0, b0 + 0.8);
      return {
        view: 'fresh' as const,
        zoom: push(1.03),
        wipe: E(nw - 0.2, 0.45),
        card: E(nw + 0.3, 0.35),
        right: E(cue(1, nw + 1.8) - 0.3, 0.35),
      };
    }
    default: {
      // The robot to camera; the question mark pops on "worst".
      return {
        view: 'close' as const,
        zoom: push(1, 0.04),
        ask: E(cue(0, b0 + 0.4) - 0.1, 0.35),
        faces: [face(t >= cue(0, b0 + 0.4) ? 'smug' : 'smile', 0, 0.4)],
      };
    }
  }
}

export type FixLosesState = ReturnType<typeof frameState>;
