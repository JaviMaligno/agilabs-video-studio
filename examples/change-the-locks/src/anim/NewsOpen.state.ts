// NewsOpen: the real post on screen from frame 0 with the headline words over it and a price card
// under them. The names in the post get a highlighter stroke as the voice says "eight". The price
// is a live chart: its history is already drawn on frame 0 and it keeps ticking (the line scrolls
// left, the dot at its tip wobbles) through the first two lines; it plunges as the last line says
// "fell", the −10% figure and the dot pulse on "ten", and the article's figure appears at the dot.
// Word times are seconds into the line (FELL_AT, TEN_AT): the draft voice has no word timestamps.
// Pure state.
import { clamp01, fit, sceneTime } from './steps.ts';
import { beatOr, clock, lin, ramp } from './beat.ts';

/** Seconds into the last line where "fell" and "ten" are said. */
export const FELL_AT = 0.6; // Cartesia word time of "fell" in news-03
export const TEN_AT = 0.93; // "ten"
/** Length of the plunge, in seconds. */
export const FALL_LEN = 0.55;
/** Chart seconds between two ticks of the price. */
export const TICK = 0.32;
/** How fast the chart keeps moving once the price has fallen (share of the live speed). */
export const AFTER = 0.15;
/** The figure at the dot after the fall, as the article writes it ("to around 53,500 dollars"). */
export const PRICE_LABEL = '≈ $53,500';

export type NewsOpenProps = { highlightDelay?: number; dropDelay?: number; pulseDelay?: number };

export type NewsOpenFrame = {
  /** Slow push on the post. */
  zoom: number;
  /** Headline settle: 1 at frame 0 is already readable; it only eases from slightly larger. */
  settle: number;
  /** Highlighter over the eight names, 0..1. */
  highlight: number;
  /** Chart time at the dot, in seconds: runs with the scene, slower once the price has fallen. */
  now: number;
  /** Chart time at which the plunge starts. */
  fallAt: number;
  /** The plunge, 0..1: 0 until "fell", 1 once the price is down. */
  drop: number;
  /** Loop phase of the live dot's ring, 0..1. */
  ring: number;
  /** A pulse of the −10% figure and the dot on "ten" (0 at rest). */
  bump: number;
  /** The price label at the dot, after the fall. */
  price: number;
};

/** Deterministic noise in [-1, 1] for tick `k` (any integer). */
const noise = (k: number): number => {
  const x = Math.sin(k * 127.1 + 311.7) * 43758.5453;
  return 2 * (x - Math.floor(x)) - 1;
};

/** The small wobble of the price at chart time `u`, in [-1, 1]: straight between ticks. */
export const wobble = (u: number): number => {
  const f = u / TICK;
  const k = Math.floor(f);
  return noise(k) + (noise(k + 1) - noise(k)) * (f - k);
};

/** How much of the plunge has happened at chart time `u`, 0..1 (eased at both ends). */
export const fallen = (u: number, fallAt: number): number => {
  const p = clamp01((u - fallAt) / FALL_LEN);
  return p * p * (3 - 2 * p);
};

/**
 * The price at chart time `u` as a height: 1 is the level before the fall, 0 the level after it.
 * `amp` is the size of the wobble on that scale; after the fall the wobble is smaller.
 */
export const priceAt = (u: number, fallAt: number, amp = 0.17): number => {
  const f = fallen(u, fallAt);
  return 1 - f + amp * (1 - 0.6 * f) * wobble(u);
};

export const frameState = (props: NewsOpenProps, t: number, beats: number[], dur: number): NewsOpenFrame => {
  const T = sceneTime(t, dur);
  const d = Number.isFinite(dur) && dur > 0 ? dur : 1;
  const c = clock(t, dur);
  const fallAt = fit(Math.max(0.5, beatOr(beats, 2, props.dropDelay ?? FELL_AT)), FALL_LEN, dur);
  const fallEnd = fallAt + FALL_LEN;
  const pulse = lin(T, beatOr(beats, 2, props.pulseDelay ?? TEN_AT), 0.6, dur);
  return {
    zoom: 1 + 0.04 * clamp01(c / d),
    settle: ramp(T, 0, 0.35, dur),
    highlight: lin(T, beatOr(beats, 0, props.highlightDelay ?? 0.7), 0.9, dur),
    now: c - (1 - AFTER) * Math.max(0, c - fallEnd),
    fallAt,
    drop: T >= fallEnd ? 1 : fallen(T, fallAt),
    ring: (c * 1.1) % 1,
    bump: Math.sin(Math.PI * pulse),
    price: ramp(T, fallEnd + 0.1, 0.3, dur),
  };
};
