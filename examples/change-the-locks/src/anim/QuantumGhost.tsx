// QuantumGhost: scene 5. State in QuantumGhost.state.ts.
import React from 'react';
import { C } from '../brand.ts';
import { Canvas } from './Canvas.tsx';
import type { AnimProps } from './types.ts';
import { TAGS, frameState, type QuantumGhostProps } from './QuantumGhost.state.ts';
import { Chip, K, Padlock, QuantumSketch, lerp, textW } from './parts.tsx';

const LOCK = { x: 820, y: 1150, s: 1.3 };
/** While its names are said, the padlock and its tags sit higher and larger: the same group, moved and scaled. */
const GROUP0 = { dx: -37, dy: -430, k: 1.2 };
/** The name tags, next to the padlock: centre and size. */
const TAG_POS = [
  { x: 530, y: 1070, size: 46 },
  { x: 414, y: 1190, size: 46 },
];
// the arm: a quadratic curve from the machine's side to the lock's shackle
const A = { x: 560, y: 560 };
const B = { x: 990, y: 640 };
const D = { x: LOCK.x, y: LOCK.y - 208 };
const at = (u: number) => ({
  x: (1 - u) * (1 - u) * A.x + 2 * (1 - u) * u * B.x + u * u * D.x,
  y: (1 - u) * (1 - u) * A.y + 2 * (1 - u) * u * B.y + u * u * D.y,
});
const DASHES = 13;

export const QuantumGhost: React.FC<AnimProps & QuantumGhostProps> = ({ t, beats, dur, vertical, tagDelays, machineDelay, labelDelay, reachDelay, notBuiltDelay }) => {
  const s = frameState({ tagDelays, machineDelay, labelDelay, reachDelay, notBuiltDelay }, t, beats, dur);
  const g = { dx: lerp(GROUP0.dx, 0, s.shift), dy: lerp(GROUP0.dy, 0, s.shift), k: lerp(GROUP0.k, 1, s.shift) };
  const ghost = 1 - 0.5 * s.notBuilt;
  const shown = Math.round(DASHES * s.reach);
  const built = s.notBuilt > 0.5;
  return (
    <Canvas vertical={vertical} design="vertical">
      {/* the padlock and its name tags: one group, so they travel together */}
      <g transform={`translate(${LOCK.x + g.dx} ${LOCK.y + g.dy}) scale(${g.k}) translate(${-LOCK.x} ${-LOCK.y})`}>
        <ellipse cx={LOCK.x} cy={LOCK.y + 142} rx={160} ry={16} fill="#000" opacity={0.35 * s.appear} />
        {TAG_POS.map((p, i) => {
          const w = textW(TAGS[i], p.size) + p.size * 1.2;
          return <line key={i} x1={p.x + w / 2} y1={p.y} x2={LOCK.x - 78} y2={LOCK.y + (i ? 65 : -13)} stroke={K.brassHi} strokeWidth={4} opacity={0.8 * s.tags[i]} />;
        })}
        <Padlock x={LOCK.x} y={LOCK.y} s={LOCK.s * (0.85 + 0.15 * s.appear)} kind="brass" rot={s.tremble} opacity={Math.min(1, s.appear * 2)} />
        {TAG_POS.map((p, i) => (
          <Chip key={i} x={p.x} y={p.y} text={TAGS[i]} size={p.size} tone="plain" weight={800} opacity={s.tags[i]} scale={0.7 + 0.3 * s.tags[i]} />
        ))}
      </g>
      <QuantumSketch id="qg-clip" x={400} y={290} s={1.24} draw={s.draw} opacity={ghost} />
      {/* the arm, dash by dash, and its claw over the shackle */}
      <g opacity={ghost}>
        {Array.from({ length: shown }, (_, i) => {
          const p0 = at(i / DASHES);
          const p1 = at((i + 0.55) / DASHES);
          return <line key={i} x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke={C.accentText} strokeWidth={9} strokeLinecap="round" />;
        })}
        {s.reach > 0.96 && (
          <path d={`M ${D.x - 70} ${D.y + 44} Q ${D.x - 84} ${D.y - 12} ${D.x} ${D.y} Q ${D.x + 84} ${D.y - 12} ${D.x + 70} ${D.y + 44}`} fill="none" stroke={C.accentText} strokeWidth={9} strokeDasharray="16 11" strokeLinecap="round" />
        )}
      </g>
      <Chip x={806} y={452} text="known since 1994" size={40} tone="night" rot={6} opacity={Math.min(1, s.known * 2.5)} scale={1.7 - 0.7 * s.known} />
      <Chip
        x={lerp(400, 436, s.notBuilt)}
        y={862}
        text={built ? 'quantum computer: not built yet' : 'quantum computer'}
        size={built ? 44 : 48}
        tone={built ? 'amber' : 'accent'}
        opacity={s.label}
        scale={(0.8 + 0.2 * s.label) * (1 + 0.1 * Math.sin(Math.PI * s.notBuilt))}
      />
    </Canvas>
  );
};
