// IntactLock: scene 2. State in IntactLock.state.ts.
import React from 'react';
import { Canvas } from './Canvas.tsx';
import type { AnimProps } from './types.ts';
import { frameState, type IntactLockProps } from './IntactLock.state.ts';
import { Chip, Coin, K, Padlock, lerp } from './parts.tsx';

const COIN = { x: 810, y: 1000, r: 130 };

export const IntactLock: React.FC<AnimProps & IntactLockProps> = ({ t, beats, dur, vertical, stampDelay, coinDelay }) => {
  const s = frameState({ stampDelay, coinDelay }, t, beats, dur);
  const lx = lerp(540, 380, s.shift);
  const ly = 800;
  const cxNow = lerp(1240, COIN.x, s.roll);
  // rolling without slipping: the angle follows the distance still to go
  const rot = ((cxNow - COIN.x) / COIN.r) * (180 / Math.PI);
  return (
    <Canvas vertical={vertical} design="vertical">
      <ellipse cx={lx} cy={ly + 262} rx={250} ry={22} fill="#000" opacity={0.35 * s.appear} />
      <Padlock x={lx} y={ly} s={(2.3 * (0.85 + 0.15 * s.appear))} kind="brass" opacity={Math.min(1, s.appear * 2)} />
      <Chip x={lx} y={ly + 70} text="NOTHING BROKEN" size={58} tone="ok" rot={-9} opacity={Math.min(1, s.stamp * 2.5)} scale={2 - s.stamp} weight={800} />
      <g transform={`translate(${lx + 235} 420) rotate(${12 + s.sway}) scale(${s.question})`} opacity={s.question}>
        <text x={0} y={0} textAnchor="middle" dominantBaseline="central" fontSize={230} fontWeight={800} fill={K.amber} stroke={K.ink} strokeWidth={6} paintOrder="stroke">
          ?
        </text>
      </g>
      {s.roll > 0.001 && (
        <>
          <ellipse cx={cxNow} cy={COIN.y + COIN.r + 8} rx={110} ry={14} fill="#000" opacity={0.35} />
          <Coin x={cxNow} y={COIN.y} s={COIN.r / 100} rot={rot} />
        </>
      )}
      <Chip x={COIN.x} y={COIN.y + COIN.r + 76} text="Bitcoin" size={48} tone="amber" opacity={s.label} scale={0.8 + 0.2 * s.label} />
    </Canvas>
  );
};
