import { clamp01, easeInOutCubic, easeOutCubic, progress, sceneTime } from './steps.ts';

export type BrickBoxMode = 'stop' | 'paper' | 'climb' | 'wide' | 'level' | 'ask' | 'close';
export type BrickBoxProps = { mode: BrickBoxMode; marksAt?: Record<string, number> };

/** Seconds a brick takes to fall from the queue into the box. */
export const FALL = 0.42;
/** Studs of the bricks that go in once the opening adjusts: the queue of the first scene, then any. */
export const SEQUENCE = [1, 2, 3, 4, 5, 6, 7, 8, 3, 6, 2, 7, 4, 8, 5, 1, 6, 3, 7, 2, 5, 8, 4, 6];
/** Bricks already inside when the opening starts to adjust. */
export const FIRST = 3;
const EVERY = 0.62;
/** The last three bricks of the climb, whatever the voice's length: the next scene opens on them. */
export const END = [6, 3, 5];

/** Marks on spoken words and the falling bricks: plain numbers only. */
export function frameState(p: BrickBoxProps, time: number, beats: number[], dur: number) {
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
  const on = (name: string, d: number, len = 0.45) => easeOutCubic(progress(t, m(name, d), len));

  // When each brick of SEQUENCE lets go. Frame 0 finds the first one already falling.
  let drops: number[];
  let seq = SEQUENCE;
  if (p.mode === 'stop') drops = [-0.22, m('two', 1.3) - 0.2, m('three', 1.7) - 0.05];
  else if (p.mode === 'climb') {
    const go = m('all', starts[0] + 0.8);
    // Only the bricks that land before the hand-over: then the queue is empty and the job is done.
    const last = (Number.isFinite(dur) ? dur : 0) - 1.4 - FALL;
    const count = Math.min(SEQUENCE.length, Math.max(FIRST + END.length, FIRST + 1 + Math.floor((last - go - 0.35) / EVERY)));
    seq = SEQUENCE.slice(0, count - END.length).concat(END);
    drops = seq.map((_, i) => (i < FIRST ? -9 : go + 0.35 + (i - FIRST) * EVERY));
  } else drops = SEQUENCE.slice(0, FIRST).map(() => -9);

  // Fall of each brick, 0 = still queued, 1 = resting inside; it speeds up on the way down.
  const fall = drops.map((d) => progress(clock, d, FALL) ** 2);
  const landed = drops.reduce((n, d) => n + easeOutCubic(progress(clock, d + FALL - 0.1, 0.3)), 0);
  const queue = drops.reduce((n, d) => n + easeInOutCubic(progress(clock, d + 0.1, 0.35)), 0);

  // The opening, in studs: fixed at 3, or adjusting to the brick that is about to fall.
  let opening = 3;
  if (p.mode === 'climb') {
    for (let i = FIRST; i < drops.length; i++) {
      const prev = i === FIRST ? 3 : seq[i - 1];
      const k = easeInOutCubic(progress(clock, drops[i] - 0.22, 0.24));
      if (k > 0) opening = prev + (seq[i] - prev) * k;
    }
  }
  return { mode: p.mode, clock, starts, fall: fall.map(clamp01), landed, queue, opening, seq, m, on };
}
