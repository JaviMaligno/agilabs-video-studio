// KitchenChess: the kitchen-table chess frame (rows 1-19, 35-37, 59-64 of script.md). One picture
// for the whole video: the board on the kitchen table, the phone on the fruit bowl, the rulebook
// (notebook), the calculator (robot), the test (ghost boards), the path (warm glow), a rulebook
// mistake (rose patch). Each `mode` is one scene group; its steps fire on the narration beats.
//
// Pure and total: no Remotion or React, finite numbers at any t, progress fields in [0, 1],
// nothing of a step visible before its time, every step finished at t = dur.
import { clamp01, easeOutCubic, fit, progress, sceneTime } from './steps.ts';
import { GHOST_GAME } from './kitchenChess.ts';

export type KitchenMode =
  | 'hook'
  | 'fuzzy'
  | 'handoff'
  | 'lose'
  | 'title'
  | 'paper'
  | 'rulebook'
  | 'struck'
  | 'calculator'
  | 'split'
  | 'scoreboard'
  | 'question'
  | 'test'
  | 'passed'
  | 'shelf'
  | 'paths'
  | 'corner'
  | 'recipe'
  | 'recipe-kitchen';

export type KitchenChessProps = {
  mode: KitchenMode;
  /**
   * Index of the first step this scene plays; earlier steps are shown finished from t = 0. Lets one
   * mode be split over consecutive scenes (row 8 then row 9: `rulebook` then `rulebook, start: 4`).
   */
  start?: number;
  /** Explicit start times (scene seconds) of the played steps, in order (index 0 = step `start`). */
  at?: (number | undefined)[];
  /** Added to every step's narration-line index (a scene that opens with an extra line). */
  beatShift?: number;
  /** test: pair every ghost board with a twin (real rules / the rulebook), row 15. */
  pairs?: boolean;
  /** test: the stamp that lands at the end: none, "TEST PASSED", or "TEST PASSED · 100%". */
  stamp?: 'none' | 'passed' | 'passed100';
  /** passed: "TEST PASSED · 100%" instead of "TEST PASSED". */
  percent?: boolean;
  /** passed: add the wobble step (row 18). */
  wobble?: boolean;
  /** rulebook: add the "= world model" label step (row 9). Default true. */
  label?: boolean;
  /** Avatar cameos, read by Video.tsx; ignored here. */
  cameos?: unknown;
};

/** One step: fired by narration line `line` (+ `offset` s), animating for `len` s. */
type StepDef = { key: string; line: number; offset: number; len: number };

const S = (key: string, line: number, offset: number, len: number): StepDef => ({ key, line, offset, len });

/** The steps of each mode, in order. The key names what the drawing reads. */
export const stepsOf = (p: KitchenChessProps): StepDef[] => {
  switch (p.mode) {
    case 'hook':
      return [S('take', 0, 0, 2.8)];
    case 'fuzzy':
      return [S('push', 0, 0, 1.2), S('fuzz', 0, 0.9, 1.4)];
    case 'handoff':
      return [S('notebook', 0, 0.3, 1.0), S('robot', 0, 2.0, 0.8), S('arrows', 0, 2.6, 1.8)];
    case 'lose':
      return [S('glow', 0, 0, 1.4), S('rose', 0, 1.1, 0.5), S('tip', 0, 1.5, 0.9)];
    case 'title':
      return [S('title', 0, 0.2, 0.9)];
    case 'paper':
      return [S('chip', 0, 1.2, 0.7)];
    case 'rulebook': {
      const s = [S('notebook', 0, 0, 0.9), S('line1', 0, 1.3, 0.9), S('line2', 0, 2.3, 1.0), S('line3', 0, 3.4, 0.8)];
      return p.label === false ? s : [...s, S('label', 1, 0.4, 0.7)];
    }
    case 'struck':
      return [S('line4', 0, 0.2, 1.2), S('strike', 0, 1.6, 0.7)];
    case 'calculator':
      return [S('robot', 0, 0, 0.8), S('arrows', 0, 1.0, 2.4)];
    case 'split':
      return [S('left', 0, 0, 0.8), S('right', 0, 1.6, 0.8)];
    case 'scoreboard':
      return [S('cards', 0, 0.2, 0.8), S('play', 0, 1.6, 2.2), S('win', 0, 3.9, 0.7)];
    case 'question':
      return [S('pause', 0, 0, 0.6), S('mark', 0, 2.2, 0.8)];
    case 'test': {
      const s = [S('ghosts', 0, 0, 0.8), S('run', 0, 0.5, 4.0)];
      return (p.stamp ?? 'passed100') === 'none' ? s : [...s, S('stamp', 0, 4.6, 0.5)];
    }
    case 'passed':
      return p.wobble ? [S('stamp', 0, 0.2, 0.5), S('wobble', 1, 0.6, 2.0)] : [S('stamp', 0, 0.2, 0.5)];
    case 'shelf':
      return [S('game1', 0, 0.2, 0.6), S('game2', 0, 0.9, 0.6), S('game3', 0, 1.6, 0.6), S('ticks', 0, 2.6, 1.2)];
    case 'paths':
      return [S('scribble', 0, 0.3, 1.8), S('cross', 0, 2.1, 0.4), S('line', 0, 3.0, 2.2)];
    case 'corner':
      return [S('wall', 0, 0.3, 1.2), S('bounce', 1, 0.2, 2.4), S('glow', 2, 0.2, 1.6), S('twins', 2, 1.4, 1.0)];
    case 'recipe':
      return [S('card', 0, 0, 0.6), S('item1', 0, 0.2, 0.7), S('item2', 1, 0.2, 0.7), S('item3', 2, 0.2, 0.7)];
    case 'recipe-kitchen':
      return [S('setup', 0, 0.2, 3.6), S('glow', 1, 0.3, 1.8)];
    default:
      return [];
  }
};

/**
 * Raw start of each played step: `at[i]`, else its line's beat plus its offset, else (no such beat)
 * the previous step's start plus its offset (at least 0.8 s). Then fitted into the scene.
 */
export const stepStarts = (defs: StepDef[], first: number, beats: number[], at: (number | undefined)[], shift: number, dur: number): number[] => {
  const out: number[] = [];
  let prev: number | null = null;
  const base = defs[first]?.line ?? 0;
  for (let i = first; i < defs.length; i++) {
    const d = defs[i];
    const explicit = at[i - first];
    const beat = beats[d.line - base + shift];
    let raw: number;
    if (explicit !== undefined && Number.isFinite(explicit)) raw = explicit;
    else if (beat !== undefined && Number.isFinite(beat)) raw = beat + d.offset;
    else raw = prev === null ? d.offset : prev + Math.max(0.8, d.offset - (defs[i - 1]?.offset ?? 0));
    prev = raw;
    out.push(fit(raw, d.len, dur));
  }
  return out;
};

export type KitchenState = {
  mode: KitchenMode;
  /** Eased progress of every step by key (1 for steps before `start`). */
  step: Record<string, number>;
  /** Linear (uneased) progress by key, for motions with their own phases. */
  lin: Record<string, number>;
  /** Scene seconds clamped to [0, dur]: drives loops (thinking dots, drifting pieces, flicker). */
  clock: number;
  /** Darkening over the kitchen for card-like modes (0..1). */
  dim: number;
  /** The queen is off the board (0 = on it, 1 = gone). */
  queenGone: number;
  hand: { opacity: number; reach: number; lift: number; grip: number; carry: number; placed: number };
  /** Ghost boards: the current move of each quick game and how many ticks have piled up. */
  ghosts: { appear: number; move: number; game: number; ticks: number };
  /** Stamp: pop-in and wobble angle (degrees). */
  stamp: { pop: number; tilt: number };
};

/** Number of ticks the test piles up while it runs. */
export const TICKS = 24;
/** Seconds per ghost move while the test runs. */
export const GHOST_MOVE = 0.16;

export const frameState = (p: KitchenChessProps, t: number, beats: number[], dur: number): KitchenState => {
  const defs = stepsOf(p);
  const first = Math.max(0, Math.min(defs.length, Math.floor(Number.isFinite(p.start ?? 0) ? (p.start ?? 0) : 0)));
  const shift = Number.isFinite(p.beatShift ?? 0) ? Math.floor(p.beatShift ?? 0) : 0;
  const starts = stepStarts(defs, first, beats ?? [], p.at ?? [], shift, dur);
  const T = sceneTime(t, dur);
  const step: Record<string, number> = {};
  const lin: Record<string, number> = {};
  defs.forEach((d, i) => {
    const l = i < first ? 1 : progress(T, starts[i - first], d.len);
    lin[d.key] = l;
    step[d.key] = easeOutCubic(l);
  });
  const get = (k: string) => step[k] ?? 0;
  const raw = (k: string) => lin[k] ?? 0;
  const clock = Number.isFinite(t) ? Math.max(0, Number.isFinite(dur) ? Math.min(t, dur) : t) : 0;

  // The hand: the cold open takes the queen; the closing scene sets up a long game.
  let hand = { opacity: 0, reach: 0, lift: 0, grip: 0, carry: 0, placed: 0 };
  let queenGone = p.mode === 'hook' ? 0 : 1;
  if (p.mode === 'hook') {
    const k = raw('take');
    // Frame 0 already shows the hand coming in (the thumbnail asks the question).
    const reach = 0.62 + 0.38 * easeOutCubic(k / 0.45);
    const grip = clamp01((k - 0.45) / 0.08) > 0 ? 1 : 0;
    const lift = easeOutCubic((k - 0.55) / 0.45);
    queenGone = grip;
    hand = { opacity: 1 - clamp01((k - 0.9) / 0.1), reach: clamp01(reach), lift, grip, carry: grip, placed: 0 };
  } else if (p.mode === 'recipe-kitchen') {
    const k = raw('setup');
    hand = {
      opacity: clamp01(k / 0.06) * (1 - clamp01((k - 0.92) / 0.08)),
      reach: 1,
      lift: 0,
      grip: 1,
      carry: k > 0 && k < 0.95 ? 1 : 0,
      placed: clamp01(k / 0.92),
    };
  }

  const dim =
    p.mode === 'title'
      ? 0.62 * get('title')
      : p.mode === 'paper'
        ? 0.5
        : p.mode === 'scoreboard'
          ? 0.75 * get('cards')
          : p.mode === 'shelf'
            ? 0.55
            : p.mode === 'recipe'
              ? 0.6 * get('card')
              : 0;

  // The test: quick random games on the ghost boards; ticks pile up as games finish.
  const runSec = p.mode === 'test' ? raw('run') * (defs.find((d) => d.key === 'run')?.len ?? 0) : p.mode === 'passed' ? 4 : 0;
  const moves = Math.floor(runSec / GHOST_MOVE);
  const ghosts = {
    appear: p.mode === 'test' ? get('ghosts') : p.mode === 'passed' ? 1 : 0,
    move: moves % GHOST_GAME,
    game: Math.floor(moves / GHOST_GAME),
    ticks: p.mode === 'test' ? Math.round(TICKS * raw('run')) : p.mode === 'passed' ? TICKS : 0,
  };

  const pop = p.mode === 'test' || p.mode === 'passed' ? (step.stamp ?? 0) : 0;
  const w = get('wobble');
  // The tick on the stamp rocks, settling crooked: the pass no longer settles the question.
  const tilt = w > 0 ? Math.sin(clock * 9) * 7 * (1 - 0.6 * w) + 10 * w : 0;

  return { mode: p.mode, step, lin, clock, dim, queenGone, hand, ghosts, stamp: { pop, tilt: Number.isFinite(tilt) ? tilt : 0 } };
};
