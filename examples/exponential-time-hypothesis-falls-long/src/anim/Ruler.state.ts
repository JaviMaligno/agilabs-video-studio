// Pure state of the Ruler scene (chapter 8, "does your software get any faster?").
//   2 lines. (0) "No. Anthropic's paper is blunt.": a big "No".
//   (1) "Its bound only beats trying every list past 10^10,000 friends. The whole observable universe
//       has about 10^80 atoms. Trying every list is already impossible at 100.": a ruler of the number
//       of friends, one tick per power of ten, opens on 10…10,000 and zooms out until 10^10,000 sits
//       at its right end (flag on "past 10^10,000"); the 10^80 mark, "atoms in the observable
//       universe", on "atoms"; then the 100 mark, squeezed at the left end, is labelled.
//   Steps sit at fractions of the spoken line (its length is the scene minus the tail), or on word
//   marks when the timeline gives them (markAt: far, atoms, hundred).
// No Remotion or React here.
import { beatsN, clamp01, durOr, fin, inOut, pop, progress, sceneTime } from './ease.ts';

export type RulerProps = { markAt?: Partial<Record<'far' | 'atoms' | 'hundred', number>> };

/** Largest power of ten on the ruler, before and after the zoom. */
export const E_START = 4;
export const E_END = 10000;

export type RulerState = { no: number; ruler: number; zoom: number; maxExp: number; far: number; atoms: number; hundred: number };

export const maxExpAt = (zoom: number): number => E_START * (E_END / E_START) ** clamp01(zoom);

export function frameState(props: RulerProps, t: number, beats: number[], dur: number): RulerState {
  const st = sceneTime(fin(t), dur);
  const d = durOr(dur);
  const b = beatsN(beats, 2, d);
  // The spoken length of line 1: the scene ends 1.6 s (TAIL) after it.
  const L = Math.max(1, d - 1.6 - b[1]);
  const m = props.markAt ?? {};
  const far = fin(m.far ?? b[1] + 0.2 * L);
  const atoms = fin(m.atoms ?? b[1] + 0.66 * L);
  const hundred = fin(m.hundred ?? b[1] + 0.93 * L);
  // The zoom runs out to 10^10,000 as "past 10^10,000" is said.
  const zoom = inOut(progress(st, b[1] + 0.02 * L, Math.max(0.6, far + 0.4 - (b[1] + 0.02 * L))));
  return {
    no: pop(st, b[0], 0.5),
    // The ruler is on with the "No", so the stage is never text alone.
    ruler: pop(st, b[0] + 0.3, 0.5),
    zoom,
    maxExp: maxExpAt(zoom),
    far: pop(st, far, 0.5),
    atoms: pop(st, atoms - 0.1, 0.5),
    hundred: pop(st, hundred - 0.1, 0.5),
  };
}
