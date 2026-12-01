// KitchenChess: the kitchen-table chess frame (script v0.4: rows 1-6, 8-9, 15-21, 34-35, 57-61). One picture
// for the whole video: the board on the kitchen table, the phone on the fruit bowl, the rulebook
// (notebook), the calculator (robot), the test (ghost boards), the path (warm glow), a rulebook
// mistake (rose patch). Each `mode` is one scene group; its steps fire on the narration beats.
//
// Pure and total: no Remotion or React, finite numbers at any t, progress fields in [0, 1],
// nothing of a step visible before its time, every step finished at t = dur.
import { clamp01, easeOutCubic, fit, progress, sceneTime } from './steps.ts';
import {
  GHOST_GAME,
  GHOST_HEIGHT,
  ILLEGAL,
  IMAGINE,
  IMAGINED,
  NEXT_MOVE,
  POS_CORNER,
  POS_MID,
  POS_START,
  QUEEN_ID,
  alongSquares,
  sq,
  type Kind,
  type Side,
} from './kitchenChess.ts';

export type KitchenMode =
  | 'hook'
  | 'illegal'
  | 'drift'
  | 'named'
  | 'next'
  | 'imagine'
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
  /**
   * handoff: start from the end of `named` (phone aside, imagined-board bubble, overlay, label) and
   * clear it in a first step. recipe-kitchen: start from the end of `recipe` (card over the dimmed
   * mid-game) and clear the card and the pieces before the hand sets up.
   */
  clear?: boolean;
  /** test: the rulebook starts on the table (end of `handoff`) and slides off as the ghosts come in. */
  noteOut?: boolean;
  /** recipe-kitchen: seconds the hand takes to set up all 32 pieces (default 3.6, clamped 1-20). */
  setupLen?: number;
  /**
   * hook: frame 0 already shows the chatbot's illegal moves (bishop through its pawn, the knight
   * back), each with a red ✕ and no words yet. illegal: start from that picture; the steps are
   * then only the two "illegal" labels (x1, x2), each with a pulse of its ✕.
   */
  tease?: boolean;
  /** calculator: start from the end of `rulebook` (big notebook, phone hidden) and shrink it back first. */
  fromBig?: boolean;
  /**
   * recipe-kitchen: a spreadsheet card on line 1 (row 60): the formula, the person's real messy
   * data (#VALUE!), then the three tidy rows it made up (✓); it leaves as line 2 starts.
   */
  sheet?: boolean;
  /** Avatar cameos, read by Video.tsx; ignored here. */
  cameos?: unknown;
};

/** One step: fired by narration line `line` (+ `offset` s), animating for `len` s. */
type StepDef = { key: string; line: number; offset: number; len: number };

const S = (key: string, line: number, offset: number, len: number): StepDef => ({ key, line, offset, len });

/** recipe-kitchen set-up length in seconds. */
export const setupLenOf = (p: KitchenChessProps): number =>
  typeof p.setupLen === 'number' && Number.isFinite(p.setupLen) ? Math.min(20, Math.max(1, p.setupLen)) : 3.6;

/** The steps of each mode, in order. The key names what the drawing reads. */
export const stepsOf = (p: KitchenChessProps): StepDef[] => {
  switch (p.mode) {
    case 'hook':
      return [S('take', 0, 0, 2.8)];
    case 'illegal':
      return p.tease
        ? [S('x1', 0, 1.8, 0.6), S('x2', 0, 3.1, 0.6)]
        : [S('slide', 0, 0.3, 1.5), S('x1', 0, 1.8, 0.5), S('knight', 0, 2.4, 0.8), S('x2', 0, 3.1, 0.5)];
    case 'drift':
      return [S('clear', 0, 0, 0.7), S('bubble', 0, 1.0, 1.0), S('drift', 0, 2.6, 2.4), S('overlay', 0, 4.6, 1.2)];
    case 'named':
      return [S('label', 0, 1.4, 0.8)];
    case 'next':
      return [S('arrow', 0, 0.6, 1.0), S('move', 0, 1.8, 0.9)];
    case 'imagine':
      return [S('hover', 0, 0, 1.0), S('mine', 0, 1.4, 1.3), S('reply', 0, 2.8, 1.3)];
    case 'fuzzy':
      return [S('push', 0, 0, 1.2), S('fuzz', 0, 0.9, 1.4)];
    case 'handoff':
      return p.clear
        ? [S('clear', 0, 0, 0.7), S('notebook', 0, 0.8, 1.0), S('robot', 0, 2.4, 0.8), S('arrows', 0, 3.0, 1.8)]
        : [S('notebook', 0, 0.3, 1.0), S('robot', 0, 2.0, 0.8), S('arrows', 0, 2.6, 1.8)];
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
      // fromBig: the notebook shrinks back only after the 0.6 s blend, so both scenes match during it
      return p.fromBig
        ? [S('shrink', 0, 0.45, 0.8), S('robot', 0, 1.0, 0.8), S('arrows', 0, 2.0, 2.4)]
        : [S('robot', 0, 0, 0.8), S('arrows', 0, 1.0, 2.4)];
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
    case 'recipe-kitchen': {
      const len = setupLenOf(p);
      const sheet = p.sheet ? [S('sheet', 0, 1.5, 0.6), S('real', 0, 4.0, 0.7), S('tidy', 0, 7.0, 0.7), S('sheetOut', 1, 0, 0.6)] : [];
      return p.clear
        ? [S('clear', 0, 0, 0.9), S('setup', 0, 1.0, len), ...sheet, S('glow', 1, 0.3, 1.8)]
        : [S('setup', 0, 0.2, len), ...sheet, S('glow', 1, 0.3, 1.8)];
    }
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
  /** Every piece drawn on (or, ghosts, above) the real board: u, v in board units, h in pixels. */
  pieces: PlacedPiece[];
  /** The cold open and chapter 1 extras (rows 2-4, 8-9); all 0 in other modes. */
  cold: ColdState;
  /** recipe-kitchen with `sheet`: the spreadsheet card (in/out), the real data, the tidy rows. */
  sheet: { card: number; real: number; tidy: number };
  /** calculator with `fromBig`: the notebook back from big to small (0 = big, as `rulebook` ends). */
  shrink: number;
};

export type PlacedPiece = { id: string; kind: Kind; side: Side; u: number; v: number; h: number; opacity: number; ghost: boolean };

export type ColdState = {
  /** The chatbot's chat bubble shows the move it just made (instead of "thinking"). */
  speak: number;
  /** The red ✕ marks: bishop through the pawn, the knight back from the dead. */
  crosses: [number, number];
  /** The word "illegal" beside each ✕ (0 while the hook teases the marks without words). */
  labels: [number, number];
  /** The chatbot's two illegal moves on the board: the bishop's slide and the knight's return. */
  slide: number;
  knight: number;
  /** The phone moved aside to make room for the imagined-board bubble (0 = at rest). */
  phoneSide: number;
  /** The bubble with the chatbot's imagined board. */
  bubble: number;
  /** The imagined pieces in the bubble, real squares → imagined ones as they drift. */
  imagined: PlacedPiece[];
  /** The imagined board laid on the real one: ghost pieces and glowing mismatched squares. */
  overlay: number;
  /** "world model" on the bubble board. */
  label: number;
  /** Row 8: the move arrow (drawn length and opacity) and the glow where the knight lands. */
  arrow: { draw: number; opacity: number };
  land: number;
};

/** Number of ticks the test piles up while it runs. */
export const TICKS = 24;
/** Seconds per ghost move while the test runs. */
export const GHOST_MOVE = 0.16;

const midPieces = (): PlacedPiece[] =>
  POS_MID.filter((pc) => pc.id !== QUEEN_ID).map((pc) => ({ id: pc.id, kind: pc.kind, side: pc.side, ...sq(pc.sq), h: 0, opacity: 1, ghost: false }));

/** The imagined board after `k` (0..1) of the drift: each listed piece moves in turn. */
export const imaginedBoard = (k: number): PlacedPiece[] => {
  const out = midPieces();
  const n = IMAGINED.length;
  IMAGINED.forEach((m, i) => {
    const e = easeOutCubic(clamp01(k * 1.6 - (i * 0.6) / (n - 1)));
    const to = sq(m.to);
    if (m.from === null) {
      out.push({ id: m.id, kind: m.kind, side: m.side, ...to, h: 0, opacity: e, ghost: false });
      return;
    }
    const pc = out.find((q) => q.id === m.id);
    const from = sq(m.from);
    if (pc) {
      pc.u = from.u + (to.u - from.u) * e;
      pc.v = from.v + (to.v - from.v) * e;
    }
  });
  return out;
};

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
              : p.mode === 'recipe-kitchen' && p.clear
                ? 0.6 * (1 - get('clear'))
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

  // --- the cold open extras ---------------------------------------------------------------------
  const clearK = p.clear && (p.mode === 'handoff' || p.mode === 'recipe-kitchen') ? get('clear') : 0;
  const fromNamed = p.mode === 'handoff' && p.clear ? 1 - clearK : 0;
  const teased = !!p.tease && (p.mode === 'hook' || p.mode === 'illegal');
  const slide = teased ? 1 : p.mode === 'illegal' ? get('slide') : p.mode === 'drift' ? 1 - get('clear') : 0;
  const knight = teased ? 1 : p.mode === 'illegal' ? get('knight') : p.mode === 'drift' ? 1 - get('clear') : 0;
  const cold: ColdState = {
    speak: p.mode === 'illegal' ? (teased ? get('x1') : get('slide')) : p.mode === 'drift' ? 1 - get('bubble') : 0,
    crosses: teased
      ? [1, 1]
      : p.mode === 'illegal'
        ? [get('x1'), get('x2')]
        : p.mode === 'drift'
          ? [1 - get('clear'), 1 - get('clear')]
          : [0, 0],
    labels: p.mode === 'illegal' ? [get('x1'), get('x2')] : p.mode === 'drift' ? [1 - get('clear'), 1 - get('clear')] : [0, 0],
    slide,
    knight,
    phoneSide: p.mode === 'drift' ? get('bubble') : p.mode === 'named' ? 1 : fromNamed,
    bubble: p.mode === 'drift' ? get('bubble') : p.mode === 'named' ? 1 : fromNamed,
    imagined: imaginedBoard(p.mode === 'drift' ? raw('drift') : p.mode === 'named' || fromNamed > 0 ? 1 : 0),
    overlay: p.mode === 'drift' ? get('overlay') : p.mode === 'named' ? 1 : fromNamed,
    label: p.mode === 'named' ? get('label') : fromNamed,
    arrow:
      p.mode === 'next'
        ? { draw: get('arrow'), opacity: 1 - 0.5 * get('move') }
        : p.mode === 'imagine'
          ? { draw: 1, opacity: 0.5 * (1 - get('hover')) }
          : { draw: 0, opacity: 0 },
    land: p.mode === 'next' ? get('move') : p.mode === 'imagine' ? 1 - get('hover') : 0,
  };

  // The hand in row 9 comes in and hovers over the piece it is thinking of moving.
  if (p.mode === 'imagine') hand = { opacity: clamp01(raw('hover') / 0.3), reach: get('hover'), lift: 0, grip: 0, carry: 0, placed: 0 };

  // --- the pieces ----------------------------------------------------------------------------------
  let pieces: PlacedPiece[];
  const toPlaced = (list: typeof POS_MID): PlacedPiece[] => list.map((pc) => ({ id: pc.id, kind: pc.kind, side: pc.side, ...sq(pc.sq), h: 0, opacity: 1, ghost: false }));
  if (p.mode === 'corner') pieces = toPlaced(POS_CORNER);
  else if (p.mode === 'recipe-kitchen') {
    const placed = Math.floor(hand.placed * POS_START.length);
    pieces = toPlaced(POS_START).map((pc, i) => ({ ...pc, opacity: i < placed ? 1 : 0 }));
    // from the recipe card: the mid-game lifts off the board before the set-up starts
    if (p.clear) pieces = [...midPieces().map((pc) => ({ ...pc, h: 40 * clearK, opacity: 1 - clearK })), ...pieces];
  } else {
    pieces = toPlaced(POS_MID).map((pc) => (pc.id === QUEEN_ID ? { ...pc, opacity: 1 - queenGone } : pc));
    if (p.mode !== 'hook') pieces = pieces.filter((pc) => pc.id !== QUEEN_ID);
    const set = (id: string, at: { u: number; v: number }, h = 0) => {
      const pc = pieces.find((q) => q.id === id);
      if (pc) Object.assign(pc, { u: at.u, v: at.v, h });
    };
    if (p.mode === 'illegal' || p.mode === 'drift' || teased) {
      // the chatbot's moves; in `drift` they are taken back first (the bishop slides home, the knight fades)
      set(ILLEGAL.bishop.id, alongSquares(ILLEGAL.bishop.path, slide));
      const kn = knight;
      if (kn > 0) {
        const at = sq(ILLEGAL.knight.sq);
        pieces.push({ id: ILLEGAL.knight.id, kind: ILLEGAL.knight.kind, side: ILLEGAL.knight.side, ...at, h: p.mode === 'illegal' ? 60 * (1 - kn) : 0, opacity: kn, ghost: false });
      }
    }
    if (p.mode === 'next') {
      const k = get('move');
      const a = sq(NEXT_MOVE.from);
      const b = sq(NEXT_MOVE.to);
      set(NEXT_MOVE.id, { u: a.u + (b.u - a.u) * k, v: a.v + (b.v - a.v) * k }, 70 * Math.sin(Math.PI * clamp01(raw('move'))));
    }
    if (p.mode === 'imagine') {
      set(NEXT_MOVE.id, sq(NEXT_MOVE.to));
      // the move considered and the reply, played as ghosts above the board
      const ghost = (m: { id: string; kind: Kind; side: Side; from: string; to: string }, k: number, o: number) => {
        if (o <= 0) return;
        const a = sq(m.from);
        const b = sq(m.to);
        const e = easeOutCubic(clamp01((k - 0.25) / 0.75));
        pieces.push({ id: `ghost-${m.id}`, kind: m.kind, side: m.side, u: a.u + (b.u - a.u) * e, v: a.v + (b.v - a.v) * e, h: GHOST_HEIGHT * clamp01(k / 0.25) + 50 * Math.sin(Math.PI * e), opacity: o, ghost: true });
      };
      const mine = raw('mine');
      const reply = raw('reply');
      ghost(IMAGINE.mine, mine, 0.55 * clamp01(mine / 0.2) * (1 - clamp01((reply - 0.75) / 0.25)));
      ghost(IMAGINE.reply, reply, 0.55 * clamp01(reply / 0.2));
    }
  }

  const sheetCard = p.mode === 'recipe-kitchen' && p.sheet ? get('sheet') * (1 - get('sheetOut')) : 0;
  const sheet = { card: sheetCard, real: sheetCard > 0 ? get('real') : 0, tidy: sheetCard > 0 ? get('tidy') : 0 };
  const shrink = p.mode === 'calculator' && p.fromBig ? get('shrink') : 1;

  return { mode: p.mode, step, lin, clock, dim, queenGone, hand, ghosts, stamp: { pop, tilt: Number.isFinite(tilt) ? tilt : 0 }, pieces, cold, sheet, shrink };
};
