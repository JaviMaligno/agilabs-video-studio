import React from 'react';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { Canvas } from './Canvas.tsx';
import { frameState, type SearchProps } from './Search.state.ts';

export { frameState };
export type { SearchProps };

const GOLD = '#fbbf24';
const lab = (l: { en: string; es: string } | string | undefined, lang: 'en' | 'es') => (l === undefined ? '' : typeof l === 'string' ? l : l[lang]);

/** Wraps a title into lines of at most `n` characters. */
const wrap = (s: string, n: number): string[] => {
  const out: string[] = [];
  let line = '';
  for (const w of s.split(' ')) {
    if ((line + ' ' + w).trim().length > n) { out.push(line.trim()); line = w; } else line += ' ' + w;
  }
  if (line.trim()) out.push(line.trim());
  return out.slice(0, 2);
};

export const Search: React.FC<AnimProps & SearchProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const q = p.query.slice(0, s.chars);
  const caret = Math.floor(Math.max(0, p.t) * 2) % 2 === 0 && s.typed < 1;
  return (
    <Canvas vertical={p.vertical} design="vertical">
      {/* the pile of articles behind */}
      {Array.from({ length: 18 }, (_, i) => (
        <rect key={i} x={760 + (i % 3) * 10} y={1150 - i * 9} width={190} height={60} rx={8} fill={C.card} stroke={alpha('#ffffff', 0.12)} />
      ))}
      <text x={855} y={1240} textAnchor="middle" fontSize={26} fill={C.muted} opacity={s.results[0] ?? 0}>{p.lang === 'es' ? 'miles de artículos' : 'thousands of articles'}</text>
      {/* search box */}
      <rect x={100} y={300} width={880} height={110} rx={55} fill={C.card} stroke={C.accentText} strokeWidth={4} />
      <circle cx={170} cy={355} r={22} fill="none" stroke={C.muted} strokeWidth={6} />
      <line x1={186} y1={371} x2={204} y2={389} stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
      <text x={230} y={368} fontSize={34} fontWeight={600} fill={C.text}>{q}{caret ? '|' : ''}</text>
      {/* rival */}
      {p.rival && (
        <g opacity={s.rival}>
          <rect x={100} y={440} width={880} height={64} rx={14} fill={alpha('#ffffff', 0.05)} stroke={alpha('#ffffff', 0.2)} strokeDasharray="8 6" />
          <text x={540} y={482} textAnchor="middle" fontSize={30} fill={C.muted}>{lab(p.rival, p.lang)}</text>
        </g>
      )}
      {/* results */}
      {p.results.map((title, i) => {
        const k = s.results[i];
        const y = 540 + i * 140;
        const fromX = 860;
        const x = fromX + (100 - fromX) * k;
        const fromY = 1130;
        const yy = fromY + (y - fromY) * k;
        return (
          <g key={i} transform={`translate(${x} ${yy}) scale(${0.3 + 0.7 * k})`} opacity={Math.min(1, k * 1.5)}>
            <rect width={880} height={118} rx={16} fill={C.card} stroke={alpha('#ffffff', 0.15)} strokeWidth={2} />
            <text x={30} y={48} fontSize={30} fontWeight={800} fill={GOLD}>{i + 1}</text>
            {wrap(title, 44).map((l, j) => (
              <text key={j} x={80} y={48 + j * 38} fontSize={28} fill={C.text}>{l}</text>
            ))}
          </g>
        );
      })}
      {p.gradeBeat !== undefined && (
        <g opacity={s.grade} transform={`translate(0 ${(1 - s.grade) * 40})`}>
          <rect x={100} y={980} width={560} height={130} rx={20} fill={alpha(GOLD, 0.14)} stroke={GOLD} strokeWidth={4} />
          <text x={380} y={1036} textAnchor="middle" fontSize={32} fontWeight={700} fill={GOLD}>{p.lang === 'es' ? 'Nota' : 'Grade'}</text>
          <text x={380} y={1082} textAnchor="middle" fontSize={26} fill={C.text}>{lab(p.gradeLabel, p.lang)}</text>
        </g>
      )}
    </Canvas>
  );
};
