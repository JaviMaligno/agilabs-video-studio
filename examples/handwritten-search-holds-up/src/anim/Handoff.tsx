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

export const Handoff: React.FC<AnimProps & HandoffProps & { chips?: Lab[] }> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  // Robot: centred and big, then smaller on the left.
  const rs = 820 - 320 * s.swap;
  const rx = 130 - 120 * s.swap;
  const ry = 360 + 180 * s.swap + s.bob * 6;
  return (
    <Canvas vertical={p.vertical} design="vertical">
      <g opacity={s.enter}>
        <image href={staticFile('hook/robot-aced.png')} x={rx} y={ry} width={rs} height={rs} />
        {/* code being written on the blank upper half of the sheet (sheet ≈ x 600–900, y 500–700 of 1024) */}
        {s.code.map((k, i) => (
          <rect key={i} x={rx + (645 + (i % 3) * 16) / 1024 * rs} y={ry + (520 + i * 30) / 1024 * rs} width={(k * (130 + ((i * 53) % 80))) / 1024 * rs} height={(12 / 1024) * rs} rx={(6 / 1024) * rs} fill={['#6366f1', '#2dd4bf', '#f59e0b'][i % 3]} />
        ))}
      </g>
      <g opacity={s.swap} transform={`translate(${(1 - s.swap) * 300} 0)`}>
        <image href={staticFile('avatar/avatar-laptop.png')} x={430} y={520} width={680} height={680} />
      </g>
      {(p.chips ?? []).map((c, i) => {
        const k = s.chips[i] ?? 0;
        return (
          <g key={i} opacity={k} transform={`translate(540 ${330 + i * 100 + (1 - k) * -20})`}>
            <rect x={-400} y={-42} width={800} height={84} rx={42} fill={alpha(C.accent, 0.18)} stroke={C.accentText} strokeWidth={3} />
            <text x={0} y={12} textAnchor="middle" fontSize={36} fontWeight={700} fill={C.text}>{lab(c, p.lang)}</text>
          </g>
        );
      })}
    </Canvas>
  );
};
