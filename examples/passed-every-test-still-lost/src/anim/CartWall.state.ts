// CartWall: chapter 5 ("Can it guess the missing rule?"), script rows 44-51.
// Pure frame state (no Remotion/React) built on steps.ts: progress fields in [0, 1], finite at any
// t, finished at t = dur. Geometry (pixels) lives in CartWall.tsx; this file returns progress,
// fractions along a path and counts only, so one state serves both formats.
//
// Modes and the picture they carry over (`blend: true` joins):
//   bridge   -> examples   (notebook + stack of long games, blank line marked)
//   cart     -> wall       (rail, cart resting after the bump, wall revealed)
//   wall     -> circle     (same, plus the inked wall line and the 105-of-111 counter)
//   stamps, verdict: pictures of their own.
import { beatAt, easeOutCubic, fit, progress, sceneTime } from './steps.ts';

export type CartWallMode = 'bridge' | 'examples' | 'stamps' | 'cart' | 'wall' | 'circle' | 'verdict';

export type CartWallLabelKey =
  | 'rulebook'
  | 'round'
  | 'told'
  | 'shown'
  | 'wallLine'
  | 'of'
  | 'lineWins'
  | 'shapeLoses'
  | 'game1'
  | 'game2'
  | 'game3'
  | 'cart1'
  | 'cart2'
  | 'cart3';

export type CartWallProps = {
  mode: CartWallMode;
  /** Overrides for on-screen words (string or { en, es }). Defaults in CartWall.tsx. */
  labels?: Partial<Record<CartWallLabelKey, string | { en: string; es: string }>>;
  /** wall only, scene seconds (from `atMarks`): [tally starts counting, "of 111" appears]. */
  at?: (number | undefined)[];
};

/** Counts the article gives (infer-the-rule-in-one-dimension). */
export const WALL_HITS = 105;
export const WALL_TRIES = 111;
export const CIRCLE_TRIES = 156;
/** Rounds of examples (CWM: "after six refinement passes"). */
export const ROUNDS = 6;
/** Where the cart rests after bouncing off the wall, as a fraction of its run (1 = touching). */
export const CART_REST = 0.9;
/** Same for the puck against the ring. */
export const PUCK_REST = 0.8;
/** Long games in the stack beside the notebook. */
export const STACK = 4;
/** Games fed into the notebook on the first line of `examples`. */
export const FIRST_FEEDS = 3;

const e = easeOutCubic;

/** Second beat, or a share of what is left of the scene after the first one. */
const secondBeat = (beats: number[], first: number, dur: number, share = 0.45, min = 1.6): number => {
  const b = beats[1];
  if (b !== undefined && Number.isFinite(b)) return b;
  const left = Number.isFinite(dur) ? Math.max(0, dur - first) : 0;
  return first + Math.max(min, left * share);
};

/** 0 -> 1 -> 0 over `len` seconds from `start` (a bump out and back). */
const outAndBack = (t: number, start: number, len: number): number => {
  const p = progress(t, start, len);
  return p <= 0 || p >= 1 ? 0 : Math.sin(Math.PI * p);
};

/** Flash that peaks at `at` and fades over `len` seconds; 0 before and long after. */
const flash = (t: number, at: number, len: number): number => (t < at ? 0 : 1 - progress(t, at, len));

/** Cart/puck run: accelerate to contact, then bounce back to `rest`. Returns fraction + impact. */
const runToWall = (t: number, start: number, rest: number, runLen: number, backLen: number) => {
  const pr = progress(t, start, runLen);
  const hitAt = start + runLen;
  const pb = progress(t, hitAt, backLen);
  // Ease-in-out run (pushed, then rolling), contact at pr = 1, then ease-out back to rest.
  const run = pr < 1 ? 0.5 - 0.5 * Math.cos(Math.PI * pr) : 1;
  const pos = pr < 1 ? run : 1 - (1 - rest) * e(pb);
  return { pos, impact: flash(t, hitAt, 0.6), hit: t >= hitAt ? 1 : 0, hitAt };
};

export const MODES: readonly CartWallMode[] = ['bridge', 'examples', 'stamps', 'cart', 'wall', 'circle', 'verdict'];

export function frameState(p: CartWallProps, time: number, beats: number[], dur: number) {
  const t = sceneTime(time, dur);
  const b0 = beatAt(beats, 0);
  // An unknown mode (a typo in the timeline) draws the bridge rather than nothing.
  const mode: CartWallMode = MODES.includes(p.mode) ? p.mode : 'bridge';
  switch (mode) {
    case 'bridge': {
      // Row 44: the notebook with a blank line; a stack of long games slides in next to it.
      const s = fit(b0, 2.2, dur);
      return {
        mode: 'bridge' as const,
        notebook: e(progress(t, s, 0.5)),
        lines: [0, 1, 2].map(() => 1),
        blank: e(progress(t, s + 1.3, 0.5)),
        question: e(progress(t, s + 1.6, 0.5)),
        stack: e(progress(t, s + 0.6, 0.7)),
      };
    }
    case 'examples': {
      // Row 45 (beat 0): long games with the crown rule fly into the notebook.
      // Row 46 (beat 1): six pages turn, one game in each; the blank line stays blank.
      const feedLen = 0.7;
      const s0 = fit(b0 + 0.3, FIRST_FEEDS * 0.5 + feedLen, dur);
      const first = Array.from({ length: FIRST_FEEDS }, (_, i) => progress(t, s0 + i * 0.5, feedLen));
      const b1 = secondBeat(beats, b0, dur, 0.4, 2.4);
      const avail = Number.isFinite(dur) ? dur - b1 - 1.2 : ROUNDS;
      const step = Math.min(0.95, Math.max(0.55, avail / ROUNDS));
      const s1 = fit(b1 + 0.2, ROUNDS * step, dur);
      const turns = Array.from({ length: ROUNDS }, (_, i) => {
        const at = s1 + i * step;
        return { feed: progress(t, at, step * 0.55), flip: progress(t, at + step * 0.45, step * 0.5) };
      });
      const round = turns.filter((x) => x.flip >= 0.5).length;
      const active = turns.find((x) => x.flip > 0 && x.flip < 1);
      return {
        mode: 'examples' as const,
        notebook: 1,
        lines: [0, 1, 2].map(() => 1),
        blank: 1,
        question: 1,
        stack: 1,
        feeds: [...first, ...turns.map((x) => x.feed)],
        flip: active ? active.flip : 0,
        round,
        counter: e(progress(t, s1, 0.4)),
        /** Pips of the round counter, each 0..1. */
        pips: turns.map((_, i) => e(progress(t, s1 + i * step + step * 0.7, 0.25))),
        /** The blank line pulses once the sixth page has turned: still nothing there. */
        stillBlank: e(progress(t, s1 + ROUNDS * step, 0.5)),
      };
    }
    case 'stamps': {
      // Row 47: "It wrote down the rules I told it" (beat 0) / "It didn't work out the ones I only
      // showed it" (beat 1, or ~45 % into the rest of the scene).
      const s1 = fit(b0, 2.1, dur);
      const s2 = fit(secondBeat(beats, s1, dur), 1.9, dur);
      return {
        mode: 'stamps' as const,
        notebook: e(progress(t, s1, 0.4)),
        sheet: e(progress(t, s1, 0.4)),
        toldArrow: e(progress(t, s1 + 0.3, 0.5)),
        lines: [0, 1, 2].map((i) => progress(t, s1 + 0.6 + i * 0.35, 0.45)),
        told: e(progress(t, s1 + 1.7, 0.3)),
        stack: e(progress(t, s2, 0.4)),
        shownArrow: e(progress(t, s2 + 0.3, 0.5)),
        /** A game card flies at the blank line and bounces back off it (0..1 along the trip). */
        bounce: progress(t, s2 + 0.5, 0.9),
        blank: e(progress(t, s2 + 0.9, 0.4)),
        shown: e(progress(t, s2 + 1.5, 0.3)),
      };
    }
    case 'cart': {
      // Row 48: the cart rolls along the rail and bumps a wall nobody mentioned.
      const s = fit(b0, 0.5, dur);
      const r0 = fit(b0 + 0.6, 2.6, dur);
      const run = runToWall(t, r0, CART_REST, 2.0, 0.6);
      return {
        mode: 'cart' as const,
        scene: e(progress(t, s, 0.5)),
        notebook: e(progress(t, s, 0.5)),
        cartLines: [0, 1, 2].map(() => 1),
        pos: run.pos,
        impact: run.impact,
        /** The wall is a faint ghost until the cart finds it. */
        wall: e(progress(t, run.hitAt, 0.25)),
        wallLine: 0,
        question: 0,
        counter: 0,
        hits: 0,
      };
    }
    case 'wall': {
      // Row 49: a few more bumps, the rulebook writes the wall in, counter 105 of 111.
      const s = fit(b0 + 0.1, 3.8, dur);
      const bumps = [0, 1, 2].map((i) => outAndBack(t, s + i * 0.7, 0.7));
      const bump = Math.max(...bumps);
      const impacts = [0, 1, 2].map((i) => flash(t, s + i * 0.7 + 0.35, 0.45));
      const ok = (v: number | undefined): v is number => v !== undefined && Number.isFinite(v);
      const countAt = ok(p.at?.[0]) ? fit(p.at[0], 1.1, dur) : s + 2.4;
      const ofAt = ok(p.at?.[1]) ? Math.max(countAt, fit(p.at[1], 0.3, dur)) : countAt;
      const countLen = Math.max(0.6, Math.min(1.6, ofAt - countAt));
      return {
        mode: 'wall' as const,
        scene: 1,
        notebook: 1,
        cartLines: [0, 1, 2].map(() => 1),
        pos: CART_REST + (1 - CART_REST) * bump,
        impact: Math.max(...impacts),
        wall: 1,
        wallLine: progress(t, s + 2.1, 0.8),
        question: 0,
        counter: e(progress(t, countAt, 0.4)),
        hits: Math.round(WALL_HITS * e(progress(t, countAt, countLen))),
        ofTotal: progress(t, ofAt, 0.3),
      };
    }
    case 'circle': {
      // Row 50: the wall becomes a ring on a flat floor (beat 0), a puck bumps it, and the tries
      // run out: 0 of 156 (beat 1, or ~55 % into the rest of the scene).
      const s0 = fit(b0 + 0.2, 1.2, dur);
      const morph = e(progress(t, s0, 1.2));
      const r0 = fit(s0 + 1.3, 1.7, dur);
      const run = runToWall(t, r0, PUCK_REST, 1.1, 0.6);
      const s2 = fit(Math.max(secondBeat(beats, b0, dur, 0.55, 2.8), r0 + 1.2), 2.2, dur);
      const n = Math.round(CIRCLE_TRIES * progress(t, s2 + 0.3, 1.8));
      return {
        mode: 'circle' as const,
        notebook: 1,
        cartLines: [0, 1, 2].map(() => 1),
        morph,
        /** The previous counter (105 of 111) fades as the floor appears. */
        oldCounter: 1 - progress(t, s0, 0.5),
        /** The written wall line fades, and the blank line with its "?" comes back. */
        wallLine: 1 - progress(t, s0, 0.6),
        question: e(progress(t, s0 + 0.6, 0.5)),
        cartPos: CART_REST,
        puck: e(progress(t, s0 + 0.8, 0.4)),
        pos: run.pos,
        impact: run.impact,
        counter: e(progress(t, s2, 0.4)),
        tries: n,
        hits: 0,
      };
    }
    case 'verdict': {
      // Row 51: "A wall on a line, it usually works out" (beat 0) / "A game rule, or anything with a
      // shape, you still have to write down" (beat 1, or ~45 % into the rest).
      const s0 = fit(b0, 1.1, dur);
      const s1 = fit(secondBeat(beats, s0, dur), 1.7, dur);
      return {
        mode: 'verdict' as const,
        card: e(progress(t, s0, 0.5)),
        row1: e(progress(t, s0 + 0.2, 0.5)),
        tick: e(progress(t, s0 + 0.7, 0.3)),
        row2: e(progress(t, s1, 0.5)),
        cross: e(progress(t, s1 + 0.5, 0.3)),
        /** The pencil writes the rule into a small notebook: "you still have to write down". */
        write: progress(t, s1 + 0.8, 0.9),
      };
    }
  }
}

export type CartWallState = ReturnType<typeof frameState>;
