import { clamp01, easeOutCubic, progress, sceneTime } from './steps.ts';

export type BillMode = 'table' | 'bill' | 'paper' | 'audit' | 'sign' | 'proof' | 'advice' | 'street';
export type BillProps = { mode: BillMode; marksAt?: Record<string, number> };

/** How long one hand-over of the bill takes at the table. */
const SLIDE = 0.75;

/** Beats, marks on spoken words, and the table's hand-to-hand bill: plain numbers only. */
export function frameState(p: BillProps, time: number, beats: number[], dur: number) {
  const t = sceneTime(time, dur);
  const raw = Number.isFinite(time) ? Math.max(0, time) : 0;
  const clock = Number.isFinite(dur) ? Math.min(raw, dur) : raw;
  const starts: number[] = [];
  for (let i = 0; i < 4; i++) {
    const b = beats[i];
    starts.push(b !== undefined && Number.isFinite(b) ? b : i === 0 ? 0 : starts[i - 1] + 2);
  }
  const m = (name: string, d: number) => {
    const v = p.marksAt?.[name];
    return v !== undefined && Number.isFinite(v) ? v : d;
  };
  const on = (name: string, d: number, len = 0.5) => easeOutCubic(progress(t, m(name, d), len));
  // Frame 0 finds the bill already sliding from the first person to the second.
  let seat = 0;
  // The last hand-over lands on "passed it on", and everybody nods together on "nodded".
  const hops = [-0.3, 1.9, m('passed', starts[1] + 2)];
  for (const h of hops) seat += easeOutCubic(progress(clock, h, SLIDE));
  const tick = [0, 1, 2, 3].map((i) => (i === 0 ? 1 : easeOutCubic(progress(clock, hops[i - 1] + SLIDE - 0.15, 0.25))));
  const nod = [0, 1, 2, 3].map((i) => {
    const q = progress(clock, m('nodded', starts[1] + 1.2) - 0.1 + i * 0.07, 0.95);
    return Math.sin(q * Math.PI * 4) * (1 - q);
  });
  return { mode: p.mode, clock, starts, seat, tick: tick.map(clamp01), nod, m, on };
}
