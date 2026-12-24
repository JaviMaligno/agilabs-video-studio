// Stakes: the cached document, the question of reusing it in a later slot (the copy dropped into the
// fifth slot) and the answer getting a ✗. State in Stakes.state.ts.
import React from 'react';
import { C, alpha } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import { Stage, stageOf } from './Stage.tsx';
import type { AnimProps } from './types.ts';
import { frameState, type StakesProps } from './Stakes.state.ts';
import { Block, Chip, Cross, DocCard, GREEN, H, RED, W } from './draw.tsx';

const DOC = { x: 300, y: 150, w: 360, h: 118 };
const ROW_Y = 640;
const SLOT = (i: number) => ({ x: 40 + i * 180, y: ROW_Y, w: 160, h: 100 });
const ARROW = `M ${DOC.x + DOC.w + 10} ${DOC.y + DOC.h / 2} C 860 ${DOC.y + DOC.h / 2} 860 420 ${SLOT(4).x + 80} ${ROW_Y - 14}`;

const Answer: React.FC<{ x: number; y: number; p: number; bad: number }> = ({ x, y, p, bad }) => {
  if (p <= 0.01) return null;
  return (
    <g opacity={p} transform={`translate(${x} ${y}) scale(${0.8 + 0.2 * p})`}>
      <path d="M -150 -50 L 150 -50 Q 170 -50 170 -30 L 170 30 Q 170 50 150 50 L -60 50 L -100 85 L -95 50 L -150 50 Q -170 50 -170 30 L -170 -30 Q -170 -50 -150 -50 Z" fill={C.card} stroke={bad > 0.5 ? RED : alpha(C.muted, 0.8)} strokeWidth={5} />
      <text x={-140} y={-8} fontSize={32} fontWeight={800} fill={C.text}>
        answer
      </text>
      <rect x={-140} y={12} width={230} height={12} rx={6} fill={alpha(C.muted, 0.5)} />
      <Cross x={130} y={36} p={bad} size={90} />
    </g>
  );
};

export const Stakes: React.FC<AnimProps & StakesProps> = ({ t, beats, dur, vertical, marksAt }) => {
  const f = frameState({ marksAt }, t, beats, dur);
  const st = stageOf(vertical);
  const scale = Math.min(st.w / W, st.h / H);
  const s4 = SLOT(4);
  // the cached copy: from the document card, along the arrow, into the fifth slot
  const cx = DOC.x + (s4.x - DOC.x) * f.drop;
  const cy = DOC.y + (s4.y - DOC.y) * f.drop - Math.sin(Math.PI * f.drop) * 60;
  const cw = DOC.w + (s4.w - DOC.w) * f.drop;
  const ch = DOC.h + (s4.h - DOC.h) * f.drop;
  return (
    <Stage vertical={vertical} fill>
      <svg
        width={W * scale}
        height={H * scale}
        viewBox={`0 0 ${W} ${H}`}
        style={{ position: 'absolute', left: (st.w - W * scale) / 2, top: (st.h - H * scale) / 2, overflow: 'visible', fontFamily }}
      >
        {/* top: the document, cached (green) */}
        <DocCard x={DOC.x} y={DOC.y} w={DOC.w} h={DOC.h} glow={GREEN} glowOn={0.8} />
        <Chip x={DOC.x + DOC.w / 2} y={DOC.y + DOC.h + 52} text="cached" color={GREEN} p={f.doc} font={32} rot={-3} fill={alpha('#14532d', 0.95)} />
        {/* bottom: the obvious fix */}
        {f.row > 0.01 && (
          <g opacity={f.row} transform={`translate(0 ${(1 - f.row) * 30})`}>
            {[0, 1, 2, 3].map((i) => {
              const s = SLOT(i);
              return <Block key={i} x={s.x} y={s.y} w={s.w} h={s.h} seed={f.tick + i * 3} changing={(f.tick + i) % 4 === 0 ? 1 : 0} />;
            })}
            <rect x={s4.x} y={s4.y} width={s4.w} height={s4.h} rx={18} fill="none" stroke={alpha(C.muted, 0.6)} strokeWidth={4} strokeDasharray="12 10" />
            {[0, 1, 2, 3, 4].map((i) => (
              <text key={i} x={SLOT(i).x + SLOT(i).w / 2} y={ROW_Y + 150} textAnchor="middle" fontSize={34} fontWeight={800} fill={i === 4 ? C.accentText : C.muted}>
                {i + 1}
              </text>
            ))}
          </g>
        )}
        {f.arrow > 0.01 && (
          <g>
            <path d={ARROW} pathLength={1} fill="none" stroke={GREEN} strokeWidth={6} strokeDasharray="0.03 0.025" opacity={0.85 * f.arrow} />
            <Chip x={600} y={430} text="reuse anyway?" color={GREEN} p={f.arrow} font={32} rot={-3} fill={alpha('#14532d', 0.95)} />
          </g>
        )}
        {f.drop > 0.01 && <DocCard x={cx} y={cy} w={cw} h={ch} label={f.drop < 0.5 ? 'cached copy' : 'copy'} glow={GREEN} glowOn={1} />}
        <Answer x={700} y={900} p={f.answer} bad={f.bad} />
      </svg>
    </Stage>
  );
};
