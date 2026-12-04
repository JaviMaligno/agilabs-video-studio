// SatoshiChest: scene 9. State in SatoshiChest.state.ts.
import React from 'react';
import { Canvas } from './Canvas.tsx';
import type { AnimProps } from './types.ts';
import { frameState, type SatoshiChestProps } from './SatoshiChest.state.ts';
import { Chip, Coin, K, Padlock, QuantumSketch } from './parts.tsx';

const X0 = 250;
const X1 = 830;
const TOP = 920; // where lid and body meet
const BOTTOM = 1132;

/** A corner cobweb: spokes from (0,0) into the first quadrant with sagging rings, grown by p. */
const Web: React.FC<{ x: number; y: number; r: number; sx?: number; sy?: number; p: number }> = ({ x, y, r, sx = 1, sy = 1, p }) => {
  if (p <= 0.001) return null;
  const angles = [0, 22, 45, 68, 90];
  const pt = (deg: number, d: number) => [Math.cos((deg * Math.PI) / 180) * d, Math.sin((deg * Math.PI) / 180) * d];
  return (
    <g transform={`translate(${x} ${y}) scale(${sx} ${sy})`} stroke="#e2e8f0" strokeWidth={3} fill="none" opacity={0.6 * Math.min(1, p * 2)} strokeLinecap="round">
      {angles.map((a) => {
        const [px, py] = pt(a, r * p);
        return <line key={a} x1={0} y1={0} x2={px} y2={py} />;
      })}
      {[0.35, 0.62, 0.9].map((k) => {
        const d = angles.map((a, i) => {
          const [px, py] = pt(a, r * k * p);
          if (i === 0) return `M ${px} ${py}`;
          const [mx, my] = pt(a - 11, r * k * p * 0.86);
          return `Q ${mx} ${my} ${px} ${py}`;
        });
        return <path key={k} d={d.join(' ')} />;
      })}
    </g>
  );
};

export const SatoshiChest: React.FC<AnimProps & SatoshiChestProps> = ({ t, beats, dur, vertical, plaqueDelay, websDelay, machineDelay, openDelay }) => {
  const s = frameState({ plaqueDelay, websDelay, machineDelay, openDelay }, t, beats, dur);
  const lift = 54 * s.lid;
  const fall = s.unlock * s.unlock;
  return (
    <Canvas vertical={vertical} design="vertical">
      {/* the machine, behind */}
      <QuantumSketch id="sc-clip" x={540} y={240} s={0.6} draw={s.draw} solid={s.solid} />
      <g opacity={Math.min(1, s.appear * 2)} transform={`translate(0 ${(1 - s.appear) * 50})`}>
        <ellipse cx={540} cy={BOTTOM + 8} rx={340} ry={24} fill="#000" opacity={0.4} />
        {/* inside, seen once the lid lifts */}
        {s.lid > 0.01 && (
          <g>
            <path d={`M ${X0 + 10} ${TOP} L ${X0 + 34} ${TOP - lift} H ${X1 - 34} L ${X1 - 10} ${TOP} Z`} fill="#1a1206" stroke={K.ink} strokeWidth={5} />
            <ellipse cx={540} cy={TOP - lift * 0.3} rx={250} ry={30 + 60 * s.lid} fill={K.gold} opacity={0.35 * s.lid} />
            {[-190, -120, -48, 26, 100, 172].map((dx, i) => (
              <Coin key={i} x={540 + dx} y={TOP - 6 - (i % 2) * 18 * s.lid} s={0.42} rot={i * 37} opacity={s.lid} />
            ))}
          </g>
        )}
        {/* body */}
        <rect x={X0} y={TOP} width={X1 - X0} height={BOTTOM - TOP} rx={12} fill={K.wood} stroke={K.ink} strokeWidth={6} />
        <path d={`M ${X0 + 6} ${TOP + 74} H ${X1 - 6} M ${X0 + 6} ${TOP + 148} H ${X1 - 6}`} stroke={K.woodLo} strokeWidth={5} />
        {[X0 + 70, X1 - 110].map((x) => (
          <rect key={x} x={x} y={TOP} width={40} height={BOTTOM - TOP} fill={K.iron} stroke={K.ink} strokeWidth={5} />
        ))}
        {/* lid */}
        <g transform={`translate(0 ${-lift}) rotate(${-6 * s.lid} ${X0} ${TOP})`}>
          <path d={`M ${X0} ${TOP} V ${TOP - 70} Q ${X0} ${TOP - 150} ${X0 + 90} ${TOP - 150} H ${X1 - 90} Q ${X1} ${TOP - 150} ${X1} ${TOP - 70} V ${TOP} Z`} fill={K.woodHi} stroke={K.ink} strokeWidth={6} />
          <path d={`M ${X0 + 10} ${TOP - 62} H ${X1 - 10}`} stroke={K.woodLo} strokeWidth={5} />
          {[X0 + 70, X1 - 110].map((x) => (
            <rect key={x} x={x} y={TOP - 148} width={40} height={148} fill={K.iron} stroke={K.ink} strokeWidth={5} />
          ))}
          {/* dust on top */}
          <path d={`M ${X0 + 60} ${TOP - 150} q 60 -22 130 -4 q 70 -26 150 -2 q 60 -20 130 2`} fill="none" stroke="#cbd5e1" strokeWidth={10} strokeLinecap="round" opacity={0.45} />
          <rect x={540 - 44} y={TOP - 40} width={88} height={44} rx={8} fill={K.iron} stroke={K.ink} strokeWidth={5} />
        </g>
        <rect x={540 - 44} y={TOP} width={88} height={40} rx={8} fill={K.iron} stroke={K.ink} strokeWidth={5} />
        {/* the old padlock */}
        <Padlock x={540 + 40 * fall} y={TOP + 62 + 110 * fall} s={0.66} kind="brass" open={Math.min(1, s.unlock * 2)} rot={40 * fall} opacity={1 - Math.min(1, Math.max(0, s.unlock * 2.5 - 1.5))} />
        {/* cobwebs */}
        <Web x={X0 - 2} y={BOTTOM} r={150} sx={-1} sy={-1} p={s.webs} />
        <Web x={X1 + 2} y={BOTTOM} r={130} sx={1} sy={-1} p={s.webs} />
      </g>
      {/* what is inside, and whose it is */}
      <g opacity={s.coins}>
        <Coin x={236} y={574} s={0.34} />
        <Coin x={844} y={574} s={0.34} />
      </g>
      <Chip x={540} y={574} text="about a million coins" size={44} tone="amber" opacity={s.coins} scale={0.8 + 0.2 * s.coins} />
      <Chip x={540} y={1246} text={['Satoshi Nakamoto,', 'Bitcoin’s creator']} size={42} tone="plain" opacity={s.plaque} scale={0.8 + 0.2 * s.plaque} />
    </Canvas>
  );
};
