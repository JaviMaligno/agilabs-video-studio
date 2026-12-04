// NightRobot: scene 6. State in NightRobot.state.ts.
import React from 'react';
import { C, alpha } from '../brand.ts';
import { Canvas } from './Canvas.tsx';
import type { AnimProps } from './types.ts';
import { frameState, type NightRobotProps } from './NightRobot.state.ts';
import { K, Padlock, Pic } from './parts.tsx';

const CARD = { x: 470, y: 836, w: 540, h: 268 };

export const NightRobot: React.FC<AnimProps & NightRobotProps> = ({ t, beats, dur, vertical, robotDelay, cardDelay, nextDelay }) => {
  const s = frameState({ robotDelay, cardDelay, nextDelay }, t, beats, dur);
  return (
    <Canvas vertical={vertical} design="vertical">
      {/* the people, asleep */}
      <Pic src="draw/math-asleep.png" x={120} y={300} w={840} h={479} opacity={s.appear} />
      {[0, 1, 2].map((i) => {
        const p = (s.doze + i / 3) % 1;
        return (
          <text key={i} x={290 + p * 60 + i * 12} y={352 - p * 58} fontSize={38 + p * 32} fontWeight={800} fontStyle="italic" fill={C.muted} opacity={s.appear * Math.sin(Math.PI * p) * 0.9}>
            z
          </text>
        );
      })}
      {/* the robot, awake */}
      <g transform={`translate(0 ${(1 - s.robot) * 80})`}>
        <Pic src="draw/robot-night.png" x={40} y={883} w={396} h={375} opacity={Math.min(1, s.robot * 2)} />
      </g>
      {/* what it closed */}
      <g transform={`translate(${CARD.x + CARD.w / 2} ${CARD.y + CARD.h / 2}) scale(${0.85 + 0.15 * s.card}) translate(${-CARD.x - CARD.w / 2} ${-CARD.y - CARD.h / 2})`} opacity={s.card}>
        <rect x={CARD.x} y={CARD.y} width={CARD.w} height={CARD.h} rx={26} fill={alpha(C.card, 0.97)} stroke={K.teal} strokeWidth={5} />
        <text x={CARD.x + 34} y={CARD.y + 66} fontSize={46} fontWeight={800} fill={C.text} opacity={s.lines[0]}>
          Riemann hypothesis
        </text>
        <text x={CARD.x + 34} y={CARD.y + 126} fontSize={40} fontWeight={600} fill={C.muted} opacity={s.lines[1]}>
          open since 1859
        </text>
        <g opacity={s.lines[2]}>
          <path d={`M ${CARD.x + 36} ${CARD.y + 196} l 16 18 l 30 -38`} fill="none" stroke={K.teal} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
          <text x={CARD.x + 100} y={CARD.y + 190} fontSize={34} fontWeight={700} fill={K.tealHi}>
            machine-checked proof,
          </text>
          <text x={CARD.x + 100} y={CARD.y + 234} fontSize={34} fontWeight={700} fill={K.tealHi}>
            Nov 2026
          </text>
        </g>
      </g>
      {/* what it picks up next */}
      <g transform={`translate(740 1226) rotate(${-4 + s.sway * 0.4}) scale(${0.9 * (0.7 + 0.3 * s.next)})`} opacity={s.next}>
        <rect x={-190} y={-88} width={380} height={176} rx={16} fill={K.paper} stroke={K.ink} strokeWidth={5} />
        <Padlock x={-96} y={12} s={0.62} kind="brass" />
        <g transform={`translate(84 0) rotate(${s.sway})`}>
          <text x={0} y={0} textAnchor="middle" dominantBaseline="central" fontSize={150} fontWeight={800} fill={K.redDeep}>
            ?
          </text>
        </g>
      </g>
    </Canvas>
  );
};
