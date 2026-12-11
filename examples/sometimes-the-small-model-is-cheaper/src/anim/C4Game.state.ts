import { beatAt, clamp01, easeOutCubic, progress, sceneTime } from './steps.ts';

/**
 * THE BOARD: game 2 of the 30 Haiku's side played against Opus 5.5 (data/connect4-game2.json).
 * Opus (amber, left) moves first; even plies are Opus, odd plies Haiku's rules + search (teal,
 * right). Under each robot a WINS counter: 0 - 0, and it only moves when a game is won.
 * One picture across the video; each scene is a mode and starts where the previous one ended.
 *
 * - hook: mid-game (6 discs on), plies 6-9 drop. Counters 0 - 0.
 * - opus: Opus leans over the board; plies 10-13.
 * - rules: the game pauses; Haiku reads the rules page and writes its sheet (3 lines).
 * - search: the sheet docks, Haiku plugs its own chip into it, futures fan out, plies 14-15.
 * - end: plies 16-17, the teal diagonal lights up and Haiku's counter pops to 1 - 0. Then the
 *   series card runs the 30 real results (data/connect4-series.json), one per finished game,
 *   to Haiku 17 - Opus 12, 1 draw; the counters then show 17 - 12.
 * - trick: Haiku ticks its sheet while the chip replays the game on a small board.
 * - receipts: "+ bonus": per-win receipts, one that unrolls down the stage for Opus, a sliver for
 *   Haiku's team. No dollar figures.
 */
export type C4Mode = 'hook' | 'opus' | 'rules' | 'search' | 'end' | 'trick' | 'receipts';

/** Scene seconds of spoken words, resolved by Video.tsx from `marks` ([line, word]). */
export type C4Marks = Partial<Record<string, number>>;

export type C4GameProps = { mode: C4Mode; m?: C4Marks };

/** The 30 games in order, from Haiku's side: W won, L lost (Opus won), D draw (games.json winner A/B/draw). */
export const SERIES = 'LWLWLLLWLWWLWWWWLLLWWWWWWLWWLD'.split('') as ('W' | 'L' | 'D')[];

/** The score after `games` games: Haiku's side (small), Opus (big), draws. */
export const scoreAfter = (games: number) => {
  const g = SERIES.slice(0, Math.max(0, Math.min(SERIES.length, Math.floor(games))));
  return { small: g.filter((x) => x === 'W').length, big: g.filter((x) => x === 'L').length, draws: g.filter((x) => x === 'D').length };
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

/** When game 2 ends in the end scene: the last teal disc lands. */
const T16 = HOLD + 0.05;
const T17 = HOLD + 0.6;
export const WON_AT = T17 + DROP;

export function frameState(p: C4GameProps, time: number, beats: number[], dur: number) {
  const t = sceneTime(time, dur);
  const end = Number.isFinite(dur) && dur > 0 ? dur : 6;
  const b0 = beatAt(beats, 0);
  // The voiced part of the scene: from its first line to about where the last one ends.
  const span = Math.max(1, end - 1.6 - b0);
  const mk = (name: string, frac: number) => fin(p.m?.[name], b0 + frac * span);
  const after = p.mode === 'trick' || p.mode === 'receipts';

  const s = {
    placed: BASE[p.mode],
    dropPly: -1,
    dropP: 0,
    boardOpacity: 1,
    lean: 0,
    stun: after ? 1 : 0,
    headerDim: 1,
    /** 0: the small one is labelled "Haiku"; 1: "Haiku's rules + search" (once its chip is in). */
    labelFull: p.mode === 'end' || after ? 1 : 0,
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
    winGlow: after ? 1 : 0,
    /** WINS counters under the robots; they only change when a game is won. */
    haikuWins: after ? 17 : 0,
    opusWins: after ? 12 : 0,
    winsPop: 0,
    winsOpacity: 1,
    /** The series card: games finished so far (0-30), in the real order. */
    cardOpacity: 0,
    cardGames: 0,
    cardPulse: 0,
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
      break;
    }
    case 'end': {
      s.sheetDock = 1;
      s.sheetOpacity = 1;
      s.sheetLines = [1, 1, 1];
      s.chipOpacity = 1;
      s.chipPlug = 1;
      Object.assign(s, drops(t, 16, [T16, T17]));
      s.wireOpacity = progress(t, T17 - 0.2, 0.2) * (1 - progress(t, T17 + DROP + 0.4, 0.3));
      s.winGlow = progress(t, WON_AT + 0.05, 0.4);
      s.stun = easeOutCubic(progress(t, WON_AT + 0.1, 0.4));
      // The surprise: game 2 is won, Haiku's counter pops to 1 - 0.
      if (t >= WON_AT) {
        s.haikuWins = 1;
        s.winsPop = Math.max(0, 1 - (t - WON_AT) / 0.6);
      }
      // Then the series card runs the 30 real results, one per finished game. The card comes in
      // on "Thirty games."; games 1-19 run in the pause after it and are over (9-10) before
      // "Opus was ahead" (Haiku's side led briefly at game 16, so the run must end before the
      // claim); 20-25 on "Then six wins in a row.", 26-30 up to "Seventeen to twelve."
      const c0 = Math.max(WON_AT + 0.6, mk('start', 0.02) - 0.1);
      const ahead = Math.max(c0 + 1.8, mk('ahead', 0.2));
      const then = Math.max(ahead + 0.6, mk('then', 0.42));
      const row = Math.max(then + 1.2, mk('row', 0.68));
      const fin17 = Math.max(row + 0.45, mk('final', 0.8) - 0.05); // 17-12 lands as "Seventeen" starts
      const stamps = [
        ...Array.from({ length: 19 }, (_, i) => c0 + 0.35 + ((ahead - 0.2 - c0 - 0.35) * i) / 18),
        ...Array.from({ length: 6 }, (_, i) => then + ((row - 0.1 - then) * i) / 5),
        ...Array.from({ length: 5 }, (_, i) => row + 0.1 + ((fin17 - row - 0.1) * i) / 4),
      ];
      s.cardOpacity = progress(t, c0, 0.35) * (1 - progress(time, end - 0.45, 0.35));
      s.cardGames = stamps.filter((x) => t >= x).length;
      const last = s.cardGames ? stamps[s.cardGames - 1] : -Infinity;
      s.cardPulse = Math.max(0, 1 - (t - last) / 0.3);
      s.boardOpacity = 1 - 0.96 * progress(t, c0, 0.35);
      // The counters step aside while the card runs, and come back on the final score.
      s.winsOpacity = 1 - progress(t, c0, 0.3) + progress(t, fin17 + 0.6, 0.4);
      if (t >= fin17 + 0.6) {
        s.haikuWins = 17;
        s.opusWins = 12;
      }
      break;
    }
    case 'trick': {
      s.boardOpacity = 0.04 * (1 - progress(t, HOLD, 0.4));
      s.headerDim = 1 - 0.65 * progress(t, HOLD, 0.4);
      s.sheetLines = [1, 1, 1];
      s.chipPlug = 1;
      // In order, nothing leaving the stage: the sheet travels out of the dock to full size and
      // the chip moves to the middle; then Haiku walks over and the small board appears.
      s.sheetOpacity = 1;
      s.sheetDock = 1 - easeOutCubic(progress(t, HOLD, 0.8));
      s.chipOpacity = 1;
      s.chipTrick = easeOutCubic(progress(t, HOLD + 0.6, 0.5));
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
      s.boardOpacity = 0;
      s.headerDim = 0.35 + 0.65 * progress(t, HOLD, 0.4);
      s.sheetLines = [1, 1, 1];
      s.sheetTicks = [1, 1, 1];
      s.chipPlug = 1;
      s.chipTrick = 1;
      const away = 1 - progress(t, HOLD, 0.4);
      s.sheetOpacity = away;
      s.chipOpacity = away;
      s.miniOpacity = away;
      s.miniPlaced = MOVES.length;
      s.miniWin = 1;
      s.haikuFocus = 1 - easeOutCubic(progress(t, HOLD + 0.2, 0.6));
      // The receipts come in while the trick picture leaves, so the stage never empties.
      const r0 = HOLD + 0.3;
      s.bonusOpacity = progress(t, Math.max(HOLD + 0.3, mk('bonus', 0.05) - 0.1), 0.35);
      s.receiptsOpacity = progress(t, r0, 0.4);
      s.tinyReceipt = easeOutCubic(progress(t, r0 + 0.2, 0.4));
      s.longReceipt = progress(t, r0 + 0.2, Math.max(0.8, mk('long', 0.9) - r0 - 0.2));
      s.cheaperOpacity = progress(t, mk('cheaper', 0.6), 0.4);
      break;
    }
  }

  const card = scoreAfter(s.cardGames);
  return { ...s, cardHaiku: card.small, cardOpus: card.big, cardDraws: card.draws };
}
