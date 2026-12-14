// The random-number chat: the cold open, the wall of 7s and the closing callback. See ChatSeven.state.ts.
import React from 'react';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { Bubble, ChatWindow } from './chat.tsx';
import { Chip, LFrame, Note, Pic, cl, glow } from './draw.tsx';
import { lerp } from './usual.ts';
import { ANSWER, COLS, PILE_NOTE, QUESTION, ROWS, TOTAL, frameState, type ChatSevenProps } from './ChatSeven.state.ts';

export { frameState };
export type { ChatSevenProps };

/** The cold-open window: upper stage, clear of the hook panel (bottom ~760 on). */
const WIN = { x: 520, y: 150, w: 880, h: 560 };
const WALL = { x: 180, y: 150, tw: 118, th: 88, gap: 12 };

/** One small chat of the wall: a grey question bar and a "7" bubble. */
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

export const ChatSeven: React.FC<AnimProps & ChatSevenProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const mode = p.mode ?? 'ask';

  if (mode === 'return') {
    const b = s.back;
    return (
      <LFrame vertical={p.vertical}>
        <g opacity={b.seven} transform={`translate(${560} ${420}) scale(${0.8 + 0.2 * b.seven}) translate(-150 -112)`}>
          <Tile x={0} y={0} w={300} h={224} />
        </g>
        <Chip x={560} y={620} text="most likely" size={34} anchor="middle" opacity={b.likely} lit={b.likely * (1 - b.check * 0.6)} />
        <Pic src="draw/friend-magnifier.png" x={1300} y={440} w={560} opacity={b.friend} />
        <Chip x={1300} y={770} text="the check: your part" size={34} anchor="middle" color={C.ok} opacity={b.check} lit={b.check} />
      </LFrame>
    );
  }

  // ask / pile
  const sh = s.chat.shrink;
  const box = {
    x: lerp(WIN.x, WALL.x, sh),
    y: lerp(WIN.y, WALL.y, sh),
    w: lerp(WIN.w, WALL.tw, sh),
    h: lerp(WIN.h, WALL.th, sh),
  };
  const k = box.w / WIN.w;
  const n = COLS * ROWS;
  const shown = Math.round(n * s.wall.fill);
  return (
    <LFrame vertical={p.vertical}>
      {mode === 'pile' &&
        Array.from({ length: n }, (_, i) => {
          if (i >= shown) return null;
          const c = i % COLS;
          const r = Math.floor(i / COLS);
          return <Tile key={i} x={WALL.x + c * (WALL.tw + WALL.gap)} y={WALL.y + r * (WALL.th + WALL.gap)} w={WALL.tw} h={WALL.th} lit={s.wall.done} />;
        })}
      {s.chat.opacity > 0 && (
        <g opacity={s.chat.opacity} transform={`translate(${box.x} ${box.y}) scale(${k}) translate(${-WIN.x} ${-WIN.y})`}>
          <ChatWindow x={WIN.x} y={WIN.y} w={WIN.w} h={WIN.h} title="New chat" />
          <Bubble x={WIN.x + WIN.w - 40} y={WIN.y + 110} side="user" text={QUESTION} size={38} maxW={WIN.w * 0.8} />
          {s.answer.pop > 0 && (
            <g transform={`translate(${WIN.x + 40} ${WIN.y + 260})`}>
              <g transform={`scale(${0.6 + 0.4 * s.answer.pop})`}>
                <Bubble x={0} y={0} side="ai" text={ANSWER} size={110} maxW={400} opacity={s.answer.pop} lit={s.answer.lit} />
              </g>
            </g>
          )}
        </g>
      )}
      {mode === 'pile' && (
        <>
          <g opacity={s.wall.counter}>
            <text x={960} y={752} textAnchor="middle" fontSize={84} fontWeight={900} fill={C.text} style={glow(C.accentText, s.wall.done)}>
              {s.wall.count}/{TOTAL}
            </text>
            <text x={1190} y={740} fontSize={36} fontWeight={700} fill={C.accentText}>
              answered 7
            </text>
          </g>
          <Note x={960} y={812} text={PILE_NOTE} size={28} opacity={s.wall.note} />
        </>
      )}
    </LFrame>
  );
};
