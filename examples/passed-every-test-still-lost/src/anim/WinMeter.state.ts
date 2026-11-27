// Pure state of WinMeter (row 31 of script v0.4): games won on a 0.35-0.55 axis, two rows, a dot each, value
// written exactly as the article does ("0.495", "0.404"). The dots pop in at their place: no number
// on screen is ever interpolated. A bracket marks the gap, then the footnote.
// Panel A of the article: fair baseline vs the hand-written rule-blind stand-in, draws count as half.
// No Remotion or React here.
import { beatAt, easeOutCubic, fit, progress, sceneTime } from './steps.ts';

export type WinRow = { id: 'correct' | 'missing'; label: string; value: number; text: string };

export const WIN_ROWS: readonly WinRow[] = [
  { id: 'correct', label: 'correct rulebook', value: 0.495, text: '0.495' },
  { id: 'missing', label: 'missing one rule (hand-written)', value: 0.404, text: '0.404' },
];
export const WIN_AXIS = { min: 0.35, max: 0.55, ticks: [0.35, 0.4, 0.45, 0.5, 0.55] } as const;
export const WIN_FOOTNOTE = 'same calculator, same budget · AI-written version lost by more';
export const WIN_TITLE = 'games won';

/** Words of the footnote, for its reading time (3.5 words/s). */
export const WIN_FOOTNOTE_WORDS = 10;
const READ_WPS = 3.5;

export type WinMeterProps = {
  /**
   * When each row lands. An object: fractions of the narration (first beat to scene end); defaults
   * correct 0.22 ("Out of every hundred games"), missing 0.4 ("nine fewer"). An array (from
   * `atMarks`): scene seconds [missing, correct, footnote], each optional.
   */
  at?: { missing?: number; correct?: number } | (number | undefined)[];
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
  const arr = Array.isArray(p.at) ? p.at : null;
  const obj = !arr && p.at && typeof p.at === 'object' ? (p.at as { missing?: number; correct?: number }) : {};
  const sec = (i: number, frac: number) => {
    const v = arr?.[i];
    return v !== undefined && Number.isFinite(v) ? fit(v, 0.5, d) : at(frac, 0.5);
  };
  const missingAt = sec(0, obj.missing ?? 0.4);
  const correctAt = sec(1, obj.correct ?? 0.22);
  const gapAt = fit(Math.max(missingAt, correctAt) + 0.6, 0.5, d);
  const fnMark = arr?.[2];
  const fnWanted = fnMark !== undefined && Number.isFinite(fnMark) ? fnMark : gapAt + 0.2;
  // The footnote is in and readable before the scene ends.
  const fnAt = fit(Math.max(0, Math.min(fnWanted, d - WIN_FOOTNOTE_WORDS / READ_WPS - 0.4)), 0.4, d);
  const rows = WIN_ROWS.map((r) => {
    const a = r.id === 'missing' ? missingAt : correctAt;
    return { ...r, pos: winPos(r.value), appear: progress(T, a, 0.2), pop: easeOutCubic(progress(T, a, 0.45)) };
  });
  return {
    axis,
    title: axis,
    rows,
    gap: { draw: easeOutCubic(progress(T, gapAt, 0.5)) },
    footnote: progress(T, fnAt, 0.4),
  };
}

export type WinMeterState = ReturnType<typeof frameState>;
