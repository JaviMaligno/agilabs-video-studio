// Pure geometry and data for KitchenChess (no Remotion or React): the board's 3/4 projection on the
// kitchen table, the positions, the paths the glow and the scribble follow, and the seeded random
// games the ghost boards flicker through. Tested in test/kitchen-chess.test.ts.

import { C } from '../brand.ts';

/** Series colours, from brand.ts. */
export const SERIES = { rose: C.rose, roseText: C.roseText, gold: C.gold, ok: C.ok } as const;

export type Side = 'w' | 'b';
export type Kind = 'K' | 'Q' | 'R' | 'B' | 'N' | 'P';
export type Piece = { id: string; kind: Kind; side: Side; sq: string };

/** Board-plane point: u across (0 = file a edge, 8 = file h edge), v down (0 = rank 8 edge, far side). */
export type UV = { u: number; v: number };

/** Square name ('e4') to the centre of that square in board units. */
export const sq = (name: string): UV => {
  const f = name.charCodeAt(0) - 97;
  const r = Number(name.slice(1));
  return { u: f + 0.5, v: 8 - r + 0.5 };
};

/**
 * The board on the table, landscape frame pixels. A plane tilted `tilt` radians away from the
 * camera, seen in perspective from `dist` (the far rank is smaller and higher than the near one).
 */
export const BOARD = { cx: 720, cy: 505, size: 74, tilt: 0.6, dist: 1900 } as const;

/** A board point (u, v in squares, h = height above the board in pixels) to frame pixels; s = local scale. */
export const project = (u: number, v: number, h = 0): { x: number; y: number; s: number } => {
  const X = (u - 4) * BOARD.size;
  const Yp = (v - 4) * BOARD.size;
  const Y = Yp * Math.cos(BOARD.tilt);
  // far rows (Yp < 0) recede: depth grows, so they draw smaller and higher
  const z = BOARD.dist - Yp * Math.sin(BOARD.tilt);
  const s = BOARD.dist / z;
  return { x: BOARD.cx + X * s, y: BOARD.cy + Y * s - h * s, s };
};

/** The four corners of square (file f, row r from the far side) as an SVG points string. */
export const squarePoints = (f: number, r: number, inset = 0): string =>
  [
    [f + inset, r + inset],
    [f + 1 - inset, r + inset],
    [f + 1 - inset, r + 1 - inset],
    [f + inset, r + 1 - inset],
  ]
    .map(([u, v]) => {
      const p = project(u, v);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

/** Mid-game at the kitchen table: the person at home plays light (near side), the chatbot dark. */
export const POS_MID: Piece[] = [
  { id: 'wK', kind: 'K', side: 'w', sq: 'g1' },
  { id: 'wQ', kind: 'Q', side: 'w', sq: 'd1' },
  { id: 'wR1', kind: 'R', side: 'w', sq: 'a1' },
  { id: 'wR2', kind: 'R', side: 'w', sq: 'f1' },
  { id: 'wB', kind: 'B', side: 'w', sq: 'c4' },
  { id: 'wN', kind: 'N', side: 'w', sq: 'f3' },
  { id: 'wPa', kind: 'P', side: 'w', sq: 'a2' },
  { id: 'wPb', kind: 'P', side: 'w', sq: 'b2' },
  { id: 'wPc', kind: 'P', side: 'w', sq: 'c3' },
  { id: 'wPd', kind: 'P', side: 'w', sq: 'd4' },
  { id: 'wPf', kind: 'P', side: 'w', sq: 'f2' },
  { id: 'wPg', kind: 'P', side: 'w', sq: 'g2' },
  { id: 'wPh', kind: 'P', side: 'w', sq: 'h2' },
  { id: 'bK', kind: 'K', side: 'b', sq: 'g8' },
  { id: 'bQ', kind: 'Q', side: 'b', sq: 'd6' },
  { id: 'bR1', kind: 'R', side: 'b', sq: 'a8' },
  { id: 'bR2', kind: 'R', side: 'b', sq: 'f8' },
  { id: 'bB', kind: 'B', side: 'b', sq: 'c8' },
  { id: 'bN', kind: 'N', side: 'b', sq: 'c6' },
  { id: 'bPa', kind: 'P', side: 'b', sq: 'a7' },
  { id: 'bPb', kind: 'P', side: 'b', sq: 'b7' },
  { id: 'bPc', kind: 'P', side: 'b', sq: 'c7' },
  { id: 'bPe', kind: 'P', side: 'b', sq: 'e5' },
  { id: 'bPf', kind: 'P', side: 'b', sq: 'f7' },
  { id: 'bPg', kind: 'P', side: 'b', sq: 'g7' },
  { id: 'bPh', kind: 'P', side: 'b', sq: 'h7' },
];

/** The queen the hand takes in the cold open. */
export const QUEEN_ID = 'bQ';

/** A sparser position for the walled corner (top right, f6-h8 empty of pieces). */
export const POS_CORNER: Piece[] = [
  { id: 'wK', kind: 'K', side: 'w', sq: 'c1' },
  { id: 'wR1', kind: 'R', side: 'w', sq: 'd1' },
  { id: 'wN', kind: 'N', side: 'w', sq: 'e3' },
  { id: 'wPa', kind: 'P', side: 'w', sq: 'a2' },
  { id: 'wPb', kind: 'P', side: 'w', sq: 'b2' },
  { id: 'wPc', kind: 'P', side: 'w', sq: 'c2' },
  { id: 'wPg', kind: 'P', side: 'w', sq: 'g3' },
  { id: 'bK', kind: 'K', side: 'b', sq: 'c8' },
  { id: 'bR1', kind: 'R', side: 'b', sq: 'd8' },
  { id: 'bB', kind: 'B', side: 'b', sq: 'e6' },
  { id: 'bPa', kind: 'P', side: 'b', sq: 'a7' },
  { id: 'bPb', kind: 'P', side: 'b', sq: 'b7' },
  { id: 'bPc', kind: 'P', side: 'b', sq: 'c7' },
];

/** The walled-off corner: files f-h, ranks 6-8, as a box in board units. */
export const CORNER = { u0: 5, u1: 8, v0: 0, v1: 3 } as const;
export const inCorner = (p: UV): boolean => p.u > CORNER.u0 && p.u < CORNER.u1 && p.v > CORNER.v0 && p.v < CORNER.v1;

/** The standard starting position, in the order the hand sets it up (near rank first). */
export const POS_START: Piece[] = (() => {
  const back: Kind[] = ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'];
  const files = 'abcdefgh';
  const out: Piece[] = [];
  back.forEach((k, i) => out.push({ id: `sw${k}${i}`, kind: k, side: 'w', sq: `${files[i]}1` }));
  for (let i = 0; i < 8; i++) out.push({ id: `swP${i}`, kind: 'P', side: 'w', sq: `${files[i]}2` });
  for (let i = 0; i < 8; i++) out.push({ id: `sbP${i}`, kind: 'P', side: 'b', sq: `${files[i]}7` });
  back.forEach((k, i) => out.push({ id: `sb${k}${i}`, kind: k, side: 'b', sq: `${files[i]}8` }));
  return out;
})();

/** Where good play goes in the cold open's loss (lose mode): the glow runs e2 → g8, the rose patch on f6. */
export const LOSE_PATH: string[] = ['e2', 'e4', 'd5', 'e6', 'f6', 'g7', 'g8'];
export const LOSE_ROSE = 'f6';

/** Paths mode: a random scribble that stops early, and a long confident line. */
export const SCRIBBLE: UV[] = [
  { u: 1.5, v: 7.2 }, { u: 2.3, v: 6.5 }, { u: 1.4, v: 6.0 }, { u: 2.6, v: 5.6 }, { u: 1.9, v: 5.0 }, { u: 2.7, v: 4.7 },
];
export const LONG_LINE: string[] = ['e1', 'e3', 'd4', 'e5', 'f4', 'g5', 'f6', 'e7', 'f8', 'h8'];

/** Corner mode: random moves that run into the wall and turn back (from → toward), and the glow path. */
export const WALL_HITS: { from: UV; to: UV }[] = [
  { from: sq('d5'), to: { u: 4.95, v: 2.2 } },
  { from: sq('e4'), to: { u: 5.6, v: 3.05 } },
  { from: sq('g4'), to: { u: 6.4, v: 3.05 } },
  { from: sq('c6'), to: { u: 4.95, v: 1.2 } },
  { from: sq('h4'), to: { u: 7.5, v: 3.05 } },
];
export const CORNER_GLOW: string[] = ['e2', 'e3', 'd4', 'e5', 'd6', 'e7', 'd8'];

/** Recipe-kitchen: squares a long well-played game turns on (brighter glow). */
export const DECISIVE: string[] = ['e4', 'd5', 'f6', 'g7'];
export const DECISIVE_PATH: string[] = ['e2', 'e4', 'd5', 'c6', 'd7', 'e6', 'f6', 'g7'];

/** Deterministic pseudo-random numbers (mulberry32) so every render draws the same games. */
export const rng = (seed: number): (() => number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let x = a;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
};

/** Ghost boards: `n` dots (pieces) on a 6x6 board after `step` random moves of game `game` on board `board`. */
export const ghostDots = (board: number, game: number, step: number, n = 6): { c: number; r: number; side: Side }[] => {
  const g = rng(1000 * board + game + 7);
  const dots = Array.from({ length: n }, (_, i) => ({ c: Math.floor(g() * 6), r: i < n / 2 ? Math.floor(g() * 2) : 4 + Math.floor(g() * 2), side: (i < n / 2 ? 'b' : 'w') as Side }));
  const k = Math.max(0, Math.min(40, Math.floor(step)));
  for (let s = 0; s < k; s++) {
    const d = dots[Math.floor(g() * dots.length)];
    d.c = Math.min(5, Math.max(0, d.c + Math.floor(g() * 3) - 1));
    d.r = Math.min(5, Math.max(0, d.r + Math.floor(g() * 3) - 1));
  }
  return dots;
};

/** Length of every quick random game on a ghost board, in moves. */
export const GHOST_GAME = 6;

// ---------------------------------------------------------------------------------------------
// Cold open v0.4 (rows 2-4) and chapter 1 (rows 8-9).

/**
 * Row 2, the chatbot's illegal moves: its bishop slides from c8 THROUGH its own pawn on b7 to a6,
 * and a knight it lost earlier (the mid-game has only one dark knight) reappears on f6.
 */
export const ILLEGAL = {
  bishop: { id: 'bB', path: ['c8', 'b7', 'a6'], through: 'b7' },
  knight: { id: 'bN2', kind: 'N' as Kind, side: 'b' as Side, sq: 'f6' },
} as const;

/**
 * Row 3, the board the chatbot imagines: the real mid-game with these pieces out of step (`from`
 * null = a piece that is not on the real board at all). Every `from` and `to` is a mismatched square.
 */
export const IMAGINED: { id: string; kind: Kind; side: Side; from: string | null; to: string }[] = [
  { id: 'bB', kind: 'B', side: 'b', from: 'c8', to: 'a6' },
  { id: 'bN2', kind: 'N', side: 'b', from: null, to: 'f6' },
  { id: 'wB', kind: 'B', side: 'w', from: 'c4', to: 'e2' },
  { id: 'bPe', kind: 'P', side: 'b', from: 'e5', to: 'e4' },
  { id: 'wN', kind: 'N', side: 'w', from: 'f3', to: 'h4' },
];
/** Squares where the imagined board and the real one disagree. */
export const MISMATCHED: string[] = [...new Set(IMAGINED.flatMap((m) => (m.from ? [m.from, m.to] : [m.to])))];

/** Row 8: "if I do this" (the arrow) → "what happens next" (the knight lands). */
export const NEXT_MOVE = { id: 'wN', from: 'f3', to: 'g5' } as const;
/** Row 9: the move the hand considers (bishop takes on f7) and the reply it plays in its head (rook takes back), both above the board. */
export const IMAGINE = {
  mine: { id: 'wB', kind: 'B' as Kind, side: 'w' as Side, from: 'c4', to: 'f7' },
  reply: { id: 'bR2', kind: 'R' as Kind, side: 'b' as Side, from: 'f8', to: 'f7' },
} as const;
/** Height (pixels above the board plane) at which the imagined moves play. */
export const GHOST_HEIGHT = 120;

/** A point `k` (0..1) of the way along a path of squares, in board units (even spacing per leg). */
export const alongSquares = (path: readonly string[], k: number): UV => {
  const pts = path.map(sq);
  if (pts.length === 1) return pts[0];
  const x = Math.min(1, Math.max(0, Number.isFinite(k) ? k : 0)) * (pts.length - 1);
  const i = Math.min(pts.length - 2, Math.floor(x));
  const f = x - i;
  return { u: pts[i].u + (pts[i + 1].u - pts[i].u) * f, v: pts[i].v + (pts[i + 1].v - pts[i].v) * f };
};
