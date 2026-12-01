// Stakes: its own picture after the two prompts. Top: the document at full price feeding a price
// meter; on "pay more" the meter climbs and coins pour out of it. Bottom: the obvious fix. A prompt
// of five slots (four that change, the fifth empty); the cached copy of the document is dropped into
// the fifth slot along a "reuse anyway" arrow, and the answer bubble under it gets a red ✗.
// Pure state: no Remotion or React, tested with `node --test`.
import { clamp01, easeOutCubic, progress, sceneTime } from './steps.ts';

export type StakesProps = { marksAt?: Record<string, number> };

export type StakesFrame = {
  /** Document card and meter on (on from frame 0). */
  doc: number;
  /** Meter level (0..1), its red alarm (0..1) and a shake angle (degrees). */
  level: number;
  alarm: number;
  shake: number;
  /** Coins pouring: on (0..1) and phase (0..1, cycling). */
  coinOn: number;
  coinPhase: number;
  /** Coins piled up under the meter (0..1 of the full pile). */
  pile: number;
  /** The top picture dims when the fix is named (0..1). */
  dim: number;
  /** "the obvious fix?" chip, the prompt row, the arrow drawn, the copy travelling (0..1 each). */
  fixLabel: number;
  row: number;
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
  const fix = beat(1, D * 0.25);
  const more = mark('more', b0 + 1.1);
  const reuse = mark('reuse', fix + 1.5);
  const worse = mark('worse', fix + 4.3);
  const pour = progress(T, more, 0.3) * (1 - progress(T, fix + 0.2, 0.5));
  return {
    doc: 1,
    // the meter ticks along slowly from frame 0, then jumps on "pay more"
    level: clamp01(0.18 + 0.04 * Math.min(T > 0 ? T : 0, more) + 0.62 * easeOutCubic(progress(T, more, 0.9))),
    alarm: easeOutCubic(progress(T, more, 0.3)),
    shake: end ? 0 : Math.sin(live * 30) * 5 * (T >= more ? 1 - progress(T, more, 1.0) : 0),
    coinOn: pour,
    coinPhase: (Math.max(0, T - more) % 0.6) / 0.6,
    pile: progress(T, more + 0.3, Math.max(0.5, fix - more)),
    dim: easeOutCubic(progress(T, fix, 0.5)),
    fixLabel: easeOutCubic(progress(T, fix, 0.4)),
    row: easeOutCubic(progress(T, fix + 0.3, 0.5)),
    arrow: easeOutCubic(progress(T, reuse, 0.6)),
    drop: easeOutCubic(progress(T, reuse + 0.4, 1.1)),
    tick: end ? 0 : Math.floor(live * 2.4),
    answer: easeOutCubic(progress(T, worse, 0.4)),
    bad: easeOutCubic(progress(T, worse + 0.5, 0.35)),
  };
};
