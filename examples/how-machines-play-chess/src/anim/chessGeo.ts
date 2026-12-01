// Pure geometry and data for ChessReel (no Remotion or React). Ported from the long video's
// kitchenChess.ts ("It Passed Every Test. It Still Lost.", world-models-long/.../src/anim): the same
// board in 3/4 perspective on the kitchen table and the same mid-game, but projected around (0, 0)
// so the reel can move and scale the whole board with one transform per scene (vertical stage).
// Tested in test/chess-reel.test.ts.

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

/** The board, local pixels around (0, 0): a plane tilted `tilt` radians away, seen from `dist`. */
export const BOARD = { size: 88, tilt: 0.6, dist: 1900 } as const;

/** A board point (u, v in squares, h = height above the board in pixels) to local pixels; s = local scale. */
export const project = (u: number, v: number, h = 0): { x: number; y: number; s: number } => {
  const X = (u - 4) * BOARD.size;
  const Yp = (v - 4) * BOARD.size;
  const Y = Yp * Math.cos(BOARD.tilt);
  const z = BOARD.dist - Yp * Math.sin(BOARD.tilt);
  const s = BOARD.dist / z;
  return { x: X * s, y: Y * s - h * s, s };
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

/** Mid-game at the kitchen table (same as the long video): the person at home plays light, the chatbot dark. */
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

/**
 * The chatbot's two illegal moves. Row 1: its bishop slides from c8 straight THROUGH its own pawn
 * on b7 to a6. Row 2: its knight jumps from c6 to e4, two squares diagonally, a move no knight makes.
 */
export const ILLEGAL = {
  bishop: { id: 'bB', path: ['c8', 'b7', 'a6'], through: 'b7' },
  knight: { id: 'bN', from: 'c6', to: 'e4' },
} as const;

/** Row 15: the chatbot's legal reply once it has its rules and its calculator (queen d6 to c5). */
export const LEGAL = { id: 'bQ', from: 'd6', to: 'c5' } as const;

/** Row 11: the calculator's small look-ahead, two levels from the light knight on f3. */
export const TREE: { a: string; b: string; level: number }[] = [
  { a: 'f3', b: 'e5', level: 0 },
  { a: 'f3', b: 'g5', level: 0 },
  { a: 'f3', b: 'h4', level: 0 },
  { a: 'e5', b: 'f7', level: 1 },
  { a: 'e5', b: 'd7', level: 1 },
  { a: 'g5', b: 'h7', level: 1 },
  { a: 'g5', b: 'e6', level: 1 },
  { a: 'h4', b: 'g6', level: 1 },
];

/** A point `k` (0..1) of the way along a path of squares, in board units (even spacing per leg). */
export const alongSquares = (path: readonly string[], k: number): UV => {
  const pts = path.map(sq);
  if (pts.length === 1) return pts[0];
  const x = Math.min(1, Math.max(0, Number.isFinite(k) ? k : 0)) * (pts.length - 1);
  const i = Math.min(pts.length - 2, Math.floor(x));
  const f = x - i;
  return { u: pts[i].u + (pts[i + 1].u - pts[i].u) * f, v: pts[i].v + (pts[i + 1].v - pts[i].v) * f };
};

/** Deterministic pseudo-random numbers (mulberry32) so every render draws the same thing. */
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

/**
 * Deep Blue's move tree (row 4): a fan of branches from a root, `levels` deep with `fan` children
 * each, laid out in unit space (root at (0, 0), leaves at y = -1, x within [-1, 1]).
 */
export const fanTree = (levels: number, fan: number): { x0: number; y0: number; x1: number; y1: number; level: number }[] => {
  const out: { x0: number; y0: number; x1: number; y1: number; level: number }[] = [];
  let nodes: { x: number; y: number; span: number }[] = [{ x: 0, y: 0, span: 2 }];
  for (let l = 0; l < levels; l++) {
    const next: { x: number; y: number; span: number }[] = [];
    for (const n of nodes) {
      const span = n.span / fan;
      for (let k = 0; k < fan; k++) {
        const x = n.x - n.span / 2 + span * (k + 0.5);
        const y = -(l + 1) / levels;
        out.push({ x0: n.x, y0: n.y, x1: x, y1: y, level: l });
        next.push({ x, y, span });
      }
    }
    nodes = next;
  }
  return out;
};

/** Row 13: the small phone's games against the big one, illustrative (w = win, d = draw, l = loss). */
export const GAMES: ('w' | 'd' | 'l')[] = ['w', 'w', 'd', 'w', 'w', 'w', 'd', 'w', 'l', 'w', 'w', 'd'];

/** Row 14: illegal moves in tic-tac-toe, 30 games: the big phone 6 (one run) and 5 (the other). */
export const TALLY = { small: 0, big: 6, bigOther: 5 } as const;
