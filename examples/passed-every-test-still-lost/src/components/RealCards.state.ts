// Real images laid over an anim scene: a paper's title block, a figure, a table row, a real chat
// capture (author's rule of 2026-11-28: when the video names something real, show the real thing;
// drawings stay for the mechanism). Files and licences: public/real/ and CREDITS.md.
//
// A scene lists its cards in its props as `reals: RealCard[]` and may dim the picture under them
// with `realDim: DimKey[]`. Times are written as marks ([line, word], resolved in timeline.ts with
// the TTS word timestamps), scene seconds, or `{ end: -s }` (s seconds before the scene ends).
// Pure: no Remotion or React, so the timing is tested with plain `node --test`.
import { clamp01, easeOutCubic, progress } from '../anim/steps.ts';
import type { MarkSpec } from '../marks.ts';

/**
 * When something happens: scene seconds, a spoken word (resolved before render), a spoken word
 * plus some seconds, or `{ end: -s }` (s seconds before the scene ends).
 */
export type When = number | MarkSpec | { mark: MarkSpec; plus: number } | { end: number };
/** A rectangle in image pixels (view, highlight) or frame pixels. */
export type Box = { x: number; y: number; w: number; h: number };

/**
 * A key of the card's motion. The first key places the card (x, y, w in frame pixels, `view` the
 * part of the image shown) and is when it enters; each later key moves, zooms (`view`) or fades
 * (`o`) towards its values over `dur` seconds.
 */
export type CardKey = { at: When; dur?: number; x?: number; y?: number; w?: number; view?: Box; o?: number };

/** Drawn on the image, in image pixels: a highlighter sweep, a ring round a point, a cross. */
export type Shape = { kind: 'hl' | 'ring' | 'cross'; box: Box; at: When; dur?: number; color?: 'yellow' | 'rose' | 'gold' };

export type RealCard = {
  /** File under public/ and its size in pixels. */
  src: string;
  iw: number;
  ih: number;
  /** Card paper: white (papers), cream (photos, diagrams) or dark (a dark-mode chat capture). */
  bg?: 'white' | 'cream' | 'dark';
  /** Small source line inside the card under the image. */
  credit?: string;
  /** A label under the card (e.g. "what it thinks"), appearing at its own time. */
  label?: { text: string; at: When; accent?: boolean };
  keys: CardKey[];
  shapes?: Shape[];
  /** Frame point the card grows out of when it enters (e.g. the phone it comes from). */
  from?: { x: number; y: number };
};

/** The dim over the scene under the cards: opacity 0..1 keyed like the cards. */
export type DimKey = { at: When; o: number; dur?: number };

/** Padding inside the card and height of the credit strip, frame pixels. */
export const CARD_PAD = 12;
export const CREDIT_H = 28;
/** Seconds a card takes to enter, a key to play by default, a shape to draw. */
export const ENTER = 0.5;
export const KEY_DUR = 0.6;
export const SHAPE_DUR = 0.5;
/** Darkness of the scene under a full dim. */
export const DIM_MAX = 0.82;

/** Resolves a time to scene seconds; marks must already be numbers (timeline.ts resolves them). */
export const timeOf = (w: When, dur: number): number => {
  if (typeof w === 'number') return w;
  if (Array.isArray(w) || 'mark' in w) return Number.NaN;
  return (Number.isFinite(dur) ? dur : 0) + w.end;
};

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const easeInOut = (p: number) => {
  const x = clamp01(p);
  return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
};

export type ShapeState = { kind: Shape['kind']; box: Box; draw: number; color: NonNullable<Shape['color']> };
export type CardState = {
  /** Card opacity 0..1 (0: not drawn). */
  opacity: number;
  /** Top-left and width of the card, frame pixels, and the height of its image viewport. */
  x: number;
  y: number;
  w: number;
  vh: number;
  /** Extra scale while it grows in (1 once in) and the translation of its centre then. */
  scale: number;
  dx: number;
  dy: number;
  view: Box;
  shapes: ShapeState[];
  /** The label under the card, 0..1. */
  label: number;
};

/** The state of one card at scene time `t` in a scene of `dur` seconds. */
export function cardState(c: RealCard, t: number, dur: number): CardState {
  const k0 = c.keys[0];
  let x = k0.x ?? 0;
  let y = k0.y ?? 0;
  let w = k0.w ?? 400;
  let view: Box = k0.view ?? { x: 0, y: 0, w: c.iw, h: c.ih };
  let o = k0.o ?? 1;
  const enterAt = timeOf(k0.at, dur);
  // a card whose first key is at or before 0 is already on screen (it continues from the scene before)
  const enter = Number.isFinite(enterAt) ? (enterAt <= 0 ? 1 : easeOutCubic(progress(t, enterAt, ENTER))) : 0;
  for (const k of c.keys.slice(1)) {
    const at = timeOf(k.at, dur);
    const p = Number.isFinite(at) ? easeInOut(progress(t, at, k.dur ?? KEY_DUR)) : 0;
    if (p <= 0) continue;
    x = lerp(x, k.x ?? x, p);
    y = lerp(y, k.y ?? y, p);
    w = lerp(w, k.w ?? w, p);
    o = lerp(o, k.o ?? o, p);
    if (k.view) view = { x: lerp(view.x, k.view.x, p), y: lerp(view.y, k.view.y, p), w: lerp(view.w, k.view.w, p), h: lerp(view.h, k.view.h, p) };
  }
  const inner = w - 2 * CARD_PAD;
  const vh = view.w > 0 ? (inner * view.h) / view.w : 0;
  const cardH = vh + CARD_PAD + (c.credit ? CREDIT_H : CARD_PAD);
  let scale = 1;
  let dx = 0;
  let dy = 0;
  if (enter < 1) {
    if (c.from) {
      scale = lerp(0.2, 1, enter);
      dx = (c.from.x - (x + w / 2)) * (1 - enter);
      dy = (c.from.y - (y + cardH / 2)) * (1 - enter);
    } else {
      scale = lerp(0.94, 1, enter);
      dy = 40 * (1 - enter);
    }
  }
  const shapes: ShapeState[] = (c.shapes ?? []).map((s) => {
    const at = timeOf(s.at, dur);
    const draw = at <= 0 ? 1 : Number.isFinite(at) ? progress(t, at, s.dur ?? SHAPE_DUR) : 0;
    return { kind: s.kind, box: s.box, draw: clamp01(draw), color: s.color ?? (s.kind === 'hl' ? 'yellow' : 'gold') };
  });
  const la = c.label ? timeOf(c.label.at, dur) : Number.NaN;
  const label = c.label ? (la <= 0 ? 1 : Number.isFinite(la) ? easeOutCubic(progress(t, la, ENTER)) : 0) : 0;
  return { opacity: clamp01(clamp01(enter * 2) * o), x, y, w, vh, scale, dx, dy, view, shapes, label };
}

/** The dim over the scene at `t`, 0..1. */
export function dimState(keys: DimKey[] | undefined, t: number, dur: number): number {
  if (!keys?.length) return 0;
  let d = 0;
  for (const k of keys) {
    const at = timeOf(k.at, dur);
    if (!Number.isFinite(at)) continue;
    const p = at <= 0 ? 1 : progress(t, at, k.dur ?? ENTER);
    d = lerp(d, k.o, p);
  }
  return clamp01(d);
}

/** Frame-pixel bounds of a card once it is in (key `i` applied fully), for layout checks. */
export function cardBounds(c: RealCard, t: number, dur: number): Box {
  const s = cardState(c, t, dur);
  const h = s.vh + CARD_PAD + (c.credit ? CREDIT_H : CARD_PAD);
  return { x: s.x, y: s.y, w: s.w, h };
}

/** Every time a card spec names, for checks (marks must be resolved first). */
export function cardTimes(c: RealCard, dur: number): number[] {
  const out = c.keys.map((k) => timeOf(k.at, dur));
  for (const s of c.shapes ?? []) out.push(timeOf(s.at, dur));
  if (c.label) out.push(timeOf(c.label.at, dur));
  return out;
}

/** Replaces every mark in a card list with scene seconds (`resolve` maps a mark to seconds). */
export function resolveCards(cards: RealCard[], resolve: (m: MarkSpec) => number): RealCard[] {
  const r = (w: When): When => resolveWhen(w, resolve);
  return cards.map((c) => ({
    ...c,
    keys: c.keys.map((k) => ({ ...k, at: r(k.at) })),
    shapes: c.shapes?.map((s) => ({ ...s, at: r(s.at) })),
    label: c.label ? { ...c.label, at: r(c.label.at) } : undefined,
  }));
}

export function resolveDim(keys: DimKey[], resolve: (m: MarkSpec) => number): DimKey[] {
  return keys.map((k) => ({ ...k, at: resolveWhen(k.at, resolve) }));
}

/** A mark (or mark plus seconds) as scene seconds; numbers and `{ end }` stay as they are. */
export function resolveWhen(w: When, resolve: (m: MarkSpec) => number): When {
  if (Array.isArray(w)) return resolve(w);
  if (typeof w === 'object' && 'mark' in w) return +(resolve(w.mark) + w.plus).toFixed(3);
  return w;
}
