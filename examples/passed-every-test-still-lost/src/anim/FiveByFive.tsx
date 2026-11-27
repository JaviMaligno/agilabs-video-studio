import React from 'react';
import { Img, staticFile } from 'remotion';
import { fontFamily } from '../theme.ts';
import { STAGE } from '../layout.ts';
import type { AnimProps } from './types.ts';
import { C, alpha } from './FiveByFive.palette.ts';
import { MOVE_LIMIT } from './FiveByFive.data.ts';
import {
  ARMY,
  CAPTURE_SQ,
  CAPTURED,
  CHESS,
  FLOOR_SQUARES,
  G,
  GOOD_RAY_X,
  MAIN_RAY,
  SHAFT_W,
  depthY,
  frameState,
  randomBoard,
  type FiveByFiveProps,
  type FiveByFiveState,
  type PieceKind,
} from './FiveByFive.state.ts';

export { frameState };
export type { FiveByFiveProps };

const WOOD_LIGHT = staticFile('fivebyfive/wood-light.png');
const WOOD_DARK = staticFile('fivebyfive/wood-dark.png');

/** Gold crown path centred on (0, 0), about 2r wide. */
export const crownPath = (r: number): string =>
  `M ${-r} ${0.55 * r} L ${-r} ${-0.45 * r} L ${-0.5 * r} ${0.05 * r} L 0 ${-0.7 * r} L ${0.5 * r} ${0.05 * r} L ${r} ${-0.45 * r} L ${r} ${0.55 * r} Z`;

// ---------------------------------------------------------------------------------------------
// Chess-like figures, drawn in a 100-unit box centred on the square (base at y = 40).

const BASE = 'M -26 30 L 26 30 Q 30 30 30 35 L 30 40 Q 30 44 26 44 L -26 44 Q -30 44 -30 40 L -30 35 Q -30 30 -26 30 Z';
const SHAPES: Record<PieceKind, string[]> = {
  infantry: [BASE, 'M -15 30 Q -12 4 -7 -4 L 7 -4 Q 12 4 15 30 Z', 'M -10 -4 L 10 -4 L 10 -10 L -10 -10 Z', 'M 0 -32 A 13 13 0 1 1 -0.01 -32 Z'],
  cavalry: [BASE, 'M -18 30 L -15 6 Q -22 -6 -12 -20 L 0 -38 L 5 -28 Q 22 -20 24 -2 L 15 3 L 5 -5 Q 3 10 16 30 Z'],
  king: [BASE, 'M -18 30 L -12 -12 L 12 -12 L 18 30 Z', 'M -16 -12 L 16 -12 L 14 -20 L -14 -20 Z', 'M -3 -44 L 3 -44 L 3 -36 L 10 -36 L 10 -30 L 3 -30 L 3 -20 L -3 -20 L -3 -30 L -10 -30 L -10 -36 L -3 -36 Z'],
  rook: [BASE, 'M -16 30 L -13 -12 L 13 -12 L 16 30 Z', 'M -20 -12 L -20 -34 L -12 -34 L -12 -26 L -4 -26 L -4 -34 L 4 -34 L 4 -26 L 12 -26 L 12 -34 L 20 -34 L 20 -12 Z'],
  knight: [BASE, 'M -18 30 L -15 6 Q -22 -6 -12 -20 L 0 -38 L 5 -28 Q 22 -20 24 -2 L 15 3 L 5 -5 Q 3 10 16 30 Z'],
  // The general: a king's body wearing a crown.
  general: [BASE, 'M -18 30 L -12 -10 L 12 -10 L 18 30 Z', 'M -16 -10 L 16 -10 L 14 -17 L -14 -17 Z', 'M -16 -17 L -16 -38 L -8 -27 L 0 -44 L 8 -27 L 16 -38 L 16 -17 Z'],
};

const Piece: React.FC<{ kind: PieceKind; side: 0 | 1; x: number; y: number; cell: number; opacity: number }> = ({ kind, side, x, y, cell, opacity }) => {
  if (opacity <= 0.001) return null;
  const s = (cell * 0.8) / 100;
  const fill = side === 0 ? C.text : C.bg1;
  const edge = side === 0 ? C.bg1 : alpha(C.text, 0.85);
  return (
    <g opacity={opacity} transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={3} cy={42} rx={32} ry={8} fill={alpha(C.bg0, 0.35)} />
      {SHAPES[kind].map((d, i) => (
        <path key={i} d={d} fill={fill} stroke={edge} strokeWidth={4} strokeLinejoin="round" />
      ))}
      {(kind === 'knight' || kind === 'cavalry') && <circle cx={6} cy={-20} r={3} fill={edge} />}
    </g>
  );
};

const Check: React.FC<{ x: number; y: number; s: number; color?: string }> = ({ x, y, s, color = C.ok }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={17} fill={alpha(color, 0.22)} />
    <path d="M -8 0 L -2 7 L 9 -7" fill="none" stroke={color} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

const Cross: React.FC<{ x: number; y: number; r: number; color: string; opacity: number; w?: number }> = ({ x, y, r, color, opacity, w = 3.5 }) =>
  opacity > 0 ? (
    <g opacity={opacity} stroke={color} strokeWidth={w} strokeLinecap="round">
      <line x1={x - r} y1={y - r} x2={x + r} y2={y + r} />
      <line x1={x - r} y1={y + r} x2={x + r} y2={y - r} />
    </g>
  ) : null;

// ---------------------------------------------------------------------------------------------
// Board geometry from the look.

const boardGeom = (grid: number) => {
  const size = G.board.size8 + (G.board.size5 - G.board.size8) * grid;
  return { size, x0: G.board.cx - size / 2, y0: G.board.cy - size / 2 };
};

/** Dark squares of an n x n board as one path, in board pixels. */
const darkPath = (n: number, size: number): string => {
  const c = size / n;
  let d = '';
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if ((r + k) % 2 === 1) d += `M ${k * c} ${r * c} h ${c} v ${c} h ${-c} Z `;
  return d;
};

/** The wooden board: textures as <Img> (Remotion waits for them), dark squares clipped from the walnut. */
const WoodBoard: React.FC<{ s: FiveByFiveState }> = ({ s }) => {
  const L = s.look;
  if (L.board <= 0.001) return null;
  const { size, x0, y0 } = boardGeom(L.grid);
  const frame = size * 0.045;
  const layer = (n: number, op: number) =>
    op > 0.001 ? (
      <div style={{ position: 'absolute', left: 0, top: 0, width: size, height: size, opacity: op }}>
        <Img src={WOOD_LIGHT} style={{ position: 'absolute', left: 0, top: 0, width: size, height: size, objectFit: 'cover' }} />
        <Img src={WOOD_DARK} style={{ position: 'absolute', left: 0, top: 0, width: size, height: size, objectFit: 'cover', clipPath: `path('${darkPath(n, size)}')` }} />
      </div>
    ) : null;
  return (
    <div style={{ position: 'absolute', left: x0 - frame, top: y0 - frame, width: size + 2 * frame, height: size + 2 * frame, opacity: L.board * (1 - 0.55 * L.ghost) }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: frame * 0.6, overflow: 'hidden', boxShadow: `0 18px 50px ${alpha(C.bg0, 0.7)}` }}>
        <Img src={WOOD_DARK} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
        <div style={{ position: 'absolute', inset: 0, background: alpha(C.bg0, 0.42) }} />
      </div>
      <div style={{ position: 'absolute', left: frame, top: frame, width: size, height: size }}>
        {layer(8, 1 - L.grid)}
        {layer(5, L.grid)}
      </div>
    </div>
  );
};

/** Everything on top of the wood: pieces, readout, crown, ✕, rose tint. */
const BoardMarks: React.FC<{ s: FiveByFiveState }> = ({ s }) => {
  const L = s.look;
  if (L.board <= 0.001) return null;
  const { size, x0, y0 } = boardGeom(L.grid);
  const c8 = size / 8;
  const c5 = size / 5;
  const at8 = (c: number, r: number) => ({ x: x0 + (c + 0.5) * c8, y: y0 + (r + 0.5) * c8 });
  const at5 = (c: number, r: number) => ({ x: x0 + (c + 0.5) * c5, y: y0 + (r + 0.5) * c5 });
  const pieceOp = 1 - 0.35 * L.ghost;
  const capPos = (i: number) => {
    const p = ARMY[i];
    const to = p.cap ?? p.start;
    return at5(p.start[0] + (to[0] - p.start[0]) * L.cap, p.start[1] + (to[1] - p.start[1]) * L.cap);
  };
  const generals = ARMY.map((p, i) => (p.kind === 'general' ? i : -1)).filter((i) => i >= 0);
  const wGeneral = capPos(2);
  const rb = randomBoard(L.randomMove);
  const xSq = at5(CAPTURE_SQ[0], CAPTURE_SQ[1]);
  const gold = L.capGold;
  return (
    <g opacity={L.board}>
      {/* Ghost outline: this board is one of the test's quick games. */}
      {L.ghost > 0 && (
        <rect x={x0 - 14} y={y0 - 14} width={size + 28} height={size + 28} rx={14} fill={alpha(C.text, 0.05 * L.ghost)} stroke={alpha(C.muted, 0.7 * L.ghost)} strokeWidth={3} strokeDasharray="14 10" />
      )}
      {/* Rose: the rulebook is wrong about this position. */}
      {L.rose > 0 && <rect x={x0} y={y0} width={size} height={size} fill={C.rose} opacity={0.38 * L.rose} />}

      {/* Real chess: a long endgame. */}
      <g opacity={L.chess}>
        <Piece kind="rook" side={0} {...at8(CHESS.wRook[0], CHESS.wRook[1])} cell={c8} opacity={1} />
        <Piece kind="knight" side={1} {...at8(CHESS.bKnight[0], CHESS.bKnight[1])} cell={c8} opacity={1} />
        <Piece kind="king" side={1} {...at8(s.kings.b[0], s.kings.b[1])} cell={c8} opacity={1} />
        <Piece kind="king" side={0} {...at8(s.kings.w[0], s.kings.w[1])} cell={c8} opacity={1} />
      </g>

      {/* army5x5a, a good game: start → position at the cap. */}
      {L.army > 0 &&
        ARMY.map((p, i) => <Piece key={`a${i}`} kind={p.kind} side={p.side} {...capPos(i)} cell={c5} opacity={L.army * pieceOp * (p.cap ? 1 : 1 - L.cap)} />)}

      {/* The random game. */}
      {L.randomPieces > 0 &&
        ARMY.map((p, i) => <Piece key={`r${i}`} kind={p.kind} side={p.side} {...at5(rb[i].c, rb[i].r)} cell={c5} opacity={L.randomPieces * pieceOp * (i === CAPTURED ? rb[i].alive : 1)} />)}
      {L.randomPieces > 0 && s.captureX > 0 && (
        <g opacity={L.randomPieces}>
          <circle cx={xSq.x} cy={xSq.y} r={c5 * 0.46 * (0.6 + 0.4 * s.captureX)} fill="none" stroke={C.roseText} strokeWidth={5} opacity={s.captureX} />
          <Cross x={xSq.x + c5 * 0.32} y={xSq.y - c5 * 0.32} r={c5 * 0.13} color={C.roseText} opacity={s.captureX} w={7} />
        </g>
      )}

      {/* Rings around the generals (named in the voice). */}
      {s.generalRing > 0 &&
        generals.map((i) => {
          const g = capPos(i);
          return <circle key={i} cx={g.x} cy={g.y} r={c5 * 0.5} fill="none" stroke={C.gold} strokeWidth={5} opacity={s.generalRing} />;
        })}
      {/* More pieces: halos under the side that is ahead. */}
      {s.halo > 0 &&
        ARMY.map((p, i) => (p.side === 0 ? <circle key={`h${i}`} cx={capPos(i).x} cy={capPos(i).y} r={c5 * 0.44} fill={alpha(C.gold, 0.35 * s.halo)} /> : null))}

      {/* The winner's crown, over the general of the side with more pieces. */}
      {L.crown > 0 && (
        <g transform={`translate(${wGeneral.x} ${wGeneral.y - c5 * 0.6}) scale(${0.6 + 0.4 * L.crown})`} opacity={L.crown}>
          <circle r={c5 * 0.42} fill={alpha(C.gold, 0.25)} />
          <path d={crownPath(c5 * 0.28)} fill={C.gold} stroke={C.bg0} strokeWidth={3} />
        </g>
      )}

      {/* Move readout over the board. */}
      {L.readout > 0 && (
        <text x={G.board.cx} y={G.readoutY} textAnchor="middle" fontFamily={fontFamily} fontSize={40} fontWeight={800} fill={C.text} opacity={L.readout} style={{ fontVariantNumeric: 'tabular-nums' }}>
          {/* At the cap the readout names it instead of its number (the article never gives it). */}
          {s.readoutValue >= MOVE_LIMIT ? (
            <tspan fill={gold > 0.5 ? C.gold : C.text}>move cap</tspan>
          ) : (
            <>
              move <tspan fill={C.text}>{s.readoutValue}</tspan>
            </>
          )}
        </text>
      )}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------
// The move counter as a shaft.

const Shaft: React.FC<{ s: FiveByFiveState }> = ({ s }) => {
  const L = s.look;
  if (L.shaft <= 0.001) return null;
  const { x0, x1, lip, floor, band } = G.shaft;
  const W = SHAFT_W;
  const mid = x0 + W / 2;
  const sq = (W - 40) / FLOOR_SQUARES;
  return (
    <g opacity={L.shaft}>
      <defs>
        <linearGradient id="fxf-shaft" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.bg1} stopOpacity={0.95} />
          <stop offset="1" stopColor={C.bg0} stopOpacity={0.95} />
        </linearGradient>
        <filter id="fxf-blur" x="-50%" y="-10%" width="200%" height="120%">
          <feGaussianBlur stdDeviation={10} />
        </filter>
        <filter id="fxf-soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={16} />
        </filter>
        <radialGradient id="fxf-pool" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={C.gold} stopOpacity={0.9} />
          <stop offset="0.55" stopColor={C.gold} stopOpacity={0.35} />
          <stop offset="1" stopColor={C.gold} stopOpacity={0} />
        </radialGradient>
        <pattern id="fxf-hatch" patternUnits="userSpaceOnUse" width={14} height={14} patternTransform="rotate(45)">
          <line x1={0} y1={0} x2={0} y2={14} stroke={alpha(C.rose, 0.5)} strokeWidth={3} />
        </pattern>
      </defs>

      {/* Walls and depth ticks. */}
      <rect x={x0} y={lip} width={W} height={floor - lip} fill="url(#fxf-shaft)" />
      <line x1={x0} y1={lip} x2={x0} y2={floor} stroke={alpha(C.muted, 0.4)} strokeWidth={3} />
      <line x1={x1} y1={lip} x2={x1} y2={floor} stroke={alpha(C.muted, 0.4)} strokeWidth={3} />
      <line x1={x0 - 20} y1={lip} x2={x1 + 20} y2={lip} stroke={alpha(C.muted, 0.55)} strokeWidth={3} />
      {[25, 50, 75].map((m) => (
        <g key={m}>
          <line x1={x0 - 14} y1={depthY(m)} x2={x0} y2={depthY(m)} stroke={alpha(C.muted, 0.6)} strokeWidth={3} />
          <line x1={x0} y1={depthY(m)} x2={x1} y2={depthY(m)} stroke={alpha(C.muted, 0.07)} strokeWidth={2} />
        </g>
      ))}
      <text x={x0 - 22} y={lip + 10} textAnchor="end" fontFamily={fontFamily} fontSize={28} fontWeight={600} fill={C.muted}>
        start
      </text>

      {/* Regions: where the test looks, where the calculator plays. */}
      {L.bandShallow > 0 && <rect x={x0 + 3} y={lip} width={W - 6} height={depthY(50) - lip} fill={alpha(C.ok, 0.14 * L.bandShallow)} />}
      {L.bandDeep > 0 && <rect x={x0 + 3} y={depthY(84)} width={W - 6} height={floor - depthY(84)} fill={alpha(C.gold, 0.18 * L.bandDeep)} />}

      {/* Good games: a warm glow pouring down and pooling on the floor. */}
      {L.glow > 0 && (
        <g opacity={L.glow}>
          <ellipse cx={mid} cy={floor - 8} rx={(W / 2 + 30) * (0.4 + 0.6 * s.pool)} ry={80 * (1 + 0.25 * s.poolPulse)} fill="url(#fxf-pool)" opacity={s.pool} />
          <g filter="url(#fxf-blur)">
            {s.strands.map((st, i) =>
              st.draw > 0 ? <line key={i} x1={st.x} y1={lip} x2={st.x} y2={lip + (st.yEnd - lip) * st.draw} stroke={C.gold} strokeWidth={34} strokeLinecap="round" opacity={0.2} /> : null,
            )}
          </g>
          {s.strands.map((st, i) =>
            st.draw > 0 ? (
              <g key={i}>
                <line x1={st.x} y1={lip} x2={st.x} y2={lip + (st.yEnd - lip) * st.draw} stroke={alpha(C.gold, 0.5)} strokeWidth={3.5} strokeLinecap="round" />
                {st.draw >= 1 && st.yEnd < floor - 1 && <circle cx={st.x} cy={st.yEnd} r={5} fill={alpha(C.gold, 0.8)} />}
              </g>
            ) : null,
          )}
          {s.pulse.opacity > 0 && (
            <ellipse cx={mid} cy={lip + (floor - lip) * s.pulse.at} rx={W / 2 - 10} ry={30} fill={C.gold} opacity={0.55 * s.pulse.opacity} filter="url(#fxf-soft)" />
          )}
        </g>
      )}
      {/* The long good game, down to the cap. */}
      {L.goodRay > 0 && s.goodDraw > 0 && (
        <g opacity={L.goodRay}>
          <line x1={GOOD_RAY_X} y1={lip} x2={GOOD_RAY_X} y2={lip + (floor - lip) * s.goodDraw} stroke={C.gold} strokeWidth={7} strokeLinecap="round" />
          <circle cx={GOOD_RAY_X} cy={lip + (floor - lip) * s.goodDraw} r={11} fill={C.gold} />
        </g>
      )}

      {/* Random games: dashed rays that stop where the game ended. */}
      {L.rays > 0 &&
        s.rays.map((r, i) =>
          r.draw > 0 ? (
            <g key={i} opacity={L.rays}>
              <line x1={r.x} y1={lip} x2={r.x} y2={lip + (r.yEnd - lip) * r.draw} stroke={alpha(C.text, 0.8)} strokeWidth={3} strokeDasharray="10 8" />
              {r.floor ? (
                <circle cx={r.x} cy={r.yEnd - 4} r={8 + 10 * s.rayFloorPulse} fill={C.text} opacity={r.end} />
              ) : (
                <Cross x={r.x} y={r.yEnd} r={8} color={C.text} opacity={r.end} />
              )}
            </g>
          ) : null,
        )}
      {L.mainRay > 0 && s.mainDraw > 0 && (
        <g opacity={L.mainRay}>
          <line x1={MAIN_RAY.x} y1={lip} x2={MAIN_RAY.x} y2={lip + (depthY(MAIN_RAY.len) - lip) * s.mainDraw} stroke={C.text} strokeWidth={5} strokeDasharray="12 8" />
          <Cross x={MAIN_RAY.x} y={depthY(MAIN_RAY.len)} r={11} color={C.roseText} opacity={s.captureX} w={5} />
        </g>
      )}
      {/* The test's games again, each with a tick. */}
      {/* The rare one dips near the cap and still stops short: rare, not unreachable. */}
      {L.missed > 0 &&
        s.missed.map((r, i) =>
          r.draw > 0 ? (
            <g key={i} opacity={L.missed}>
              <line x1={r.x} y1={lip} x2={r.x} y2={lip + (r.yEnd - lip) * r.draw} stroke={r.rare ? C.accentText : alpha(C.text, 0.8)} strokeWidth={r.rare ? 5 : 3} strokeDasharray="10 8" />
              {r.rare && s.rarePulse > 0 && <circle cx={r.x} cy={r.yEnd} r={14 + 26 * s.rarePulse} fill="none" stroke={C.accentText} strokeWidth={4} opacity={s.rarePulse} />}
              <Cross x={r.x} y={r.yEnd} r={r.rare ? 11 : 8} color={r.rare ? C.accentText : C.text} opacity={r.end} w={r.rare ? 5 : 3.5} />
              {L.ticks > 0 && r.tick > 0 && <Check x={r.x} y={G.tickY} s={0.55 * (0.7 + 0.3 * r.tick)} />}
            </g>
          ) : null,
        )}

      {/* Positions the calculator visits: right almost everywhere, wrong on the floor. */}
      {L.squares > 0 &&
        s.squares.map((q, i) =>
          q.pop > 0 ? (
            <rect key={i} x={q.x - 7 * q.pop} y={q.y - 7 * q.pop} width={14 * q.pop} height={14 * q.pop} rx={4} fill={q.rose ? C.rose : alpha(C.ok, 0.9)} stroke={q.rose ? C.roseText : 'none'} strokeWidth={3} />
          ) : null,
        )}

      {/* The floor: the move cap, where the rare rule lives. */}
      <line x1={x0 - 20} y1={floor} x2={x1 + 20} y2={floor} stroke={C.text} strokeWidth={5} />
      <rect x={x0} y={floor} width={W} height={band} fill={alpha(C.card, 0.92)} />
      <text x={x0 - 22} y={floor + 36} textAnchor="end" fontFamily={fontFamily} fontSize={36} fontWeight={800} fill={C.text}>
        cap
      </text>
      {/* Depth ticks and the cap carry no numbers: the article never gives the cap's value. */}
      <text x={x0 - 22} y={floor - 8} textAnchor="end" fontFamily={fontFamily} fontSize={24} fontWeight={600} fill={C.muted}>
        move
      </text>
      {L.truth > 0 && (
        <g opacity={L.truth}>
          <rect x={x0} y={floor} width={W} height={band} fill={alpha(C.gold, 0.18)} />
          <path d={crownPath(17)} transform={`translate(${mid - 150} ${floor + band / 2 + 1})`} fill={C.gold} />
          <text x={mid + 22} y={floor + band / 2 + 11} textAnchor="middle" fontFamily={fontFamily} fontSize={32} fontWeight={700} fill={C.gold}>
            more pieces wins
          </text>
        </g>
      )}
      {L.model > 0 && (
        <g opacity={L.model}>
          <rect x={x0} y={floor} width={W} height={band} fill={alpha(C.rose, 0.3)} />
          <rect x={x0} y={floor} width={W} height={band} fill="url(#fxf-hatch)" />
          {L.red > 0 && <rect x={x0} y={floor} width={W} height={band} fill={C.rose} opacity={0.85 * L.red} />}
          {L.red > 0 && <rect x={x0 - 20} y={floor - 30} width={W + 40} height={band + 60} fill={C.rose} opacity={0.35 * L.red} filter="url(#fxf-soft)" />}
          {L.patch > 0 &&
            s.floorSquares.map((h, i) =>
              h > 0 ? (
                <rect key={i} x={x0 + 20 + i * sq + 4} y={floor + 5} width={sq - 8} height={band - 10} rx={6} fill={C.rose} opacity={L.patch * (0.25 + 0.7 * h)} stroke={C.roseText} strokeWidth={3} />
              ) : null,
            )}
          {/* a solid plate under the words, so the patch outlines never run through them */}
          {L.patch > 0 && <rect x={mid - 132} y={floor + band / 2 - 22} width={264} height={44} rx={12} fill={alpha(C.bg0, 0.92)} stroke={alpha(C.roseText, 0.8)} strokeWidth={2} opacity={L.patch} />}
          <text x={mid} y={floor + band / 2 + 11} textAnchor="middle" fontFamily={fontFamily} fontSize={32} fontWeight={800} fill={L.red > 0.5 ? C.text : C.roseText}>
            rulebook: draw
          </text>
        </g>
      )}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------
// Left-panel pieces that replace the board for a while.

const FiftyPanel: React.FC<{ s: FiveByFiveState }> = ({ s }) => {
  const o = s.look.fifty;
  if (o <= 0.001) return null;
  const cx = G.right.cx;
  return (
    <g opacity={o}>
      <text x={cx} y={430} textAnchor="middle" fontFamily={fontFamily} fontSize={190} fontWeight={800} fill={C.text} style={{ fontVariantNumeric: 'tabular-nums' }} transform={`translate(${cx} 370) scale(${0.9 + 0.1 * s.fiftyPop}) translate(${-cx} -370)`}>
        {s.fiftyCount}
      </text>
      <text x={cx} y={490} textAnchor="middle" fontFamily={fontFamily} fontSize={34} fontWeight={600} fill={C.muted}>
        moves without a capture
      </text>
      {s.fiftyDraw > 0 && (
        <g transform={`translate(${cx} 590) rotate(-6) scale(${1.6 - 0.6 * s.fiftyDraw})`} opacity={Math.min(1, s.fiftyDraw * 3)}>
          <rect x={-120} y={-48} width={240} height={96} rx={16} fill={alpha(C.bg0, 0.9)} stroke={C.accentText} strokeWidth={7} />
          <text x={0} y={22} textAnchor="middle" fontFamily={fontFamily} fontSize={64} fontWeight={800} fill={C.accentText} letterSpacing="0.04em">
            draw
          </text>
        </g>
      )}
      <text x={cx} y={738} textAnchor="middle" fontFamily={fontFamily} fontSize={42} fontWeight={700} fill={C.gold} opacity={s.fiftyLabel}>
        only deep into a long game
      </text>
    </g>
  );
};

const ArmyLabel: React.FC<{ o: number }> = ({ o }) =>
  o > 0.001 ? (
    <g opacity={o} fontFamily={fontFamily}>
      <text x={G.right.cx} y={420} textAnchor="middle" fontSize={40} fontWeight={700} fill={C.muted}>
        My tests:
      </text>
      <text x={G.right.cx} y={485} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.text}>
        5×5 chess variant
      </text>
      <text x={G.right.cx} y={545} textAnchor="middle" fontSize={36} fontWeight={600} fill={C.text} style={{ fontFeatureSettings: '"calt" 0' }}>
        from the DeepMind paper (army5x5a)
      </text>
    </g>
  ) : null;

const Bars: React.FC<{ s: FiveByFiveState }> = ({ s }) => {
  const o = s.look.bars;
  if (o <= 0.001) return null;
  const x0 = 220;
  const W = 660;
  const rows = [
    { y: 380, label: 'random games · 2.5%', value: 0.025, grow: s.barRandom, fill: alpha(C.text, 0.9), tone: C.text },
    { y: 600, label: 'good games · roughly half', value: 0.5, grow: s.barGood, fill: C.gold, tone: C.gold },
  ];
  return (
    <g opacity={o} fontFamily={fontFamily}>
      <text x={x0} y={262} fontSize={30} fontWeight={600} fill={C.muted}>
        games the rule decides
      </text>
      {rows.map((r) => (
        <g key={r.label}>
          <text x={x0} y={r.y - 26} fontSize={44} fontWeight={800} fill={r.tone} opacity={Math.min(1, r.grow * 2)}>
            {r.label}
          </text>
          <rect x={x0} y={r.y} width={W} height={56} rx={12} fill={alpha(C.muted, 0.14)} />
          <rect x={x0} y={r.y} width={Math.max(r.grow > 0 ? 12 : 0, W * r.value * r.grow)} height={56} rx={12} fill={r.fill} />
          <line x1={x0 + W * 0.5} y1={r.y - 6} x2={x0 + W * 0.5} y2={r.y + 62} stroke={alpha(C.muted, 0.35)} strokeWidth={2} strokeDasharray="6 6" />
        </g>
      ))}
    </g>
  );
};

/** The rulebook as a notebook: the crown line is struck out. */
const Notebook: React.FC<{ s: FiveByFiveState }> = ({ s }) => {
  const o = s.look.notebook;
  if (o <= 0.001) return null;
  const x = 230;
  const y = 236;
  const w = 640;
  const h = 500;
  const lineY = (i: number) => y + 150 + i * 78;
  const strikeW = (w - 70) * s.look.strike;
  return (
    <g opacity={o} fontFamily={fontFamily} transform={`translate(0 ${(1 - o) * 30})`}>
      <rect x={x + 10} y={y + 14} width={w} height={h} rx={18} fill={alpha(C.bg0, 0.6)} />
      <rect x={x} y={y} width={w} height={h} rx={18} fill={C.text} />
      {Array.from({ length: 5 }, (_, i) => (
        <line key={i} x1={x + 40} y1={lineY(i) + 14} x2={x + w - 40} y2={lineY(i) + 14} stroke={alpha(C.muted, 0.45)} strokeWidth={2} />
      ))}
      {Array.from({ length: 7 }, (_, i) => (
        <circle key={i} cx={x + 70 + i * 84} cy={y} r={12} fill={C.bg1} stroke={C.muted} strokeWidth={3} />
      ))}
      <text x={x + 40} y={y + 82} fontSize={40} fontWeight={800} fill={C.bg1}>
        the rulebook
      </text>
      {/* Row 28: this one is written by hand (the AI-written one comes up in row 31). */}
      <text x={x + w - 40} y={y + 82} textAnchor="end" fontSize={28} fontWeight={600} fill={C.muted}>
        written by hand
      </text>
      {['legal moves', 'what happens next', 'who won: general taken'].map((txt, i) => (
        <text key={txt} x={x + 48} y={lineY(i)} fontSize={34} fontWeight={600} fill={C.bg1}>
          {txt}
        </text>
      ))}
      <g opacity={1 - 0.45 * s.look.strike}>
        <path d={crownPath(15)} transform={`translate(${x + 66} ${lineY(3) - 10})`} fill={C.gold} stroke={C.bg1} strokeWidth={2} />
        <text x={x + 96} y={lineY(3)} fontSize={30} fontWeight={700} fill={C.bg1}>
          moves run out: more pieces wins
        </text>
      </g>
      {strikeW > 0 && <line x1={x + 40} y1={lineY(3) - 11} x2={x + 40 + strikeW} y2={lineY(3) - 13} stroke={C.rose} strokeWidth={8} strokeLinecap="round" />}
    </g>
  );
};

const Stamp: React.FC<{ s: FiveByFiveState }> = ({ s }) => {
  const L = s.look;
  if (L.stamp <= 0.001) return null;
  const small = L.stampSmall;
  const cx = 530;
  const cy = 450 + (300 - 450) * small;
  const sc = (1 - 0.38 * small) * (1.7 - 0.7 * s.stampPop);
  return (
    <g opacity={L.stamp} fontFamily={fontFamily}>
      <g transform={`translate(${cx} ${cy}) rotate(-5) scale(${sc})`}>
        <rect x={-340} y={-60} width={680} height={120} rx={18} fill={alpha(C.bg0, 0.92)} stroke={C.ok} strokeWidth={8} />
        <text x={0} y={20} textAnchor="middle" fontSize={58} fontWeight={800} fill={C.ok} letterSpacing="0.03em">
          TEST PASSED · 100%
        </text>
      </g>
      <text x={cx} y={cy + 118 - 40 * small} textAnchor="middle" fontSize={34 - 6 * small} fontWeight={600} fill={C.muted} opacity={L.sub}>
        on random games
      </text>
    </g>
  );
};

const Tile: React.FC<{ s: FiveByFiveState }> = ({ s }) => {
  const o = s.look.tile;
  if (o <= 0.001) return null;
  return (
    <g opacity={o} fontFamily={fontFamily} transform={`translate(0 ${(1 - o) * 24})`}>
      <text x={530} y={590} textAnchor="middle" fontSize={130} fontWeight={800} fill={C.ok}>
        ≥98%
      </text>
      <text x={530} y={660} textAnchor="middle" fontSize={40} fontWeight={700} fill={C.text}>
        right where the calculator plays
      </text>
    </g>
  );
};

const Legend: React.FC<{ s: FiveByFiveState }> = ({ s }) => {
  const L = s.look;
  if (L.legendTest <= 0.001 && L.legendCalc <= 0.001) return null;
  const yTest = (G.shaft.lip + depthY(50)) / 2;
  const yCalc = (depthY(84) + G.shaft.floor + G.shaft.band) / 2;
  const end = 920;
  return (
    <g fontFamily={fontFamily}>
      <g opacity={L.legendTest}>
        <Check x={360} y={yTest - 12} s={1.5} />
        <text x={400} y={yTest} fontSize={52} fontWeight={800} fill={C.ok}>
          the test
        </text>
        <line x1={660} y1={yTest - 14} x2={end} y2={yTest - 14} stroke={alpha(C.ok, 0.6)} strokeWidth={3} strokeDasharray="8 8" />
      </g>
      <g opacity={L.legendCalc}>
        <circle cx={360} cy={yCalc - 14} r={24} fill={alpha(C.gold, 0.45)} />
        <circle cx={360} cy={yCalc - 14} r={10} fill={C.gold} />
        <text x={400} y={yCalc} fontSize={52} fontWeight={800} fill={C.gold}>
          the calculator
        </text>
        <line x1={790} y1={yCalc - 14} x2={end} y2={yCalc - 14} stroke={alpha(C.gold, 0.6)} strokeWidth={3} strokeDasharray="8 8" />
      </g>
    </g>
  );
};

const Card: React.FC<{ s: FiveByFiveState }> = ({ s }) => {
  const o = s.look.card;
  if (o <= 0.001) return null;
  const pop = s.cardPop;
  const cx = 960;
  const cy = 480;
  return (
    <g opacity={o} fontFamily={fontFamily} transform={`translate(${cx} ${cy}) scale(${0.92 + 0.08 * pop}) translate(${-cx} ${-cy})`}>
      <rect x={cx - 640} y={cy - 170} width={1280} height={340} rx={30} fill={alpha(C.card, 0.97)} stroke={alpha(C.accentText, 0.6)} strokeWidth={3} />
      <text x={cx} y={cy - 8} textAnchor="middle" fontSize={64} fontWeight={800} fill={C.text}>
        So is every mistake in a rulebook
      </text>
      <text x={cx} y={cy + 82} textAnchor="middle" fontSize={64} fontWeight={800} fill={C.text}>
        a <tspan fill={C.roseText}>disaster</tspan> waiting to happen?
      </text>
    </g>
  );
};

// ---------------------------------------------------------------------------------------------

/** Landscape drawing (1920x1080 frame pixels). */
const Landscape: React.FC<{ s: FiveByFiveState }> = ({ s }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
    <div style={{ position: 'absolute', inset: 0, opacity: s.look.dim }}>
      <WoodBoard s={s} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, fontFamily }}>
        <BoardMarks s={s} />
        <FiftyPanel s={s} />
        <ArmyLabel o={s.look.armyLabel} />
        <Shaft s={s} />
        <Bars s={s} />
        <Notebook s={s} />
        <Stamp s={s} />
        <Tile s={s} />
        <Legend s={s} />
      </svg>
    </div>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, fontFamily }}>
      <Card s={s} />
    </svg>
  </div>
);

/**
 * Chapter 3 on one board and one move counter. Landscape only (the long format); in the vertical
 * frame the landscape drawing is scaled into the stage, a stopgap that is not rendered.
 */
export const FiveByFive: React.FC<AnimProps & FiveByFiveProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  if (!p.vertical) return <Landscape s={s} />;
  const st = STAGE.vertical;
  const k = st.w / 1920;
  return (
    <div style={{ position: 'absolute', left: st.side, top: st.top + (st.h - 1080 * k) / 2, width: 1920, height: 1080, transform: `scale(${k})`, transformOrigin: '0 0' }}>
      <Landscape s={s} />
    </div>
  );
};
