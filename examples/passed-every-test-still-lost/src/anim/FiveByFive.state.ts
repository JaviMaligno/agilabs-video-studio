// Pure state of FiveByFive, chapter 4 of script v0.4 ("The rule quick tests don't see", rows 25-33
// except the meter of row 31; `fifty` and `decisive` are v0.2 modes kept for older timelines).
// Landscape layout: a wooden board on the left of the stage, and on the right the move counter
// drawn as a shaft (move 0 at the lip, the move cap at the floor). Random games are dashed rays
// that stop where the real game ended (real army5x5a lengths, FiveByFive.data.ts); good games are
// a warm glow pouring down and pooling on the floor, where the rare rule lives (gold crown in the
// truth, rose "draw" in the rulebook that left it out). Every mode starts exactly where the
// previous one ends (the chain in CHAIN), so consecutive scenes can blend.
// Positions on the board and the order and timing of things are illustrative. No Remotion or React.
import { COMPETENT_LENGTHS, MOVE_LIMIT, RANDOM_LENGTHS } from './FiveByFive.data.ts';
import { beatAt, clamp01, easeOutCubic, fit, progress, sceneTime } from './steps.ts';

export const MODES = ['fifty', 'shrink', 'random', 'competent', 'crown', 'bars', 'omit', 'passed', 'accuracy', 'decisive', 'regions', 'question'] as const;
export type Mode = (typeof MODES)[number];

export type FiveByFiveProps = {
  mode: Mode;
  /**
   * Scene seconds (from `atMarks`), each optional, overriding the default fraction of the narration:
   * shrink = [board shrinks, note "My tests: …" appears, rings on the generals];
   * crown = [crown + halos]; bars = [random bar, good bar];
   * passed = [ticks start, stamp]; accuracy = [≥98% tile]; regions = [shallow band, deep band + rose patch].
   */
  at?: (number | undefined)[];
};

/**
 * Order of the scenes: each mode starts from the end state of the one before (the meter scene sits
 * between accuracy and regions and is a cut). `shrink` opens the run from a plain chess board
 * (START), so it no longer needs `fifty` before it; `decisive` (v0.2) also follows accuracy.
 */
export const PREV: Record<Mode, Mode | null> = {
  fifty: null,
  shrink: null,
  random: 'shrink',
  competent: 'random',
  crown: 'competent',
  bars: 'crown',
  omit: 'bars',
  passed: 'omit',
  accuracy: 'passed',
  decisive: 'accuracy',
  regions: 'accuracy',
  question: 'regions',
};

// ---------------------------------------------------------------------------------------------
// Geometry, landscape frame pixels (stage x 160-1760, y 140-830).

export const G = {
  board: { cx: 540, cy: 490, size8: 528, size5: 420 },
  readoutY: 252,
  right: { cx: 1340 },
  shaft: { x0: 1090, x1: 1650, lip: 254, floor: 712, band: 52 },
  tickY: 222,
} as const;

export const SHAFT_W = G.shaft.x1 - G.shaft.x0;
export const depthY = (moves: number): number => G.shaft.lip + (Math.min(MOVE_LIMIT, Math.max(0, moves)) / MOVE_LIMIT) * (G.shaft.floor - G.shaft.lip);

/** Column of the i-th of n lines across the shaft, spread with a fixed permutation (no overlap). */
const column = (i: number, n: number, step: number, pad: number): number => {
  const k = (i * step) % n;
  return G.shaft.x0 + pad + ((k + 0.5) / n) * (SHAFT_W - 2 * pad);
};

export const RANDOM = RANDOM_LENGTHS.map((len, i) => ({ len, x: column(i, RANDOM_LENGTHS.length, 7, 46) }));
/**
 * The test's batch in `passed` (row 29): the real random games that stopped well above the cap
 * (under WELL_ABOVE moves), plus one rare game that dips near the cap and still stops short of it
 * (RARE_LEN, illustrative): the rule is rare, not unreachable. No game in the batch reaches the cap.
 */
export const WELL_ABOVE = 70;
export const RARE_LEN = 93;
export const MISSED: { len: number; x: number; rare: boolean }[] = (() => {
  const lens = RANDOM_LENGTHS.filter((l) => l < WELL_ABOVE);
  // The rare game sits about two thirds across the shaft, clear of the main ray on the left edge.
  const all = [...lens.slice(0, 17), RARE_LEN, ...lens.slice(17)];
  return all.map((len, i, a) => ({ len, x: column(i, a.length, 7, 46), rare: len === RARE_LEN }));
})();
export const COMPETENT = COMPETENT_LENGTHS.map((len, i) => ({ len, x: column(i, COMPETENT_LENGTHS.length, 11, 70) }));
/** The random game played on the board: its ray runs down the left edge of the shaft. */
export const MAIN_RAY = { x: G.shaft.x0 + 22, len: 12 };
/** The long good game: one bright line down the middle of the glow. */
export const GOOD_RAY_X = G.shaft.x0 + SHAFT_W * 0.5;

/** Positions the calculator visits: one every ~11 moves down each good game; those on the floor are where the rule decides. */
export const VISITS = COMPETENT.flatMap((g, gi) => {
  const out: { x: number; y: number; floor: boolean; order: number }[] = [];
  for (let m = 6 + (gi % 4) * 3; m < g.len; m += 17) out.push({ x: g.x, y: depthY(m), floor: false, order: m / MOVE_LIMIT });
  if (g.len >= MOVE_LIMIT) out.push({ x: g.x, y: depthY(MOVE_LIMIT) + G.shaft.band / 2, floor: true, order: 1 });
  return out;
});

/** The wrong squares on the floor (decisive): under the glow's pool. */
export const FLOOR_SQUARES = 7;

// ---------------------------------------------------------------------------------------------
// Pieces.

export type PieceKind = 'king' | 'rook' | 'knight' | 'general' | 'infantry' | 'cavalry';
export type Sq = [number, number];

/** Real chess, a long endgame: king and rook against king and knight, kings circling. */
export const CHESS = {
  wKing: [[2, 5], [3, 5], [3, 6], [2, 6]] as Sq[],
  bKing: [[5, 2], [6, 2], [6, 3], [5, 3]] as Sq[],
  wRook: [0, 7] as Sq,
  bKnight: [7, 0] as Sq,
};
/** Full moves (white then black) played in `fifty`: 47 → 50. */
export const FIFTY_FROM = 47;
export const FIFTY_MOVES = 3;

/** army5x5a: general, infantry, cavalry. White (side 0) at the bottom. `cap`: illustrative position at the move cap, white ahead 5 to 3. */
export const ARMY: { side: 0 | 1; kind: PieceKind; start: Sq; cap: Sq | null }[] = [
  { side: 0, kind: 'cavalry', start: [0, 4], cap: [0, 2] },
  { side: 0, kind: 'infantry', start: [1, 4], cap: [1, 2] },
  { side: 0, kind: 'general', start: [2, 4], cap: [2, 3] },
  { side: 0, kind: 'infantry', start: [3, 4], cap: [3, 3] },
  { side: 0, kind: 'cavalry', start: [4, 4], cap: [4, 1] },
  { side: 1, kind: 'cavalry', start: [0, 0], cap: null },
  { side: 1, kind: 'infantry', start: [1, 0], cap: [1, 1] },
  { side: 1, kind: 'general', start: [2, 0], cap: [2, 0] },
  { side: 1, kind: 'infantry', start: [3, 0], cap: null },
  { side: 1, kind: 'cavalry', start: [4, 0], cap: [3, 1] },
];

/** The random game: 12 moves, white's general wanders out and black's cavalry takes it on move 12. */
export const RANDOM_GAME: { piece: number; to: Sq }[] = [
  { piece: 1, to: [1, 3] },
  { piece: 8, to: [3, 1] },
  { piece: 2, to: [2, 3] },
  { piece: 6, to: [1, 1] },
  { piece: 4, to: [3, 2] },
  { piece: 9, to: [2, 1] },
  { piece: 2, to: [2, 2] },
  { piece: 7, to: [3, 0] },
  { piece: 3, to: [3, 3] },
  { piece: 8, to: [4, 1] },
  { piece: 2, to: [1, 2] },
  { piece: 5, to: [1, 2] },
];
export const CAPTURED = 2;
export const CAPTURE_SQ: Sq = [1, 2];

const lerp = (a: number, b: number, p: number): number => a + (b - a) * p;
export const easeInOut = (p: number): number => {
  const q = clamp01(p);
  return q < 0.5 ? 4 * q * q * q : 1 - (-2 * q + 2) ** 3 / 2;
};
/** 0 → 1 → 0 over [start, start + len]. */
const bump = (t: number, start: number, len: number): number => Math.sin(Math.PI * progress(t, start, len));

/** Piece squares after `m` moves of the random game (fractional m = a move under way); captured pieces get alive 0. */
export function randomBoard(m: number): { c: number; r: number; alive: number }[] {
  const mm = Math.min(RANDOM_GAME.length, Math.max(0, Number.isFinite(m) ? m : 0));
  const pos = ARMY.map((p) => ({ c: p.start[0], r: p.start[1], alive: 1 }));
  for (let k = 0; k < RANDOM_GAME.length; k++) {
    const f = clamp01(mm - k);
    if (f <= 0) break;
    const mv = RANDOM_GAME[k];
    const from = pos[mv.piece];
    const e = easeInOut(f);
    pos[mv.piece] = { c: lerp(from.c, mv.to[0], e), r: lerp(from.r, mv.to[1], e), alive: from.alive };
    if (k === RANDOM_GAME.length - 1) pos[CAPTURED] = { ...pos[CAPTURED], alive: f >= 1 ? 0 : 1 };
  }
  return pos;
}

// ---------------------------------------------------------------------------------------------
// The look: every layer's opacity or progress (all in [0, 1] except randomMove in [0, 12]).

export type Look = {
  /** 0 = 8x8 chess board, 1 = 5x5 army board. */
  grid: number;
  board: number;
  ghost: number;
  chess: number;
  army: number;
  randomPieces: number;
  randomMove: number;
  cap: number;
  crown: number;
  capGold: number;
  rose: number;
  readout: number;
  fifty: number;
  armyLabel: number;
  shaft: number;
  rays: number;
  mainRay: number;
  goodRay: number;
  missed: number;
  ticks: number;
  glow: number;
  truth: number;
  model: number;
  red: number;
  patch: number;
  squares: number;
  notebook: number;
  strike: number;
  stamp: number;
  stampSmall: number;
  sub: number;
  tile: number;
  bars: number;
  bandShallow: number;
  bandDeep: number;
  legendTest: number;
  legendCalc: number;
  card: number;
  dim: number;
};

const ZERO: Look = {
  grid: 0, board: 0, ghost: 0, chess: 0, army: 0, randomPieces: 0, randomMove: 0, cap: 0, crown: 0, capGold: 0, rose: 0,
  readout: 0, fifty: 0, armyLabel: 0, shaft: 0, rays: 0, mainRay: 0, goodRay: 0, missed: 0, ticks: 0, glow: 0,
  truth: 0, model: 0, red: 0, patch: 0, squares: 0, notebook: 0, strike: 0, stamp: 0, stampSmall: 0, sub: 0, tile: 0,
  bars: 0, bandShallow: 0, bandDeep: 0, legendTest: 0, legendCalc: 0, card: 0, dim: 1,
};

/** End state of every mode. */
export const END: Record<Mode, Look> = (() => {
  const fifty: Look = { ...ZERO, board: 1, chess: 1, fifty: 1 };
  const shrink: Look = { ...fifty, fifty: 0, grid: 1, chess: 0, army: 1, armyLabel: 1 };
  const random: Look = { ...shrink, armyLabel: 0, army: 0, randomPieces: 1, randomMove: 12, ghost: 1, readout: 1, shaft: 1, rays: 1, mainRay: 1 };
  const competent: Look = { ...random, randomPieces: 0, army: 1, ghost: 0, cap: 1, rays: 0.35, mainRay: 0, glow: 1, goodRay: 1 };
  const crown: Look = { ...competent, crown: 1, capGold: 1, truth: 1 };
  const bars: Look = { ...crown, board: 0, readout: 0, crown: 0, capGold: 0, bars: 1 };
  const omit: Look = { ...bars, bars: 0, notebook: 1, strike: 1, truth: 0, model: 1 };
  const passed: Look = { ...omit, notebook: 0, rays: 0, missed: 1, ticks: 1, stamp: 1, sub: 1, glow: 0.3, goodRay: 0 };
  const accuracy: Look = { ...passed, stampSmall: 1, glow: 0.85, squares: 1, tile: 1, missed: 0.35 };
  const decisive: Look = { ...accuracy, stamp: 0, sub: 0, tile: 0, board: 1, rose: 1, red: 1, patch: 1 };
  // Row 32 follows accuracy (the meter between them is a cut): stamp and tile go, the two regions
  // and the rose patch on the floor come in.
  const regions: Look = { ...accuracy, stamp: 0, sub: 0, tile: 0, red: 1, patch: 1, missed: 0.8, bandShallow: 1, bandDeep: 1, legendTest: 1, legendCalc: 1 };
  const question: Look = { ...regions, dim: 0.3, card: 1 };
  return { fifty, shrink, random, competent, crown, bars, omit, passed, accuracy, decisive, regions, question };
})();

/** Scene transition (0.6 s): what changes waits until the blend from the previous scene is over. */
export const AFTER_BLEND = 0.62;
/** Silence after a scene's last line (narrate.ts TAIL): a step that must land "within its line" ends before it. */
export const LINE_TAIL = 0.8;
/** Reading speed for on-screen text, words per second. */
export const READ_WPS = 3.5;
/** Latest start for a text of `words` words so it is fully in and readable before the scene ends. */
export const readBy = (start: number, words: number, d: number, fade = 0.4): number =>
  Math.max(0, Math.min(start, d - words / READ_WPS - fade));
/** Words of each on-screen text, for the reading-time checks (tests read these too). */
export const TEXT_WORDS = {
  armyNote: 10, // "My tests: 5×5 chess variant from the DeepMind paper (army5x5a)"
  truth: 3, // "more pieces wins"
  barRandom: 4, // "random games · 2.5%"
  barGood: 4, // "good games · roughly half"
  stamp: 4, // "TEST PASSED · 100%"
  sub: 3, // "on random games"
  tile: 6, // "≥98% right where the calculator plays"
  legend: 2, // "the test" / "the calculator"
} as const;

/** Where each mode starts when it does not follow another (PREV null): shrink opens on a plain chess board. */
export const START: Partial<Record<Mode, Look>> = {
  shrink: { ...ZERO, board: 1, chess: 1 },
};
const FALL = (len: number) => 0.22 + 0.5 * (len / MOVE_LIMIT);

export type FiveByFiveState = {
  mode: Mode;
  look: Look;
  /** fifty: king squares (8x8, fractional while moving), the 50-move counter and the "draw" stamp. */
  kings: { w: [number, number]; b: [number, number] };
  fiftyCount: number;
  fiftyPop: number;
  fiftyDraw: number;
  fiftyLabel: number;
  /** shrink / crown: a ring pulse around the generals; crown: halos on the side with more pieces. */
  generalRing: number;
  halo: number;
  /** random: ✕ where the general fell. */
  captureX: number;
  /** "move N" over the board. */
  readoutValue: number;
  rays: { x: number; yEnd: number; draw: number; end: number; floor: boolean }[];
  missed: { x: number; yEnd: number; draw: number; end: number; tick: number; rare: boolean }[];
  /** passed: a ring pulse where the rare game stopped, just short of the cap. */
  rarePulse: number;
  strands: { x: number; yEnd: number; draw: number }[];
  pool: number;
  goodDraw: number;
  mainDraw: number;
  /** bars: growth of each bar; pulses in the shaft that tie them to the rays and the pool. */
  barRandom: number;
  barGood: number;
  rayFloorPulse: number;
  poolPulse: number;
  /** passed / accuracy: stamp pop (1 = landed). */
  stampPop: number;
  squares: { x: number; y: number; pop: number; rose: boolean }[];
  /** decisive: a bright pulse running down the glow (0 = lip, 1 = floor) and the floor squares lighting. */
  pulse: { at: number; opacity: number };
  floorSquares: number[];
  cardPop: number;
};

const SETTLED_RAYS = () => RANDOM.map((g) => ({ x: g.x, yEnd: depthY(g.len), draw: 1, end: 1, floor: g.len >= MOVE_LIMIT }));
const SETTLED_MISSED = () => MISSED.map((g) => ({ x: g.x, yEnd: depthY(g.len), draw: 1, end: 1, tick: 1, rare: g.rare }));
const SETTLED_STRANDS = () => COMPETENT.map((g) => ({ x: g.x, yEnd: depthY(g.len), draw: 1 }));

const kingsAt = (wSteps: number, bSteps: number): FiveByFiveState['kings'] => {
  const at = (cycle: Sq[], s: number): [number, number] => {
    const k = Math.floor(s);
    const f = easeInOut(s - k);
    const a = cycle[((k % cycle.length) + cycle.length) % cycle.length];
    const b = cycle[(((k + 1) % cycle.length) + cycle.length) % cycle.length];
    return [lerp(a[0], b[0], f), lerp(a[1], b[1], f)];
  };
  return { w: at(CHESS.wKing, wSteps), b: at(CHESS.bKing, bSteps) };
};

/** Timing of the 50-move counter: full move i (0..2) has white stepping at wAt(i) and black at wAt(i) + I/2. */
const fiftyTiming = (d: number) => {
  const STEP = 0.36;
  // White's first step is already under way on frame 0 (the kings are moving on the first frame).
  const w0 = -0.18;
  // The moves spread over the whole scene, so the counter reaches 50 and "draw" lands at the end of
  // the narration ("...like the fifty-move draw"), not during the chapter line before it.
  const I = Math.min(3, Math.max(0.5, (Math.min(d, 1e6) - 1.4 - STEP - w0) / (FIFTY_MOVES - 0.5)));
  return { I, STEP, wAt: (i: number) => w0 + i * I, bAt: (i: number) => w0 + i * I + I / 2 };
};

function settled(mode: Mode, look: Look): FiveByFiveState {
  const k = kingsAt(FIFTY_MOVES, FIFTY_MOVES);
  return {
    mode,
    look,
    kings: k,
    fiftyCount: FIFTY_FROM + FIFTY_MOVES,
    fiftyPop: 1,
    fiftyDraw: 1,
    fiftyLabel: 1,
    generalRing: 0,
    halo: 0,
    captureX: 1,
    readoutValue: look.cap > 0 ? Math.round(MOVE_LIMIT * look.cap) : Math.floor(look.randomMove),
    rays: SETTLED_RAYS(),
    missed: SETTLED_MISSED(),
    rarePulse: 0,
    strands: SETTLED_STRANDS(),
    pool: 1,
    goodDraw: 1,
    mainDraw: 1,
    barRandom: 1,
    barGood: 1,
    rayFloorPulse: 0,
    poolPulse: 0,
    stampPop: 1,
    squares: VISITS.map((v) => ({ x: v.x, y: v.y, pop: 1, rose: v.floor })),
    pulse: { at: 1, opacity: 0 },
    floorSquares: Array.from({ length: FLOOR_SQUARES }, () => 1),
    cardPop: 1,
  };
}

export function frameState(p: FiveByFiveProps, t: number, beats: number[], dur: number): FiveByFiveState {
  const mode: Mode = MODES.includes(p.mode) ? p.mode : 'fifty';
  const T = sceneTime(t, dur);
  const d = Number.isFinite(dur) ? Math.max(0, dur) : 1e6;
  const b0 = beatAt(beats, 0);
  /** Narration span of the scene from its first beat (all its lines). */
  const S = Math.max(1, Math.min(d, 1e6) - b0);
  /** Start of a step `f` of the way through the narration, fitted so it finishes by the scene end. */
  const at = (f: number, len: number) => fit(b0 + f * S, len, d);

  /** Scene-second anchor i from `atMarks`, else `def`. */
  const mark = (i: number, def: number): number => {
    const v = Array.isArray(p.at) ? p.at[i] : undefined;
    return v !== undefined && Number.isFinite(v) ? v : def;
  };

  const prevMode = PREV[mode];
  const from = START[mode] ?? (prevMode ? END[prevMode] : END[mode]);
  const to = END[mode];
  const q = easeInOut(progress(T, fit(AFTER_BLEND, 0.5, d), 0.5));
  const look = { ...to };
  for (const key of Object.keys(to) as (keyof Look)[]) look[key] = lerp(from[key], to[key], q);

  const s = settled(mode, look);

  switch (mode) {
    case 'fifty': {
      const { STEP, wAt, bAt } = fiftyTiming(d);
      let w = 0;
      let b = 0;
      let count = FIFTY_FROM;
      let lastChange = -1e9;
      for (let i = 0; i < FIFTY_MOVES; i++) {
        w += progress(T, fit(wAt(i), STEP, d), STEP);
        b += progress(T, fit(bAt(i), STEP, d), STEP);
        const done = fit(bAt(i), STEP, d) + STEP;
        if (T >= done) {
          count++;
          lastChange = done;
        }
      }
      s.kings = kingsAt(w, b);
      s.fiftyCount = count;
      s.fiftyPop = count === FIFTY_FROM ? 1 : easeOutCubic(progress(T, lastChange, 0.3));
      const drawAt = fit(bAt(FIFTY_MOVES - 1) + STEP + 0.15, 0.4, d);
      s.fiftyDraw = easeOutCubic(progress(T, drawAt, 0.4));
      s.fiftyLabel = progress(T, fit(Math.min(b0 + 0.45 * S, drawAt + 0.3), 0.4, d), 0.4);
      break;
    }
    case 'shrink': {
      // Row 25: "Real chess is too big…" on the 8x8 board, then it shrinks to 5x5 ("a small chess
      // game"), the note names the real experiment once, rings on the generals ("enemy general").
      const m = easeInOut(progress(T, fit(mark(0, b0 + 0.2 * S), 1.3, d), 1.3));
      look.grid = m;
      look.chess = 1 - clamp01(m * 2);
      look.army = clamp01(m * 2 - 1);
      look.armyLabel = progress(T, fit(readBy(mark(1, b0 + 0.36 * S), TEXT_WORDS.armyNote, d, 0.5), 0.5, d), 0.5);
      s.generalRing = bump(T, fit(mark(2, b0 + 0.66 * S), 1.0, d), 1.0);
      break;
    }
    case 'random': {
      // The army on the board and the first position of the random game are the same picture:
      // swap layers once the blend is over, no crossfade.
      const swap = T >= AFTER_BLEND ? 1 : 0;
      look.army = 1 - swap;
      look.randomPieces = swap;
      const span = Math.min(4.2, Math.max(1.5, 0.48 * S));
      const fan = 29 * 0.05 + FALL(MOVE_LIMIT);
      const m0 = fit(Math.max(AFTER_BLEND + 0.2, b0 + 0.4), span + 0.3 + 0.5 + fan, d);
      const m = (RANDOM_GAME.length * progress(T, m0, span));
      look.randomMove = m;
      s.readoutValue = Math.floor(m + 1e-9);
      s.mainDraw = MAIN_RAY.len ? clamp01(m / MAIN_RAY.len) : 1;
      const capAt = m0 + span;
      s.captureX = easeOutCubic(progress(T, capAt, 0.3));
      const f0 = capAt + 0.5;
      s.rays = RANDOM.map((g, i) => {
        const st = f0 + i * 0.05;
        const draw = easeOutCubic(progress(T, st, FALL(g.len)));
        return { x: g.x, yEnd: depthY(g.len), draw, end: progress(T, st + FALL(g.len), 0.18), floor: g.len >= MOVE_LIMIT };
      });
      look.rays = progress(T, f0, 0.01);
      look.mainRay = progress(T, m0, 0.15);
      break;
    }
    case 'competent': {
      const len = Math.min(3.6, Math.max(1.5, 0.55 * S));
      const c0 = fit(Math.max(AFTER_BLEND + 0.6, b0 + 0.6), len + 0.6, d);
      const lin = progress(T, c0, len);
      const v = MOVE_LIMIT * lin;
      look.cap = easeInOut(lin);
      // The random game's last count stays up until its pieces have faded out; then the new game starts at 0.
      s.readoutValue = lin > 0 ? Math.floor(v + 1e-9) : T < AFTER_BLEND + 0.25 ? RANDOM_GAME.length : 0;
      s.strands = COMPETENT.map((g) => ({ x: g.x, yEnd: depthY(g.len), draw: g.len > 0 ? clamp01(v / g.len) : 1 }));
      s.goodDraw = lin;
      s.pool = easeOutCubic(progress(T, c0 + len, 0.6));
      look.glow = lin > 0 ? 1 : 0;
      look.goodRay = lin > 0 ? 1 : 0;
      break;
    }
    case 'crown': {
      look.capGold = progress(T, at(0.22, 0.4), 0.4);
      s.generalRing = bump(T, at(0.4, 0.9), 0.9);
      const c0 = mark(0, b0 + 0.62 * S);
      s.halo = bump(T, fit(c0, 1.2, d), 1.2);
      look.crown = easeOutCubic(progress(T, fit(c0 + 0.12 * S, 0.5, d), 0.5));
      look.truth = progress(T, fit(readBy(c0 + 0.22 * S, TEXT_WORDS.truth, d, 0.5), 0.5, d), 0.5);
      break;
    }
    case 'bars': {
      // Row 27: "…one in forty of them" (random bar), "In well-played games, about half" (good bar).
      const rA = fit(readBy(mark(0, b0 + 0.3 * S), TEXT_WORDS.barRandom, d, 0.6), 1.2, d);
      const gA = fit(readBy(mark(1, b0 + 0.6 * S), TEXT_WORDS.barGood, d, 0.9), 1.4, d);
      s.barRandom = easeOutCubic(progress(T, rA, 0.6));
      s.barGood = easeOutCubic(progress(T, gA, 0.9));
      s.rayFloorPulse = bump(T, rA, 1.2);
      s.poolPulse = bump(T, gA, 1.4);
      break;
    }
    case 'omit': {
      look.strike = easeInOut(progress(T, at(0.35, 0.6), 0.6));
      const sw = easeInOut(progress(T, at(0.55, 0.7), 0.7));
      look.truth = 1 - sw;
      look.model = sw;
      break;
    }
    case 'passed': {
      // Row 29. "Random games reach that rule so rarely that a whole batch of them can miss it": the
      // batch falls and stops well above the cap; one rare game creeps down near the floor and stops
      // short. "When they do, my rulebook is right on every single move": a tick per game, then the
      // stamp, landing before the line ends (LINE_TAIL), with "on random games" under it.
      const TICK_STAGGER = 0.025;
      const TICK_LEN = 0.22;
      const ticksLen = (MISSED.length - 1) * TICK_STAGGER + TICK_LEN;
      const STAMP_LEN = 0.35;
      const SUB_DELAY = 0.45;
      const SUB_LEN = 0.4;
      // Room after the ticks: the stamp pop, then the sub-label readable before the line ends.
      const afterTicks = STAMP_LEN + LINE_TAIL + 0.3;
      const stagger = 0.04;
      const fastTotal = (MISSED.length - 1) * stagger + FALL(WELL_ABOVE);
      const r0 = fit(Math.max(AFTER_BLEND, b0 + 0.1), fastTotal + 0.6 + ticksLen + afterTicks, d);
      // The rare game falls slowly and lands around "miss it" (≈45% of the narration).
      const rareLand = Math.max(r0 + fastTotal + 0.4, fit(b0 + 0.45 * S, ticksLen + afterTicks + 0.2, d));
      const tick0 = Math.max(rareLand + 0.2, fit(mark(0, b0 + 0.56 * S), ticksLen + afterTicks, d));
      const ticksEnd = tick0 + ticksLen;
      const stampAt = Math.max(ticksEnd, fit(mark(1, b0 + 0.72 * S), STAMP_LEN + LINE_TAIL + 0.25, d));
      s.missed = MISSED.map((g, i) => {
        const st = r0 + i * stagger;
        const fall = g.rare ? Math.max(0.3, rareLand - st) : FALL(g.len);
        const draw = g.rare ? easeInOut(progress(T, st, fall)) : easeOutCubic(progress(T, st, fall));
        return { x: g.x, yEnd: depthY(g.len), draw, end: progress(T, st + fall, 0.18), tick: progress(T, tick0 + i * TICK_STAGGER, TICK_LEN), rare: g.rare };
      });
      s.rarePulse = bump(T, rareLand, 1.1);
      look.missed = progress(T, r0, 0.01);
      look.ticks = progress(T, tick0, 0.01);
      s.stampPop = easeOutCubic(progress(T, stampAt, STAMP_LEN));
      look.stamp = progress(T, stampAt, 0.12);
      look.sub = progress(T, Math.max(stampAt + 0.1, readBy(stampAt + SUB_DELAY, TEXT_WORDS.sub, d, SUB_LEN)), SUB_LEN);
      break;
    }
    case 'accuracy': {
      look.glow = lerp(END.passed.glow, END.accuracy.glow, easeInOut(progress(T, at(0.05, 0.8), 0.8)));
      const s0 = at(0.15, 2.4);
      s.squares = VISITS.map((v) => ({ x: v.x, y: v.y, pop: easeOutCubic(progress(T, s0 + 2.0 * v.order, 0.3)), rose: v.floor }));
      look.squares = progress(T, s0, 0.01);
      // "≥98% right where the calculator plays" is on screen only (row 30): in by "right almost every time".
      look.tile = progress(T, fit(readBy(mark(0, b0 + 0.5 * S), TEXT_WORDS.tile, d, 0.5), 0.5, d), 0.5);
      break;
    }
    case 'decisive': {
      const p0 = at(0.12, 1.2 + 1.0);
      const run = progress(T, p0, 1.2);
      s.pulse = { at: easeInOut(run), opacity: run > 0 && run < 1 ? 1 : run >= 1 ? 1 - progress(T, p0 + 1.2, 0.4) : 0 };
      const hit = p0 + 1.2;
      s.floorSquares = s.floorSquares.map((_, i) => progress(T, hit + 0.1 * Math.abs(i - 3), 0.4));
      look.patch = progress(T, hit, 0.01);
      look.red = progress(T, hit, 0.5);
      look.rose = progress(T, hit + 0.1, 0.5);
      break;
    }
    case 'regions': {
      // Row 32. "…tested on wrong. It got right everything the tests showed it": the shallow band and
      // "the test" over the ticks. "The one it missed hardly ever shows up unless you play well": the
      // deep band and "the calculator" over the glow, a pulse runs down to the floor and the rose
      // patch lights there.
      const sh = fit(readBy(mark(0, Math.max(AFTER_BLEND + 0.4, b0 + 0.08 * S)), TEXT_WORDS.legend, d, 0.5), 0.5, d);
      const PULSE = 1.0;
      const dp = fit(readBy(mark(1, b0 + 0.6 * S), TEXT_WORDS.legend, d, 0.5), PULSE + 0.6, d);
      look.bandShallow = progress(T, sh, 0.5);
      look.legendTest = look.bandShallow;
      look.missed = lerp(END.accuracy.missed, END.regions.missed, look.bandShallow);
      look.bandDeep = progress(T, dp, 0.5);
      look.legendCalc = look.bandDeep;
      const run = progress(T, dp, PULSE);
      s.pulse = { at: easeInOut(run), opacity: run > 0 && run < 1 ? 1 : run >= 1 ? 1 - progress(T, dp + PULSE, 0.4) : 0 };
      const hit = dp + PULSE;
      s.floorSquares = s.floorSquares.map((_, i) => progress(T, Math.min(hit + 0.08 * Math.abs(i - 3), Math.max(hit, d - 0.4)), 0.4));
      look.patch = progress(T, hit, 0.01);
      look.red = progress(T, hit, 0.5);
      break;
    }
    case 'question': {
      s.cardPop = easeOutCubic(progress(T, fit(AFTER_BLEND + 0.05, 0.5, d), 0.5));
      break;
    }
  }
  if (mode !== 'random' && mode !== 'competent') s.readoutValue = look.cap > 0 ? Math.round(MOVE_LIMIT * look.cap) : Math.floor(look.randomMove);
  return s;
}
