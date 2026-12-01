// ChapterTease (script v0.3, row 6): "Coming up: how ten thousand AIs got there, why it's a shape
// you already know, and the strangest part: where it breaks." Three stops light along a line: the
// swarm's dots, the skater, threads breaking into dots (the third blurred, a tease). Pure numbers
// (no Remotion or React), checked by test/chapter-tease.test.ts. Format-free.
//
// Designed for three lines (one per stop: "Coming up: how ten thousand AIs got there," / "why
// it's a shape you already know," / "and the strangest part: where it breaks."). With one line
// (or any count under three) the stops light at fixed fractions of the narration instead.
import { clamp01, easeOutCubic, fit, progress, sceneTime } from './steps.ts';

export type ChapterTeaseProps = { mode?: string };

export const TEASE_LINES = 3;

/** [line, fraction of that line, fraction of the whole narration] per stop. */
const STOPS: [number, number, number][] = [
  [0, 0.45, 0.16],
  [1, 0.25, 0.46],
  [2, 0.5, 0.8],
];

const LEN = 0.7;

const starts = (beats: number[], dur: number): { line: number; stops: number[] } => {
  const d = Number.isFinite(dur) && dur > 0 ? dur : 1;
  const bs: number[] = [];
  for (const b of beats) {
    if (!Number.isFinite(b)) break;
    bs.push(Math.max(0, bs.length ? Math.max(b, bs[bs.length - 1]) : b));
  }
  const b0 = bs[0] ?? 0;
  const end = Math.max(b0 + 0.5, d - 0.8);
  const stops = STOPS.map(([line, f, u]) => {
    if (bs.length >= TEASE_LINES) {
      const s = bs[line];
      const e = line + 1 < bs.length ? bs[line + 1] : Math.max(end, s + 0.5);
      return s + f * Math.max(0.3, e - s);
    }
    return b0 + u * (end - b0);
  });
  return { line: b0, stops };
};

export type TeaseState = {
  T: number;
  /** The line drawn left to right, 0..1. */
  line: number;
  /** Each stop lit, 0..1. */
  stops: number[];
  /** The travelling marker along the line, 0 (first stop) .. 1 (last stop). */
  marker: number;
  /** The marker's visibility, 0..1. */
  markerOn: number;
};

export function frameState(_p: ChapterTeaseProps, time: number, beats: number[], dur: number): TeaseState {
  const d = Number.isFinite(dur) && dur > 0 ? dur : 1;
  const t = sceneTime(Number.isFinite(time) ? time : 0, dur);
  const st = starts(beats, d);
  const lineLen = 1.0;
  const line = easeOutCubic(progress(t, fit(st.line, lineLen, d), lineLen));
  const stops = st.stops.map((s) => easeOutCubic(progress(t, fit(s, LEN, d), LEN)));
  // The marker glides from stop to stop, arriving as each one lights.
  const seg = (i: number) => {
    const a = fit(st.stops[i - 1], LEN, d);
    const b = fit(st.stops[i], LEN, d);
    return easeOutCubic(progress(t, a, Math.max(0.3, b - a)));
  };
  const marker = clamp01(0.5 * seg(1) + 0.5 * seg(2));
  return { T: Number.isFinite(time) ? Math.max(0, Math.min(time, d)) : 0, line, stops, marker, markerOn: stops[0] };
}
