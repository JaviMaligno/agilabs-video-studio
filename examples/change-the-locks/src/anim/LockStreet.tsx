// LockStreet: scene 7. State in LockStreet.state.ts.
import React from 'react';
import { C, alpha } from '../brand.ts';
import { Canvas } from './Canvas.tsx';
import type { AnimProps } from './types.ts';
import { frameState, type LockStreetProps } from './LockStreet.state.ts';
import { Chip, K, Padlock, lerp } from './parts.tsx';

const NEW = { x: 540, y: 452, s: 1.32 };
/** Where the small steel padlocks start: under the label "a different puzzle". */
const FROM_Y = 742;
const DOOR_X = [222, 540, 858];
const DOOR_FILL = ['#3d4f7a', '#5a4580', '#2f6468'];
const DOOR = { top: 800, w: 236, h: 432 };

export const LockStreet: React.FC<AnimProps & LockStreetProps> = ({ t, beats, dur, vertical, dangerDelay, swapDelay }) => {
  const s = frameState({ dangerDelay, swapDelay }, t, beats, dur);
  return (
    <Canvas vertical={vertical} design="vertical">
      {/* the street */}
      <g opacity={s.appear}>
        <rect x={60} y={730} width={960} height={522} rx={18} fill="#171c30" stroke={alpha(C.muted, 0.35)} strokeWidth={3} />
        <rect x={60} y={1244} width={960} height={66} rx={10} fill="#262c45" stroke={alpha(C.muted, 0.35)} strokeWidth={3} />
        {DOOR_X.map((x, i) => (
          <g key={i}>
            <rect x={x - DOOR.w / 2 - 14} y={DOOR.top - 14} width={DOOR.w + 28} height={DOOR.h + 14} rx={12} fill="#0f1322" />
            <rect x={x - DOOR.w / 2} y={DOOR.top} width={DOOR.w} height={DOOR.h} rx={8} fill={DOOR_FILL[i]} stroke={K.ink} strokeWidth={5} />
            <rect x={x - DOOR.w / 2 + 26} y={DOOR.top + 28} width={DOOR.w - 52} height={150} rx={8} fill="none" stroke={alpha('#ffffff', 0.22)} strokeWidth={4} />
            <rect x={x - DOOR.w / 2 + 26} y={DOOR.top + 330} width={DOOR.w - 52} height={78} rx={8} fill="none" stroke={alpha('#ffffff', 0.22)} strokeWidth={4} />
            <rect x={x - DOOR.w / 2 - 22} y={DOOR.top + DOOR.h} width={DOOR.w + 44} height={16} rx={4} fill="#3a4160" />
          </g>
        ))}
      </g>
      {/* the locks on the doors */}
      {DOOR_X.map((x, i) => {
        const p = s.swaps[i];
        const ly = DOOR.top + 256;
        const fall = p * p;
        return (
          <g key={i} opacity={s.appear}>
            <Padlock x={x + 26 * fall} y={ly + 170 * fall} s={0.72} kind="brass" rot={s.shake * (1 - p) + 40 * fall} danger={s.danger * (1 - p)} opacity={1 - Math.min(1, Math.max(0, p * 2 - 0.7))} />
            {/* the new one comes from under the label, never across it */}
            {p > 0.001 && <Padlock x={lerp(NEW.x, x, p)} y={lerp(FROM_Y, ly, p) - 70 * Math.sin(Math.PI * p)} s={lerp(0.4, 0.72, p)} kind="steel" opacity={Math.min(1, p * 3)} />}
          </g>
        );
      })}
      {/* the new lock */}
      <Padlock x={NEW.x} y={NEW.y} s={NEW.s * (0.7 + 0.3 * s.steel)} kind="steel" dots={s.dots} opacity={Math.min(1, s.steel * 2)} />
      {[-1, 1].map((d) => (
        <g key={d} opacity={s.steel * 0.9} stroke={K.tealHi} strokeWidth={7} strokeLinecap="round">
          <line x1={NEW.x + d * 190} y1={NEW.y - 40} x2={NEW.x + d * 240} y2={NEW.y - 60} />
          <line x1={NEW.x + d * 196} y1={NEW.y + 20} x2={NEW.x + d * 252} y2={NEW.y + 20} />
          <line x1={NEW.x + d * 190} y1={NEW.y + 80} x2={NEW.x + d * 240} y2={NEW.y + 100} />
        </g>
      ))}
      <Chip x={540} y={656} text="a different puzzle" size={42} tone="night" opacity={s.label} scale={0.8 + 0.2 * s.label} />
    </Canvas>
  );
};
