// Stakes: the price meter pouring coins, then the obvious fix dropping the cached copy into the fifth
// slot and the answer getting a ✗. State in Stakes.state.ts.
import React from 'react';
import { C, alpha } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import { Stage, stageOf } from './Stage.tsx';
import type { AnimProps } from './types.ts';
import { frameState, type StakesProps } from './Stakes.state.ts';
import { AMBER, Block, Chip, Coin, Cross, DocCard, GREEN, H, INK, RED, W } from './draw.tsx';

const DOC = { x: 40, y: 150, w: 360, h: 118 };
const METER = { x: 560, y: 90, w: 340, h: 390 };
const TUBE = { x: 680, y: 175, w: 100, h: 250 };
const SPOUT = { x: METER.x + METER.w / 2, y: METER.y + METER.h };
const ROW_Y = 770;
const SLOT = (i: number) => ({ x: 40 + i * 180, y: ROW_Y, w: 160, h: 100 });
const ARROW = `M ${DOC.x + DOC.w - 30} ${DOC.y + DOC.h + 4} C ${DOC.x + DOC.w - 30} 640 840 650 ${SLOT(4).x + 80} ${ROW_Y - 14}`;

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
  const fill = TUBE.h * f.level;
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
        {/* top: the document at full price feeds the price meter */}
        <g opacity={1 - 0.55 * f.dim}>
          <DocCard x={DOC.x} y={DOC.y} w={DOC.w} h={DOC.h} glow={RED} glowOn={0.7} />
          <Chip x={DOC.x + 150} y={DOC.y + DOC.h + 50} text="full price" color={RED} p={1} font={32} rot={-4} fill={alpha('#7f1d1d', 0.95)} />
          <path d={`M ${DOC.x + DOC.w + 24} ${DOC.y + DOC.h / 2} L ${METER.x - 24} ${DOC.y + DOC.h / 2}`} stroke={alpha(C.muted, 0.8)} strokeWidth={7} strokeLinecap="round" />
          <path d={`M ${METER.x - 44} ${DOC.y + DOC.h / 2 - 18} L ${METER.x - 20} ${DOC.y + DOC.h / 2} L ${METER.x - 44} ${DOC.y + DOC.h / 2 + 18}`} fill="none" stroke={alpha(C.muted, 0.8)} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
          <g transform={`rotate(${f.shake} ${SPOUT.x} ${SPOUT.y})`}>
            <rect x={METER.x} y={METER.y} width={METER.w} height={METER.h} rx={30} fill={C.card} stroke={f.alarm > 0.5 ? RED : alpha(C.muted, 0.7)} strokeWidth={6} />
            <text x={METER.x + METER.w / 2} y={METER.y + 58} textAnchor="middle" fontSize={40} fontWeight={900} fill={f.alarm > 0.5 ? RED : C.text}>
              price
            </text>
            <rect x={TUBE.x} y={TUBE.y} width={TUBE.w} height={TUBE.h} rx={18} fill={alpha('#0f172a', 0.9)} stroke={alpha(C.muted, 0.6)} strokeWidth={4} />
            <rect x={TUBE.x + 8} y={TUBE.y + TUBE.h - fill + 8} width={TUBE.w - 16} height={Math.max(0, fill - 16)} rx={12} fill={f.alarm > 0.5 ? RED : AMBER} />
            {[0.25, 0.5, 0.75].map((k) => (
              <line key={k} x1={TUBE.x - 26} x2={TUBE.x - 6} y1={TUBE.y + TUBE.h * k} y2={TUBE.y + TUBE.h * k} stroke={alpha(C.muted, 0.7)} strokeWidth={4} />
            ))}
            {f.alarm > 0.01 && (
              <text x={TUBE.x + TUBE.w + 36} y={TUBE.y + 70} textAnchor="middle" fontSize={64} fontWeight={900} fill={RED} opacity={f.alarm}>
                ↑
              </text>
            )}
            <rect x={SPOUT.x - 40} y={SPOUT.y - 4} width={80} height={26} rx={8} fill={alpha(C.muted, 0.8)} stroke={INK} strokeWidth={3} />
          </g>
          {/* the pile grows under the spout while the coins pour */}
          <g opacity={1 - f.dim}>
          {Array.from({ length: Math.floor(10 * f.pile) }, (_, i) => {
            const row = i < 4 ? 0 : i < 7 ? 1 : i < 9 ? 2 : 3;
            const k = [0, 4, 7, 9][row];
            const n = [4, 3, 2, 1][row];
            const x = SPOUT.x + (i - k - (n - 1) / 2) * 46;
            return <Coin key={`p${i}`} x={x} y={SPOUT.y + 210 - row * 34} r={22} />;
          })}
          </g>
          {f.coinOn > 0.01 &&
            [0, 1, 2, 3].map((i) => {
              const ph = (f.coinPhase + i / 4) % 1;
              return <Coin key={i} x={SPOUT.x + (i % 2 ? 26 : -26) * ph} y={SPOUT.y + 40 + ph * 120} r={22} opacity={f.coinOn * (1 - ph * 0.8)} />;
            })}
        </g>

        {/* bottom: the obvious fix */}
        {f.fixLabel > 0.01 && <Chip x={480} y={40} text="the obvious fix?" color={AMBER} p={f.fixLabel} font={36} />}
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
            <Chip x={420} y={705} text="reuse anyway" color={GREEN} p={f.arrow} font={32} rot={-3} fill={alpha('#14532d', 0.95)} />
          </g>
        )}
        {f.drop > 0.01 && <DocCard x={cx} y={cy} w={cw} h={ch} label={f.drop < 0.5 ? 'cached copy' : 'copy'} glow={GREEN} glowOn={1} />}
        <Answer x={700} y={990} p={f.answer} bad={f.bad} />
      </svg>
    </Stage>
  );
};
