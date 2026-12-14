// World (scene 2): people patch too, before any AI. A leaking ceiling; a drip is already falling
// on frame 0. On "bucket" a bucket lands under it, then each new drip gets its own bucket, the
// cracks staying above. On "instead" the cracks light up and a faint ghost of the mended ceiling
// shows the fix nobody made. The drips never stop. On the second line ("But do AIs really never
// step back?") a big "?" rises between the ceiling and the buckets and keeps breathing.
// Pure state: no Remotion or React.
import { beatAt, clamp01, sceneTime } from './steps.ts';
import { at, breathe, ease, lin } from './napkin.state.ts';

export type WorldProps = { marksAt?: Record<string, number> };

/** Leaks along the ceiling; leak 0 drips from frame 0. */
export const LEAKS = 4;
/** Seconds a drop takes to fall from the ceiling into its bucket. */
export const FALL = 0.75;

export type WorldFrame = {
  /** Per leak: dripping on (0..1) and the phase of the falling drop (0..1, loops). */
  drip: number[];
  fall: number[];
  /** Per leak: its bucket landing (0..1). */
  bucket: number[];
  /** The cracks lit (0..1) and the ghost of the mended ceiling (0..1). */
  cracks: number;
  ghost: number;
  /** The question: the "?" in (0..1) and its breathing (0..1). */
  ask: number;
  askPulse: number;
  /** Slow push over the whole scene (0..1). */
  push: number;
};

export function frameState(props: WorldProps, rawT: number, beats: number[], dur: number): WorldFrame {
  const t = sceneTime(rawT, dur);
  const m = props.marksAt;
  const bucketAt = at(m, 'bucket', beatAt(beats, 0) + 1.2);
  const insteadAt = at(m, 'instead', beatAt(beats, 0) + 3);
  const askAt = at(m, 'ask', beatAt(beats, 1));
  // leak i starts dripping: 0 from the start, the rest one after another once the first bucket is down
  const dripStart = (i: number) => (i === 0 ? -0.4 * FALL : bucketAt + 0.2 + (i - 1) * 0.35);
  const drip: number[] = [];
  const fall: number[] = [];
  const bucket: number[] = [];
  for (let i = 0; i < LEAKS; i++) {
    const s = dripStart(i);
    drip.push(lin(t, s, 0.25));
    fall.push(t > s ? (((t - s) % FALL) + FALL) % FALL / FALL : 0);
    // the first bucket on "bucket" (its leak dripped onto the floor before); each later one lands
    // as its leak starts, so no later drop ever reaches an empty floor
    bucket.push(ease(t, i === 0 ? bucketAt : s - 0.15, 0.35));
  }
  const lit = ease(t, insteadAt, 0.4);
  return {
    drip,
    fall,
    bucket,
    // the lit cracks keep breathing so the eye stays on the roof
    cracks: clamp01(lit * (0.75 + 0.25 * ((breathe(t, 0.9, 0.18) - 0.82) / 0.36))),
    ghost: lin(t, insteadAt + 0.3, 0.6) * 0.45,
    ask: ease(t, askAt, 0.45),
    askPulse: clamp01((breathe(t, 1.1, 0.1) - 0.9) / 0.2),
    push: clamp01(t / Math.max(1, dur)),
  };
}
