// Pure state of the FixLoses scenes (reel 24 rewrite, 2026-11-16: "The fix that loses"). Each scene
// is a Codex illustration (public/scenes/r24-*.png) with the words, the robot's face and the motion
// drawn in code: the robot walking past the empty shelf, the box that never made it, the scroll
// growing, the scale tipping to the old fact, the scroll flying off, the eraser on the notepad, the
// cluttered chat wiped for a fresh one. No Remotion or React here.
import { beatAt, easeOutCubic, fit, progress, sceneTime } from './steps.ts';

export type FixMode = 'hook' | 'scroll' | 'file' | 'past' | 'both' | 'trust' | 'notepad' | 'erase' | 'chat' | 'close';
/** `cues`: scene seconds of the spoken words each mode keys off (TTS word timings, NaN before). */
export type FixLosesProps = { mode: FixMode; cues?: number[]; blend?: boolean };
export type Mood = 'smile' | 'smug' | 'puzzled' | 'happy' | 'proud' | 'oops' | 'focus';
export type Face = { mood: Mood; blink: number; look: number };

/** What the robot has been told, top to bottom: the scroll. The fix is the last line. */
export const SCROLL_LINES = [
  'box A → shelf 3',
  'box B → shelf 7',
  'lamp on 5: broken',
  'box C → shelf 9',
  'order 14: urgent',
  'box D → shelf 12',
  'truck at 6 pm',
  'box E → shelf 2',
  'shelf 9: full',
  'box F → shelf 4',
  'order 15: cancelled',
] as const;
export const OLD_LINE = 5;
export const FIX_LINE = '12 is EMPTY';
/** The notepad: just the current facts. The first line is the one the fix rewrites. */
export const PAD_LINES = ['12: full', '9: full', '3: box A'] as const;
/** The chat that argues with its old version, then the fresh start. */
export const OLD_CHAT = [
  { me: true, text: 'Dinner for 4 on Friday' },
  { me: false, text: 'Great! Booked for 4, Friday.' },
  { me: true, text: 'No, 6 people. And Saturday.' },
  { me: false, text: 'Done: 4 people, Saturday!' },
  { me: true, text: 'No, I said 6. Gluten-free.' },
] as const;
export const FRESH_CARD = ['Dinner: 6 people, not 4.', 'Gluten-free. Saturday.'] as const;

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
  const push = (from: number, by = 0.04) => from + by * progress(t, 0, span);
  // Blended joins cross-fade two scenes for 0.6 s: both hold the SAME still face there, or the eyes double.
  const JOIN = 0.75;
  const inJoin = t < JOIN;
  const outJoin = t > dur - JOIN;
  const face = (mood: Mood, look = 0, phase = 0): Face => ({ mood, blink: blinkAt(tc, 3.1, phase), look });
  const still = (mood: Mood, look = 0): Face => ({ mood, blink: 0, look });
  /** Walking: horizontal position 0..1 across the scene and the stride bounce. */
  const stride = (k: number) => Math.abs(Math.sin(k));

  switch (p.mode) {
    case 'hook': {
      // Frame 0 = the cover: the robot with its box right in front of the empty shelf 12. It keeps
      // walking on; the fix (a red slip from the man) shows on "fix", its belief "12: full" on "old".
      const fix = cue(0, b0 + 1.6);
      const old = cue(1, b0 + 3.6);
      return {
        view: 'hook' as const,
        zoom: push(1, 0.03),
        walk: 0.42 * progress(t, 0, span),
        bounce: stride(tc * 5),
        fix: E(fix - 0.15, 0.35),
        belief: E(old - 0.2, 0.35),
        faces: [outJoin ? still('smug') : face('proud')],
      };
    }
    case 'scroll': {
      // The scroll writes itself, a line every ~0.42 s from line 2, and slides up as it grows.
      const from = cue(0, b1) - 0.2;
      const shown = Math.max(0, Math.min(SCROLL_LINES.length, (t - from) / 0.42 + 2));
      return {
        view: 'scroll' as const,
        zoom: push(1),
        shown,
        chat: E(cue(1, b1 + 2) - 0.2, 0.35),
        faces: [face('focus', 0.3 * Math.sin(tc * 1.3), 0.5)],
      };
    }
    case 'file': {
      // The robot puts the box on 12 ("files"); the message line goes red on the inset scroll; on
      // "never" the box is gone (it slides off the back of the shelf); "empty" lights the slot.
      const files = cue(0, b0 + 0.8);
      const msg = cue(1, b1 + 0.5);
      const never = cue(2, msg + 1);
      const empty = cue(3, never + 1.6);
      return {
        view: 'file' as const,
        zoom: push(1.03, 0.03),
        put: E(files - 0.1, 0.7),
        gone: P(never - 0.1, 0.8),
        inset: E(b0, 0.35),
        logged: E(files + 0.3, 0.3),
        fixLine: E(msg - 0.1, 0.35),
        slot: E(empty - 0.1, 0.4),
        // Standing by: a slow sway, and a little hop as it files the box.
        idle: outJoin ? 0.5 : 0.5 + 0.3 * Math.sin(tc * 2.2) + 0.9 * Pu(files - 0.2, 0.5),
        faces: [outJoin ? still('smug') : face(t >= never ? 'smug' : 'focus', 0.4, 0.3)],
      };
    }
    case 'past': {
      // Next box: the robot walks past 12 from left to right; "sure it's full": its belief pops.
      const walks = cue(0, b0 + 0.8);
      const sure = cue(1, b0 + 2.2);
      return {
        view: 'past' as const,
        zoom: push(1.06, 0.03),
        walk: progress(t, walks - 0.6, Math.max(1, dur - walks + 0.2)),
        bounce: stride(tc * 5),
        belief: E(sure - 0.2, 0.35),
        faces: [inJoin ? still('smug') : face('smug', 0.5, 0.3)],
      };
    }
    case 'both': {
      // The whole scroll: the old line boxed in amber on "old", the fix boxed in red on "fix".
      return {
        view: 'both' as const,
        zoom: push(1, 0.06),
        old: E(cue(0, b0 + 1.4) - 0.1, 0.35),
        fix: E(cue(1, b0 + 2.4) - 0.1, 0.35),
        faces: [outJoin ? still('puzzled', 0.4) : face('puzzled', 0.4, 0.2)],
      };
    }
    case 'trust': {
      // The scale weighs the two lines and drops on the old side on "trusts".
      const trusts = cue(0, b0 + 1.6);
      return {
        view: 'trust' as const,
        zoom: push(1.06, 0.03),
        scale: E(b0 - 0.1, 0.4),
        tip: E(trusts - 0.2, 0.7),
        faces: [inJoin ? still('puzzled', 0.4) : face(t >= trusts ? 'smug' : 'puzzled', 0.4, 0.2)],
      };
    }
    case 'notepad': {
      // The scroll flies off on "away"; the notepad lines write in from "notepad".
      const away = cue(0, b0 + 0.9);
      const pad = cue(1, b0 + 2.2);
      return {
        view: 'notepad' as const,
        zoom: push(1, 0.03),
        fly: P(away - 0.3, 1.1),
        lines: PAD_LINES.map((_, i) => E(pad + 0.35 * i, 0.3)),
        just: E(cue(2, b1) - 0.1, 0.35),
        faces: [outJoin ? still('happy') : face(t >= pad ? 'happy' : 'smile', 0, 0.6)],
      };
    }
    case 'erase': {
      // The eraser rubs "full" out of "12: full" on "erases", "empty" writes in; a tick on "right".
      const erases = cue(0, b0 + 0.7);
      return {
        view: 'erase' as const,
        zoom: push(1.03, 0.03),
        rub: P(erases - 0.1, 0.9),
        write: E(erases + 0.8, 0.4),
        tick: E(cue(1, b1 + 1) - 0.1, 0.3),
        faces: [inJoin ? still('happy') : face('happy', 0, 0.6)],
      };
    }
    case 'chat': {
      // The old chat argues with itself (bubbles in from the start, shaking on "argue"); line 2
      // wipes it for a fresh chat whose single card holds the current facts.
      const argue = cue(0, b0 + 2);
      const fresh = cue(1, b1);
      return {
        view: 'chat' as const,
        zoom: push(1, 0.04),
        bubbles: OLD_CHAT.map((_, i) => E(b0 + 0.45 * i, 0.25)),
        shake: Pu(argue - 0.1, 0.6),
        wipe: E(fresh - 0.15, 0.4),
        card: E(fresh + 0.25, 0.4),
        current: E(cue(2, fresh + 1.2) - 0.1, 0.35),
      };
    }
    default: {
      // The robot to camera; "no, I said…" types itself in a bubble; the question mark pops.
      const typed = cue(0, b0 + 1.2);
      return {
        view: 'close' as const,
        zoom: push(1, 0.04),
        type: P(typed - 0.1, 1.2),
        ask: E(cue(1, typed + 0.8) + 0.3, 0.35),
        faces: [face(t >= typed ? 'smug' : 'smile', 0, 0.4)],
      };
    }
  }
}

export type FixLosesState = ReturnType<typeof frameState>;
