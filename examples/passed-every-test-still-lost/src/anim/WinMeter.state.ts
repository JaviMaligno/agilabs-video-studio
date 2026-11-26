// Pure state of WinMeter (row 30): games won on a 0.35-0.55 axis, two rows, a dot each, value
// written exactly as the article does ("0.495", "0.404"). The dots pop in at their place: no number
// on screen is ever interpolated. A bracket marks the gap, then the footnote.
// Panel A of the article: fair baseline vs the hand-written rule-blind stand-in, draws count as half.
// No Remotion or React here.
import { beatAt, easeOutCubic, fit, progress, sceneTime } from './steps.ts';

export type WinRow = { id: 'correct' | 'missing'; label: string; value: number; text: string };

export const WIN_ROWS: readonly WinRow[] = [
  { id: 'correct', label: 'correct rulebook', value: 0.495, text: '0.495' },
  { id: 'missing', label: 'missing one rule', value: 0.404, text: '0.404' },
];
export const WIN_AXIS = { min: 0.35, max: 0.55, ticks: [0.35, 0.4, 0.45, 0.5, 0.55] } as const;
export const WIN_FOOTNOTE = 'same calculator, same budget · AI-written version lost by more';
export const WIN_TITLE = 'games won';

export type WinMeterProps = {
  /** Fractions of the narration (from the first beat to the scene end) at which each row lands. Defaults: missing 0.22 ("four games in ten"), correct 0.62 ("won half"). */
  at?: { missing?: number; correct?: number };
};

/** Axis position in [0, 1]. */
export const winPos = (v: number): number => (v - WIN_AXIS.min) / (WIN_AXIS.max - WIN_AXIS.min);

export function frameState(p: WinMeterProps, t: number, beats: number[], dur: number) {
  const T = sceneTime(t, dur);
  const d = Number.isFinite(dur) ? Math.max(0, dur) : 1e6;
  const b0 = beatAt(beats, 0);
  const S = Math.max(1, Math.min(d, 1e6) - b0);
  const at = (f: number, len: number) => fit(b0 + f * S, len, d);
  const axis = easeOutCubic(progress(T, fit(0.05, 0.5, d), 0.5));
  const missingAt = at(p.at?.missing ?? 0.22, 0.5);
  const correctAt = at(p.at?.correct ?? 0.62, 0.5);
  const gapAt = fit(Math.max(missingAt, correctAt) + 0.6, 0.5, d);
  const rows = WIN_ROWS.map((r) => {
    const a = r.id === 'missing' ? missingAt : correctAt;
    return { ...r, pos: winPos(r.value), appear: progress(T, a, 0.2), pop: easeOutCubic(progress(T, a, 0.45)) };
  });
  return {
    axis,
    title: axis,
    rows,
    gap: { draw: easeOutCubic(progress(T, gapAt, 0.5)) },
    footnote: progress(T, fit(gapAt + 0.2, 0.4, d), 0.4),
  };
}

export type WinMeterState = ReturnType<typeof frameState>;
