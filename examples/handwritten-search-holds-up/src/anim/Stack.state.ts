// A file of articles drawn as a grid of cards: topic colour bands, an AI cursor that picks one
// article and lifts its same-topic neighbours, a shuffle of the whole file, and a grade bar with a
// dashed reference line. Pure: no Remotion or React, tested in test/anim.test.ts.
import type { Label } from '../types.ts';
import { beatAt, easeOutCubic, fit, progress, sceneTime } from './steps.ts';

/** When a step starts: a narration beat index, or explicit scene seconds. */
export type When = { beat?: number; at?: number };

export type StackProps = {
  /** Topic colours visible from the first frame. */
  colored?: boolean;
  /** Topic colours fade in at this step (ignored when `colored`). */
  bands?: When;
  /** Use a second, different shuffle order. */
  altShuffle?: boolean;
  /** The file starts already shuffled. */
  shuffled?: boolean;
  /** The file shuffles at this step. */
  shuffle?: When;
  /** The cursor picks card `index` at this step; its same-topic neighbours lift after it. */
  pick?: When & { index: number };
  /** The cursor wanders between neighbouring cards from the first frame (hook). */
  wander?: boolean;
  /** A big badge under the grid (hook): text drawn in gold. */
  badge?: string;
  /** Grade bar under the grid. */
  bar?: {
    from: number;
    to: number;
    grow?: When;
    /** Second value the bar moves to (a fall after the shuffle). */
    then?: number;
    thenAt?: When;
    max: number;
    ref: number;
    refLabel: Label;
    label: Label;
    note?: { text: Label } & When;
  };
  /** A caption-like tag on the stage. */
  tag?: { text: Label } & When;
};

export const COLS = 7;
export const ROWS = 6;
export const N = COLS * ROWS;
/** Cards per topic: consecutive cards in the file share a topic. */
export const GROUP = 3;

/** Deterministic shuffle of the slots (same picture in every render). */
export const PERM: number[] = (() => {
  const a = Array.from({ length: N }, (_, i) => i);
  let s = 117;
  for (let i = N - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) % 2147483648;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
})();

/** A second shuffle order, different from PERM. */
export const PERM2: number[] = PERM.map((x) => PERM[(x + 11) % PERM.length]);

export const topicOf = (i: number): number => Math.floor(i / GROUP);

const startOf = (w: When | undefined, beats: number[], len: number, dur: number): number =>
  w === undefined ? Number.MAX_SAFE_INTEGER : fit(w.at !== undefined && Number.isFinite(w.at) ? w.at : beatAt(beats, w.beat ?? 0), len, dur);

export const frameState = (p: StackProps, t: number, beats: number[], dur: number) => {
  const T = sceneTime(t, dur);
  const bandsP = p.colored ? 1 : easeOutCubic(progress(T, startOf(p.bands, beats, 0.8, dur), 0.8));
  const shuffleP = p.shuffled ? 1 : easeOutCubic(progress(T, startOf(p.shuffle, beats, 1.4, dur), 1.4));
  const pickStart = startOf(p.pick, beats, 2.2, dur);
  const cursorP = easeOutCubic(progress(T, pickStart, 0.7));
  const pickP = progress(T, pickStart + 0.7, 0.3);
  const liftP = easeOutCubic(progress(T, pickStart + 1.1, 0.9));
  // Wandering cursor (hook): a slow back-and-forth between two neighbouring cards, from frame 0.
  const wanderP = p.wander && Number.isFinite(t) ? (Math.sin(Math.max(0, t) * 2.2) + 1) / 2 : 0;
  let barGrow = 0;
  let barValue = 0;
  let noteP = 0;
  let barIn = 0;
  let thenP = 0;
  if (p.bar) {
    const g = startOf(p.bar.grow ?? { at: 0 }, beats, 1.2, dur);
    barGrow = easeOutCubic(progress(T, g, 1.2));
    barIn = progress(T, g, 0.4);
    thenP = p.bar.then === undefined ? 0 : easeOutCubic(progress(T, startOf(p.bar.thenAt, beats, 1.2, dur), 1.2));
    const a = p.bar.from + (p.bar.to - p.bar.from) * barGrow;
    barValue = p.bar.then === undefined ? a : a + (p.bar.then - p.bar.to) * thenP;
    noteP = p.bar.note ? easeOutCubic(progress(T, startOf(p.bar.note, beats, 0.6, dur), 0.6)) : 0;
  }
  const tagP = p.tag ? easeOutCubic(progress(T, startOf(p.tag, beats, 0.6, dur), 0.6)) : 0;
  return { bands: bandsP, shuffle: shuffleP, cursor: cursorP, pick: pickP, lift: liftP, wander: wanderP, barGrow, barIn, barValue, then: thenP, note: noteP, tag: tagP };
};
