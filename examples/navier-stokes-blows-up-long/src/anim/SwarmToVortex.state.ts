// Pure state of the SwarmToVortex scene: a cloud of drawn dots standing for the agent swarm
// (~1,800 dots; the label carries the article's "~10,000 agents"), drifting and flickering as if
// messaging, then streaming onto the vortex threads so the hand-off to the drain is seamless.
// Illustrative: the agents did not literally draw the vortex. No Remotion or React here.
import { beatAt, clamp01, easeOutCubic, progress, sceneTime } from './steps.ts';
import { frameState as vortexState, type VortexProps, type VortexState } from './VortexCore.state.ts';

export const DOTS = 1800;

export type SwarmState = {
  vortex: VortexState;
  /** Label "~10,000 agents · ~88 h". */
  label: { opacity: number };
  /** Message flickers between nearby dots, 0..1. */
  links: { opacity: number };
  /** Global settle progress, 0..1 (each dot has its own stagger within it). */
  settle: number;
  /** Threads drawn under the settled dots, 0..1. */
  threads: { opacity: number };
  /** Drift time for the random walk. */
  drift: number;
  /**
   * Long cut, row 17 (`cloud`): the internal-model robot dissolves into the dots. `robot` is its
   * opacity and `emerge` how far the dots have flown out of it into the cloud (1 = cloud).
   */
  robot: { opacity: number };
  emerge: number;
};

const fin = (x: number, d = 0) => (Number.isFinite(x) ? x : d);

/** Deterministic pseudo-random in [0, 1) for dot i and channel k. */
export const rnd = (i: number, k: number): number => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Settle window: starts shortly after the line starts, ends well before the scene does. */
export const settleWindow = (beats: number[], dur: number): [number, number] => {
  const b0 = beatAt(beats, 0);
  const d = Number.isFinite(dur) && dur > 0 ? dur : 5;
  const start = Math.min(b0 + 1.3, d * 0.35);
  const end = Math.max(start + 0.4, d - 0.9);
  return [start, end];
};

/**
 * Modes: `swarm` (the short: cloud, label, settle onto the vortex), `cloud` (long cut row 17: the
 * robot dissolves into the cloud, label, no settle) and `settle` (row 24: the cloud settles onto
 * the vortex, no label).
 */
export function frameState(props: VortexProps, t: number, beats: number[], dur: number): SwarmState {
  const st = sceneTime(fin(t), dur);
  const mode = props.mode === 'cloud' || props.mode === 'settle' ? props.mode : 'swarm';
  const [a, b] = settleWindow(beats, dur);
  const settle = mode === 'cloud' ? 0 : progress(st, a, b - a);
  const emerge = mode === 'cloud' ? easeOutCubic(progress(st, 0.3, 2.2)) : 1;
  return {
    vortex: vortexState({ ...props, mode: 'swarm' }, t, beats, dur),
    // after the 0.6 s hand-off, so it never ghosts over the fading title
    label: { opacity: mode === 'settle' ? 0 : progress(st, beatAt(beats, 0) + (mode === 'cloud' ? 1.6 : 0.5), 0.35) },
    links: { opacity: clamp01(Math.min(progress(st, mode === 'cloud' ? 1.2 : 0, 0.3), 1 - settle * 1.6)) },
    settle,
    threads: { opacity: mode === 'cloud' ? 0 : easeOutCubic(progress(st, a + (b - a) * 0.45, (b - a) * 0.55)) },
    drift: Math.max(0, Math.min(fin(t), Number.isFinite(dur) ? dur : fin(t))),
    robot: { opacity: mode === 'cloud' ? 1 - progress(st, 0.2, 1.6) : 0 },
    emerge,
  };
}

/** Own settle progress of dot i (staggered), 0..1. */
export const dotSettle = (i: number, settle: number): number => {
  const delay = rnd(i, 3) * 0.55;
  return easeOutCubic(clamp01((settle - delay) / 0.45));
};

/** Cloud position of dot i at drift time d, in stage pixels (w x h). */
export const cloudAt = (i: number, d: number, w: number, h: number): { x: number; y: number } => {
  const bx = rnd(i, 1);
  const by = rnd(i, 2);
  const sp = 0.6 + rnd(i, 4);
  return {
    x: w * (0.04 + 0.92 * bx) + 26 * Math.sin(d * sp + i) + 14 * Math.sin(d * 2.3 * sp + i * 0.7),
    y: h * (0.12 + 0.8 * by) + 26 * Math.cos(d * sp * 0.8 + i * 1.3) + 14 * Math.sin(d * 1.9 * sp + i),
  };
};
