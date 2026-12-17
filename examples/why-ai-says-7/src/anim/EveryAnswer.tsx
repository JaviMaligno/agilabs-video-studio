// "The same pull behind every answer" (rows 8-9): the 7 shrinks into a chat, a long answer under it,
// then "most common ≠ best supported" and the friend with the magnifier. See EveryAnswer.state.ts.
import React from 'react';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { Canvas } from './Canvas.tsx';
import { Bubble, bubbleSize } from './chat.tsx';
import { Chip, Pic, cl, glow } from './draw.tsx';
import { lerp } from './usual.ts';
import { LINE_A, LINE_B, NE, QUESTION, SEVEN, YOU, frameState, type EveryAnswerProps } from './EveryAnswer.state.ts';

export { frameState };
export type { EveryAnswerProps };

const SEVEN_SIZE = 60;
const SMALL = { x: 76, y: 410 };
const BIG = { cx: 540, cy: 760, k: 2.8 };
const ANS = { x: 76, y: 740, w: 724, h: 440 };
const ANS_TO = { y: 580, k: 0.85 };

/** Text blurred into bars: the shape of a message without its words. */
const Bars: React.FC<{ x: number; y: number; widths: number[]; color: string }> = ({ x, y, widths, color }) => (
  <g>
    {widths.map((w, i) => (
      <rect key={i} x={x} y={y + i * 40} width={w} height={22} rx={11} fill={color} />
    ))}
  </g>
);

export const EveryAnswer: React.FC<AnimProps & EveryAnswerProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const b = bubbleSize(SEVEN, SEVEN_SIZE, 300);
  // the 7 bubble: big in the middle → small under the question
  const sx = lerp(BIG.cx - (b.w * BIG.k) / 2, SMALL.x, s.shrink);
  const sy = lerp(BIG.cy - (b.h * BIG.k) / 2, SMALL.y, s.shrink);
  const sk = lerp(BIG.k, 1, s.shrink);
  const ay = lerp(ANS.y, ANS_TO.y, s.answer.move);
  const ak = lerp(1, ANS_TO.k, s.answer.move);
  return (
    <Canvas vertical={p.vertical} design="vertical">
      <g opacity={cl(s.top)}>
        <Bubble x={1004} y={262} side="user" text={QUESTION} size={38} maxW={700} opacity={s.question} />
        <g transform={`translate(${sx} ${sy}) scale(${sk})`}>
          <Bubble x={0} y={0} side="ai" text={SEVEN} size={SEVEN_SIZE} maxW={300} lit={1 - s.shrink * 0.5} />
        </g>
      </g>

      {/* the longer question, blurred */}
      <g opacity={cl(s.q2)}>
        <rect x={364} y={580} width={640} height={134} rx={26} fill={alpha(C.accent, 0.85)} />
        <Bars x={404} y={604} widths={[540, 560, 300]} color={alpha(C.text, 0.55)} />
      </g>

      {/* the long answer, blurred */}
      <g opacity={cl(s.answer.opacity)} transform={`translate(${ANS.x} ${ay}) scale(${ak})`} style={glow(C.warm, 0.8 * s.answer.lit)}>
        <rect x={0} y={0} width={ANS.w} height={ANS.h} rx={28} fill={C.card} stroke={alpha(C.warm, 0.35 + 0.55 * cl(s.answer.lit))} strokeWidth={4} />
        <Bars x={40} y={40} widths={[620, 590, 640, 520, 610, 560, 630, 420, 300]} color={alpha(C.muted, 0.45)} />
      </g>

      {/* the same pull: from the 7 to the long answer */}
      <g opacity={cl(s.arrow.opacity) * cl(s.arrow.draw > 0 ? 1 : 0)}>
        <path
          d="M 210 540 C 250 640, 330 660, 380 724"
          fill="none"
          stroke={C.warm}
          strokeWidth={7}
          pathLength={1}
          style={{ strokeDasharray: `${s.arrow.draw} 1` }}
        />
        <path d="M 360 700 L 384 730 L 396 694" fill="none" stroke={C.warm} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={s.arrow.draw > 0.95 ? 1 : 0} />
      </g>

      {/* the big line */}
      <text x={540} y={350} textAnchor="middle" fontSize={88} fontWeight={900} fill={C.text} opacity={cl(s.big.a)}>
        {LINE_A}
      </text>
      <text x={540} y={466} textAnchor="middle" fontSize={88} fontWeight={900} opacity={cl(s.big.b)} style={glow(C.ok, 0.6 * s.big.b)}>
        <tspan fill={C.warm}>{NE} </tspan>
        <tspan fill={C.ok}>{LINE_B}</tspan>
      </text>

      <Pic src="draw/friend-magnifier.png" x={860} y={960} w={340} opacity={s.friend} />
      <Chip x={860} y={1200} text={YOU} size={36} anchor="middle" color={C.ok} opacity={s.you} lit={0.6 * s.you} />
    </Canvas>
  );
};
