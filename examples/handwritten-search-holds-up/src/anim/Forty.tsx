import React from 'react';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { Canvas } from './Canvas.tsx';
import { frameState, type FortyProps } from './Forty.state.ts';

export { frameState };
export type { FortyProps };

const RED = '#e11d48';
const lab = (l: { en: string; es: string } | string | undefined, lang: 'en' | 'es') => (l === undefined ? '' : typeof l === 'string' ? l : l[lang]);

export const Forty: React.FC<AnimProps & FortyProps & { title?: { en: string; es: string } | string; note?: { en: string; es: string } | string }> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const cols = 8;
  const w = 100, h = 124, gx = 14, gy = 18;
  const x0 = (1080 - (cols * w + (cols - 1) * gx)) / 2;
  return (
    <Canvas vertical={p.vertical} design="vertical">
      {s.exams.map((e, i) => {
        const x = x0 + (i % cols) * (w + gx);
        const y = 290 + Math.floor(i / cols) * (h + gy);
        const st = s.stamps[i];
        return (
          <g key={i} opacity={e} transform={`translate(${x} ${y})`}>
            <rect width={w} height={h} rx={8} fill="#eef2f7" stroke={C.bg0} strokeWidth={3} />
            {[70, 84, 98, 112].map((ly, k) => (
              <rect key={k} x={14} y={ly - 6} width={k === 3 ? 40 : 72} height={4} rx={2} fill={alpha('#475569', 0.5)} />
            ))}
            {st > 0 && (
              <g transform={`translate(${w / 2} 38) rotate(-14) scale(${2 - st})`} opacity={st}>
                <rect x={-36} y={-24} width={72} height={48} rx={8} fill="none" stroke={RED} strokeWidth={4} />
                <text x={0} y={14} textAnchor="middle" fontSize={38} fontWeight={900} fill={RED}>A+</text>
              </g>
            )}
          </g>
        );
      })}
      <g opacity={s.title} transform={`translate(540 ${1110 + (1 - s.title) * 30})`}>
        <text x={0} y={0} textAnchor="middle" fontSize={92} fontWeight={900} fill={C.text}>{lab(p.title, p.lang)}</text>
      </g>
      <text x={540} y={1180} textAnchor="middle" fontSize={32} fill={C.muted} opacity={s.note}>{lab(p.note, p.lang)}</text>
    </Canvas>
  );
};
