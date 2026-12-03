// Pure state of the New Year reel ("Three AI habits for 2027", script v13, 2026-12-03). Three worlds
// reused from approved reels (the scale of reel 28, the kitchen of reel 26, the tower of reel 35), tied
// together by one rubber stamp per habit: same look, same place, and the three together at the end.
// Keyed to the spoken words. No React here.
import { beatAt, clamp01, easeOutCubic, fit, progress, sceneTime } from './steps.ts';
import { stampState } from './HabitStamp.state.ts';

export { HABITS, TAG, stampState } from './HabitStamp.state.ts';

export type World = 'scale' | 'kitchen' | 'tower' | 'final';
export type NewYearMode = 'hook' | 'gained' | 'ai' | 'check' | 'own' | 'second' | 'opinion' | 'fix' | 'told' | 'why' | 'final';
/**
 * `cues`: scene seconds of the spoken words each mode keys off. `stamp`: the habit (1..3) stamped in this
 * scene, landing at `stampAt`. `tag`: the "3 AI habits" tag is on. `collected`: how many earlier stamps
 * sit in the corner stack. `confetti`: New Year confetti (hook only, never over text scenes).
 */
export type NewYearProps = { world: World; mode: NewYearMode; cues?: number[]; stamp?: number; stampAt?: number; tag?: boolean; collected?: number; confetti?: boolean };

export const blinkAt = (t: number, every = 3.1, phase = 0) => {
  if (!Number.isFinite(t)) return 0;
  const k = (((t + phase) % every) + every) % every;
  return k < 0.16 ? Math.sin((Math.PI * k) / 0.16) : 0;
};

export function frameState(p: NewYearProps, time: number, beats: number[], dur: number) {
  const t = sceneTime(time, dur);
  const tc = Math.min(Number.isFinite(time) ? Math.max(time, 0) : 0, Number.isFinite(dur) ? Math.max(dur, 0) : 0);
  const b0 = beatAt(beats, 0);
  const cue = (i: number, fallback: number) => {
    const c = p.cues?.[i];
    return c !== undefined && Number.isFinite(c) ? c : fallback;
  };
  const P = (s: number, l: number) => clamp01(progress(t, fit(s, l, dur), l));
  const E = (s: number, l: number) => easeOutCubic(P(s, l));
  const n = Number.isFinite(p.stamp) ? Math.min(3, Math.max(0, Math.round(p.stamp ?? 0))) : 0;
  const base = {
    tc,
    stampNo: n,
    stamp: n > 0 ? stampState(p.stampAt ?? b0, time, dur) : { pop: 0, appear: 0 },
    tagOn: p.tag ? 1 : 0,
    collected: Math.min(3, Math.max(0, Math.round(p.collected ?? 0))),
    confettiOn: p.confetti ? 1 : 0,
    blink: blinkAt(tc),
  };

  switch (p.mode) {
    case 'own': {
      // The cook tastes its own dish (spoon to the dish and back to the mouth), holds up a 10; on
      // "different" a second, different cook walks in with a spoon.
      const enter = E(cue(0, b0 + 2) - 0.3, 0.9);
      return { ...base, view: 'kitchen' as const, taste1: P(b0 + 0.2, 1.1), card10: E(b0 + 1.2, 0.4), enter, hearts: 0, taste2: 0, card6: 0, droop: 0, avatar: 0, spoon: 0 };
    }
    case 'second': {
      // "kind": hearts over its own dish; "different": the second cook tastes the same dish; "isn't": a 6
      // goes up and the 10 droops.
      const no = cue(2, b0 + 3.4);
      return { ...base, view: 'kitchen' as const, taste1: 1, card10: 1, enter: 1, hearts: E(cue(0, b0 + 0.6) - 0.1, 0.5), taste2: P(cue(1, b0 + 1.8), 1.1), card6: E(no - 0.1, 0.4), droop: E(no + 0.2, 0.6), avatar: 0, spoon: 0 };
    }
    case 'opinion':
      // The two cards stay up; on "second" the author comes up and, on "verdict", tastes the dish himself.
      return { ...base, view: 'kitchen' as const, taste1: 1, card10: 1, enter: 1, hearts: 1, taste2: 1, card6: 1, droop: 1, avatar: E(cue(0, b0 + 0.6) - 0.3, 0.6), spoon: P(cue(1, b0 + 1.8) - 0.2, 1.2) };
    case 'fix': {
      // The tower with one crooked red block. "tell": the author points at it; "fix": only that block is
      // lifted out and a new one slides in; the tower settles.
      const fix = cue(1, b0 + 3.4);
      return { ...base, view: 'tower' as const, point: E(cue(0, b0 + 2.4) - 0.3, 0.5), lift: P(fix - 0.1, 0.7), slide: P(fix + 0.6, 0.7), settle: E(fix + 1.2, 0.5), leave: 0, button: 0, ball: 0, lit: 0, retreat: 0 };
    }
    case 'told':
      // What you've been told: the RESTART button pops on "wipe"; on "start fresh" the wrecking ball swings in
      // towards the mended tower.
      return { ...base, view: 'tower' as const, point: 1, lift: 1, slide: 1, settle: 1, leave: 1, button: E(cue(0, b0 + 1.2) - 0.2, 0.4), ball: P(cue(1, b0 + 1.8) - 0.2, 1.3), lit: 0, retreat: 0 };
    case 'why': {
      // The ball hangs frozen in mid-air; on "what already worked" the good blocks light up one by one; then
      // the ball goes back where it came from.
      const lit = cue(0, b0 + 1.4);
      return { ...base, view: 'tower' as const, point: 1, lift: 1, slide: 1, settle: 1, leave: 1, button: 1, ball: 1, lit: P(lit - 0.1, 1.5), retreat: E(lit + 1.7, 1.0) };
    }
    case 'final': {
      // The three stamps land as a list, one per phrase; fireworks and a toast on "Happy".
      const happy = cue(3, b0 + 4.5);
      return { ...base, view: 'final' as const, stamps: [0, 1, 2].map((i) => stampState(cue(i, b0 + i * 1.3), time, dur)), toast: E(happy - 0.2, 0.5), fireworks: P(happy, Math.max(1.6, dur - happy)) };
    }
    default:
      // The scale world draws itself (ScaleStory); only the overlays live here.
      return { ...base, view: 'scale' as const };
  }
}

export type NewYearState = ReturnType<typeof frameState>;
