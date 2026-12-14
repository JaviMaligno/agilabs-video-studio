import React from 'react';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { Canvas } from './Canvas.tsx';
import { frameState, type DuelProps } from './Duel.state.ts';

export { frameState };
export type { DuelProps };

const RED = '#f43f5e';
const GREEN = '#22c55e';

const wrap = (s: string, n: number, max = 3): string[] => {
  const out: string[] = [];
  let line = '';
  for (const w of s.split(' ')) {
    if ((line + ' ' + w).trim().length > n) { out.push(line.trim()); line = w; } else line += ' ' + w;
  }
  if (line.trim()) out.push(line.trim());
  return out.slice(0, max);
};

const COLS = [{ x: 80, head: 'keyword search', es: 'búsqueda por palabras' }, { x: 556, head: "the AI's code", es: 'el código de la IA' }];
const W = 444;

const Result: React.FC<{ x: number; y: number; k: number; title: string; good: boolean }> = ({ x, y, k, title, good }) => (
  <g transform={`translate(${x} ${y + (1 - k) * 30})`} opacity={k}>
    <rect width={W} height={150} rx={16} fill={C.card} stroke={alpha(good ? GREEN : RED, 0.7)} strokeWidth={3} />
    {wrap(title, 29, 4).map((l, j) => (
      <text key={j} x={20} y={38 + j * 33} fontSize={25} fill={C.text}>{l}</text>
    ))}
    <circle cx={W - 34} cy={34} r={22} fill={good ? GREEN : RED} />
    <text x={W - 34} y={45} textAnchor="middle" fontSize={30} fontWeight={900} fill={C.bg0}>{good ? '✓' : '✗'}</text>
  </g>
);

export const Duel: React.FC<AnimProps & DuelProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const caret = Math.floor(Math.max(0, p.t) * 2) % 2 === 0 && s.typed < 1;
  const es = p.lang === 'es';
  return (
    <Canvas vertical={p.vertical} design="vertical">
      <rect x={80} y={280} width={920} height={96} rx={48} fill={C.card} stroke={C.accentText} strokeWidth={4} />
      <circle cx={140} cy={328} r={19} fill="none" stroke={C.muted} strokeWidth={5} />
      <line x1={154} y1={342} x2={170} y2={358} stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
      <text x={190} y={340} fontSize={31} fontWeight={600} fill={C.text}>{p.query.slice(0, s.chars)}{caret ? '|' : ''}</text>
      {COLS.map((c, ci) => {
        const ks = ci === 0 ? s.left : s.right;
        const titles = ci === 0 ? p.left : p.right;
        return (
          <g key={ci}>
            {titles.map((_, i) => (
              <rect key={`slot${i}`} x={c.x} y={455 + i * 166} width={W} height={150} rx={16} fill={alpha('#ffffff', 0.04)} stroke={alpha('#ffffff', 0.14)} strokeDasharray="10 8" opacity={1 - (ks[i] ?? 0)} />
            ))}
            <text x={c.x + W / 2} y={432} textAnchor="middle" fontSize={30} fontWeight={800} fill={ci === 0 ? C.muted : C.accentText}>
              {es ? c.es : c.head}
            </text>
            {titles.map((title, i) => (
              <Result key={i} x={c.x} y={455 + i * 166} k={ks[i] ?? 0} title={title} good={ci === 1} />
            ))}
          </g>
        );
      })}
      {p.ranks.length > 0 && (
        <g opacity={s.box}>
          <rect x={80} y={960} width={920} height={250} rx={20} fill={alpha('#ffffff', 0.04)} stroke={alpha('#ffffff', 0.18)} strokeDasharray="8 6" />
          <text x={110} y={1005} fontSize={28} fontWeight={700} fill={C.muted}>{es ? 'la búsqueda por palabras los dejó en:' : 'where keyword search had put them:'}</text>
        </g>
      )}
      {p.ranks.map((_, i) => {
        const order = p.ranks.map((r, j) => ({ r, j })).sort((a, b) => a.r - b.r);
        const { r, j } = order[i];
        const k = s.ranks[i] ?? 0;
        return (
          <g key={i} opacity={k} transform={`translate(${110 + (1 - k) * 40} ${1062 + i * 52})`}>
            <text x={0} y={0} fontSize={34} fontWeight={900} fill={GREEN}>#{r}</text>
            <text x={90} y={0} fontSize={27} fill={C.text}>{(() => { const t = p.right[j] ?? ''; const w = wrap(t, 46, 1)[0] ?? ''; return w.endsWith('…') || w === t ? w : w + '…'; })()}</text>
          </g>
        );
      })}
    </Canvas>
  );
};
