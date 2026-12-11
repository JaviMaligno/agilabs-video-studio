import { beatAt, clamp01, easeOutCubic, progress, sceneTime } from './steps.ts';

/**
 * THE BOARD: game 2 of the 30 Haiku's side played against Opus 5.5 (data/connect4-game2.json).
 * Opus (amber) moves first; even plies are Opus, odd plies Haiku's rules + search (teal).
 * One picture across the video; each scene is a mode and starts where the previous one ended.
 *
 * - hook: mid-game (6 discs on), plies 6-9 drop; Opus's bill ticks up, Haiku's stays $0.
 * - opus: Opus leans over the board; plies 10-13; a coin drops into its bill per amber disc.
 * - rules: the game pauses; Haiku reads the rules page and writes its sheet (3 lines), tag.
 * - search: the sheet docks, a search chip plugs into it, futures fan out, plies 14-15.
 * - end: plies 16-17, the teal diagonal lights up, Opus's bill $0.18, then the 17-12 score.
 * - receipts: a tiny receipt for Haiku's side, one that unrolls off the stage for Opus.
 * - trick: Haiku ticks its sheet while the chip replays the game on a small board.
 */
export type C4Mode = 'hook' | 'opus' | 'rules' | 'search' | 'end' | 'receipts' | 'trick';

/** Scene seconds of spoken words, resolved by Video.tsx from `marks` ([line, word]). */
export type C4Marks = Partial<Record<string, number>>;

export type C4GameProps = { mode: C4Mode; m?: C4Marks };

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
export const BASE: Record<C4Mode, number> = { hook: 6, opus: 10, rules: 14, search: 14, end: 16, receipts: 18, trick: 18 };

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
    coinPly: -1,
    coinP: 0,
    haikuFocus: 0,
    pageOpacity: 0,
    sheetOpacity: 0,
    sheetLines: [0, 0, 0],
    sheetTicks: [0, 0, 0],
    sheetDock: 0,
    tagOpacity: 0,
    arrowDraw: 0,
    chipOpacity: 0,
    chipPlug: 0,
    wireOpacity: 0,
    futures: [] as number[],
    haikuPulse: 0,
    winGlow: 0,
    total: 0,
    scoreOpacity: 0,
    scoreLeft: 0,
    scoreRight: 0,
    receiptsOpacity: 0,
    tinyReceipt: 0,
    longReceipt: 0,
    cheaperOpacity: 0,
    miniPlaced: 0,
    miniDropPly: -1,
    miniDropP: 0,
    miniWin: 0,
  };

  switch (p.mode) {
    case 'hook': {
      // Frame 0 already has a disc in the air.
      const gap = Math.max(0.6, (end - 0.9) / 4);
      Object.assign(s, drops(t, 6, [-0.15, -0.15 + gap, -0.15 + 2 * gap, -0.15 + 3 * gap]));
      break;
    }
    case 'opus': {
      const times = [0.15, 0.35, 0.55, 0.8].map((f) => b0 + f * span);
      Object.assign(s, drops(t, 10, times));
      s.lean = easeOutCubic(progress(t, Math.max(HOLD, b0), 0.6)) * (1 - progress(time, end - 1.5, 0.6));
      // A coin per amber disc (plies 10 and 12), falling into the bill as the disc lands.
      for (const i of [2, 0]) {
        const land = times[i] + DROP;
        if (t >= land && s.coinPly < 0) {
          s.coinPly = 10 + i;
          s.coinP = progress(t, land - 0.25, 0.6);
        }
      }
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
      s.tagOpacity = progress(t, mk('tag', 0.97), 0.3);
      break;
    }
    case 'search': {
      // In order: page and arrow leave, Haiku goes home, the sheet docks, then board and chip.
      s.sheetDock = easeOutCubic(progress(t, HOLD + 0.95, 0.6));
      s.sheetOpacity = 1;
      s.sheetLines = [1, 1, 1];
      s.tagOpacity = 1 - progress(t, HOLD, 0.4);
      s.haikuFocus = 1 - easeOutCubic(progress(t, HOLD + 0.3, 0.7));
      s.pageOpacity = 1 - progress(t, HOLD, 0.4);
      s.arrowDraw = 1 - progress(t, HOLD, 0.4);
      const chip = Math.max(HOLD + 1.8, mk('chip', 0.12));
      const fut = mk('futures', 0.4);
      const stop = mk('stop', 0.82);
      const drop = Math.max(fut + 0.8, stop - 0.9);
      s.chipOpacity = progress(t, chip - 0.3, 0.3);
      s.chipPlug = easeOutCubic(progress(t, chip - 0.3, 0.6));
      const futuresOut = progress(t, drop - 0.3, 0.4);
      s.futures = Array.from({ length: 9 }, (_, i) => progress(t, fut + i * 0.12, 0.3) * (1 - futuresOut));
      const dimByFutures = Math.max(...s.futures);
      s.boardOpacity = progress(t, HOLD + 1.4, 0.5) * (1 - 0.92 * dimByFutures);
      Object.assign(s, drops(t, 14, [HOLD + 1.9, drop]));
      s.wireOpacity = progress(t, drop - 0.3, 0.2) * (1 - progress(t, drop + DROP + 0.4, 0.3));
      s.haikuPulse = Math.sin(Math.PI * progress(t, stop, 0.8));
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
      s.winGlow = progress(t, t17 + DROP + 0.1, 0.5);
      s.total = progress(t, t17 + DROP + 0.4, 0.4);
      const score = mk('score', 0.05);
      s.scoreOpacity = progress(t, Math.max(score, t17 + 1.8), 0.4) * (1 - progress(time, end - 0.45, 0.35));
      s.scoreLeft = progress(t, mk('left', 0.45), 0.5);
      s.scoreRight = progress(t, mk('right', 0.8), 0.5);
      s.boardOpacity = 1 - 0.96 * progress(t, Math.max(score, t17 + 1.8), 0.4);
      break;
    }
    case 'receipts': {
      s.total = 1;
      s.sheetDock = 1;
      s.sheetOpacity = 1 - progress(t, HOLD, 0.4);
      s.sheetLines = [1, 1, 1];
      s.chipOpacity = s.sheetOpacity;
      s.chipPlug = 1;
      s.winGlow = 1;
      s.boardOpacity = 0.04 * (1 - progress(t, HOLD, 0.4));
      s.receiptsOpacity = progress(t, HOLD, 0.4);
      s.tinyReceipt = easeOutCubic(progress(t, Math.max(HOLD + 0.2, b0), 0.4));
      s.longReceipt = progress(t, Math.max(HOLD + 0.2, b0), Math.max(0.8, mk('long', 0.9) - Math.max(HOLD + 0.2, b0)));
      s.cheaperOpacity = progress(t, mk('cheaper', 0.6), 0.4);
      break;
    }
    case 'trick': {
      s.total = 1;
      s.boardOpacity = 0;
      // In order: the receipts leave, Haiku walks over, then its sheet and the chip appear.
      s.haikuFocus = easeOutCubic(progress(t, HOLD + 0.45, 0.6));
      s.sheetOpacity = progress(t, HOLD + 1.0, 0.4);
      s.sheetLines = [1, 1, 1];
      s.chipOpacity = progress(t, HOLD + 1.2, 0.4);
      s.chipPlug = 1;
      s.receiptsOpacity = 1 - progress(t, HOLD, 0.4);
      s.tinyReceipt = 1;
      s.longReceipt = 1;
      s.cheaperOpacity = s.receiptsOpacity;
      const tick = mk('ticks', 0.6);
      s.sheetTicks = [0, 1, 2].map((i) => progress(t, tick + i * 0.4, 0.3));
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
  }

  const bill = billAfter(s.placed);
  return {
    ...s,
    bill,
    billText: s.total >= 0.5 ? '$0.18' : `$${bill.toFixed(3)}`,
    haikuBillText: '$0',
  };
}
