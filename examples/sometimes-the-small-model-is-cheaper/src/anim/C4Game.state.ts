import { beatAt, clamp01, easeOutCubic, progress, sceneTime } from './steps.ts';

/**
 * THE BOARD: game 2 of the 30 Haiku's side played against Opus 5.5 (data/connect4-game2.json).
 * Opus (amber, the giant) moves first; even plies are Opus, odd plies Haiku's rules + search (teal,
 * tiny). THE SCORE (top centre) ticks the 30 games in their real order (data/connect4-series.json).
 * One picture across the video; each scene is a mode and starts where the previous one ended.
 *
 * - hook: mid-game (6 discs on), plies 6-9 drop; the score ticks games 1-5.
 * - opus: the giant leans over the board; plies 10-13; games 6-10.
 * - rules: the game pauses; Haiku reads the rules page and writes its sheet (3 lines); games 11-15.
 * - search: the sheet docks, Haiku plugs its own chip into it, futures fan out, plies 14-15;
 *   games 16-19 (9-10, Opus ahead).
 * - end: plies 16-17, the teal diagonal lights up, the giant is stunned, the score runs the
 *   comeback (games 20-30) and the full 17-12 scoreboard shows.
 * - trick: Haiku ticks its sheet while the chip replays the game on a small board.
 * - receipts: "+ bonus": per-win receipts, one that unrolls off the stage for Opus, a sliver for
 *   Haiku's team. No dollar figures.
 */
export type C4Mode = 'hook' | 'opus' | 'rules' | 'search' | 'end' | 'trick' | 'receipts';

/** Scene seconds of spoken words, resolved by Video.tsx from `marks` ([line, word]). */
export type C4Marks = Partial<Record<string, number>>;

export type C4GameProps = { mode: C4Mode; m?: C4Marks };

/** The 30 games in order, from Haiku's side: W won, L lost (Opus won), D draw (games.json winner A/B/draw). */
export const SERIES = 'LWLWLLLWLWWLWWWWLLLWWWWWWLWWLD'.split('') as ('W' | 'L' | 'D')[];

/** Games on the score when each mode starts; a mode ticks up to the next mode's count. */
export const GAMES_AT: Record<C4Mode, number> = { hook: 0, opus: 5, rules: 10, search: 15, end: 19, trick: 30, receipts: 30 };
const GAMES_TO: Record<C4Mode, number> = { hook: 5, opus: 10, rules: 15, search: 19, end: 30, trick: 30, receipts: 30 };

/** The score after `games` games: Haiku's side (small), Opus (big), draws. */
export const scoreAfter = (games: number) => {
  const g = SERIES.slice(0, Math.max(0, Math.min(SERIES.length, Math.floor(games))));
  return { small: g.filter((x) => x === 'W').length, big: g.filter((x) => x === 'L').length, draws: g.filter((x) => x === 'D').length };
};

/** Games shown at scene time t when games from..to tick evenly between start and stop; pulse pops each tick. */
const ticks = (t: number, from: number, to: number, start: number, stop: number) => {
  const n = to - from;
  if (n <= 0) return { games: from, pulse: 0, last: -1 };
  const step = Math.max(0.05, (stop - start) / n);
  let games = from;
  let since = Infinity;
  for (let i = 0; i < n; i++) {
    const at = start + (i + 0.5) * step;
    if (t >= at) {
      games = from + i + 1;
      since = t - at;
    }
  }
  return { games, pulse: since < 0.35 ? 1 - since / 0.35 : 0, last: games > from ? games - 1 : -1 };
};

export const MOVES = [3, 4, 3, 3, 4, 3, 4, 4, 2, 3, 3, 2, 1, 0, 5, 2, 5, 1] as const;
/** Opus's cost per move, USD, in order (its 9 moves). */
export const OPUS_COST = [0.0032156, 0.0032, 0.006, 0.0181, 0.0336, 0.0164, 0.0229, 0.0495, 0.0266] as const;
export const ROWS = 6;
export const COLS = 7;
/** Haiku's side wins with this diagonal, (row, col), row 0 = top. */
export const WIN: readonly [number, number][] = [
  [2, 3],
  [3, 2],
  [4, 1],
  [5, 0],
];

export type Disc = { r: number; c: number; side: 'opus' | 'haiku' };

/** Where every ply lands, replayed from the moves. */
export const LANDINGS: Disc[] = (() => {
  const h = new Array(COLS).fill(0);
  return MOVES.map((c, i) => {
    const r = ROWS - 1 - h[c];
    h[c] += 1;
    return { r, c, side: i % 2 === 0 ? 'opus' : 'haiku' } as Disc;
  });
})();

/** Opus's bill once `plies` discs are on the board. */
export const billAfter = (plies: number): number => {
  const n = Math.ceil(Math.max(0, Math.min(MOVES.length, plies)) / 2);
  return OPUS_COST.slice(0, n).reduce((a, b) => a + b, 0);
};

/** Seconds a disc takes to fall. */
export const DROP = 0.45;

/**
 * The cross-fade into a scene drawn by this same component (timing.ts SCENE_TRANSITION, 18 frames):
 * a scene holds its opening picture that long, so both sides of the fade show the same frame.
 */
export const HOLD = 0.6;

/** Placed plies and the disc in the air, for drops of plies base, base+1, ... at `times`. */
const drops = (t: number, base: number, times: number[]) => {
  let placed = base;
  let dropPly = -1;
  let dropP = 0;
  times.forEach((s, i) => {
    if (t >= s + DROP) placed = base + i + 1;
    else if (t >= s && dropPly < 0) {
      dropPly = base + i;
      dropP = clamp01((t - s) / DROP);
    }
  });
  return { placed, dropPly, dropP };
};

const fin = (x: number | undefined, fallback: number) => (x !== undefined && Number.isFinite(x) ? x : fallback);

/** Mode boundaries in plies: plies on the board when each mode starts. */
export const BASE: Record<C4Mode, number> = { hook: 6, opus: 10, rules: 14, search: 14, end: 16, trick: 18, receipts: 18 };

export function frameState(p: C4GameProps, time: number, beats: number[], dur: number) {
  const t = sceneTime(time, dur);
  const end = Number.isFinite(dur) && dur > 0 ? dur : 6;
  const b0 = beatAt(beats, 0);
  // The voiced part of the scene: from its first line to about where the last one ends.
  const span = Math.max(1, end - 1.6 - b0);
  const mk = (name: string, frac: number) => fin(p.m?.[name], b0 + frac * span);

  const s = {
    placed: BASE[p.mode],
    dropPly: -1,
    dropP: 0,
    boardOpacity: 1,
    lean: 0,
    stun: 0,
    headerDim: 1,
    /** 0: the small one is labelled "Haiku"; 1: "Haiku's rules + search" (once its chip is in). */
    labelFull: p.mode === 'end' || p.mode === 'trick' || p.mode === 'receipts' ? 1 : 0,
    haikuFocus: 0,
    pageOpacity: 0,
    sheetOpacity: 0,
    sheetLines: [0, 0, 0],
    sheetTicks: [0, 0, 0],
    sheetDock: 0,
    arrowDraw: 0,
    chipOpacity: 0,
    chipPlug: 0,
    /** 0: the chip sits by the docked sheet; 1: by the big sheet (trick). It travels between them. */
    chipTrick: 0,
    wireOpacity: 0,
    futures: [] as number[],
    winGlow: 0,
    games: GAMES_AT[p.mode],
    tickPulse: 0,
    scoreOpacity: 0,
    scoreLeft: 0,
    scoreRight: 0,
    miniOpacity: 0,
    miniPlaced: 0,
    miniDropPly: -1,
    miniDropP: 0,
    miniWin: 0,
    receiptsOpacity: 0,
    bonusOpacity: 0,
    tinyReceipt: 0,
    longReceipt: 0,
    cheaperOpacity: 0,
  };
  const tick = (start: number, stop: number) => {
    const k = ticks(t, GAMES_AT[p.mode], GAMES_TO[p.mode], start, stop);
    s.games = k.games;
    s.tickPulse = k.pulse;
  };

  switch (p.mode) {
    case 'hook': {
      // Frame 0 already has a disc in the air; the score starts ticking at once.
      const gap = Math.max(0.6, (end - 0.9) / 4);
      Object.assign(s, drops(t, 6, [-0.15, -0.15 + gap, -0.15 + 2 * gap, -0.15 + 3 * gap]));
      tick(0.2, end - 1.0);
      break;
    }
    case 'opus': {
      const times = [0.15, 0.35, 0.55, 0.8].map((f) => b0 + f * span);
      Object.assign(s, drops(t, 10, times));
      s.lean = easeOutCubic(progress(t, Math.max(HOLD, b0), 0.6)) * (1 - progress(time, end - 1.5, 0.6));
      tick(HOLD + 0.2, end - 1.0);
      break;
    }
    case 'rules': {
      // The board leaves before Haiku walks over, so the robot never crosses it.
      s.boardOpacity = 1 - progress(t, HOLD, 0.45);
      s.haikuFocus = easeOutCubic(progress(t, HOLD + 0.45, 0.8));
      const page = mk('page', 0.45);
      const sheet = mk('sheet', 0.62);
      const lines = mk('lines', 0.66);
      s.pageOpacity = progress(t, Math.max(HOLD, page - 0.3), 0.4);
      s.sheetOpacity = progress(t, sheet - 0.2, 0.4);
      s.arrowDraw = progress(t, sheet - 0.3, 0.5);
      s.sheetLines = [0, 1, 2].map((i) => progress(t, lines + 0.1 + i * 0.3, 0.3));
      tick(HOLD + 0.2, end - 1.0);
      break;
    }
    case 'search': {
      // In order: page and arrow leave, Haiku goes home, the sheet docks, then Haiku plugs its
      // own chip into the sheet, and the board comes back.
      s.sheetDock = easeOutCubic(progress(t, HOLD + 0.95, 0.6));
      s.sheetOpacity = 1;
      s.sheetLines = [1, 1, 1];
      s.haikuFocus = 1 - easeOutCubic(progress(t, HOLD + 0.3, 0.7));
      s.pageOpacity = 1 - progress(t, HOLD, 0.4);
      s.arrowDraw = 1 - progress(t, HOLD, 0.4);
      const chip = Math.max(HOLD + 1.6, mk('chip', 0.12));
      const fut = mk('futures', 0.4);
      // The futures stay up to the end of the line; the chip drops its disc after them.
      const drop = Math.max(fut + 1.8, end - 1.7);
      s.chipOpacity = progress(t, chip - 0.3, 0.2);
      s.chipPlug = easeOutCubic(progress(t, chip - 0.2, 0.7));
      s.labelFull = progress(t, chip + 0.5, 0.3);
      const futuresOut = progress(t, drop - 0.3, 0.4);
      s.futures = Array.from({ length: 9 }, (_, i) => progress(t, fut + i * 0.12, 0.3) * (1 - futuresOut));
      const dimByFutures = Math.max(...s.futures);
      s.boardOpacity = progress(t, HOLD + 1.4, 0.5) * (1 - 0.92 * dimByFutures);
      Object.assign(s, drops(t, 14, [HOLD + 1.9, drop]));
      s.wireOpacity = progress(t, drop - 0.3, 0.2) * (1 - progress(t, drop + DROP + 0.4, 0.3));
      tick(HOLD + 0.2, end - 1.0);
      break;
    }
    case 'end': {
      s.sheetDock = 1;
      s.sheetOpacity = 1;
      s.sheetLines = [1, 1, 1];
      s.chipOpacity = 1;
      s.chipPlug = 1;
      const t16 = HOLD + 0.15;
      const t17 = HOLD + 0.9;
      Object.assign(s, drops(t, 16, [t16, t17]));
      s.wireOpacity = progress(t, t17 - 0.2, 0.2) * (1 - progress(t, t17 + DROP + 0.4, 0.3));
      const won = t17 + DROP;
      s.winGlow = progress(t, won + 0.1, 0.5);
      s.stun = easeOutCubic(progress(t, won + 0.1, 0.4));
      // The comeback: games 20-30, one every 0.22 s, right after the win.
      // The comeback: games 20-27 run right after the win (16-11); game 28 lands on "seventeen",
      // game 29 on "twelve", and the draw (game 30) just after, so the score never runs ahead.
      const runFrom = won + 0.5;
      const runTo = runFrom + 8 * 0.24;
      const run = ticks(t, 19, 27, runFrom, runTo);
      const g28 = Math.max(runTo + 0.2, mk('left', 0.45));
      const g29 = Math.max(g28 + 0.3, mk('right', 0.8));
      const lastAt = [g28, g29, g29 + 0.45];
      const late = lastAt.filter((x) => t >= x).length;
      s.games = run.games + late;
      const lastTick = late ? lastAt[late - 1] : -1;
      s.tickPulse = late ? Math.max(0, 1 - (t - lastTick) / 0.35) : run.pulse;
      const score = Math.max(mk('score', 0.05), runTo + 0.3);
      s.scoreOpacity = progress(t, score, 0.4) * (1 - progress(time, end - 0.45, 0.35));
      s.scoreLeft = progress(t, Math.max(score, mk('left', 0.45)), 0.5);
      s.scoreRight = progress(t, Math.max(score, mk('right', 0.8)), 0.5);
      s.boardOpacity = 1 - 0.96 * progress(t, score, 0.4);
      break;
    }
    case 'trick': {
      s.stun = 1;
      s.winGlow = 1;
      s.boardOpacity = 0.04 * (1 - progress(t, HOLD, 0.4));
      s.headerDim = 1 - 0.65 * progress(t, HOLD, 0.4);
      s.sheetLines = [1, 1, 1];
      s.chipPlug = 1;
      // In order, nothing leaving the stage: the chip moves down to the middle and the sheet
      // travels out of the dock to full size; then Haiku walks over and the small board appears.
      s.chipTrick = easeOutCubic(progress(t, HOLD + 0.6, 0.5));
      s.chipOpacity = 1;
      // The sheet leaves the dock first (down, then out to the right), so Haiku's walk is clear.
      s.sheetOpacity = 1;
      s.sheetDock = 1 - easeOutCubic(progress(t, HOLD, 0.8));
      s.haikuFocus = easeOutCubic(progress(t, HOLD + 0.8, 0.6));
      s.miniOpacity = progress(t, HOLD + 1.3, 0.4);
      const tk = mk('ticks', 0.6);
      s.sheetTicks = [0, 1, 2].map((i) => progress(t, tk + i * 0.4, 0.3));
      // The chip replays the whole game on a small board, a little faster than the scene.
      const playEnd = Math.max(1.2, end - 1.4);
      const step = (playEnd - HOLD - 1.4) / MOVES.length;
      const mini = drops(t, 0, MOVES.map((_, i) => HOLD + 1.4 + i * step - DROP * 0.5));
      s.miniPlaced = mini.placed;
      s.miniDropPly = mini.dropPly;
      s.miniDropP = mini.dropP;
      s.miniWin = progress(t, playEnd, 0.4);
      break;
    }
    case 'receipts': {
      s.stun = 1;
      s.winGlow = 1;
      s.boardOpacity = 0;
      s.headerDim = 0.35 + 0.65 * progress(t, HOLD, 0.4);
      s.sheetLines = [1, 1, 1];
      s.sheetTicks = [1, 1, 1];
      s.chipPlug = 1;
      s.chipTrick = 1;
      // In order: the trick picture leaves, Haiku goes home, then the receipts unroll.
      const away = 1 - progress(t, HOLD, 0.4);
      s.sheetOpacity = away;
      s.chipOpacity = away;
      s.miniOpacity = away;
      s.miniPlaced = MOVES.length;
      s.miniWin = 1;
      s.haikuFocus = 1 - easeOutCubic(progress(t, HOLD + 0.2, 0.6));
      // The receipts come in while the trick picture leaves, so the stage never empties.
      const r0 = HOLD + 0.3;
      s.bonusOpacity = progress(t, Math.max(HOLD + 0.3, mk('bonus', 0.15) - 0.1), 0.35);
      s.receiptsOpacity = progress(t, r0, 0.4);
      s.tinyReceipt = easeOutCubic(progress(t, r0 + 0.2, 0.4));
      s.longReceipt = progress(t, r0 + 0.2, Math.max(0.8, mk('long', 0.9) - r0 - 0.2));
      s.cheaperOpacity = progress(t, mk('cheaper', 0.6), 0.4);
      break;
    }
  }

  const score = scoreAfter(s.games);
  return { ...s, ...score };
}
