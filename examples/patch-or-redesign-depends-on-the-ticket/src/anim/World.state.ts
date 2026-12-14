// World (scene 2): people patch too, before any AI. A leaking ceiling; a drip is already falling
// on frame 0. On "bucket" a bucket lands under it, then each new drip gets its own bucket. On
// "exception" a rule sheet slides up and its rows grow taped exceptions (the tape of the scenes to
// come). On "fixing" the calm redesign: the ceiling is mended, the drips stop, the buckets go and
// the sheet gives way to a clean blueprint.
// Pure state: no Remotion or React.
import { beatAt, clamp01, sceneTime } from './steps.ts';
import { at, ease, lin } from './napkin.state.ts';

export type WorldProps = { marksAt?: Record<string, number> };

/** Leaks along the ceiling; leak 0 drips from frame 0. */
export const LEAKS = 4;
/** Taped exception rows added to the rule sheet. */
export const EXCEPTIONS = 3;
/** Seconds a drop takes to fall from the ceiling into its bucket. */
export const FALL = 0.75;

export type WorldFrame = {
  /** Per leak: dripping on (0..1) and the phase of the falling drop (0..1, loops). */
  drip: number[];
  fall: number[];
  /** Per leak: its bucket landing (0..1). */
  bucket: number[];
  /** The rule sheet sliding up (0..1) and its taped rows (0..1 each). */
  sheet: number;
  taped: number[];
  /** The redesign: ceiling mended (0..1), buckets and sheet away (0..1), blueprint in (0..1). */
  fix: number;
  away: number;
  blueprint: number;
  /** Slow push over the whole scene (0..1). */
  push: number;
};

export function frameState(props: WorldProps, rawT: number, beats: number[], dur: number): WorldFrame {
  const t = sceneTime(rawT, dur);
  const m = props.marksAt;
  const bucketAt = at(m, 'bucket', beatAt(beats, 0) + 1.2);
  const exceptionAt = at(m, 'exception', beatAt(beats, 0) + 3.4);
  const fixAt = at(m, 'fixing', beatAt(beats, 1));
  // leak i starts dripping: 0 from the start, the rest one after another once the first bucket is down
  const dripStart = (i: number) => (i === 0 ? -0.4 * FALL : bucketAt + 0.2 + (i - 1) * 0.45);
  const fix = ease(t, fixAt, 0.8);
  const drip: number[] = [];
  const fall: number[] = [];
  const bucket: number[] = [];
  for (let i = 0; i < LEAKS; i++) {
    const s = dripStart(i);
    drip.push(lin(t, s, 0.25) * (1 - lin(t, fixAt, 0.35)));
    fall.push(t > s ? (((t - s) % FALL) + FALL) % FALL / FALL : 0);
    // the first bucket on "bucket"; each later one as its drop first reaches the floor
    bucket.push(ease(t, i === 0 ? bucketAt : s + FALL * 0.7, 0.35));
  }
  const taped: number[] = [];
  for (let k = 0; k < EXCEPTIONS; k++) taped.push(lin(t, exceptionAt + 0.15 + k * 0.45, 0.6));
  return {
    drip,
    fall,
    bucket,
    sheet: ease(t, exceptionAt - 0.55, 0.55),
    taped,
    fix,
    away: ease(t, fixAt + 0.25, 0.6),
    blueprint: ease(t, fixAt + 0.55, 0.7),
    push: clamp01(t / Math.max(1, dur)),
  };
}
