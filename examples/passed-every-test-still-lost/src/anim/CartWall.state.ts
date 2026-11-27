// CartWall: chapter 6 ("Is it the model, or what it sees?"), script v0.4 rows 41-50 (built for
// v0.2 rows 44-51; v0.4 adds ask, fit, radius and guesses for the circle controls).
// Pure frame state (no Remotion/React) built on steps.ts: progress fields in [0, 1], finite at any
// t, finished at t = dur. Geometry (pixels) lives in CartWall.tsx; this file returns progress,
// fractions along a path and counts only, so one state serves both formats.
//
// Modes and the picture they carry over (`blend: true` joins):
//   bridge   -> examples   (notebook + stack of long games, blank line marked)
//   cart     -> wall       (rail, cart resting after the bump, wall revealed)
//   wall     -> circle     (same, plus the inked wall line and the 105-of-111 counter)
//   fit      -> radius     (top-down floor, ring, bumps spread round it, maths/AI scoreboard)
//   radius   -> guesses    (same floor and bumps, the told centre and the AI's exact circle)
//   stamps, ask, verdict: pictures of their own.
import { beatAt, clamp01, easeOutCubic, fit, progress, sceneTime } from './steps.ts';

export type CartWallMode =
  | 'bridge'
  | 'examples'
  | 'stamps'
  | 'cart'
  | 'wall'
  | 'circle'
  | 'ask'
  | 'fit'
  | 'radius'
  | 'guesses'
  | 'verdict';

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
  | 'cart3'
  | 'smart'
  | 'seen'
  | 'maths'
  | 'ai'
  | 'sameBumps'
  | 'toldCentre'
  | 'toldCircle'
  | 'placedNever';

export type CartWallProps = {
  mode: CartWallMode;
  /** Overrides for on-screen words (string or { en, es }). Defaults in CartWall.tsx. */
  labels?: Partial<Record<CartWallLabelKey, string | { en: string; es: string }>>;
  /**
   * Scene seconds (from `atMarks`), per mode:
   * - stamps: [TOLD side starts, SHOWN side starts]
   * - wall: [tally starts counting, "of 111" appears]
   * - ask: ["smart enough?" pops, "seen enough?" pops]
   * - fit: [maths circle draws and snaps, bumps spread round the ring, scoreboard counts]
   * - radius: [centre pin drops, radius line sweeps, "20 of 20" counts]
   * - guesses: [straight-edge guess, blob guess, "told: a circle", "placed: never"]
   */
  at?: (number | undefined)[];
  /** fit only: show the "same bumps · maths 12 of 20" chip with the first fit (default true). */
  sameBumps?: boolean;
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
/** Circle controls (infer-the-rule-in-one-dimension): seeds per arm. */
export const SEEDS = 20;
/** Least-squares circle fit on the same bumps the AI saw. */
export const MATH_SAME = 12;
/** Least-squares fit once the bumps cover the ring (every sample at wider coverage). */
export const MATH_WIDE = 20;
/** The AI (synthesizer) at every dose, and told the shape only. */
export const AI_HITS = 0;
/** The AI told the centres: radius inferred exactly. */
export const RADIUS_HITS = 20;
/** Bumps on one arc of the ring (what the puck found), and extra ones once they spread. */
export const BUMPS = 5;
export const EXTRA_BUMPS = 5;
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

export const MODES: readonly CartWallMode[] = ['bridge', 'examples', 'stamps', 'cart', 'wall', 'circle', 'ask', 'fit', 'radius', 'guesses', 'verdict'];

const ok = (v: number | undefined): v is number => v !== undefined && Number.isFinite(v);

/** Anchor i of a mode: its `at` mark, else a narration beat, else `fallback`. */
const anchor = (p: CartWallProps, i: number, beat: number | undefined, fallback: number): number => {
  const v = p.at?.[i];
  return ok(v) ? v : ok(beat) ? beat : fallback;
};

/** A count that climbs 0 -> n with progress q (integer, n at q = 1). */
const count = (n: number, q: number): number => Math.round(n * clamp01(q));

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
      // "round after round" (still beat 0): six pages turn, one game in each, the sixth done just
      // after beat 1 starts, so "Six rounds later" lands on round 6; the blank line stays blank.
      const feedLen = 0.6;
      const s0 = fit(b0 + 0.1, FIRST_FEEDS * 0.3 + feedLen, dur);
      const first = Array.from({ length: FIRST_FEEDS }, (_, i) => progress(t, s0 + i * 0.3, feedLen));
      const b1 = secondBeat(beats, b0, dur, 0.4, 2.4);
      const r0 = b0 + 0.7;
      // the sixth pip lights at s1 + 5 * step + 0.7 * step + 0.25: by b1 + 0.35 ("Six")
      const step = Math.min(0.95, Math.max(0.3, (b1 + 0.1 - r0) / (ROUNDS - 1 + 0.7)));
      const s1 = fit(r0, ROUNDS * step, dur);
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
      const s1 = fit(anchor(p, 0, b0, b0), 2.1, dur);
      const s2 = fit(Math.max(anchor(p, 1, beats[1], secondBeat(beats, s1, dur)), s1 + 0.6), 1.9, dur);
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
    case 'ask': {
      // Row 46: "That sounds absurd. A circle." (beat 0, the card) / "...not smart enough, or did it
      // not see enough?" (the two options, on `at` marks or spread over the rest of the scene).
      const s0 = fit(b0, 0.8, dur);
      const left = Number.isFinite(dur) ? Math.max(0, dur - s0) : 4;
      const o1 = fit(Math.max(anchor(p, 0, beats[1], s0 + Math.max(1.2, left * 0.35)), s0 + 0.4), 1.0, dur);
      const o2 = fit(Math.max(anchor(p, 1, undefined, o1 + Math.max(1.0, left * 0.25)), o1 + 0.5), 0.5, dur);
      return {
        mode: 'ask' as const,
        card: e(progress(t, s0 + 0.2, 0.5)),
        question: e(progress(t, s0 + 0.5, 0.4)),
        smart: e(progress(t, o1, 0.4)),
        seen: e(progress(t, o2, 0.4)),
      };
    }
    case 'fit': {
      // Row 47: "It saw enough." (beat 0: the floor, the ring and the bumps) / "A few lines of simple
      // maths find the circle from the same bumps..." (the fitted circle draws and snaps on) /
      // "Spread the bumps out until the maths gets it every time, and the AI still never does."
      // (the bumps spread round the ring, then the scoreboard: maths 20 of 20, AI 0 of 20).
      const s0 = fit(b0, 1.6, dur);
      const left = Number.isFinite(dur) ? Math.max(0, dur - s0) : 8;
      const a1 = fit(Math.max(anchor(p, 0, beats[1], s0 + Math.max(1.4, left * 0.2)), s0 + 1.2), 1.6, dur);
      const a2 = fit(Math.max(anchor(p, 1, beats[2], a1 + Math.max(2.0, left * 0.3)), a1 + 1.4), 1.3, dur);
      const a3 = fit(Math.max(anchor(p, 2, undefined, a2 + 1.4), a2 + 0.8), 2.3, dur);
      const tally = progress(t, a3 + 0.3, 1.3);
      return {
        mode: 'fit' as const,
        floor: e(progress(t, s0, 0.5)),
        ring: e(progress(t, s0 + 0.2, 0.5)),
        bumps: Array.from({ length: BUMPS }, (_, i) => e(progress(t, s0 + 0.6 + i * 0.16, 0.3))),
        /** The maths circle: drawn as a wrong first guess, then snapped onto the bumps (0..1). */
        fitDraw: progress(t, a1, 0.6),
        snap: progress(t, a1 + 0.6, 0.6),
        // the chip is about the same bumps: it leaves as they start to spread
        same: p.sameBumps === false ? 0 : e(progress(t, a1 + 1.2, 0.4)) * (1 - e(progress(t, a2, 0.4))),
        /** Bumps sliding round the ring (0..1) and the extra ones appearing as they spread. */
        spread: e(progress(t, a2, 1.2)),
        extra: Array.from({ length: EXTRA_BUMPS }, (_, i) => e(progress(t, a2 + 0.5 + i * 0.12, 0.3))),
        board: e(progress(t, a3, 0.4)),
        mathTries: count(SEEDS, tally),
        mathHits: count(MATH_WIDE, tally),
        aiTries: count(SEEDS, tally),
        aiHits: AI_HITS,
        tick: e(progress(t, a3 + 1.7, 0.3)),
        cross: e(progress(t, a3 + 2.0, 0.3)),
      };
    }
    case 'radius': {
      // Row 48: the fit scoreboard and the maths circle clear (beat 0); "Tell it where the circle
      // is" (centre pin), "it works out the size exactly" (radius sweeps, the AI's circle lands on
      // the ring), "twenty times out of twenty" (counter).
      const s0 = fit(b0, 0.6, dur);
      const left = Number.isFinite(dur) ? Math.max(0, dur - s0) : 6;
      const c = fit(Math.max(anchor(p, 0, beats[1], s0 + Math.max(1.0, left * 0.25)), s0 + 0.5), 0.8, dur);
      const r = fit(Math.max(anchor(p, 1, undefined, c + Math.max(1.0, left * 0.2)), c + 0.5), 1.9, dur);
      const k = fit(Math.max(anchor(p, 2, undefined, r + 1.9), r + 0.9), 1.6, dur);
      return {
        mode: 'radius' as const,
        floor: 1,
        ring: 1,
        spread: 1,
        /** What carries over from `fit` and fades out: its maths circle and its scoreboard. */
        fitCircle: 1 - progress(t, s0, 0.5),
        board: 1 - progress(t, s0, 0.5),
        /** The bumps step back so the centre and the radius read. */
        dim: e(progress(t, s0, 0.5)),
        pin: e(progress(t, c, 0.4)),
        pinLabel: e(progress(t, c + 0.3, 0.4)),
        /** Radius line growing from the centre to the ring, then sweeping round once (0..1). */
        reach: e(progress(t, r, 0.6)),
        sweep: progress(t, r + 0.6, 1.3),
        counter: e(progress(t, k, 0.4)),
        hits: count(RADIUS_HITS, progress(t, k + 0.2, 1.0)),
        tick: e(progress(t, k + 1.2, 0.3)),
      };
    }
    case 'guesses': {
      // Row 49: "What it can't do is find where the circle is." (beat 0: the centre and the AI's
      // circle go, the ring turns into a ghost, the bumps gather back on one arc; a straight edge,
      // then a blob round the bumps, each crossed) / "Even told it's a circle, it never placed it."
      // (the label, on beat 1 or the third mark).
      const s0 = fit(b0, 0.9, dur);
      const left = Number.isFinite(dur) ? Math.max(0, dur - s0) : 6;
      const g1 = fit(Math.max(anchor(p, 0, undefined, s0 + 0.9), s0 + 0.5), 1.0, dur);
      const g2 = fit(Math.max(anchor(p, 1, undefined, g1 + Math.max(1.1, left * 0.2)), g1 + 0.6), 1.0, dur);
      const lb = fit(Math.max(anchor(p, 2, beats[1], g2 + 1.1), g2 + 0.4), 1.1, dur);
      // "placed: never" on the word "never" (fourth mark), never before "told: a circle" has landed
      const lb2 = fit(Math.max(anchor(p, 3, undefined, lb + 0.6), lb + 0.5), 0.4, dur);
      return {
        mode: 'guesses' as const,
        floor: 1,
        /** The ring as the viewer sees it: solid at the start (radius end), a ghost by the guesses. */
        ghost: e(progress(t, s0, 0.6)),
        /** The told centre and the AI's exact circle (carried from radius) fade out. */
        told: 1 - progress(t, s0, 0.5),
        spread: 1 - e(progress(t, s0, 0.8)),
        dim: 1 - e(progress(t, s0, 0.5)),
        edge: e(progress(t, g1, 0.6)),
        edgeCross: e(progress(t, g1 + 0.6, 0.3)),
        blob: e(progress(t, g2, 0.6)),
        blobCross: e(progress(t, g2 + 0.6, 0.3)),
        /** "told: a circle" then "placed: never". */
        label1: e(progress(t, lb, 0.4)),
        label2: e(progress(t, lb2, 0.4)),
      };
    }
    case 'verdict': {
      // Row 50: "So a wall in one direction, it can work out." (beat 0) / "A shape in a place, you
      // still have to write down." (beat 1, or ~45 % into the rest).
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
