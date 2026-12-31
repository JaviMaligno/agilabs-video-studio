// The open link. See Link.state.ts. Amounts and dates are grey bars: no invented data.
import React from 'react';
import type { AnimProps } from './types.ts';
import { C, alpha } from '../brand.ts';
import { Chip, Cross, K, VFrame, cl } from './kit.tsx';
import { frameState, type LinkProps } from './Link.state.ts';

export { frameState };

export const Link: React.FC<AnimProps & LinkProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  return (
    <VFrame vertical={p.vertical}>
      <rect x={90} y={300} width={900} height={760} rx={32} fill={K.paper} stroke={C.muted} strokeWidth={4} />
      <path d="M 90 420 V 332 A 32 32 0 0 1 122 300 H 958 A 32 32 0 0 1 990 332 V 420 Z" fill="#cbd5e1" />
      <rect x={124} y={326} width={832} height={68} rx={34} fill="#fff" />
      <text x={158} y={373} fontSize={36} fontWeight={700} fill={K.ink}>https://</text>
      <rect x={308} y={344} width={590 * cl(s.address)} height={32} rx={8} fill={alpha(C.accent, 0.55)} />
      {s.rows[0]! > 0.001 && <text x={130} y={496} fontSize={46} fontWeight={800} fill={K.ink} opacity={cl(s.rows[0]!)}>Transactions</text>}
      <Chip x={800} y={482} text="names removed" size={32} opacity={cl(s.covered * 2 - 1)} color={K.ink} fill={K.ink} textColor="#fff" />
      {s.rows.map((r, i) => {
        const y = 566 + i * 96;
        const w = [210, 170, 240, 190, 220][i]!;
        return (
          <g key={i} opacity={cl(r)} transform={`translate(${(1 - cl(r)) * -40} 0)`}>
            <line x1={124} x2={956} y1={y + 46} y2={y + 46} stroke="#cbd5e1" strokeWidth={3} />
            <circle cx={156} cy={y} r={26} fill={C.accent2} />
            <circle cx={156} cy={y - 7} r={8} fill="#fff" />
            <path d="M 141 15 A 15 14 0 0 1 171 15 Z" transform={`translate(0 ${y})`} fill="#fff" />
            <rect x={206} y={y - 15} width={w} height={30} rx={8} fill="#94a3b8" />
            <rect x={200} y={y - 25} width={(w + 12) * cl(s.covered * 1.8 - i * 0.2)} height={50} rx={5} fill={K.ink} />
            <rect x={540} y={y - 12} width={150} height={24} rx={8} fill="#cbd5e1" />
            <rect x={800} y={y - 14} width={[120, 90, 140, 100, 130][i]} height={28} rx={8} fill={K.ok} />
          </g>
        );
      })}
      {s.password > 0.001 && (
        <g opacity={cl(s.password)} transform={`translate(0 ${(1 - s.password) * 40})`}>
          <rect x={290} y={1100} width={500} height={110} rx={26} fill="#fff" stroke={K.ink} strokeWidth={5} />
          <text x={540} y={1171} textAnchor="middle" fontSize={46} fontWeight={700} fill="#94a3b8">Password</text>
          <Cross x={540} y={1155} r={72} draw={s.strike} />
        </g>
      )}
    </VFrame>
  );
};
