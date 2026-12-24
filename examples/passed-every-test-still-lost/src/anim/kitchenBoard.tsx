// The kitchen board as a quiet backdrop: the wooden chessboard seen from above on the kitchen
// table, with the warm glow of the path and the rose patch of a rulebook mistake. Shared by
// TitleCard, RecipeCard and EndScreen; it does not depend on the main KitchenChess drawing.
// Colours: the brand tokens plus the series accents the sibling videos use (rose for a mistake,
// gold for the path, green for a passing test), kept identical to their brand.ts.
import React from 'react';
import { C, alpha } from '../brand.ts';

/** Series accents, from brand.ts (rose = a mistake, gold = the path, ok = a passing test). */
export const INK = { rose: C.rose, roseText: C.roseText, gold: C.gold, ok: C.ok } as const;

/** Squares the path visits on the 8x8 board (col, row from the top-left), in order. */
export const PATH: [number, number][] = [
  [1, 7],
  [2, 6],
  [3, 5],
  [3, 4],
  [4, 3],
  [5, 2],
  [5, 1],
];
/** The square of the rulebook mistake (off the path, in a corner nobody plays to). */
export const PATCH: [number, number] = [7, 0];
/** Pieces seen from above: [col, row, light?]. */
const PIECES: [number, number, boolean][] = [
  [0, 7, true],
  [4, 7, true],
  [6, 6, true],
  [2, 5, true],
  [4, 4, true],
  [1, 1, false],
  [4, 0, false],
  [6, 1, false],
  [3, 2, false],
  [5, 3, false],
];

export type KitchenBoardProps = {
  /** Centre and side of the playing area, frame pixels. */
  cx: number;
  cy: number;
  size: number;
  /** Overall strength of the drawing, 0..1 (a backdrop sits around 0.2-0.5). */
  opacity?: number;
  /** Warm glow over the path squares, 0..1 (how much of the path is lit, in order). */
  glow?: number;
  /** Rose patch on the mistake square, 0..1. */
  patch?: number;
  /** Extra pulse of the patch, 0..1. */
  pulse?: number;
  /** Draw the table edge, the notebook and the fruit bowl around the board. */
  table?: boolean;
  /** Opacity of the table, notebook and bowl on their own (they can fade while the board stays). */
  tableOpacity?: number;
};

/** The kitchen board, drawn about (cx, cy). */
export const KitchenBoard: React.FC<KitchenBoardProps> = ({ cx, cy, size, opacity = 1, glow = 0, patch = 0, pulse = 0, table = true, tableOpacity = 1 }) => {
  const sq = size / 8;
  const x0 = cx - size / 2;
  const y0 = cy - size / 2;
  const frame = sq * 0.45;
  const lit = glow * PATH.length;
  return (
    <g opacity={opacity}>
      {table && tableOpacity > 0 && (
        <g opacity={tableOpacity}>
          {/* table top */}
          <rect x={cx - size * 1.05} y={cy - size * 0.78} width={size * 2.1} height={size * 1.56} rx={size * 0.06} fill={C.bg1} stroke={alpha(C.muted, 0.18)} strokeWidth={2} />
          {[0.25, 0.5, 0.75].map((k) => (
            <line key={k} x1={cx - size * 1.05} x2={cx + size * 1.05} y1={cy - size * 0.78 + k * size * 1.56} y2={cy - size * 0.78 + k * size * 1.56} stroke={alpha(C.muted, 0.06)} strokeWidth={2} />
          ))}
          {/* the rulebook: a small notebook to the left */}
          <g transform={`translate(${x0 - frame - size * 0.42} ${cy - size * 0.2}) rotate(-6)`}>
            <rect x={0} y={0} width={size * 0.3} height={size * 0.4} rx={6} fill={C.card} stroke={alpha(C.accentText, 0.6)} strokeWidth={3} />
            {[0.12, 0.2, 0.28].map((k) => (
              <line key={k} x1={size * 0.05} x2={size * 0.25} y1={k * size} y2={k * size} stroke={alpha(C.muted, 0.5)} strokeWidth={3} strokeLinecap="round" />
            ))}
          </g>
          {/* the fruit bowl and the phone leaning on it, to the right */}
          <g transform={`translate(${x0 + size + frame + size * 0.26} ${cy - size * 0.18})`}>
            <circle r={size * 0.16} fill={C.card} stroke={alpha(C.muted, 0.35)} strokeWidth={3} />
            <circle cx={-size * 0.05} cy={-size * 0.03} r={size * 0.06} fill={alpha(INK.gold, 0.45)} />
            <circle cx={size * 0.06} cy={size * 0.02} r={size * 0.055} fill={alpha(INK.rose, 0.35)} />
            <rect x={-size * 0.08} y={size * 0.2} width={size * 0.16} height={size * 0.28} rx={10} fill={C.bg0} stroke={alpha(C.muted, 0.5)} strokeWidth={3} />
          </g>
        </g>
      )}
      {/* wooden frame */}
      <rect x={x0 - frame} y={y0 - frame} width={size + 2 * frame} height={size + 2 * frame} rx={sq * 0.25} fill={alpha(INK.gold, 0.16)} stroke={alpha(INK.gold, 0.35)} strokeWidth={3} />
      {Array.from({ length: 64 }, (_, i) => {
        const c = i % 8;
        const r = Math.floor(i / 8);
        const light = (c + r) % 2 === 0;
        return <rect key={i} x={x0 + c * sq} y={y0 + r * sq} width={sq} height={sq} fill={light ? alpha(INK.gold, 0.26) : C.card} />;
      })}
      {/* the path: a warm glow over the squares good play visits */}
      {PATH.map(([c, r], i) => {
        const a = Math.max(0, Math.min(1, lit - i));
        if (a <= 0) return null;
        return <rect key={`g${i}`} x={x0 + c * sq + 3} y={y0 + r * sq + 3} width={sq - 6} height={sq - 6} rx={sq * 0.18} fill={alpha(INK.gold, 0.5 * a)} stroke={alpha(INK.gold, 0.9 * a)} strokeWidth={3} />;
      })}
      {/* the rulebook mistake: a rose-tinted patch */}
      {patch > 0 && (
        <rect
          x={x0 + PATCH[0] * sq + 2}
          y={y0 + PATCH[1] * sq + 2}
          width={sq - 4}
          height={sq - 4}
          rx={sq * 0.18}
          fill={alpha(INK.rose, (0.45 + 0.25 * pulse) * patch)}
          stroke={alpha(INK.roseText, patch)}
          strokeWidth={3 + 2 * pulse}
        />
      )}
      {PIECES.map(([c, r, light], i) => (
        <g key={`p${i}`} transform={`translate(${x0 + (c + 0.5) * sq} ${y0 + (r + 0.5) * sq})`}>
          <circle r={sq * 0.32} fill={light ? alpha(C.text, 0.85) : C.bg0} stroke={light ? alpha(C.muted, 0.8) : alpha(C.muted, 0.6)} strokeWidth={3} />
          <circle r={sq * 0.15} fill="none" stroke={light ? alpha(C.bg0, 0.35) : alpha(C.muted, 0.45)} strokeWidth={3} />
        </g>
      ))}
    </g>
  );
};

/** A small board for an icon: n x n squares in a box of side `size` at (x, y), glow path and patch optional. */
export const MiniBoard: React.FC<{
  x: number;
  y: number;
  size: number;
  n?: number;
  /** Squares lit in order, and how much of that path shows (0..1). */
  path?: [number, number][];
  draw?: number;
  /** Rose patch square and its strength. */
  patchAt?: [number, number];
  patch?: number;
  opacity?: number;
}> = ({ x, y, size, n = 5, path = [], draw = 0, patchAt, patch = 0, opacity = 1 }) => {
  const sq = size / n;
  const lit = draw * path.length;
  return (
    <g opacity={opacity}>
      <rect x={x - 6} y={y - 6} width={size + 12} height={size + 12} rx={8} fill={alpha(INK.gold, 0.16)} stroke={alpha(INK.gold, 0.4)} strokeWidth={2} />
      {Array.from({ length: n * n }, (_, i) => {
        const c = i % n;
        const r = Math.floor(i / n);
        return <rect key={i} x={x + c * sq} y={y + r * sq} width={sq} height={sq} fill={(c + r) % 2 === 0 ? alpha(INK.gold, 0.26) : C.card} />;
      })}
      {patchAt && patch > 0 && (
        <rect x={x + patchAt[0] * sq + 1} y={y + patchAt[1] * sq + 1} width={sq - 2} height={sq - 2} rx={4} fill={alpha(INK.rose, 0.55 * patch)} stroke={alpha(INK.roseText, patch)} strokeWidth={2} />
      )}
      {path.map(([c, r], i) => {
        const a = Math.max(0, Math.min(1, lit - i));
        if (a <= 0) return null;
        return <rect key={`g${i}`} x={x + c * sq + 2} y={y + r * sq + 2} width={sq - 4} height={sq - 4} rx={4} fill={alpha(INK.gold, 0.55 * a)} stroke={alpha(INK.gold, a)} strokeWidth={2} />;
      })}
    </g>
  );
};

/** A green tick centred at (x, y), drawn with `draw` (0..1). */
export const Tick: React.FC<{ x: number; y: number; s: number; draw: number }> = ({ x, y, s, draw }) => {
  if (draw <= 0) return null;
  const len = 2.2 * s;
  return (
    <g>
      <circle cx={x} cy={y} r={s * 0.95} fill={alpha(INK.ok, 0.16 * draw)} stroke={alpha(INK.ok, 0.8 * draw)} strokeWidth={3} />
      <path
        d={`M ${x - s * 0.45} ${y + s * 0.02} L ${x - s * 0.1} ${y + s * 0.38} L ${x + s * 0.5} ${y - s * 0.35}`}
        fill="none"
        stroke={INK.ok}
        strokeWidth={Math.max(4, s * 0.16)}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={len}
        strokeDashoffset={len * (1 - draw)}
      />
    </g>
  );
};
