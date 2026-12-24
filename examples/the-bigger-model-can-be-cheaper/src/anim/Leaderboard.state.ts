import { beatAt, progress, sceneTime } from './steps.ts';

/** The real Terminal-Bench 4.0 leaderboard capture: the image appears, then rows 1-2 light up. */
export type LeaderboardProps = { src: string };

export function frameState(_p: LeaderboardProps, time: number, beats: number[], dur: number) {
  const t = sceneTime(time, dur);
  const b0 = beatAt(beats, 0);
  return {
    appear: progress(t, 0, 0.5),
    highlight: progress(t, b0 + 0.8, 0.5),
    robots: progress(t, b0 + 1.6, 0.5),
  };
}
