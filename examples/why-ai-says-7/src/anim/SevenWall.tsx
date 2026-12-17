// The wall of 7s (rows 1-2): the question, a wall of small chats answering 7 and the counter to
// 900/900, then the nine model chips and the stamp. Vertical layout; see SevenWall.state.ts.
import React from 'react';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { Canvas } from './Canvas.tsx';
import { Bubble } from './chat.tsx';
import { Chip, Note, Stamp, chipW, cl, glow } from './draw.tsx';
import { COLS, EACH_NOTE, MODELS, ORDER, QUESTION, STAMP, TOTAL, frameState, type SevenWallProps } from './SevenWall.state.ts';

export { frameState };
export type { SevenWallProps };

const WALL = { x: 73, y: 430, tw: 144, th: 104, gap: 14 };
const tileAt = (i: number) => ({ x: WALL.x + (i % COLS) * (WALL.tw + WALL.gap), y: WALL.y + Math.floor(i / COLS) * (WALL.th + WALL.gap) });

/** One small chat of the wall: a question bar and a "7" bubble (from the long video's ChatSeven). */
export const Tile: React.FC<{ x: number; y: number; w: number; h: number; opacity?: number; lit?: number }> = ({ x, y, w, h, opacity = 1, lit = 0 }) => {
  if (opacity <= 0.001) return null;
  const k = w / 118;
  return (
    <g opacity={cl(opacity)} style={glow(C.accentText, lit)}>
      <rect x={x} y={y} width={w} height={h} rx={12 * k} fill={C.bg1} stroke={alpha(C.accentText, 0.45 + 0.4 * cl(lit))} strokeWidth={2.5 * k} />
      <rect x={x + w * 0.3} y={y + h * 0.14} width={w * 0.6} height={h * 0.2} rx={h * 0.1} fill={alpha(C.accent, 0.8)} />
      <rect x={x + w * 0.1} y={y + h * 0.44} width={w * 0.34} height={h * 0.42} rx={h * 0.14} fill={C.card} stroke={alpha(C.accentText, 0.6)} strokeWidth={2 * k} />
      <text x={x + w * 0.27} y={y + h * 0.77} textAnchor="middle" fontSize={h * 0.34} fontWeight={800} fill={C.text}>
        7
      </text>
    </g>
  );
};

const chipRow = (labels: readonly string[], size: number, gap: number) => {
  const ws = labels.map((l) => chipW(l, size));
  const total = ws.reduce((a, b) => a + b, 0) + gap * (labels.length - 1);
  let x = 540 - total / 2;
  return ws.map((w) => {
    const at = x;
    x += w + gap;
    return at;
  });
};

export const SevenWall: React.FC<AnimProps & SevenWallProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const shown = Math.round(ORDER.length * s.wall.fill);
  const size = 36;
  const claude = MODELS.slice(0, 5);
  const gpt = MODELS.slice(5);
  const row1 = chipRow(claude, size, 14);
  const row2 = chipRow(gpt, size, 14);
  const done = s.counter.done;
  return (
    <Canvas vertical={p.vertical} design="vertical">
      <Bubble x={1004} y={262} side="user" text={QUESTION} size={42} maxW={760} opacity={s.question.opacity} />
      {ORDER.slice(0, shown).map((i) => {
        const at = tileAt(i);
        return <Tile key={i} x={at.x} y={at.y} w={WALL.tw} h={WALL.th} lit={s.wall.lit} opacity={1 - s.wall.dim} />;
      })}
      {/* the nine models over the middle of the wall */}
      {claude.map((m, i) => (
        <g key={`c${i}`} transform={`translate(0 ${(1 - s.chips[i].pop) * 24})`}>
          <rect x={row1[i]} y={700 - size * 0.85} width={chipW(m, size)} height={size * 1.7} rx={size * 0.85} fill={C.bg0} opacity={cl(s.chips[i].pop)} />
          <Chip x={row1[i]} y={700} text={m} size={size} opacity={s.chips[i].pop} lit={0.4 * s.chips[i].pop} />
        </g>
      ))}
      {gpt.map((m, i) => (
        <g key={`g${i}`} transform={`translate(0 ${(1 - s.chips[5 + i].pop) * 24})`}>
          <rect x={row2[i]} y={800 - size * 0.85} width={chipW(m, size)} height={size * 1.7} rx={size * 0.85} fill={C.bg0} opacity={cl(s.chips[5 + i].pop)} />
          <Chip x={row2[i]} y={800} text={m} size={size} opacity={s.chips[5 + i].pop} lit={0.4 * s.chips[5 + i].pop} color={C.ok} />
        </g>
      ))}
      <Stamp x={540} y={770} text={STAMP} pop={s.stamp.pop} size={66} color={C.warm} rot={-6} />
      <g opacity={cl(s.counter.opacity)} style={glow(C.accentText, done)}>
        <text x={540} y={1222} textAnchor="middle" fill={C.text}>
          <tspan fontSize={92} fontWeight={900}>
            {s.wall.count}/{TOTAL}
          </tspan>
          <tspan fontSize={40} fontWeight={700} fill={C.accentText} dx={18}>
            answered 7
          </tspan>
        </text>
      </g>
      <Note x={540} y={1290} text={EACH_NOTE} size={30} opacity={s.note.opacity} />
    </Canvas>
  );
};
