// Pure state of DrawsByLevel (rows 22-24, chapter 4 "The rule quick tests don't see"): the share of
// games between people that end in a draw, by player level. A horizontal axis of player level,
// five bars growing step by step from beginners to 2600-rated players.
//
// Numbers: only the top bar carries one, "~60% draws" (lichess analysis by jk_182: "2600 players
// draw around 60% of games"). The beginners bar is drawn small and labelled "few draws", with no
// percentage; the three bars in between are illustrative steps with no label at all.
//
// Modes, one per row, each starting from the previous one's end state so the cuts are seamless:
//   'beginners' (row 22): a quick game on a small board inset collapses to a blunder ✕, and the
//                         beginners bar rises. at = [game, bar, blunder].
//   'climb'     (row 23): the inset leaves; the middle bars step up, the 2600 bar rises with its
//                         label, then the dashed "half of all games" line. at = [climb, top, half].
//   'rule'      (row 24): the rulebook comes in and gets the line "game ends with no winner → …";
//                         the beginners end dims; the line lights gold and a glow joins it to the
//                         strong-players end only. at = [write, dim, light].
// `at` entries are scene seconds (from `atMarks` in the timeline); missing ones default to a
// fraction of the narration (first beat to scene end).
// No Remotion or React here.
import { beatAt, easeOutCubic, fit, progress, sceneTime } from './steps.ts';

export const MODES = ['beginners', 'climb', 'rule'] as const;
export type DrawsMode = (typeof MODES)[number];

export type DrawsByLevelProps = {
  mode?: DrawsMode;
  /** Scene seconds of the mode's three steps (see the header); undefined entries use defaults. */
  at?: (number | undefined)[];
};

/**
 * The bars, weakest to strongest. `share` is the bar height as a share of games. Only the top one
 * is a measured value (~0.6); the beginners bar is "few", the middle ones illustrative steps.
 */
export const BARS = [
  { id: 'beginners', share: 0.07 },
  { id: 'step1', share: 0.16 },
  { id: 'step2', share: 0.28 },
  { id: 'step3', share: 0.43 },
  { id: 'top', share: 0.6 },
] as const;

/** Bars lit by the "no winner" rule (the strong-players end) and dimmed by it (the beginners end). */
export const STRONG = [3, 4] as const;
export const WEAK = [0, 1] as const;

/** Default step times as fractions of the narration, per mode. */
const DEFAULTS: Record<DrawsMode, [number, number, number]> = {
  beginners: [0, 0.4, 0.82],
  climb: [0.06, 0.55, 0.84],
  rule: [0.04, 0.45, 0.76],
};

/** Moves of the quick game on the inset (the third one is the blunder). */
export const INSET_MOVES = 3;
const MOVE_GAP = 0.45;
const MOVE_LEN = 0.35;

const modeOf = (m: unknown): DrawsMode => (MODES.includes(m as DrawsMode) ? (m as DrawsMode) : 'beginners');

export function frameState(p: DrawsByLevelProps, t: number, beats: number[], dur: number) {
  const mode = modeOf(p.mode);
  const T = sceneTime(t, dur);
  const d = Number.isFinite(dur) ? Math.max(0, dur) : 1e6;
  const b0 = beatAt(beats, 0);
  const S = Math.max(1, Math.min(d, 1e6) - b0);
  const step = (i: number, len: number) => {
    const a = p.at?.[i];
    const raw = a !== undefined && Number.isFinite(a) ? a : b0 + DEFAULTS[mode][i] * S;
    return fit(raw, len, d);
  };
  const ease = (start: number, len: number) => easeOutCubic(progress(T, start, len));
  const done = 1;

  // --- frame: title and axis --------------------------------------------------------------------
  const frame = mode === 'beginners' ? ease(fit(b0, 0.5, d), 0.5) : done;

  // --- the quick game on the inset (row 22), gone in row 23 ---------------------------------------
  let inset = { show: 0, moves: [0, 0, 0], blunder: 0, collapse: 0 };
  if (mode === 'beginners') {
    const g = step(0, 0.4);
    const blunderAt = Math.max(step(2, 0.4), fit(g + (INSET_MOVES - 1) * MOVE_GAP + MOVE_LEN, 0.4, d));
    inset = {
      show: ease(g, 0.4),
      moves: Array.from({ length: INSET_MOVES }, (_, i) => ease(fit(g + 0.3 + i * MOVE_GAP, MOVE_LEN, Math.min(d, blunderAt)), MOVE_LEN)),
      blunder: ease(blunderAt, 0.4),
      collapse: ease(fit(blunderAt + 0.5, 0.6, d), 0.6),
    };
  } else if (mode === 'climb') {
    const out = 1 - ease(0, 0.6);
    inset = { show: out, moves: [1, 1, 1], blunder: out, collapse: 1 };
  }

  // --- bars ---------------------------------------------------------------------------------------
  const grow: number[] = BARS.map(() => 0);
  const label = { beginners: 0, top: 0 };
  let half = 0;
  if (mode === 'beginners') {
    const a = step(1, 0.7);
    grow[0] = ease(a, 0.7);
    label.beginners = progress(T, fit(a + 0.3, 0.4, d), 0.4);
  } else {
    grow[0] = done;
    label.beginners = done;
  }
  if (mode === 'climb') {
    const c = step(0, 0.6);
    const top = Math.max(step(1, 0.8), fit(c + 3 * 0.55, 0.8, d));
    for (let i = 1; i <= 3; i++) grow[i] = ease(fit(c + (i - 1) * 0.55, 0.6, top), 0.6);
    grow[4] = ease(top, 0.8);
    label.top = progress(T, fit(top + 0.4, 0.4, d), 0.4);
    half = ease(Math.max(step(2, 0.5), fit(top + 0.4, 0.5, d)), 0.5);
  } else if (mode === 'rule') {
    for (let i = 1; i < BARS.length; i++) grow[i] = done;
    label.top = done;
    half = done;
  }

  // --- the rulebook and the "no winner" line (row 24) ---------------------------------------------
  let rule = { notebook: 0, write: 0, dim: 0, light: 0, link: 0 };
  if (mode === 'rule') {
    const w = step(0, 0.5);
    const dimAt = Math.max(step(1, 0.5), fit(w + 0.5, 0.5, d));
    const lightAt = Math.max(step(2, 0.6), fit(dimAt + 0.3, 0.6, d));
    rule = {
      notebook: ease(w, 0.5),
      write: progress(T, fit(w + 0.35, 1.1, d), 1.1),
      dim: ease(dimAt, 0.5),
      light: ease(lightAt, 0.6),
      link: ease(fit(lightAt + 0.2, 0.6, d), 0.6),
    };
  }

  return {
    mode,
    frame,
    inset,
    bars: BARS.map((b, i) => ({ id: b.id, share: b.share, grow: grow[i] })),
    label,
    half,
    rule,
  };
}

export type DrawsByLevelState = ReturnType<typeof frameState>;
