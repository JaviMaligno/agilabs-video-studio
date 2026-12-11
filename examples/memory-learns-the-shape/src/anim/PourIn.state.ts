import { beatAt, clamp01, progress, sceneTime } from './steps.ts';

export type PourInProps = { cards?: number };

/** Cards in flight from frame 0; beat 1: the usual AI asks the small one; beat 2: the paper slides in. */
export function frameState(p: PourInProps, time: number, beats: number[], dur: number) {
  const t0 = Number.isFinite(time) ? time : 0;
  const t = sceneTime(t0, dur);
  const n = Math.max(1, Math.min(16, p.cards ?? 9));
  const ask = beats[1] !== undefined && Number.isFinite(beats[1]) ? beats[1] : beatAt(beats, 0) + 3;
  const paper = beats[2] !== undefined && Number.isFinite(beats[2]) ? beats[2] : ask + 3;
  // Pouring runs on the raw clock (finite at any t) and fades out once the usual AI starts asking.
  const tc = Math.max(0, Math.min(t0, Number.isFinite(dur) ? dur : t0));
  const pourFade = 1 - progress(t, ask + 0.6, 0.8);
  const cards = Array.from({ length: n }, (_, i) => {
    const phase = (((tc * 0.7 + i / n) % 1) + 1) % 1;
    return { phase, alpha: clamp01(pourFade * Math.sin(Math.PI * phase) * 1.4) };
  });
  return {
    cards,
    glow: clamp01(0.35 + 0.65 * progress(t, 0, Math.max(0.1, ask))),
    ask: progress(t, ask, 0.6),
    dim: progress(t, ask + 0.4, 0.7),
    paper: progress(t, paper, 0.6),
  };
}
