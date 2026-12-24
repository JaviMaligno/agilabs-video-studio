import React from 'react';
import { staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { Canvas } from './Canvas.tsx';
import { frameState, type LaptopProps } from './Laptop.state.ts';

export { frameState };
export type { LaptopProps };

type Lab = { en: string; es: string } | string;
const lab = (l: Lab, lang: 'en' | 'es') => (typeof l === 'string' ? l : l[lang]);

export const Laptop: React.FC<AnimProps & LaptopProps & { chips: Lab[] }> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  return (
    <Canvas vertical={p.vertical} design="vertical">
      <g opacity={s.enter} transform={`translate(0 ${(1 - s.enter) * 40})`}>
        <image href={staticFile('avatar/avatar-laptop.png')} x={170} y={480} width={760} height={760} />
      </g>
      {p.chips.map((c, i) => {
        const k = s.chips[i] ?? 0;
        return (
          <g key={i} opacity={k} transform={`translate(540 ${320 + i * 100}) scale(${0.8 + 0.2 * k})`}>
            <rect x={-400} y={-40} width={800} height={80} rx={40} fill={alpha(C.accent, 0.18)} stroke={C.accentText} strokeWidth={3} />
            <text x={0} y={12} textAnchor="middle" fontSize={34} fontWeight={700} fill={C.text}>{lab(c, p.lang)}</text>
          </g>
        );
      })}
    </Canvas>
  );
};
