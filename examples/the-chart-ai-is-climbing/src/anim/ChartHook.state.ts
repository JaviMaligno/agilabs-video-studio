// ChartHook: scene 1. The real viral chart is on screen from frame 0 with its credit and the big
// words; the marker is already part-way up it and keeps climbing for the whole scene. Pure state.
import { clamp01, sceneTime } from './steps.ts';
import { beatOr, clock, lin, ramp } from './beat.ts';
import { HOOK_FROM, HOOK_TO, shotRowY } from './chart.ts';

/** Bob of the marker, in rows, and how long before the scene's end the big words start to go. */
export const BOB = 0.07;
export const TITLE_OUT = 1.2;

export type ChartHookProps = { ranksDelay?: number };

export type ChartHookFrame = {
  /** Marker height in frame pixels: moving on frame 0, never stops. */
  markerY: number;
  /** The big words settle from slightly large, 0..1. */
  settle: number;
  /** "It ranks…": the column of labels is outlined, 0..1. */
  ranks: number;
  /** The big words: 1, then gone before the hand-over to the chart scene starts. */
  title: number;
  /** A pulse of the words on the last line (0 at rest). */
  bump: number;
};

export const frameState = (props: ChartHookProps, t: number, beats: number[], dur: number): ChartHookFrame => {
  const T = sceneTime(t, dur);
  const d = Number.isFinite(dur) && dur > 0 ? dur : 1;
  const c = clock(t, dur);
  // a slow climb with a bob on top, the bob dying out towards the end so the hand-over is exact
  const k = clamp01(c / d);
  const row = HOOK_FROM + (HOOK_TO - HOOK_FROM) * k + BOB * Math.sin(c * 2.6) * Math.sin(Math.PI * k);
  const pulse = clamp01((clock(t, dur) - beatOr(beats, 2, 0.9)) / 0.6);
  return {
    markerY: shotRowY(row),
    settle: ramp(T, 0, 0.35, dur),
    ranks: ramp(T, beatOr(beats, 1, props.ranksDelay ?? 0.3), 0.5, dur),
    title: 1 - lin(T, d - TITLE_OUT, 0.45, dur),
    bump: Math.sin(Math.PI * pulse),
  };
};
