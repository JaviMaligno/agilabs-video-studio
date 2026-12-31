import { easeInOutCubic, easeOutCubic, progress } from './steps.ts';

export type SpyProps = { marksAt?: Record<string, number> };
export const LINES = 13;

/** Everything that moves, from the scene time and the spoken marks: plain numbers only. */
export function frameState(p: SpyProps, time: number, beats: number[], dur: number) {
  const raw = Number.isFinite(time) ? Math.max(0, time) : 0;
  const clock = Number.isFinite(dur) ? Math.min(raw, dur) : raw;
  const starts: number[] = [];
  for (let i = 0; i < LINES; i++) {
    const b = beats[i];
    starts.push(b !== undefined && Number.isFinite(b) ? b : i === 0 ? 0 : starts[i - 1] + 4);
  }
  const mark = (name: string, d: number) => {
    const v = p.marksAt?.[name];
    return v !== undefined && Number.isFinite(v) ? v : d;
  };
  /** 0 to 1 when a word is spoken. */
  const on = (name: string, line: number, after: number, len = 0.35) => easeOutCubic(progress(clock, mark(name, starts[line] + after), len));
  /** 1 while lines a..b are told, fading at both ends. */
  const during = (a: number, b: number) =>
    (a === 0 ? 1 : easeInOutCubic(progress(clock, starts[a] - 0.25, 0.4))) * (b + 1 >= LINES ? 1 : 1 - easeInOutCubic(progress(clock, starts[b + 1] - 0.25, 0.4)));
  // Frame 0: the door is ajar and the robot already leans out.
  const door = 0.72 + 0.28 * easeOutCubic(progress(clock, 0, 0.6));
  const out = 0.72 + 0.28 * easeOutCubic(progress(clock, 0, 0.9));
  // Four slips, one after another from the word "four".
  const four = mark('four', starts[3] + 1.6);
  const slips = [0, 1, 2, 3].map((i) => easeOutCubic(progress(clock, four + i * 0.22, 0.35)));
  /** When the researcher comes in: the app gives way to its files. */
  const who = mark('researcher', starts[1] - 0.1);
  // The module counted keys for five seconds: the counter stops there.
  const typing = Math.min(5, Math.max(0, clock - mark('count', starts[7] + 3)));
  return { who, typing, clock, starts, on, during, door, out, slips };
}
