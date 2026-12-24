// The wall of 7s (rows 1-2): the question, a wall of small chats answering 7 and the counter to
// 900/900, then the stamp. Vertical layout; see SevenWall.state.ts.
import React from 'react';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { Canvas } from './Canvas.tsx';
import { Bubble } from './chat.tsx';
import { Stamp, cl, glow } from './draw.tsx';
import { COLS, ORDER, QUESTION, STAMP, TOTAL, frameState, type SevenWallProps } from './SevenWall.state.ts';

export { frameState };
export type { SevenWallProps };

const WALL = { x: 73, y: 416, tw: 144, th: 90, gap: 10 };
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

export const SevenWall: React.FC<AnimProps & SevenWallProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const shown = Math.round(ORDER.length * s.wall.fill);
  const done = s.counter.done;
  return (
    <Canvas vertical={p.vertical} design="vertical">
      <Bubble x={1004} y={262} side="user" text={QUESTION} size={42} maxW={760} opacity={s.question.opacity} />
      {ORDER.slice(0, shown).map((i) => {
        const at = tileAt(i);
        return <Tile key={i} x={at.x} y={at.y} w={WALL.tw} h={WALL.th} lit={s.wall.lit} opacity={1 - s.wall.dim} />;
      })}
      <Stamp x={540} y={711} text={STAMP} pop={s.stamp.pop} size={66} color={C.warm} rot={-6} opaque />
      <g opacity={cl(s.counter.opacity)} style={glow(C.accentText, done)}>
        <text x={540} y={1124} textAnchor="middle" fill={C.text}>
          <tspan fontSize={92} fontWeight={900}>
            {s.wall.count}/{TOTAL}
          </tspan>
          <tspan fontSize={40} fontWeight={700} fill={C.accentText} dx={18}>
            answered 7
          </tspan>
        </text>
      </g>
    </Canvas>
  );
};
