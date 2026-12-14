import React from 'react';
import { C } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { Canvas } from './Canvas.tsx';
import { frameState, type QuotePairProps } from './QuotePair.state.ts';

export { frameState };
export type { QuotePairProps };

const wrap = (s: string, n: number): string[] => {
  const out: string[] = [];
  let line = '';
  for (const w of s.split(' ')) {
    if ((line + ' ' + w).trim().length > n) { out.push(line.trim()); line = w; } else line += ' ' + w;
  }
  if (line.trim()) out.push(line.trim());
  return out;
};

export const QuotePair: React.FC<AnimProps & QuotePairProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const a = wrap(p.first, 22);
  const b = wrap(p.second, 22);
  const size = 78;
  const lh = size * 1.22;
  const y0 = 560;
  const yb = y0 + a.length * lh + 50;
  return (
    <Canvas vertical={p.vertical} design="vertical">
      <text x={100} y={y0 - 60} fontSize={190} fontWeight={800} fill={C.accentText} opacity={s.first}>&ldquo;</text>
      {a.map((l, i) => (
        <text key={i} x={100} y={y0 + 40 + i * lh + (1 - s.first) * 18} fontSize={size} fontWeight={700} fill={C.text} opacity={s.first}>{l}</text>
      ))}
      {b.map((l, i) => (
        <text key={i} x={100} y={yb + 40 + i * lh + (1 - s.second) * 18} fontSize={size} fontWeight={800} fill={C.accentText} opacity={s.second}>{l}</text>
      ))}
      <rect x={100} y={yb + 40 + (b.length - 1) * lh + 18} width={s.underline * Math.min(880, b[b.length - 1].length * size * 0.47)} height={7} rx={4} fill={C.accent} />
    </Canvas>
  );
};
