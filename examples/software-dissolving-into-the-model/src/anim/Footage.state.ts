import type { Label } from '../types.ts';
import { clamp01, easeOutCubic, progress, sceneTime } from './steps.ts';

/**
 * A moment of the scene: plain scene seconds, or `[line index, seconds after that line starts]`
 * (the line's beat; a missing beat counts as the scene start).
 */
export type When = number | [number, number];

/** One camera key: at `at`, show video second `v`, centred on source pixel (cx, cy), zoom `z`. */
export type FootageKey = { at: When; v: number; cx: number; cy: number; z: number };

/** A box in source pixels (the footage's own frame). */
export type Box = { x: number; y: number; w: number; h: number };

export type FootageProps = {
  /** File under public/. */
  src: string;
  /** Source frame size in pixels. */
  srcW: number;
  srcH: number;
  /** Camera keys, in time order. Video time is linear between keys; the camera eases. */
  keys: FootageKey[];
  /** Rings drawn around a source box from `at` (until `until`, if set). */
  rings?: (Box & { at: When; until?: When })[];
  /** A dashed outline lifts off this box and drops back: "there is nothing to lift". */
  lift?: Box & { at: When };
  /** Small credit chip on the stage, shown the whole scene. */
  chip?: Label;
  /** A second chip text that replaces `chip` from `at` on. */
  chipLater?: { text: Label; at: When };
  /** Put the chip at the bottom-right (e.g. while an avatar cameo takes the bottom-left). */
  chipRight?: boolean;
  /** A tag drawn near a source point (e.g. "€32?"), popping in at `at`. */
  tag?: { text: Label; at: When; x: number; y: number };
  /** Big line over the footage, popping in at `at` (the verdict). */
  quote?: { text: Label; at: When };
};

const RING_IN = 0.35;
const TAG_IN = 0.3;
const QUOTE_IN = 0.5;
/** The lift: up for 0.5 s, held 0.5 s, back down 0.4 s. */
const LIFT_UP = 0.5;
const LIFT_HOLD = 0.5;
const LIFT_DOWN = 0.4;
export const LIFT_LEN = LIFT_UP + LIFT_HOLD + LIFT_DOWN;

const num = (x: unknown, d = 0): number => (typeof x === 'number' && Number.isFinite(x) ? x : d);

/** Scene seconds of a `When`. */
export const whenAt = (w: When | undefined, beats: number[]): number => {
  if (w === undefined) return 0;
  if (typeof w === 'number') return num(w);
  const b = beats[w[0]];
  return num(b) + num(w[1]);
};

const smooth = (p: number) => {
  const x = clamp01(p);
  return x * x * (3 - 2 * x);
};

/** Camera at scene second t: video time, centre and zoom (zoom 1 = source height fills the stage). */
export function camera(keys: FootageKey[], t: number, beats: number[]) {
  const ks = (keys.length ? keys : [{ at: 0, v: 0, cx: 0, cy: 0, z: 1 }]).map((k) => ({
    t: whenAt(k.at, beats),
    v: Math.max(0, num(k.v)),
    cx: num(k.cx),
    cy: num(k.cy),
    z: Math.max(0.1, num(k.z, 1)),
  }));
  if (t <= ks[0].t) return { v: ks[0].v, cx: ks[0].cx, cy: ks[0].cy, z: ks[0].z };
  for (let i = 0; i < ks.length - 1; i++) {
    const a = ks[i];
    const b = ks[i + 1];
    if (t < b.t) {
      const span = b.t - a.t;
      const p = span <= 0 ? 1 : clamp01((t - a.t) / span);
      const e = smooth(p);
      return { v: a.v + (b.v - a.v) * p, cx: a.cx + (b.cx - a.cx) * e, cy: a.cy + (b.cy - a.cy) * e, z: a.z + (b.z - a.z) * e };
    }
  }
  const l = ks[ks.length - 1];
  return { v: l.v, cx: l.cx, cy: l.cy, z: l.z };
}

/** The crop rectangle (source pixels) a stage of size stageW x stageH shows, kept inside the source. */
export function crop(cam: { cx: number; cy: number; z: number }, srcW: number, srcH: number, stageW: number, stageH: number) {
  const scale = (stageH / Math.max(1, srcH)) * cam.z;
  const w = stageW / scale;
  const h = stageH / scale;
  const x = w >= srcW ? (srcW - w) / 2 : Math.min(Math.max(0, cam.cx - w / 2), srcW - w);
  const y = h >= srcH ? (srcH - h) / 2 : Math.min(Math.max(0, cam.cy - h / 2), srcH - h);
  return { x, y, w, h, scale };
}

/** What the footage scene draws at scene second `time`. */
export function frameState(p: FootageProps, time: number, beats: number[], dur: number) {
  const t = sceneTime(time, dur);
  // The camera reads real seconds, capped at the scene end, so the last frame is the last key.
  const tc = Math.min(Number.isFinite(time) ? Math.max(0, time) : 0, num(dur));
  const cam = camera(p.keys ?? [], tc, beats);
  const rings = (p.rings ?? []).map((r) => {
    const a = whenAt(r.at, beats);
    const shown = progress(t, a, RING_IN);
    const gone = r.until === undefined ? 0 : progress(t, whenAt(r.until, beats), RING_IN);
    return { x: num(r.x), y: num(r.y), w: num(r.w), h: num(r.h), appear: clamp01(easeOutCubic(shown) * (1 - gone)) };
  });
  let lift = null as null | { x: number; y: number; w: number; h: number; rise: number; opacity: number };
  if (p.lift) {
    const a = whenAt(p.lift.at, beats);
    const up = easeOutCubic(progress(t, a, LIFT_UP));
    const down = progress(t, a + LIFT_UP + LIFT_HOLD, LIFT_DOWN);
    const rise = clamp01(up * (1 - down));
    const opacity = clamp01(progress(t, a, 0.15) * (1 - progress(t, a + LIFT_LEN, 0.3)));
    lift = { x: num(p.lift.x), y: num(p.lift.y), w: num(p.lift.w), h: num(p.lift.h), rise, opacity };
  }
  const tag = p.tag ? { x: num(p.tag.x), y: num(p.tag.y), appear: easeOutCubic(progress(t, whenAt(p.tag.at, beats), TAG_IN)) } : null;
  const quote = p.quote ? { appear: easeOutCubic(progress(t, whenAt(p.quote.at, beats), QUOTE_IN)) } : null;
  const chipSwap = p.chipLater ? (t >= whenAt(p.chipLater.at, beats) ? 1 : 0) : 0;
  return { v: cam.v, cx: cam.cx, cy: cam.cy, z: cam.z, rings, lift, tag, quote, chipSwap };
}
