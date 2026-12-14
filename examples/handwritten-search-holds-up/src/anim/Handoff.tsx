import React from 'react';
import { staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { Canvas } from './Canvas.tsx';
import { frameState, type HandoffProps } from './Handoff.state.ts';

export { frameState };
export type { HandoffProps };

type Lab = { en: string; es: string } | string;
const lab = (l: Lab | undefined, lang: 'en' | 'es') => (l === undefined ? '' : typeof l === 'string' ? l : l[lang]);

export const Handoff: React.FC<AnimProps & HandoffProps & { chip?: Lab }> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  // Robot: centred and big, then smaller on the left.
  const rs = 820 - 320 * s.swap;
  const rx = 130 - 120 * s.swap;
  const ry = 360 + 180 * s.swap + s.bob * 6;
  return (
    <Canvas vertical={p.vertical} design="vertical">
      <g opacity={s.enter}>
        <image href={staticFile('hook/robot-aced.png')} x={rx} y={ry} width={rs} height={rs} />
      </g>
      <g opacity={s.swap} transform={`translate(${(1 - s.swap) * 300} 0)`}>
        <image href={staticFile('avatar/avatar-laptop.png')} x={430} y={520} width={680} height={680} />
      </g>
      {p.chip !== undefined && (
        <g opacity={s.chip} transform={`translate(540 ${360 + (1 - s.chip) * -20})`}>
          <rect x={-430} y={-44} width={860} height={88} rx={44} fill={alpha(C.accent, 0.18)} stroke={C.accentText} strokeWidth={3} />
          <text x={0} y={12} textAnchor="middle" fontSize={36} fontWeight={700} fill={C.text}>{lab(p.chip, p.lang)}</text>
        </g>
      )}
    </Canvas>
  );
};
