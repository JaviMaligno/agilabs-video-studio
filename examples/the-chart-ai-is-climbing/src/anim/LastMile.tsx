// LastMile: scene 11. The bank, the hospital and the power line still wear the old padlock; the
// machine is a sketch far away. State in LastMile.state.ts.
import React from 'react';
import { C, alpha } from '../brand.ts';
import { Canvas } from './Canvas.tsx';
import type { AnimProps } from './types.ts';
import { frameState, type LastMileProps } from './LastMile.state.ts';
import { Bank, Chip, Hospital, Padlock, Pylon, QuantumSketch } from './parts.tsx';

const GROUND = 1040;
const S = 1.5;
const PLACES = [
  { x: 240, lockY: -100 },
  { x: 560, lockY: -120 },
  { x: 860, lockY: -130 },
];

const pop = (p: number) => 0.7 + 0.3 * p;

export const LastMile: React.FC<AnimProps & LastMileProps> = ({ t, beats, dur, vertical, machineDelay }) => {
  const s = frameState({ machineDelay }, t, beats, dur);
  return (
    <Canvas vertical={vertical} design="vertical">
      {/* far away: the machine nobody has built */}
      <g transform={`translate(0 ${s.float})`} opacity={0.8}>
        <QuantumSketch id="mile-machine" x={330} y={266} s={0.6} draw={s.machine} />
      </g>
      {/* everything else */}
      <line x1={70} y1={GROUND} x2={1010} y2={GROUND} stroke={alpha(C.muted, 0.5)} strokeWidth={5} strokeLinecap="round" />
      <Bank x={PLACES[0].x} y={GROUND} s={S * pop(s.places[0])} opacity={s.places[0]} />
      <Hospital x={PLACES[1].x} y={GROUND} s={S * pop(s.places[1])} opacity={s.places[1]} />
      <Pylon x={PLACES[2].x} y={GROUND} s={S * pop(s.places[2])} opacity={s.places[2]} />
      {PLACES.map((p, i) => (
        <Padlock key={i} x={p.x} y={GROUND + p.lockY} s={0.56 * pop(s.locks[i])} kind="brass" opacity={s.locks[i]} />
      ))}
      <Chip x={540} y={GROUND + 110} text="everything else" size={46} tone="amber" opacity={s.label} scale={pop(s.label)} />
    </Canvas>
  );
};
