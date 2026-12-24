import { beatAt, easeOutCubic, fit, progress, sceneTime, STEP_SPACING } from './steps.ts';
import type { Label } from '../types.ts';

export type LegoVsPhotoProps = {
  /** File under public/: the generated page, dropped in as one picture. */
  photo: string;
  /** Labels of the blocks a programmer fits together, top to bottom. */
  blocks: Label[];
  /** Caption over each half. */
  builtLabel: Label;
  drawnLabel: Label;
  /** Beat index the blocks start on (default 0) and the picture drops on (default 1). */
  blocksBeat?: number;
  photoBeat?: number;
  /** Seconds after that beat when the cursor clicks and the picture drops (default 0). */
  photoDelay?: number;
};

const BLOCK_IN = 0.35;
const PHOTO_IN = 0.6;
/** The cursor glides in over this long, then presses for PRESS seconds; the picture drops on release. */
const CURSOR_IN = 0.6;
const PRESS = 0.25;

/** Blocks snap in one after another from their beat; the picture drops in whole on its beat. */
export function frameState(p: LegoVsPhotoProps, time: number, beats: number[], dur: number) {
  const t = sceneTime(time, dur);
  const n = Math.max(0, (p.blocks ?? []).length);
  const b0 = fit(beatAt(beats, p.blocksBeat ?? 0), n * STEP_SPACING * 0.6 + BLOCK_IN, dur);
  const blocks = Array.from({ length: n }, (_, i) => {
    const start = b0 + i * STEP_SPACING * 0.6;
    return { appear: easeOutCubic(progress(t, start, BLOCK_IN)) };
  });
  const delay = Number.isFinite(p.photoDelay) ? Math.max(0, p.photoDelay as number) : 0;
  const pStart = fit(beatAt(beats, p.photoBeat ?? 1) + delay, PHOTO_IN, dur);
  const drop = easeOutCubic(progress(t, pStart, PHOTO_IN));
  const cIn = Math.max(0, pStart - PRESS - CURSOR_IN);
  const cursor = {
    appear: progress(t, cIn, 0.2) * (1 - progress(t, pStart + 0.5, 0.3)),
    glide: easeOutCubic(progress(t, cIn, CURSOR_IN)),
    press: progress(t, pStart - PRESS, PRESS / 2) * (1 - progress(t, pStart - PRESS / 2, PRESS / 2)),
  };
  return { blocks, builtAppear: progress(t, b0, 0.3), drop, drawnAppear: progress(t, beatAt(beats, p.photoBeat ?? 1), 0.3), cursor };
}
