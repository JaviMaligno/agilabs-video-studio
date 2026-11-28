// Pure state of the RestartStory scenes (reel 35, script v7, 2026-11-18: "Your AI is halfway through a
// job, and it's stuck. Should it tear it all down and start over?"). From "Let the Loop Iterate":
// gpt-5.4 finishes 69% restarting fresh every round vs 86% iterating (same four rounds); with a scoped
// restart button 91% (not significant vs 86). The real job is CooperBench go_chi task 56 feature 1
// ("Add Allow header on 405 responses"), seed 1: iterate never passes; agent-decides restarts one file in
// rounds 3 and 4 and passes. Strong tier: 7 restarts (5 one-file); weak tier (gpt-5.4-mini): 34 restarts
// (23 everything), on those 14 jobs 1 solved with the button vs 2 iterating. The button was needed on 4
// strong jobs that iterating lost; it saved 3. Keyed to the spoken words. No React here.
import { beatAt, easeOutCubic, fit, progress, sceneTime } from './steps.ts';

export type RestartMode = 'hook' | 'relate' | 'rule' | 'test' | 'bars' | 'job' | 'fixing' | 'button' | 'duo' | 'rescue' | 'presses' | 'weak' | 'lost' | 'overall' | 'verdict';
/** `cues`: scene seconds of the spoken words each mode keys off (TTS word timings, NaN before). */
export type RestartStoryProps = { mode: RestartMode; cues?: number[]; blend?: boolean };
export type Mood = 'smile' | 'smug' | 'puzzled' | 'happy' | 'proud' | 'oops' | 'focus';
export type Face = { mood: Mood; blink: number; look: number };

/** The real task title (CooperBench go_chi, task 56, feature 1). */
export const TASK = 'Add Allow header on 405 responses' as const;
/** Headline rates, strong tier (gpt-5.4), mean over 3 seeds × 29 jobs. */
export const RATES = { fresh: 69, fix: 86, button: 91 } as const;
/** Strong tier: the 7 presses (f = one file, a = everything). Order is illustrative. */
export const STRONG_TICKS = ['f', 'f', 'a', 'f', 'f', 'a', 'f'] as const;
/** Weak tier, on the 14 jobs where it pressed: solved with the button / just fixing. */
export const WEAK_SOLVED = { button: 1, fix: 2, of: 14 } as const;
export const WEAK_PRESSES = 34;
/** The 4 strong jobs that needed the button (lost iterating): 3 saved. */
export const RESCUE = { of: 4, saved: 3 } as const;
/**
 * The real post the rule comes from (public/real/karpathy-post.png, CREDITS.md): when that capture is
 * present it takes the drawn note's place in the rule scene, popping in on "rule" over POST_IN seconds.
 * Without the file the drawn note stays (the video is unchanged).
 */
export const POST = { src: 'real/karpathy-post.png', credit: '@karpathy on X' } as const;
export const POST_IN = 0.5;
/** Swing period of the wrecking ball, seconds. */
export const SWING = 1.7;

export const blinkAt = (t: number, every = 3.2, phase = 0) => {
  if (!Number.isFinite(t)) return 0;
  const k = (((t + phase) % every) + every) % every;
  return k < 0.16 ? Math.sin((Math.PI * k) / 0.16) : 0;
};

/** The hook's tower: it starts with `from` blocks and the robot places the rest before "stuck". */
export const HOOK_BLOCKS = { from: 6, to: 10 } as const;

export function frameState(p: RestartStoryProps, time: number, beats: number[], dur: number) {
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
  // Blocks placed so far (HOOK_BLOCKS.from..to) and the carried block's flight (0..1), evenly from 0 to
  // just before `stuckAt`. At t = 0 a block is already in flight, so frame 0 shows the building.
  const hookBuild = (stuckAt: number) => {
    const n = HOOK_BLOCKS.to - HOOK_BLOCKS.from;
    const each = Math.max(0.3, (Math.max(0.8, stuckAt) + 0.35) / n);
    const u = (Math.max(0, tc) + 0.35) / each;
    const placed = Math.min(HOOK_BLOCKS.to, HOOK_BLOCKS.from + Math.floor(u));
    return { placed, carry: placed >= HOOK_BLOCKS.to ? 0 : u % 1 };
  };
  // The shared tower picture (fixing, button, rescue): tries done (0..4), a scalpel lift (0..1, which
  // block), the button and its dial, the result badge.
  const tower = { tries: 0, lift: 0, liftIdx: 0, btn: 0, dial: 0, needle: 0, note: 0, pass: 0, fail: 0, patch: 0, card: 1, task: 0 };

  switch (p.mode) {
    case 'hook': {
      // Frame 0 = the cover. From frame 0 the robot carries blocks onto a half-built tower; some land
      // crooked. Just before "stuck" it tries the next block: it won't sit on the crooked ones, bounces,
      // and stays in its hand; the crooked blocks glow. On "tear" it glances at the RESTART button; on
      // "over" the "?" pops.
      const stuck = cue(0, b0 + 2.6);
      const build = hookBuild(stuck - 0.7);
      return { ...base, view: 'hook' as const, ...build, attempt: P(stuck - 0.7, 0.6), bumpT: tc - (stuck - 0.1), red: E(stuck - 0.1, 0.35), reach: E(cue(1, b0 + 3.4) - 0.2, 0.6), q: E(cue(2, b0 + 4.4) - 0.2, 0.5), press: 0, swingU: -1, fresh: 0, note: 0, shares: 0, post: 0, shake: 0, bot: face(t < stuck - 0.1 ? 'focus' : 'puzzled', t < cue(1, b0 + 3.4) - 0.2 ? 0.4 : -0.7, 0.2) };
    }
    case 'relate':
      // The viewer's version: the author patching a slide for hours. Sticky patches keep landing on it,
      // crumpled pages arc into the bin; on "start" (again) the slide shudders.
      return { ...base, view: 'relate' as const, avatar: E(b0 - 0.1, 0.4), patches: Math.min(6, Math.floor(Math.max(0, tc) / 0.6) + 1), toss: ((Math.max(0, tc) + 0.4) % 1.9) / 1.9, shudder: E(cue(0, b0 + 4) - 0.1, 0.3) };
    case 'duo':
      // The score meter barely moves (86 → 91); on "used" the two robots with their buttons appear.
      return { ...base, view: 'duo' as const, meter: E(b0, 1.2), bots: E(cue(0, b0 + 2.4) - 0.3, 0.5), big: face('smile', 0.2, 0.2), small: face('smile', -0.2, 1.1) };
    case 'rule': {
      // The rule applied: the viral note writes itself, counters climb; on "throw" the robot presses
      // RESTART and the wrecking ball flattens the tower; on "fresh" it lays the first block again.
      const th = cue(0, b0 + 2.4);
      return { ...base, view: 'hook' as const, placed: HOOK_BLOCKS.to, carry: 0, attempt: 0, bumpT: -1, red: 1, reach: 1, q: 0, press: P(th - 0.45, 0.4), swingU: tc - fit(th - 0.1, 0, dur), fresh: E(cue(1, b0 + 4) - 0.2, 0.5), note: P(b0 + 0.2, 1.4), shares: P(b0 + 0.6, Math.max(1, span - 1.2)), post: E(b0 + 0.2, POST_IN), shake: 0, bot: face(t < th - 0.35 ? 'puzzled' : t < cue(1, b0 + 4) - 0.2 ? 'oops' : 'focus', -0.5, 0.2) };
    }
    case 'test':
      // Two robots; a wall of 29 job cards; on "three" each gets a ×3 stamp.
      return { ...base, view: 'test' as const, bots: E(b0, 0.5), wall: P(b0 + 1.2, 1.4), x3: E(cue(0, b0 + 4) - 0.1, 0.6), big: face('smile', 0.2, 0.2), small: face('smile', -0.2, 1.1) };
    case 'bars':
      // Four pips (same tries); START FRESH grows to 69, KEEP FIXING to 86; "rule loses" stamp.
      return { ...base, view: 'bars' as const, pips: E(b0, 0.5), fresh: E(cue(0, b0 + 2) - 0.2, 0.9), fix: E(cue(1, b0 + 4) - 0.2, 0.9), stamp: E(cue(2, b0 + 6) - 0.1, 0.4) };
    case 'job':
      // The real task card; a browser saying "Not allowed"; on the second "allowed" the new line.
      return { ...base, view: 'job' as const, card: E(b0 + 0.3, 0.5), browser: E(cue(0, b0 + 2) - 0.2, 0.5), allow: E(cue(1, b0 + 4.5) - 0.1, 0.5) };
    case 'fixing': {
      // The checklist after each try; from "kept" the robot patches four times; ✗ on "never".
      const k0 = cue(0, b0 + 2.5);
      const tries = [0, 1, 2, 3].filter((i) => t >= fit(k0 + i * 0.75, 0, dur)).length;
      return { ...base, view: 'tower' as const, ...tower, card: E(b0, 0.5), tries, patch: tries > 0 && tries < 4 ? ((tc - k0) / 0.75) % 1 : 0, fail: E(cue(1, b0 + 5) - 0.1, 0.4), bot: face('focus', 0.3, 0.2) };
    }
    case 'button': {
      // The RESTART button pops in with a dial; the needle sweeps one file → a folder → everything.
      const n0 = cue(0, b0 + 2.4);
      const n2 = cue(1, b0 + 4.4);
      return { ...base, view: 'tower' as const, ...tower, card: 0, tries: 0, btn: E(b0, 0.5), dial: E(n0 - 0.4, 0.5), needle: P(n0, Math.max(0.3, n2 - n0)), note: E(n2 + 0.4, 0.5), bot: face('smile', 0.3, 0.2) };
    }
    case 'rescue': {
      // Same job: two quick tries, then a scalpel lifts one block on "threw" and again on "once"; ✓ on "passed".
      const s1 = cue(0, b0 + 1.4);
      const s2 = cue(1, b0 + 3.2);
      const tries = t >= fit(s2, 0, dur) ? 4 : t >= fit(s1, 0, dur) ? 3 : t >= fit(b0 + 0.6, 0, dur) ? 2 : t >= fit(b0, 0, dur) ? 1 : 0;
      const l1 = P(s1, 1.3);
      const l2 = P(s2, 1.3);
      const second = t >= fit(s2, 0, dur);
      return { ...base, view: 'tower' as const, ...tower, task: E(b0 - 0.1, 0.4), btn: 1, dial: 1, needle: 0, tries, lift: second ? l2 : l1, liftIdx: second ? 1 : 0, pass: E(cue(2, b0 + 5) - 0.1, 0.5), bot: face('focus', 0.3, 0.2) };
    }
    case 'presses':
      // Seven ticks pop in; on "single" five of them turn into scalpels.
      return { ...base, view: 'presses' as const, ticks: STRONG_TICKS.map((_, i) => E(b0 + 0.6 + i * 0.22, 0.3)), scal: E(cue(0, b0 + 3) - 0.2, 0.6), label: E(cue(1, b0 + 4) - 0.1, 0.4), bot: face('proud', 0.2, 0.2) };
    case 'weak': {
      // The small robot; the wrecking ball swings through its tower again and again from "pressed"; the
      // counter climbs to 34; on "those" the 14 jobs; "lost either way" on "anyway".
      const sw = cue(0, b0 + 0.6);
      return { ...base, view: 'weak' as const, swingT: tc - fit(sw, 0, dur), ball: E(sw - 0.4, 0.4), count: P(sw, Math.max(1, cue(1, b0 + 4) - sw)), stamp: 0, bot: face('oops', -0.2, 0.2) };
    }
    case 'lost':
      // Back to the wrecking ball, still swinging, counter at 34; "LOST EITHER WAY" on "lost".
      return { ...base, view: 'weak' as const, swingT: tc + 0.6, ball: 1, count: 1, stamp: E(cue(0, b0 + 2.5) - 0.1, 0.4), bot: face('oops', -0.2, 0.2) };
    case 'overall':
      // Small bars 86 vs 91 "within noise" on "barely"; four lost jobs on "four"; three turn green on "saved".
      return { ...base, view: 'overall' as const, bars: E(b0, 0.6), noise: E(cue(0, b0 + 1.2) - 0.1, 0.4), chips: E(cue(1, b0 + 3) - 0.2, 0.5), green: [0, 1, 2].map((i) => E(cue(2, b0 + 4.5) + i * 0.25, 0.3)), hint: E(cue(2, b0 + 4.5) + 1, 0.4) };
    default:
      // The verdict: the tower standing, the scalpel beside it, the wrecking ball parked; two lines.
      return { ...base, view: 'verdict' as const, l1: E(cue(0, b0 + 2) - 0.2, 0.5), l2: E(cue(1, b0 + 3) - 0.1, 0.5), small: 0, bot: face('happy', 0.3, 0.2) };
  }
}

export type RestartStoryState = ReturnType<typeof frameState>;

/**
 * The wrecking-ball cycle at swing time `u` (seconds since the first swing): the chain angle in degrees
 * (negative = pulled back left), and the smash phase of the tower (0 = standing, 0..1 = flying apart,
 * then restacking). Before the first swing the ball hangs pulled back.
 */
export function swingAt(u: number): { angle: number; smash: number; restack: number } {
  if (!Number.isFinite(u) || u < 0) return { angle: -55, smash: 0, restack: 0 };
  const k = (u % SWING) / SWING;
  // 0..0.3 swing in, hit at 0.3; 0.3..0.75 blocks fly; 0.75..1 restack while the ball pulls back.
  const angle = k < 0.3 ? -55 + 55 * Math.sin((k / 0.3) * (Math.PI / 2)) : k < 0.55 ? 18 * Math.sin(((k - 0.3) / 0.25) * Math.PI) : -55 * Math.sin(((k - 0.55) / 0.45) * (Math.PI / 2));
  const smash = k < 0.3 ? 0 : k < 0.75 ? (k - 0.3) / 0.45 : 1;
  const restack = k < 0.75 ? 0 : (k - 0.75) / 0.25;
  return { angle, smash, restack };
}

/**
 * One swing of the hook's wrecking ball, `u` seconds after release (negative = still pulled back to the
 * right): the chain angle in degrees, and the smash of the tower (0 standing → 1 gone).
 */
export function oneSwing(u: number): { angle: number; smash: number } {
  if (!Number.isFinite(u) || u < 0) return { angle: 60, smash: 0 };
  if (u < 0.35) return { angle: 60 - 70 * Math.sin((u / 0.35) * (Math.PI / 2)), smash: 0 };
  const v = u - 0.35;
  return { angle: -10 * Math.exp(-2.2 * v) * Math.cos(v * 5), smash: Math.min(1, v / 1.1) };
}
