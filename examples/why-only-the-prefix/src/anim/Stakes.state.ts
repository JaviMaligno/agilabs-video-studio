// Stakes (v4): the question and its answer. Top: the cached document (green, "cached"). Below, a
// later prompt of five slots (four that change, the fifth empty). "Why not reuse that reading
// wherever the document lands?": the cached copy is dropped into the fifth slot along a "reuse
// anyway?" arrow. "Because the answer gets worse": the answer bubble under it gets a red ✗.
// (v3's price meter and coins are gone: paying more is now told in the hook.)
// Pure state: no Remotion or React, tested with `node --test`.
import { easeOutCubic, progress, sceneTime } from './steps.ts';

export type StakesProps = { marksAt?: Record<string, number> };

export type StakesFrame = {
  /** Document card and the prompt row on (on from frame 0, so the stage is never bare). */
  doc: number;
  row: number;
  /** The "reuse anyway?" arrow drawn, the copy travelling into the fifth slot (0..1 each). */
  arrow: number;
  drop: number;
  /** Text in the changing blocks steps while they change. */
  tick: number;
  /** Answer bubble and its ✗ (0..1). */
  answer: number;
  bad: number;
};

export const frameState = (props: StakesProps, t: number, beats: number[], dur: number): StakesFrame => {
  const T = sceneTime(t, dur);
  const end = T >= Number.MAX_SAFE_INTEGER;
  const D = Number.isFinite(dur) && dur > 0 ? dur : 1;
  const beat = (i: number, fb: number) => {
    const v = beats[i];
    return v !== undefined && Number.isFinite(v) ? v : fb;
  };
  const mark = (k: string, fb: number) => {
    const v = props.marksAt?.[k];
    return v !== undefined && Number.isFinite(v) ? v : fb;
  };
  const live = end ? 0 : Math.max(0, T);
  const b0 = beat(0, 0);
  const b1 = beat(1, D * 0.6);
  const reuse = mark('reuse', b0 + 0.7);
  const worse = mark('worse', b1 + 1.0);
  return {
    doc: 1,
    row: easeOutCubic(progress(T, 0, 0.5)),
    arrow: easeOutCubic(progress(T, reuse, 0.6)),
    // the copy lands in the fifth slot on "lands", about a second after the arrow
    drop: easeOutCubic(progress(T, reuse + 0.4, 1.1)),
    tick: end ? 0 : Math.floor(live * 2.4),
    answer: easeOutCubic(progress(T, worse - 0.4, 0.4)),
    bad: easeOutCubic(progress(T, worse, 0.35)),
  };
};
