// Pure state of the title card (script row 6): "It Passed Every Test. It Still Lost." set large
// over the dimmed kitchen board with the rose patch. The title is on screen from the scene's first
// frame (no fade in: the cut lands on it); the board pushes in very slowly and the rose patch
// breathes. The second sentence warms to rose on the first beat (the line "This video is about
// why"), and the glow of the path creeps over the board on beat 1 ("some mistakes cost nothing").
// No Remotion or React here.
import { beatAt, clamp01, easeOutCubic, progress, sceneTime } from './steps.ts';

export const TITLE_LINES = ['It Passed Every Test.', 'It Still Lost.'] as const;

export type TitleCardProps = {
  /** Override the two title lines (kept short: they are set at ~110 px). */
  lines?: [string, string];
};

export type TitleCardState = {
  /** Title lines, both 1 from frame 0. */
  title: number;
  /** Second line tinted rose. */
  rose: number;
  /** The dimmed board's push-in, 0..1 over the scene. */
  push: number;
  /** The rose patch is there from frame 0; `pulse` breathes. */
  patch: number;
  pulse: number;
  /** Warm glow of the path over the board, 0..1. */
  glow: number;
};

export function frameState(_props: TitleCardProps, t: number, beats: number[], dur: number): TitleCardState {
  const bs = Array.isArray(beats) ? beats : [];
  const tt = Number.isFinite(t) ? Math.max(0, t) : 0;
  const T = sceneTime(tt, dur);
  const D = Number.isFinite(dur) && dur > 0 ? dur : 1;
  const b0 = beatAt(bs, 0);
  const b1 = bs.length > 1 ? beatAt(bs, 1) : b0 + 2.5;
  const finished = T >= Number.MAX_SAFE_INTEGER;
  return {
    title: 1,
    rose: easeOutCubic(progress(T, b0 + 0.6, 0.8)),
    push: finished ? 1 : clamp01(tt / D),
    patch: 1,
    pulse: finished ? 0.5 : 0.5 + 0.5 * Math.sin(tt * 2.4),
    glow: easeOutCubic(progress(T, b1 + 0.4, 2.2)),
  };
}
