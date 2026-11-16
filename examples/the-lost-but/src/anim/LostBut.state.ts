// Pure state of the LostBut scenes (reel 25, script v6, 2026-11-16: "The lost 'but'"). Codex office
// illustrations (public/scenes/r25-*.png) with the words, the robot's face and the motion drawn in
// code: the 'but' read off the note and binned, the Monday chat, the plan card with its arrow and
// the excuse it repeats, the slides waiting, the note said straight, both jobs side by side.
// No Remotion or React here.
import { beatAt, easeOutCubic, fit, progress, sceneTime } from './steps.ts';

export type ButMode = 'hook' | 'monday' | 'note' | 'answer' | 'waits' | 'truth' | 'nothing' | 'close';
/** `cues`: scene seconds of the spoken words each mode keys off (TTS word timings, NaN before). */
export type LostButProps = { mode: ButMode; cues?: number[]; blend?: boolean };
export type Mood = 'smile' | 'smug' | 'puzzled' | 'happy' | 'proud' | 'oops' | 'focus';
export type Face = { mood: Mood; blink: number; look: number };
export type Msg = { me: boolean; text: string };

/** The note with the 'but' (as typed in the chat) and the same note said straight. */
export const NOTE_BEFORE = 'The slides use A’s numbers, ';
export const NOTE_BUT = 'but';
export const NOTE_AFTER = ' I’ll take them from the dashboard.';
export const STRAIGHT = 'The slides take their numbers from the dashboard.';
/** The plan some AIs give back: the arrow, and the 'but' repeated as an aside. */
export const EXCUSE = 'even though you take the figures from the dashboard';

const pulse = (t: number, start: number, len: number) => {
  const p = progress(t, start, len);
  return p <= 0 || p >= 1 ? 0 : Math.sin(Math.PI * p);
};
export const blinkAt = (t: number, every = 3.2, phase = 0) => {
  if (!Number.isFinite(t)) return 0;
  const k = (((t + phase) % every) + every) % every;
  return k < 0.16 ? Math.sin((Math.PI * k) / 0.16) : 0;
};

export function frameState(p: LostButProps, time: number, beats: number[], dur: number) {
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
  const JOIN = 0.75;
  const inJoin = t < JOIN;
  const outJoin = t > dur - JOIN;
  const face = (mood: Mood, look = 0, phase = 0): Face => ({ mood, blink: blinkAt(tc, 3.1, phase), look });
  const still = (mood: Mood, look = 0): Face => ({ mood, blink: 0, look });

  switch (p.mode) {
    case 'hook': {
      // Frame 0 = the cover: the robot reads the note, its 'but' lit. On "ignore" the 'but' peels
      // off the note and drops into the bin.
      const ignore = cue(1, b0 + 1.6);
      return {
        view: 'hook' as const,
        zoom: push(1),
        glow: 0.6 + 0.4 * Math.sin(tc * 4) ** 2,
        bin: P(ignore - 0.2, 0.9),
        faces: [face(t >= ignore ? 'smug' : 'focus', t >= ignore ? 0.5 : -0.3, 0.2)],
      };
    }
    case 'monday': {
      // The chat: "Plan my Monday" on "plan"; the folders get their labels on "sales" and "slides".
      return {
        view: 'monday' as const,
        zoom: push(1),
        ask: E(cue(0, b0 + 0.6) - 0.2, 0.3),
        a: E(cue(1, b1 + 0.5) - 0.3, 0.35),
        b: E(cue(2, b1 + 1.8) - 0.2, 0.35),
      };
    }
    case 'note': {
      // The note types itself in the chat; the 'but' lights up as it is said.
      const from = cue(0, b0 + 0.3) - 0.5;
      return {
        view: 'note' as const,
        zoom: push(1.03),
        typed: P(from, Math.max(0.8, cue(2, from + 3) - from + 0.4)),
        but: E(cue(1, from + 1.5) - 0.1, 0.3),
      };
    }
    case 'answer': {
      // The plan card: A, then B, then the red arrow and "B depends on A" on "depends"; the
      // repeated 'but' sits under it, small.
      const first = cue(0, b0 + 1.2);
      const dep = cue(1, first + 0.6);
      return {
        view: 'answer' as const,
        zoom: push(1),
        rows: [E(first - 0.4, 0.3), E(first - 0.1, 0.3)],
        arrow: P(dep - 0.2, 0.5),
        excuse: E(dep + 0.3, 0.35),
        faces: [outJoin ? still('proud') : face('proud', 0, 0.4)],
      };
    }
    case 'waits': {
      // "repeated": the excuse lights amber; "wait": B slides down behind a 3-hour clock.
      return {
        view: 'waits' as const,
        zoom: push(1.03),
        hi: E(cue(0, b0 + 1.4) - 0.2, 0.35),
        wait: E(cue(1, b0 + 2.6) - 0.2, 0.5),
        sand: tc,
        faces: [inJoin ? still('proud') : face('proud', 0, 0.4)],
      };
    }
    case 'truth': {
      // Back at the desk: the straight note types itself, green on "dashboard".
      const from = cue(0, b0 + 0.9) + 0.1;
      return {
        view: 'truth' as const,
        zoom: push(1),
        typed: P(from, Math.max(0.8, cue(1, from + 2.2) - from + 0.3)),
        ok: E(cue(1, from + 2.2) + 0.1, 0.35),
      };
    }
    case 'nothing': {
      // Both jobs side by side, no arrow; the tick on "nothing".
      const n = cue(0, b0 + 0.4);
      return {
        view: 'nothing' as const,
        zoom: push(1, 0.04),
        rows: E(b0 - 0.2, 0.35),
        tick: E(n - 0.1, 0.35),
        faces: [face('happy', 0, 0.4)],
      };
    }
    default: {
      // The robot to camera; the words "but · except · unless" pop one by one from "but".
      const b = cue(0, b0 + 0.6);
      return {
        view: 'close' as const,
        zoom: push(1, 0.04),
        words: [E(b - 0.1, 0.3), E(b + 0.35, 0.3), E(b + 0.7, 0.3)],
        faces: [face(t >= b ? 'smug' : 'smile', 0, 0.4)],
        pulse: Pu(b, 0.6),
      };
    }
  }
}

export type LostButState = ReturnType<typeof frameState>;
