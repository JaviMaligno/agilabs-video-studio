import { clamp01, progress, sceneTime } from './steps.ts';

export type StoryMode = 'small' | 'recall' | 'invent' | 'big' | 'retrain' | 'search';
export type StoryProps = { mode: StoryMode; marksAt?: Record<string, number> };

const STEP = 0.6;

/** One progress value per narration beat (k[i] = step i's appearance), plus a running clock. */
export function frameState(p: StoryProps, time: number, beats: number[], dur: number) {
  const t = sceneTime(time, dur);
  const starts: number[] = [];
  for (let i = 0; i < 5; i++) {
    const b = beats[i];
    starts.push(b !== undefined && Number.isFinite(b) ? b : i === 0 ? 0 : starts[i - 1] + 2);
  }
  const k = starts.map((s) => progress(t, s, STEP));
  const raw = Number.isFinite(time) ? Math.max(0, time) : 0;
  const clock = Number.isFinite(dur) ? Math.min(raw, dur) : raw;
  const m = (name: string, d: number) => {
    const v = p.marksAt?.[name];
    return v !== undefined && Number.isFinite(v) ? v : d;
  };
  /** Progress of something that lands on a spoken word (marksAt[name]), else at `d`. */
  const on = (name: string, d: number, len = STEP) => progress(t, m(name, d), len);
  return { mode: p.mode, k, starts, clock, pulse: clamp01(0.5 + 0.5 * Math.sin(clock * 4)), m, on };
}
