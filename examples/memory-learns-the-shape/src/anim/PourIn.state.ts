import { clamp01, progress, sceneTime } from './steps.ts';

export type PourInProps = { cards?: number; marksAt?: Record<string, number> };

const finite = (x: number | undefined, d: number) => (x !== undefined && Number.isFinite(x) ? x : d);

/**
 * Frame 0 already shows the tension: your notes flying into the small AI while your usual AI waits
 * with a "?". The search box is crossed out on "searching"; the paper slides in on "paper".
 */
export function frameState(p: PourInProps, time: number, beats: number[], dur: number) {
  const t0 = Number.isFinite(time) ? time : 0;
  const t = sceneTime(t0, dur);
  const n = Math.max(1, Math.min(16, p.cards ?? 9));
  const ask = finite(beats[1], 4);
  const search = finite(p.marksAt?.search, ask + 2);
  const paper = finite(p.marksAt?.paper, finite(beats[2], ask + 4));
  const tc = Math.max(0, Math.min(t0, Number.isFinite(dur) ? dur : t0));
  const pourFade = 1 - progress(t, ask + 0.4, 0.8);
  const cards = Array.from({ length: n }, (_, i) => {
    const phase = (((tc * 0.7 + i / n) % 1) + 1) % 1;
    return { phase, alpha: clamp01(pourFade * Math.sin(Math.PI * phase) * 1.4) };
  });
  return {
    cards,
    glow: clamp01(0.45 + 0.55 * progress(t, 0, Math.max(0.1, ask))),
    ask: progress(t, ask, 0.6),
    cross: progress(t, search, 0.5),
    dim: progress(t, search + 0.6, 0.7),
    paper: progress(t, paper, 0.6),
  };
}
