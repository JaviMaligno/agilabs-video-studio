// Pure state of the habit stamp (New Year reel, 2026-12-03): one rubber stamp per habit, the same look,
// place and angle for the three, slamming down on the word that names the habit. No React here.
import { beatAt, clamp01, fit, progress, sceneTime } from './steps.ts';

/** The three habits, as stamped (the short forms of the closing line). */
export const HABITS = ['CHECK THE GOOD NEWS TOO', 'GET A SECOND OPINION', 'STUCK? REDO THE PIECE FIRST'] as const;
/** The small tag that says, from frame 0, that this is a list of three. */
export const TAG = '3 AI HABITS FOR 2027';

/** Seconds the stamp takes to come down. */
export const SLAM = 0.3;

/** A stamp slamming down at scene second `at`: `pop` runs 0..1 over the slam, `appear` is its ink. */
export function stampState(at: number, time: number, dur: number) {
  const t = sceneTime(time, dur);
  const s = fit(Number.isFinite(at) ? Math.max(0, at) : 0, SLAM, dur);
  const pop = clamp01(progress(t, s, SLAM));
  return { pop, appear: clamp01(pop * 2.5) };
}

/** `n`: which habit (1..3). `at`: scene second it lands (default: the scene's first beat). */
export type HabitStampProps = { n: number; at?: number };

export function frameState(p: HabitStampProps, time: number, beats: number[], dur: number) {
  const n = Number.isFinite(p.n) ? Math.min(3, Math.max(1, Math.round(p.n))) : 1;
  return { n, text: HABITS[n - 1], ...stampState(p.at ?? beatAt(beats, 0), time, dur) };
}
