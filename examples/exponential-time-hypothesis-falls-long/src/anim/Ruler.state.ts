// Pure state of the Ruler scene (chapter 8, "does your software get any faster?").
//   2 lines. (0) "No. Anthropic's paper is blunt.": a big "No".
//   (1) "Its bound only beats trying every list past 10^10,000 variables. Trying every list is
//       already impossible at 100.": a ruler of the number of variables, one tick per power of ten,
//       opens on 10…10,000 and zooms out until 10^10,000 sits at its right end (flag on
//       "past 10^10,000"); then the 100 mark, now squeezed at the left end, is labelled.
// No Remotion or React here.
import { beatsN, clamp01, durOr, fin, inOut, pop, progress, sceneTime } from './ease.ts';

export type RulerProps = Record<string, never>;

/** Largest power of ten on the ruler, before and after the zoom. */
export const E_START = 4;
export const E_END = 10000;

export type RulerState = { no: number; ruler: number; zoom: number; maxExp: number; far: number; hundred: number };

export const maxExpAt = (zoom: number): number => E_START * (E_END / E_START) ** clamp01(zoom);

export function frameState(_props: RulerProps, t: number, beats: number[], dur: number): RulerState {
  const st = sceneTime(fin(t), dur);
  const d = durOr(dur);
  const b = beatsN(beats, 2, d);
  const L = Math.max(1, d - 0.9 - b[1]);
  const zoom = inOut(progress(st, b[1] + 0.12 * L, 0.38 * L));
  return {
    no: pop(st, b[0], 0.5),
    ruler: pop(st, b[1] - 0.1, 0.5),
    zoom,
    maxExp: maxExpAt(zoom),
    far: pop(st, b[1] + 0.48 * L, 0.5),
    hundred: pop(st, b[1] + 0.66 * L, 0.5),
  };
}
