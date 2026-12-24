// QuantumGhost: the brass padlock gets its two name tags ("RSA", "elliptic curves") as the first
// line says them; on the second line it steps aside and a quantum computer drawn in dashed lines
// reaches for it; on the third it turns out to be only a sketch ("not built yet"). Pure state.
import { sceneTime } from './steps.ts';
import { beatOr, clock, lin, ramp } from './beat.ts';

/** The padlock's name tags, in the order they are said. */
export const TAGS = ['RSA', 'elliptic curves'] as const;
/** Seconds into the first line where each tag is said (the draft voice has no word timestamps). */
export const TAG_AT = [1.84, 2.68] as const; // Cartesia: "RSA", "elliptic" in quantum-01

/** Ease in and out, for a move that starts and stops gently. */
const smooth = (p: number): number => p * p * (3 - 2 * p);

export type QuantumGhostProps = { tagDelays?: (number | undefined)[]; machineDelay?: number; labelDelay?: number; reachDelay?: number; notBuiltDelay?: number };

export type QuantumGhostFrame = {
  appear: number;
  /** The two name tags, one per name. */
  tags: number[];
  /** The padlock and its tags moving as one group from the middle of the stage to their corner, to make room for the machine. */
  shift: number;
  /** "known since 1994" stamp. */
  known: number;
  /** The machine being sketched, top to bottom. */
  draw: number;
  /** Its label. */
  label: number;
  /** The dashed arm reaching for the lock. */
  reach: number;
  /** "not built yet": the label grows and the sketch thins out. */
  notBuilt: number;
  /** Lock tremble in degrees while the arm is on it. */
  tremble: number;
};

export const frameState = (props: QuantumGhostProps, t: number, beats: number[], dur: number): QuantumGhostFrame => {
  const T = sceneTime(t, dur);
  const m = beatOr(beats, 1, props.machineDelay ?? 0);
  const reach = ramp(T, m + (props.reachDelay ?? 1.3), 0.9, dur);
  const notBuilt = ramp(T, beatOr(beats, 2, props.notBuiltDelay ?? 0.5), 0.5, dur);
  return {
    appear: ramp(T, 0, 0.4, dur),
    tags: TAGS.map((_, i) => ramp(T, beatOr(beats, 0, props.tagDelays?.[i] ?? TAG_AT[i]), 0.35, dur)),
    shift: smooth(lin(T, m, 0.9, dur)),
    known: ramp(T, m + 0.5, 0.3, dur),
    draw: lin(T, m + 0.2, 1.3, dur),
    label: ramp(T, m + (props.labelDelay ?? 2.6), 0.4, dur),
    reach,
    notBuilt,
    tremble: reach * (1 - notBuilt) * 3 * Math.sin(clock(t, dur) * 22),
  };
};
