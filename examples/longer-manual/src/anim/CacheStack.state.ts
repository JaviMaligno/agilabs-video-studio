// CacheStack: how a prompt is re-sent and billed, drawn as a column of blocks (the instructions on
// top, chat bubbles under it), an eye that sweeps them top to bottom on every call, green "already
// read" stamps, and a coin jar for the bill. Later modes swap the column for the author's booklet
// (thin, then thick) against a dotted "minimum" line.
// Pure state: no Remotion or React, tested with `node --test`.
import { clamp01, easeOutCubic, progress, sceneTime } from './steps.ts';

export type CacheMode = 'hook' | 'chat' | 'stamp' | 'break' | 'minimum' | 'agent' | 'short' | 'grow' | 'payoff';

/** `marksAt`: scene seconds of named spoken words (resolved from `marks` by Video.tsx). */
export type CacheStackProps = { mode: CacheMode; marksAt?: Record<string, number> };

export type CacheFrame = {
  /** Chat bubbles visible under the instructions block (0..MAX_BUBBLES), fractional = popping in. */
  bubbles: number;
  /** Eye sweep: position down the column (0..1) and opacity (0..1). */
  sweepY: number;
  sweepOn: number;
  /** Stamp on each block (index 0 = instructions), 0..1. */
  stamps: number[];
  /** The block whose word changes: index (-1 none) and flash (0..1). */
  changedIdx: number;
  changed: number;
  /** Coin jar fill (0..1) and coin drop animation (0..1, fast vs slow). */
  jar: number;
  coinRate: number;
  /** "you pay for every word" chip. */
  payChip: number;
  /** Minimum line demo: label, left stamp bounce (0..1), right stamp land (0..1). */
  minLabel: number;
  bounce: number;
  land: number;
  /** Booklet modes: thick image mix (0 thin .. 1 thick), booklet stamp, booklet stamp bounce. */
  thick: number;
  bookStamp: number;
  bookBounce: number;
  /** Price tags. */
  tagThin: number;
  tagThick: number;
  /** 0 = thick tag shows "?", 1 = shows $64 */
  tagSwap: number;
  /** Strike on $109 and the −41 % stamp, score chip. */
  strike: number;
  pct: number;
  score: number;
  /** Pages sliding in (0..1). */
  pages: number;
  /** "prompt caching" label (0..1). */
  caching: number;
  /** Agent mode: booklet on (0..1), step counter (1..50), pen strike phase (0..1), "of 50" (0..1), push-in (0..1). */
  agentOn: number;
  step: number;
  pen: number;
  ofFifty: number;
  push: number;
  /** Hook motion from frame 0: "?" tag swing (degrees) and a page slipping into the thick booklet (0..1, cycling). */
  swing: number;
  slip: number;
  /** The bill jar entering (0..1). */
  jarOn: number;
  /** Hook: "×3.5" badge (0..1) and the price tag bracing for a rise (0..1). */
  times: number;
  panic: number;
};

export const MAX_BUBBLES = 5;
export const BLOCKS = MAX_BUBBLES + 1;
export const CHANGED = 2;

const base = (): CacheFrame => ({
  bubbles: 0,
  sweepY: 0,
  sweepOn: 0,
  stamps: new Array(BLOCKS).fill(0),
  changedIdx: -1,
  changed: 0,
  jar: 0,
  coinRate: 0,
  payChip: 0,
  minLabel: 0,
  bounce: 0,
  land: 0,
  thick: 0,
  bookStamp: 0,
  bookBounce: 0,
  tagThin: 0,
  tagThick: 0,
  tagSwap: 0,
  strike: 0,
  pct: 0,
  score: 0,
  pages: 0,
  caching: 0,
  agentOn: 0,
  step: 1,
  pen: 0,
  ofFifty: 0,
  push: 0,
  swing: 0,
  slip: 0,
  jarOn: 1,
  times: 0,
  panic: 0,
});

const b = (beats: number[], i: number, fallback: number): number => {
  const v = beats[i];
  return v !== undefined && Number.isFinite(v) ? v : fallback;
};

/** A repeating sweep every `period` s from `start`: position within the current sweep. */
const sweep = (T: number, start: number, period: number, len: number): { y: number; on: number; n: number } => {
  if (!(T >= start)) return { y: 0, on: 0, n: 0 };
  const big = T >= Number.MAX_SAFE_INTEGER;
  const local = big ? 0 : T - start;
  const n = big ? 0 : Math.floor(local / period);
  const ph = big ? 1 : (local - n * period) / len;
  if (ph >= 1) return { y: 1, on: 0, n: n + 1 };
  return { y: clamp01(ph), on: clamp01(Math.min(ph * 6, (1 - ph) * 6)), n };
};

export const frameState = (props: CacheStackProps, t: number, beats: number[], dur: number): CacheFrame => {
  const T = sceneTime(t, dur);
  const mark = (k: string, fallback: number): number => {
    const v = props.marksAt?.[k];
    return v !== undefined && Number.isFinite(v) ? v : fallback;
  };
  const end = T >= Number.MAX_SAFE_INTEGER;
  const D = Number.isFinite(dur) && dur > 0 ? dur : 1;
  const f = base();
  const mode = props.mode;

  if (mode === 'hook') {
    // one booklet grows while "three and a half times longer" is said; the tag braces for a rise,
    // then drops to $64 on "went down", and "prompt caching" names why.
    const b0 = b(beats, 0, 0);
    const g0 = mark('grow', b0 + 0.9);
    const g1 = Math.max(g0 + 0.3, mark('longer', g0 + 1.6));
    const down = mark('down', Math.max(g1 + 0.5, D - 1.4));
    f.tagThin = 1;
    f.thick = easeOutCubic(progress(T, g0, g1 - g0));
    f.times = easeOutCubic(progress(T, g1 - 0.1, 0.35));
    f.tagSwap = easeOutCubic(progress(T, down, 0.4));
    f.panic = progress(T, g0 + 0.3, 0.5) * (1 - f.tagSwap);
    f.swing = end ? 0 : Math.sin(Math.max(0, T) * 11) * 8 * f.panic;
    // pages already mid-flight at frame 0, slipping in until the booklet is full
    // only the pages whose flight ends before the booklet starts to grow (no page left floating over it)
    const tt = Math.max(0, T) + 0.45;
    const cycleEnd = (Math.floor(tt / 0.7) + 1) * 0.7 - 0.45;
    f.slip = end || cycleEnd > g0 + 0.05 ? 0 : (tt % 0.7) / 0.7;
    f.caching = easeOutCubic(progress(T, mark('caching', down + 0.9), 0.4));
    return f;
  }

  if (mode === 'chat') {
    // a bubble arrives every 1.1 s, each arrival makes the eye reread everything
    const k = end ? 4 : clamp01((T - 0.2) / 4.4) * 4;
    f.bubbles = Math.min(4, Math.max(0, k));
    const s = sweep(T, 0.3, 1.1, 0.8);
    f.sweepY = s.y;
    f.sweepOn = end ? 0 : s.on;
    f.jar = end ? 0.5 : clamp01(0.06 + (T / D) * 0.44);
    f.coinRate = 1;
    f.jarOn = easeOutCubic(progress(T, b(beats, 1, D * 0.55), 0.45));
    f.payChip = easeOutCubic(progress(T, b(beats, 1, D * 0.55) + 0.5, 0.4));
    return f;
  }

  if (mode === 'stamp') {
    f.bubbles = Math.min(MAX_BUBBLES, 4 + clamp01((T - 0.4) / 1.2));
    const s = sweep(T, 0.5, 1.4, 0.9);
    f.sweepY = s.y;
    f.sweepOn = end ? 0 : s.on;
    f.caching = easeOutCubic(progress(T, mark('caching', b(beats, 0, 0) + 0.5), 0.4));
    const fallAt = mark('marked', b(beats, 0, 0) + 4.6);
    // stamps start falling on "marked", one after another
    for (let i = 0; i < BLOCKS - 1; i++) f.stamps[i] = progress(T, fallAt + 0.2 * i, 0.45);
    f.jar = clamp01(0.5 + 0.08 * clamp01(T / D));
    f.coinRate = 0.15;
    return f;
  }

  if (mode === 'break') {
    f.bubbles = MAX_BUBBLES;
    f.caching = 1;
    const t0 = b(beats, 0, 0) + 0.3;
    f.changedIdx = CHANGED;
    f.changed = progress(T, t0, 0.35);
    for (let i = 0; i < BLOCKS; i++) {
      const stamped = i < BLOCKS - 1 ? 1 : 0;
      const peel = i >= CHANGED ? progress(T, t0 + 0.5 + 0.18 * (i - CHANGED), 0.3) : 0;
      f.stamps[i] = stamped * (1 - peel);
    }
    const s = sweep(T, t0 + 1.4, 1.2, 0.85);
    f.sweepY = s.y;
    f.sweepOn = end ? 0 : s.on;
    f.jar = clamp01(0.58 + 0.25 * progress(T, t0 + 1.4, Math.max(0.1, D - t0 - 1.4)));
    f.coinRate = T > t0 + 1.4 ? 1 : 0.15;
    return f;
  }

  if (mode === 'minimum') {
    const t0 = b(beats, 0, 0);
    const three = mark('three', t0 + 1.8);
    f.minLabel = easeOutCubic(progress(T, three, 0.4));
    f.bounce = progress(T, three + 0.9, 0.9);
    f.land = easeOutCubic(progress(T, three + 1.5, 0.35));
    return f;
  }

  if (mode === 'agent') {
    f.agentOn = easeOutCubic(progress(T, 0, 0.5));
    // the eye rereads the booklet on every step
    const s = sweep(T, 0.4, 0.9, 0.7);
    f.sweepY = s.y;
    f.sweepOn = end ? 0 : s.on;
    // the count reaches 50 on "fifty" and holds there until the cut
    const fiftyAt = mark('fifty', D * 0.7);
    const run = end ? 1 : clamp01((T - 0.6) / Math.max(0.5, fiftyAt - 0.6));
    f.step = Math.max(1, Math.min(50, Math.round(1 + 49 * run)));
    f.pen = end ? 0 : (Math.max(0, T) % 0.9) / 0.9;
    f.ofFifty = easeOutCubic(progress(T, fiftyAt, 0.35));
    f.push = end ? 1 : clamp01(Math.max(0, T) / D);
    return f;
  }

  if (mode === 'short') {
    f.minLabel = 1;
    const s = sweep(T, 0.4, 1.3, 0.9);
    // the stamp tries on every sweep and bounces off
    f.bookBounce = end ? 0 : s.on > 0 ? clamp01(s.y) : 0;
    f.sweepY = s.y;
    f.sweepOn = end ? 0 : s.on;
    f.jar = clamp01(0.1 + 0.6 * clamp01(T / D));
    f.coinRate = 1;
    f.tagThin = easeOutCubic(progress(T, b(beats, 1, D * 0.5), 0.4));
    return f;
  }

  if (mode === 'grow') {
    f.minLabel = 1;
    f.tagThin = 1;
    f.pages = clamp01((T - 0.3) / Math.max(0.5, D * 0.75));
    f.thick = easeOutCubic(progress(T, D * 0.55, Math.max(0.3, D * 0.35)));
    f.jar = 0.7;
    return f;
  }

  // payoff
  f.minLabel = 1;
  f.thick = 1;
  f.tagThin = 1;
  f.bookStamp = easeOutCubic(progress(T, b(beats, 0, 0) + 0.7, 0.35));
  const fell = mark('fell', b(beats, 0, 0) + 3.1);
  f.strike = progress(T, fell, 0.3);
  f.tagThick = easeOutCubic(progress(T, fell + 0.1, 0.4));
  f.tagSwap = 1;
  f.pct = easeOutCubic(progress(T, fell + 0.6, 0.35));
  f.score = easeOutCubic(progress(T, b(beats, 1, D * 0.7), 0.4));
  f.jar = 0.7;
  f.coinRate = f.bookStamp > 0.5 ? 0.15 : 1;
  return f;
};
