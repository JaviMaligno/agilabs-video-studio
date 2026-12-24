// NextLock: the teaser scene before the outro. State in NextLock.state.ts.
import React from 'react';
import { C, alpha } from '../brand.ts';
import { Canvas } from './Canvas.tsx';
import type { AnimProps } from './types.ts';
import { NEXT_CARD, frameState, type NextLockProps } from './NextLock.state.ts';
import { K, Padlock, Pic, lerp } from './parts.tsx';

const LOCK = { x: 540, y: 660, s: 1.9 };
// the scratch, in padlock units (body x -100..100, y -60..100): a short mark on the top-right corner, never a line across the lock (that would read as crossed out / broken)
const SCRATCH = { x0: 44, y0: -50, x1: 88, y1: -12 };
// the cast robot: stops under the padlock's left side, leaning towards it
const ROBOT = { x: 44, y: 868, size: 350, from: -460 };
const CARD = { x: 448, y: 1040, w: 560, h: 168 };

export const NextLock: React.FC<AnimProps & NextLockProps> = ({ t, beats, dur, vertical, robotDelay, attackDelay, questionDelay, cardDelay }) => {
  const s = frameState({ robotDelay, attackDelay, questionDelay, cardDelay }, t, beats, dur);
  const sx = (u: number) => LOCK.x + u * LOCK.s;
  const sy = (u: number) => LOCK.y + u * LOCK.s;
  const scratchEnd = { x: lerp(SCRATCH.x0, SCRATCH.x1, s.scratch), y: lerp(SCRATCH.y0, SCRATCH.y1, s.scratch) };
  return (
    <Canvas vertical={vertical} design="vertical">
      <ellipse cx={LOCK.x} cy={LOCK.y + 109 * LOCK.s} rx={123 * LOCK.s} ry={12 * LOCK.s} fill="#000" opacity={0.35 * s.appear} />
      <Padlock x={LOCK.x} y={LOCK.y} s={LOCK.s * (0.92 + 0.08 * s.appear)} kind="steel" dots={s.dots} />
      {/* the scratch: bright, with a short flash as it appears */}
      {s.scratch > 0.001 && (
        <g strokeLinecap="round">
          <line x1={sx(SCRATCH.x0)} y1={sy(SCRATCH.y0)} x2={sx(scratchEnd.x)} y2={sy(scratchEnd.y)} stroke="#ffffff" strokeWidth={12 + 34 * s.flash} opacity={0.75 * s.flash} />
          <line x1={sx(SCRATCH.x0)} y1={sy(SCRATCH.y0)} x2={sx(scratchEnd.x)} y2={sy(scratchEnd.y)} stroke={K.ink} strokeWidth={11} strokeLinecap="round" />
          <line x1={sx(SCRATCH.x0)} y1={sy(SCRATCH.y0)} x2={sx(scratchEnd.x)} y2={sy(scratchEnd.y)} stroke="#ffffff" strokeWidth={5} strokeLinecap="round" />
        </g>
      )}
      {/* the robot comes in from the side and looks up at the padlock */}
      <g transform={`translate(${lerp(ROBOT.from, 0, s.robot)} ${5 * s.sway * s.robot}) rotate(${10 * s.robot} ${ROBOT.x + ROBOT.size / 2} ${ROBOT.y + ROBOT.size})`}>
        <Pic src="cast/robot-my-agent.png" x={ROBOT.x} y={ROBOT.y} w={ROBOT.size} h={ROBOT.size} />
      </g>
      {/* how close? */}
      <g transform={`translate(196 480) rotate(${-8 + 4 * s.sway}) scale(${0.5 + 0.5 * s.question})`} opacity={s.question}>
        <text x={0} y={0} textAnchor="middle" dominantBaseline="central" fontSize={300} fontWeight={800} fill={K.amber} stroke={K.ink} strokeWidth={8} paintOrder="stroke">
          ?
        </text>
      </g>
      {/* the next video */}
      <g transform={`translate(${CARD.x + CARD.w / 2} ${CARD.y + CARD.h / 2}) scale(${0.85 + 0.15 * s.card}) translate(${-CARD.x - CARD.w / 2} ${-CARD.y - CARD.h / 2})`} opacity={s.card}>
        <rect x={CARD.x} y={CARD.y} width={CARD.w} height={CARD.h} rx={26} fill={alpha(C.card, 0.97)} stroke={C.accentText} strokeWidth={5} />
        <text x={CARD.x + 34} y={CARD.y + 62} fontSize={36} fontWeight={700} fill={C.muted}>
          {NEXT_CARD[0]}
        </text>
        <text x={CARD.x + 34} y={CARD.y + 124} fontSize={42} fontWeight={800} fill={C.text}>
          {NEXT_CARD[1]}
        </text>
      </g>
    </Canvas>
  );
};
