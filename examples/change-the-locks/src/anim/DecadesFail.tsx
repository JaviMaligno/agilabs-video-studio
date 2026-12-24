// DecadesFail: scene 4. State in DecadesFail.state.ts.
import React from 'react';
import { C, alpha } from '../brand.ts';
import { Canvas } from './Canvas.tsx';
import type { AnimProps } from './types.ts';
import { COLS, DIGITS, ROWS, YEARS, frameState, type DecadesFailProps } from './DecadesFail.state.ts';
import { K, Padlock, Pic, lerp } from './parts.tsx';

const PANEL = { x: 76, y: 322, w: 928, h: 444 };
const SLOTS = [
  { x: 262, y: 872, rot: -7 },
  { x: 540, y: 858, rot: 3 },
  { x: 818, y: 872, rot: 6 },
];

const Page: React.FC<{ year: string }> = ({ year }) => (
  <g>
    <rect x={-84} y={-92} width={168} height={184} rx={14} fill={K.paper} stroke={K.ink} strokeWidth={5} />
    <path d="M -84 -78 A 14 14 0 0 1 -70 -92 H 70 A 14 14 0 0 1 84 -78 V -46 H -84 Z" fill={K.redDeep} stroke={K.ink} strokeWidth={5} />
    <circle cx={-40} cy={-92} r={9} fill={K.steelLo} stroke={K.ink} strokeWidth={4} />
    <circle cx={40} cy={-92} r={9} fill={K.steelLo} stroke={K.ink} strokeWidth={4} />
    <text x={0} y={28} textAnchor="middle" dominantBaseline="central" fontSize={62} fontWeight={800} fill={K.ink} style={{ fontVariantNumeric: 'tabular-nums' }}>
      {year}
    </text>
  </g>
);

export const DecadesFail: React.FC<AnimProps & DecadesFailProps> = ({ t, beats, dur, vertical, peopleDelay, pagesDelay }) => {
  const s = frameState({ peopleDelay, pagesDelay }, t, beats, dur);
  const rows = Array.from({ length: ROWS }, (_, r) => DIGITS.slice(r * COLS, Math.min((r + 1) * COLS, s.count))).filter((r, i) => i * COLS < s.count && r.length > 0);
  return (
    <Canvas vertical={vertical} design="vertical">
      <g opacity={Math.min(1, s.appear * 2)}>
        <rect x={PANEL.x} y={PANEL.y} width={PANEL.w} height={PANEL.h} rx={34} fill={alpha(C.card, 0.96)} stroke={K.brass} strokeWidth={6} />
        {/* the wall of digits */}
        <g opacity={s.shrink}>
          {rows.map((row, r) => (
            <text
              key={r}
              x={PANEL.x + 62}
              y={PANEL.y + 96 + r * 46}
              fontSize={42}
              fontWeight={600}
              fill={r === 0 ? C.text : alpha(C.text, 0.82)}
              textLength={(row.length / COLS) * (PANEL.w - 124)}
              lengthAdjust="spacing"
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {row}
            </text>
          ))}
        </g>
        {/* the small number it started as */}
        <g transform={`translate(${lerp(540, PANEL.x + 112, s.shrink)} ${lerp(PANEL.y + 222, PANEL.y + 70, s.shrink)}) scale(${lerp(1, 0.22, s.shrink)})`} opacity={1 - s.shrink}>
          <text x={0} y={0} textAnchor="middle" dominantBaseline="central" fontSize={210} fontWeight={800} fill={K.amber}>
            3233
          </text>
        </g>
        <Padlock x={PANEL.x + 34} y={PANEL.y - 6} s={0.44} kind="brass" rot={-8} />
      </g>
      {/* the people who tried */}
      <g transform={`translate(0 ${(1 - s.man) * 90})`}>
        <Pic src="draw/math-man.png" x={150} y={956} w={305} h={370} opacity={Math.min(1, s.man * 2)} />
      </g>
      <g transform={`translate(0 ${(1 - s.woman) * 90})`}>
        <Pic src="draw/math-woman.png" x={664} y={962} w={230} h={364} opacity={Math.min(1, s.woman * 2)} />
      </g>
      {/* the decades */}
      {YEARS.map((year, i) => {
        const p = s.pages[i];
        if (p <= 0.001) return null;
        const slot = SLOTS[i];
        const x = lerp(1180, slot.x, p);
        const y = lerp(slot.y - 180, slot.y, p) - 90 * Math.sin(Math.PI * p);
        return (
          <g key={year} transform={`translate(${x} ${y}) rotate(${lerp(60, slot.rot, p)}) scale(${0.82})`} opacity={Math.min(1, p * 3)}>
            <Page year={year} />
          </g>
        );
      })}
    </Canvas>
  );
};
