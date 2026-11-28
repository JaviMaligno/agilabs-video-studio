// ChessReel frame state: pure (no Remotion or React), tested in test/chess-reel.test.ts.
//
// One picture for the whole reel: the kitchen table of the long video, the board and the phone on
// the fruit bowl. Each scene is a `mode`; it opens on the previous scene's layout (`from`) and
// eases into its own over ENTER seconds, so consecutive scenes cross-fade into one continuous
// picture (Video.tsx blends scenes of the same component). Within a scene, step i starts at
// `at[i]` (a word mark resolved in timeline.ts) or the scene's beat i, and lasts its own length.
import { clamp01, easeOutCubic, progress, sceneTime, stepTimes } from './steps.ts';
import { ILLEGAL, LEGAL, POS_MID, alongSquares, sq, type Kind, type Side } from './chessGeo.ts';

export type Mode =
  | 'cold'
  | 'illegal'
  | 'seats'
  | 'deepblue'
  | 'alphazero'
  | 'alone'
  | 'read'
  | 'blurry'
  | 'fix'
  | 'rules'
  | 'lookahead'
  | 'small'
  | 'match'
  | 'tally'
  | 'close';

export const MODES: Mode[] = ['cold', 'illegal', 'seats', 'deepblue', 'alphazero', 'alone', 'read', 'blurry', 'fix', 'rules', 'lookahead', 'small', 'match', 'tally', 'close'];

export type ChessReelProps = {
  mode: Mode;
  /** The previous scene's mode: this scene starts in its layout. Default: its own layout. */
  from?: Mode;
  /** Step start times (scene seconds), from `atMarks` in timeline.ts. */
  at?: (number | undefined)[];
  /** Marks this scene as the continuation of the previous picture (Video.tsx cross-fades). */
  blend?: boolean;
  /** The next scene dissolves in: everything but the table fades out over the scene's last moments, before the next picture fades in (no double exposure). */
  fadeOut?: boolean;
};

/** Stagger at a dissolve: the outgoing picture is gone by FADE_OUT_END before its end, the incoming one fades in from FADE_IN_START. */
export const FADE_OUT_START = 0.65;
export const FADE_OUT_END = 0.3;
export const FADE_IN_START = 0.25;
export const FADE_IN_END = 0.6;

/** Where everything sits, frame pixels (1080x1920). Every field is interpolated between layouts. */
export type Pose = {
  /** Board centre and scale; board and piece opacity. */
  bx: number;
  by: number;
  bs: number;
  boardO: number;
  /** Phone on the fruit bowl (top-left corner, width). */
  phX: number;
  phY: number;
  phW: number;
  phO: number;
  /** Deep Blue: the real photo (framed card, 3:4 portrait) where the drawn cabinet stood. */
  cabX: number;
  cabY: number;
  cabW: number;
  cabO: number;
  /** AlphaZero and its mirror copy: centre of the pair, top, width of each, distance between centres. */
  robCx: number;
  robY: number;
  robW: number;
  robGap: number;
  robO: number;
  /** The sheet of rules (paper), and the calculator robot. */
  shX: number;
  shY: number;
  shW: number;
  shO: number;
  caX: number;
  caY: number;
  caW: number;
  caO: number;
  /** The hand and sleeve of the person at home. */
  handO: number;
  /** Spotlights under the three seats: cabinet, robots, phone. */
  lit0: number;
  lit1: number;
  lit2: number;
  /** Tic-tac-toe grid and Connect Four rack. */
  gridO: number;
  /** Small phone and big phone (standalone). */
  spX: number;
  spY: number;
  spW: number;
  spO: number;
  bpX: number;
  bpY: number;
  bpW: number;
  bpO: number;
};

const BASE: Pose = {
  bx: 540,
  by: 880,
  bs: 1,
  boardO: 1,
  phX: 700,
  phY: 250,
  phW: 300,
  phO: 1,
  cabX: 70,
  cabY: 330,
  cabW: 270,
  cabO: 0,
  robCx: 540,
  robY: 470,
  robW: 120,
  robGap: 130,
  robO: 0,
  shX: 130,
  shY: 340,
  shW: 280,
  shO: 0,
  caX: 430,
  caY: 560,
  caW: 190,
  caO: 0,
  handO: 0,
  lit0: 0,
  lit1: 0,
  lit2: 0,
  gridO: 0,
  spX: 190,
  spY: 470,
  spW: 150,
  spO: 0,
  bpX: 620,
  bpY: 340,
  bpW: 320,
  bpO: 0,
};

const SEATS: Partial<Pose> = { bx: 540, by: 1010, bs: 0.62, cabO: 1, robO: 1, phX: 730, phY: 390, phW: 290, lit0: 1, lit1: 1, lit2: 1 };
const FIX: Partial<Pose> = { bx: 540, by: 1060, bs: 0.58, phX: 650, phY: 360, phW: 340, shO: 1, caO: 1, lit2: 1 };
const MATCH: Partial<Pose> = { boardO: 0, bx: 540, by: 1000, bs: 0.5, phO: 0, shX: 50, shY: 580, shW: 120, shO: 1, caX: 345, caY: 610, caW: 120, caO: 1, spO: 1, bpO: 1 };

/** Where Deep Blue's photo goes in row 4 once the move tree comes in. */
export const DB_LEFT = { cabX: 60, cabY: 300, cabW: 320 };

export const POSES: Record<Mode, Pose> = {
  cold: { ...BASE, by: 845, bs: 0.95, handO: 1 },
  illegal: { ...BASE, by: 845, bs: 0.95, handO: 1 },
  seats: { ...BASE, ...SEATS },
  // Deep Blue's photo opens big and centred; it slides to DB_LEFT when the tree comes in (step 'slide').
  deepblue: { ...BASE, ...SEATS, cabX: 330, cabY: 300, cabW: 420, robO: 0, phO: 0, bx: 680, by: 1110, bs: 0.46, lit1: 0.15, lit2: 0.15 },
  alphazero: { ...BASE, ...SEATS, cabO: 0, phO: 0, robCx: 540, robY: 420, robW: 190, robGap: 560, bx: 540, by: 530, bs: 0.36, lit0: 0, lit2: 0 },
  alone: { ...BASE, phX: 330, phY: 320, phW: 420, bx: 540, by: 1050, bs: 0.6, lit2: 1 },
  read: { ...BASE, phX: 330, phY: 320, phW: 420, bx: 540, by: 1050, bs: 0.6, lit2: 1 },
  blurry: { ...BASE, phX: 60, phY: 850, phW: 300, bx: 660, by: 1110, bs: 0.44, lit2: 1 },
  fix: { ...BASE, ...FIX },
  rules: { ...BASE, ...FIX, shX: 90, shY: 300, shW: 360, caX: 470, caY: 610, caW: 160 },
  lookahead: { ...BASE, bx: 560, by: 975, bs: 0.78, phX: 770, phY: 280, phW: 230, shX: 320, shY: 290, shW: 150, shO: 1, caX: 60, caY: 500, caW: 210, caO: 1 },
  small: { ...BASE, boardO: 0, bx: 540, by: 980, bs: 0.5, phX: 640, phY: 300, phW: 300, shX: 110, shY: 300, shW: 180, shO: 1, caX: 320, caY: 400, caW: 170, caO: 1, gridO: 1 },
  match: { ...BASE, ...MATCH },
  tally: { ...BASE, ...MATCH },
  close: { ...BASE, ...SEATS, robCx: 490, phX: 700, phY: 400, phW: 270, shX: 860, shY: 684, shW: 140, shO: 1, caX: 640, caY: 640, caW: 95, caO: 1 },
};

/** Steps of each mode, in order: name and length in seconds. */
/** `chain`: without its own mark, the step starts when the previous one ends (not 0.6 s after it starts). */
export const STEPS: Record<Mode, { name: string; len: number; chain?: boolean }[]> = {
  // Kasparov's photo pops in on "champion" (never on frame 0) and leaves early in row 2.
  cold: [{ name: 'kas', len: 0.45 }],
  // Then the real chat (Mistral Small 4) slides in as a phone screen, zooms onto its "Kd7" and
  // gets the red stamp.
  illegal: [
    { name: 'jump', len: 0.6 },
    { name: 'cross', len: 0.45, chain: true },
    { name: 'kasOut', len: 0.5 },
    { name: 'chat', len: 0.6 },
    { name: 'chatZoom', len: 0.8 },
    { name: 'stamp', len: 0.45, chain: true },
  ],
  seats: [
    { name: 'seat0', len: 0.45 },
    { name: 'seat1', len: 0.45 },
    { name: 'seat2', len: 0.45 },
    { name: 'q', len: 0.4 },
  ],
  deepblue: [
    { name: 'label', len: 0.5 },
    { name: 'rules', len: 0.8 },
    { name: 'tree', len: 2.2 },
    { name: 'stat', len: 0.5 },
    { name: 'slide', len: 0.7 },
  ],
  // self: the robots play and the paper's Elo chart (Silver et al. 2017, Fig. 1) comes in;
  // clock: the "≈4 hours" marker where AlphaZero's line meets Stockfish's; stock: the crown sits
  // on Stockfish's line; crown: AlphaZero takes it.
  alphazero: [
    { name: 'label', len: 0.5 },
    { name: 'rules', len: 0.6 },
    { name: 'self', len: 0.6 },
    { name: 'clock', len: 0.6 },
    { name: 'stock', len: 0.5 },
    { name: 'crown', len: 0.9 },
  ],
  alone: [{ name: 'spot', len: 0.6 }],
  read: [
    { name: 'pour', len: 2.6 },
    { name: 'never', len: 0.6 },
  ],
  // think: the board the chatbot drew in the real chat ("what it thinks"); truth: the real
  // position ("the real board"); ring: its own bishop on b7 on the real board; cross: the pawn it
  // drew on that same square.
  // slide: a ghost bishop glides c8-b7-a6 on its drawn board, straight through the pawn it drew on b7.
  blurry: [
    { name: 'think', len: 0.6 },
    { name: 'truth', len: 0.6 },
    { name: 'ring', len: 0.6 },
    { name: 'slide', len: 0.6 },
    { name: 'cross', len: 0.45 },
  ],
  fix: [
    { name: 'sheet', len: 0.8 },
    { name: 'calc', len: 0.8 },
  ],
  // paper: the first page of DeepMind's paper (title, authors, "Google DeepMind"); zoom: onto the
  // abstract's "frequent illegal moves"; hl: the highlight sweeps it; leave: the page goes and the
  // sheet of rules fills (with a tiny "arXiv 2510.04542" left under it).
  // clear: the sheet and the calculator step aside before the page comes in; hold: the title block
  // is read; back: they return once the page has gone.
  rules: [
    { name: 'clear', len: 0.6 },
    { name: 'paper', len: 0.6 },
    { name: 'hold', len: 0.3, chain: true },
    { name: 'zoom', len: 0.8, chain: true },
    { name: 'hl', len: 0.6, chain: true },
    { name: 'leave', len: 0.5 },
    { name: 'back', len: 0.6, chain: true },
    { name: 'write', len: 0.6 },
    { name: 'l1', len: 0.45 },
    { name: 'l2', len: 0.45 },
    { name: 'l3', len: 0.45 },
  ],
  lookahead: [
    { name: 'tree', len: 2.0 },
    { name: 'cab', len: 0.6 },
  ],
  small: [
    { name: 'shrink', len: 0.9 },
    { name: 'ttt', len: 0.6 },
    { name: 'c4', len: 0.6 },
    { name: 'play', len: 2.4, chain: true },
  ],
  match: [
    { name: 'phones', len: 0.7 },
    { name: 'big', len: 0.6 },
    { name: 'games', len: 3.2 },
    { name: 'crown', len: 0.7, chain: true },
  ],
  tally: [
    { name: 'label', len: 0.5 },
    { name: 'small', len: 0.5 },
    { name: 'big', len: 1.4 },
    { name: 'num', len: 0.5 },
  ],
  close: [
    { name: 'sheet', len: 0.6 },
    { name: 'calc', len: 0.6 },
    { name: 'lit', len: 0.6 },
    { name: 'move', len: 0.9 },
  ],
};

/** Modes whose outgoing things leave with the cross-fade instead of easing out with the layout. */
export const CUT_OUT: Mode[] = ['alphazero', 'alone', 'close'];
export const OPACITY: (keyof Pose)[] = ['boardO', 'phO', 'cabO', 'robO', 'shO', 'caO', 'handO', 'gridO', 'spO', 'bpO'];

/**
 * Scenes that dissolve: the incoming picture is already in its own layout while the outgoing one
 * fades away underneath, so the stage never stops on a lone small board between two pictures.
 */
export const DISSOLVE: Mode[] = ['alphazero', 'alone', 'close'];

/** Seconds a scene takes to ease from the previous layout into its own. */
export const ENTER = 0.9;
/**
 * The layout change waits until the cross-fade between scenes is over (SCENE_TRANSITION, 18 frames
 * at 30 fps): while the new scene fades in on top it must look exactly like the old one's last
 * frame, or both pictures show at once.
 */
export const ENTER_LEAD = 0.6;

const easeInOut = (p: number): number => {
  const x = clamp01(p);
  return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
};

export const lerpPose = (a: Pose, b: Pose, k: number): Pose => {
  const out = { ...a };
  for (const key of Object.keys(a) as (keyof Pose)[]) out[key] = a[key] + (b[key] - a[key]) * k;
  return out;
};

export type PlacedPiece = { id: string; kind: Kind; side: Side; u: number; v: number; h: number; opacity: number };

export type ChessReelState = {
  mode: Mode;
  /** Seconds since the scene started, never negative (drives loops: shaking, spinning). */
  clock: number;
  /** Progress of the layout change from `from` to `mode`, 0..1. */
  enter: number;
  pose: Pose;
  /** Progress of each step of the mode, 0..1. */
  step: Record<string, number>;
  pieces: PlacedPiece[];
  /** Red crosses: the bishop through its pawn (b7), the knight's jump (e4). */
  crossB: number;
  crossN: number;
  /** How hard the hand shakes with laughter, 0..1. */
  laugh: number;
  /** Opacity of everything but the table (staggered dissolves), 0..1. */
  sceneO: number;
  /** The real images, 0..1 each (see REAL in ChessReel.tsx for the files and credits). */
  real: RealState;
};

export type RealState = {
  /** Garry Kasparov's photo card next to the board (row 1 from "champion", gone early in row 2). */
  kas: number;
  /** Row 2: the real chat on a phone screen, its zoom onto "Kd7", the red stamp (all leave as row 3 comes in). */
  chat: number;
  chatZoom: number;
  stamp: number;
  /** Row 8: "what it thinks" (the board it drew), "the real board", the ring on b7, the cross on its pawn. */
  think: number;
  truth: number;
  ringB7: number;
  crossB7: number;
  /** Row 8: the ghost bishop's slide along c8-b7-a6 on its drawn board, 0..1. */
  ghost: number;
  /** AlphaZero's Elo chart card, its "≈4 hours" marker, and Stockfish's line lit under the crown. */
  chart: number;
  hours: number;
  stockLine: number;
  /** DeepMind's first page: in (0..1, back to 0 once it has left), leaving (slides off), zoom from the title block to the abstract, highlight, then the small arXiv label. */
  paper: number;
  paperOut: number;
  zoom: number;
  hl: number;
  arxiv: number;
};

/** Earliest second Kasparov's card may appear in the cold open: frame 0 stays the illegal move. */
export const KAS_EARLIEST = 1;

/** The bishop's slide in the cold open: already on the pawn at frame 0, at a6 by ~1.1 s. */
export const coldSlide = (t: number): number => clamp01(0.5 + Math.max(0, t) / 2.2);

export function frameState(p: ChessReelProps, t: number, beats: number[], dur: number): ChessReelState {
  const mode: Mode = MODES.includes(p.mode) ? p.mode : 'cold';
  const from: Mode = p.from && MODES.includes(p.from) ? p.from : mode;
  const T = sceneTime(t, dur);
  const clock = Math.max(0, Number.isFinite(t) ? Math.min(t, Number.isFinite(dur) ? Math.max(dur, 0) + 5 : t) : 0);

  const steps = STEPS[mode];
  const starts = stepTimes(
    steps.length,
    beats,
    steps.map((_, i) => p.at?.[i]),
    0,
    dur,
  );
  // A chained step without its own mark starts when the previous one ends (narration beats ignored).
  for (let i = 1; i < steps.length; i++) {
    if (steps[i].chain && p.at?.[i] === undefined) starts[i] = starts[i - 1] + steps[i - 1].len;
  }
  for (let i = 0; i < steps.length; i++) starts[i] = Math.min(starts[i], Number.isFinite(dur) ? Math.max(0, dur - steps[i].len) : starts[i]);
  // Kasparov's card never shows on frame 0 (not even in a very short scene): without a mark it
  // comes late in the cold open.
  if (mode === 'cold') {
    const a = p.at?.[0];
    starts[0] = Math.max(KAS_EARLIEST, a !== undefined && Number.isFinite(a) ? a : (Number.isFinite(dur) ? dur : 3) - 1.2);
  }
  const step: Record<string, number> = {};
  // Row 8's comparison waits until the layout change is over (the phone crosses the stage first).
  if (mode === 'blurry' && from !== mode) starts[0] = Math.max(starts[0], Math.min(ENTER_LEAD + ENTER, Number.isFinite(dur) ? Math.max(0, dur - steps[0].len) : ENTER_LEAD + ENTER));
  steps.forEach((st, i) => {
    step[st.name] = progress(T, starts[i], st.len);
  });

  const enter = from === mode || DISSOLVE.includes(mode) ? 1 : easeInOut(progress(T, Math.min(ENTER_LEAD, Math.max(0, (Number.isFinite(dur) ? dur : ENTER_LEAD + ENTER) - ENTER)), Math.min(ENTER, Number.isFinite(dur) && dur > 0 ? dur : ENTER)));
  const pose = lerpPose(POSES[from], POSES[mode], enter);
  // In these scenes what leaves is gone from the incoming picture at once, so it fades out with the
  // cross-fade (the outgoing scene underneath) instead of lingering half-transparent over what
  // arrives: Deep Blue's cabinet under AlphaZero, the robots under the phone, the match phones.
  if (CUT_OUT.includes(mode)) {
    for (const key of OPACITY) if (POSES[mode][key] < POSES[from][key]) pose[key] = POSES[mode][key];
  }
  // Things that arrive on a word, not with the layout change.
  if (mode === 'seats') {
    pose.lit0 = step.seat0;
    pose.lit1 = step.seat1;
    pose.lit2 = step.seat2;
  }
  if (mode === 'fix') {
    pose.shO = easeOutCubic(step.sheet);
    pose.caO = easeOutCubic(step.calc);
  }
  if (mode === 'small') pose.boardO = 1 - step.shrink;
  if (mode === 'deepblue') {
    const k = easeInOut(step.slide);
    pose.cabX = pose.cabX + (DB_LEFT.cabX - pose.cabX) * k;
    pose.cabY = pose.cabY + (DB_LEFT.cabY - pose.cabY) * k;
    pose.cabW = pose.cabW + (DB_LEFT.cabW - pose.cabW) * k;
  }
  if (mode === 'rules') {
    // they stay on the table, dimmed, while the page is up (it lies on top of them)
    const away = easeOutCubic(step.clear) * (1 - easeOutCubic(step.back));
    pose.shO = pose.shO * (1 - 0.7 * away);
    pose.caO = pose.caO * (1 - 0.7 * away);
  }
  if (mode === 'match') {
    pose.spO = Math.min(pose.spO, step.phones);
    pose.bpO = Math.min(pose.bpO, step.big);
  }

  // --- pieces ------------------------------------------------------------------------------------
  const idx = MODES.indexOf(mode);
  const slide = mode === 'cold' ? coldSlide(T) : 1;
  const jump = idx < MODES.indexOf('illegal') ? 0 : mode === 'illegal' ? easeOutCubic(step.jump) : 1;
  const legal = mode === 'close' ? easeOutCubic(step.move) : 0;
  const pieces: PlacedPiece[] = POS_MID.map((pc) => {
    let { u, v } = sq(pc.sq);
    let h = 0;
    if (pc.id === ILLEGAL.bishop.id) ({ u, v } = alongSquares(ILLEGAL.bishop.path, slide));
    if (pc.id === ILLEGAL.knight.id) {
      const a = sq(ILLEGAL.knight.from);
      const b = sq(ILLEGAL.knight.to);
      u = a.u + (b.u - a.u) * jump;
      v = a.v + (b.v - a.v) * jump;
      h = 70 * 4 * jump * (1 - jump);
    }
    if (pc.id === LEGAL.id) {
      const a = sq(LEGAL.from);
      const b = sq(LEGAL.to);
      u = a.u + (b.u - a.u) * legal;
      v = a.v + (b.v - a.v) * legal;
      h = 50 * 4 * legal * (1 - legal);
    }
    return { id: pc.id, kind: pc.kind, side: pc.side, u, v, h, opacity: 1 };
  });

  // --- crosses: they stay on through row 2 and leave as the three seats come in ----------------
  const leave = mode === 'seats' ? 1 - enter : idx > MODES.indexOf('seats') ? 0 : 1;
  const crossB = mode === 'cold' ? 1 : leave;
  const crossN = mode === 'illegal' ? step.cross : mode === 'seats' ? leave : 0;

  // --- the hand laughs from frame 0, and again when the second cross lands ------------------------
  const laugh = mode === 'cold' ? 1 : mode === 'illegal' ? clamp01(0.55 + 0.45 * step.cross) : 0;

  // --- real images -------------------------------------------------------------------------------
  const zero = (k: string) => step[k] ?? 0;
  const fadeOutAt = Number.isFinite(dur) ? dur - FADE_OUT_START : Infinity;
  const cardsOut = 1 - progress(T, fadeOutAt, FADE_OUT_START - FADE_OUT_END);
  const sceneO = (DISSOLVE.includes(mode) && from !== mode ? progress(T, FADE_IN_START, FADE_IN_END - FADE_IN_START) : 1) * (p.fadeOut ? cardsOut : 1);
  const real: RealState = {
    kas: mode === 'cold' ? easeOutCubic(zero('kas')) : mode === 'illegal' ? 1 - zero('kasOut') : 0,
    chat: mode === 'illegal' ? easeOutCubic(zero('chat')) : mode === 'seats' ? 1 - enter : 0,
    chatZoom: mode === 'illegal' ? easeInOut(zero('chatZoom')) : mode === 'seats' ? 1 : 0,
    stamp: mode === 'illegal' ? zero('stamp') : mode === 'seats' ? 1 : 0,
    // row 8's two boards leave before row 9 fades in (gone by the hand-over), not under it
    think: mode === 'blurry' ? easeOutCubic(zero('think')) * cardsOut : 0,
    truth: mode === 'blurry' ? easeOutCubic(zero('truth')) * cardsOut : 0,
    ringB7: mode === 'blurry' ? zero('ring') : 0,
    crossB7: mode === 'blurry' ? zero('cross') : 0,
    ghost: mode === 'blurry' ? zero('slide') : 0,
    // the chart is on the table from the scene's first frame (its marker and crown still keyed to words)
    chart: mode === 'alphazero' ? 1 : 0,
    hours: mode === 'alphazero' ? zero('clock') : 0,
    stockLine: mode === 'alphazero' ? zero('stock') * (1 - zero('crown')) : 0,
    paper: mode === 'rules' && zero('leave') < 1 ? easeOutCubic(zero('paper')) : 0,
    paperOut: mode === 'rules' && zero('leave') < 1 ? zero('leave') : 0,
    zoom: mode === 'rules' ? easeInOut(zero('zoom')) : 0,
    hl: mode === 'rules' ? zero('hl') : 0,
    arxiv: mode === 'rules' ? clamp01(zero('leave') * 2 - 1) : 0,
  };

  return { mode, clock, enter, pose, step, pieces, crossB, crossN, laugh, sceneO, real };
}
