// Pure state of the Circuit scene (chapter 8: the circuit lower bound, told enough to matter).
//   3 lines. (0) "…one of the most stuck corners of the field": a chip drops in, empty.
//   (1) "Think of a chip as a web of logic gates": the gates wire up inside it; on "needs a big chip,
//       more gates…" the chip grows and fills with more gates.
//   (2) "Ryan Williams showed…": the chip moves left and a gates-vs-inputs chart opens; his link
//       (faster SAT ⇒ chips must be big) is written; on "about three gates per input" the old bound
//       3.1n draws as a straight line; on "no fixed number of gates per input is enough" a fan of
//       steeper straight lines appears and the new bound bends above all of them.
// Article: E^NP has no Boolean circuits of linear size; OpenAI's version n√log n; best known before
// 3.1n. The curves are illustrative shapes. No Remotion or React here.
import { beatsN, clamp01, durOr, easeOutCubic, fin, pop, progress, sceneTime } from './ease.ts';

export type CircuitProps = Record<string, never>;

export type CircuitState = {
  chip: number;
  /** 0..1 gates wired; above 0.5 the chip has grown. */
  gates: number;
  grow: number;
  shift: number;
  link: number;
  old: number;
  fan: number;
  curve: number;
  label: number;
};

/** Illustrative chart shapes over x in [0, 1]: the old linear bound, steeper lines, the new curve. */
export const OLD_SLOPE = 0.25;
export const FAN = [0.4, 0.55];
export const curveY = (x: number): number => 0.12 * x + 0.85 * x * x;

export function frameState(_props: CircuitProps, t: number, beats: number[], dur: number): CircuitState {
  const st = sceneTime(fin(t), dur);
  const d = durOr(dur);
  const b = beatsN(beats, 3, d);
  const l2 = Math.max(1, b[2] - b[1]);
  const l3 = Math.max(1, d - 0.9 - b[2]);
  return {
    chip: pop(st, b[0] - 0.1, 0.6),
    gates: clamp01(progress(st, b[1] + 0.3, l2 * 0.35)) * 0.5 + 0.5 * clamp01(progress(st, b[1] + l2 * 0.5, 1.6)),
    grow: easeOutCubic(progress(st, b[1] + l2 * 0.5, 1.2)),
    shift: easeOutCubic(progress(st, b[2], 0.9)),
    link: pop(st, b[2] + 0.6, 0.5),
    old: clamp01(progress(st, b[2] + l3 * 0.42, 1.0)),
    fan: pop(st, b[2] + l3 * 0.74, 0.6),
    curve: clamp01(progress(st, b[2] + l3 * 0.78, 1.4)),
    label: pop(st, b[2] + l3 * 0.78 + 1.0, 0.5),
  };
}
