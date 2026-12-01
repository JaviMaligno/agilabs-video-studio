// The recipe card: chapter 7, "What I'd do" (rows 59-62). See RecipeCard.state.ts for the beats.
// Laid out for landscape (1920x1080): the kitchen board faint behind, the card in the middle with
// three slots, each with its small drawing on the left and its words on the right. The vertical
// cut (not rendered for the long video) fits the same drawing into its stage.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, alpha } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import type { AnimProps } from './types.ts';
import { Canvas } from './Canvas.tsx';
import { fitInto, stageBox } from './canvas.ts';
import { INK, KitchenBoard, MiniBoard, Tick } from './kitchenBoard.tsx';
import { RECIPE_ITEMS, frameState, type RecipeCardProps } from './RecipeCard.state.ts';

export { frameState };
export type { RecipeCardProps };

const CARD = { x: 300, y: 160, w: 1320, h: 650 };
const ROW_H = 196;
const ROW_Y0 = CARD.y + 22;
const ICON = 150;
const ICON_X = CARD.x + 60;
const NUM_X = CARD.x + 300;
const TEXT_X = CARD.x + 370;
const SIZE = 50;

const seg = (k: number, a: number, b: number) => Math.max(0, Math.min(1, (k - a) / (b - a)));

/** 1 · a long game: the glow snakes across the whole small board, then a tick. */
const LONG_GAME: [number, number][] = [
  [0, 4], [1, 4], [1, 3], [2, 3], [2, 2], [3, 2], [3, 1], [4, 1], [4, 0],
];
const IconLongGame: React.FC<{ x: number; y: number; draw: number }> = ({ x, y, draw }) => (
  <g>
    <MiniBoard x={x} y={y} size={ICON - 10} path={LONG_GAME} draw={seg(draw, 0, 0.8)} />
    <Tick x={x + ICON - 4} y={y + 8} s={26} draw={seg(draw, 0.8, 1)} />
  </g>
);

/** 2 · the rulebook: a notebook whose lines are written in, a pencil at the pen point. */
const IconWriteDown: React.FC<{ x: number; y: number; draw: number }> = ({ x, y, draw }) => {
  const w = 118;
  const h = 140;
  const lx = x + 18;
  const lw = w - 34;
  const rows = 4;
  const k = draw * rows;
  const cur = Math.min(rows - 1, Math.floor(k));
  const curK = Math.min(1, k - cur);
  const penX = lx + lw * (draw >= 1 ? 1 : curK);
  const penY = y + 32 + cur * 26;
  return (
    <g transform={`translate(${16} 4)`}>
      <rect x={x} y={y} width={w} height={h} rx={8} fill={C.card} stroke={alpha(C.accentText, 0.8)} strokeWidth={3} />
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} cx={x} cy={y + 22 + i * 32} r={5} fill={C.bg0} stroke={alpha(C.muted, 0.7)} strokeWidth={2} />
      ))}
      {Array.from({ length: rows }, (_, i) => {
        const len = lw * (i === rows - 1 ? 0.6 : 1);
        const p = Math.max(0, Math.min(1, k - i));
        return p > 0 ? <line key={i} x1={lx} x2={lx + len * p} y1={y + 32 + i * 26} y2={y + 32 + i * 26} stroke={C.text} strokeWidth={5} strokeLinecap="round" /> : null;
      })}
      {draw > 0 && draw < 1 && (
        <g transform={`translate(${penX} ${penY}) rotate(-40)`}>
          <rect x={-5} y={-62} width={10} height={54} rx={3} fill={INK.gold} />
          <path d="M -5 -8 L 5 -8 L 0 0 Z" fill={C.text} />
        </g>
      )}
    </g>
  );
};

/** 3 · before you panic: a magnifier finds the rose patch, then the path goes past it. */
const PAST: [number, number][] = [
  [0, 4], [1, 3], [1, 2], [2, 1], [1, 0],
];
const IconLookFirst: React.FC<{ x: number; y: number; draw: number }> = ({ x, y, draw }) => {
  const size = ICON - 10;
  const sq = size / 5;
  const find = seg(draw, 0, 0.45);
  const e = 1 - (1 - find) ** 3;
  const target = { x: x + 4.5 * sq, y: y + 0.5 * sq };
  const startP = { x: x + 2.5 * sq, y: y + 2.5 * sq };
  const mx = startP.x + (target.x - startP.x) * e;
  const my = startP.y + (target.y - startP.y) * e;
  return (
    <g>
      <MiniBoard x={x} y={y} size={size} patchAt={[4, 0]} patch={1} path={PAST} draw={seg(draw, 0.45, 1)} />
      {draw > 0 && (
        <g opacity={Math.min(1, draw * 4)}>
          <circle cx={mx} cy={my} r={sq * 0.95} fill={alpha(C.text, 0.08)} stroke={C.text} strokeWidth={5} />
          <line x1={mx + sq * 0.68} y1={my + sq * 0.68} x2={mx + sq * 1.5} y2={my + sq * 1.5} stroke={C.text} strokeWidth={9} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

const ICONS = [IconLongGame, IconWriteDown, IconLookFirst];

export const RecipeCard: React.FC<AnimProps & RecipeCardProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const drawing = (
    <g>
      <KitchenBoard cx={960} cy={485} size={560} opacity={0.2 * s.board} glow={0.6} patch={1} />
      {s.card > 0 && (
        <g opacity={s.card} transform={`translate(0 ${(1 - s.card) * 24})`}>
          <rect x={CARD.x} y={CARD.y} width={CARD.w} height={CARD.h} rx={28} fill={alpha(C.bg0, 0.84)} stroke={alpha(C.accent, 0.45)} strokeWidth={3} />
          {RECIPE_ITEMS.map((it, i) => {
            const st = s.items[i];
            const y = ROW_Y0 + i * (ROW_H + 10);
            const cy = y + ROW_H / 2;
            const Icon = ICONS[i];
            const textOp = st.appear * (0.62 + 0.38 * st.lit);
            const lines = it.lines as readonly string[];
            return (
              <g key={i}>
                {/* the empty slot, there from the card's arrival */}
                <rect x={CARD.x + 28} y={y} width={CARD.w - 56} height={ROW_H} rx={20} fill={alpha(C.accent, 0.04 + 0.12 * st.lit)} stroke={alpha(C.muted, 0.25 * (1 - st.appear))} strokeWidth={2} strokeDasharray="10 10" />
                {st.lit > 0 && <rect x={CARD.x + 28} y={y + 16} width={8} height={ROW_H - 32} rx={4} fill={C.accent} opacity={st.lit} />}
                <circle cx={NUM_X} cy={cy} r={40} fill={st.appear > 0 ? alpha(C.accent, 0.25 + 0.55 * st.lit) : 'none'} stroke={alpha(C.accentText, 0.35 + 0.65 * st.appear)} strokeWidth={3} />
                <text x={NUM_X} y={cy + 16} textAnchor="middle" fontSize={44} fontWeight={800} fill={st.appear > 0 ? C.text : alpha(C.muted, 0.6)}>
                  {it.n}
                </text>
                {st.appear > 0 && (
                  <g opacity={st.appear}>
                    <Icon x={ICON_X} y={cy - ICON / 2 + 5} draw={st.draw} />
                  </g>
                )}
                {st.appear > 0 && (
                  <g opacity={textOp} transform={`translate(${(1 - st.appear) * 30} 0)`}>
                    {lines.map((ln, j) => (
                      <text key={j} x={TEXT_X} y={cy + 17 + (j - (lines.length - 1) / 2) * (SIZE * 1.2)} fontSize={SIZE} fontWeight={700} fill={C.text}>
                        {ln}
                      </text>
                    ))}
                  </g>
                )}
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
  return (
    <AbsoluteFill style={{ fontFamily }}>
      <Canvas vertical={p.vertical}>{p.vertical ? <g transform={fitInto(stageBox(false), stageBox(true)).transform}>{drawing}</g> : drawing}</Canvas>
    </AbsoluteFill>
  );
};
