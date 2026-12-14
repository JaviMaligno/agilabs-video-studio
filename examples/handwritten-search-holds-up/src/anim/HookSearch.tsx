import React from 'react';
import { staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { Canvas } from './Canvas.tsx';
import { frameState, type HookSearchProps } from './HookSearch.state.ts';

export { frameState };
export type { HookSearchProps };

const RED = '#f43f5e';
const GOLD = '#fbbf24';
const TAB = ['#2dd4bf', '#f59e0b', C.accent2, '#f472b6'];
type Lab = { en: string; es: string } | string;
const lab = (l: Lab | undefined, lang: 'en' | 'es') => (l === undefined ? '' : typeof l === 'string' ? l : l[lang]);

const wrap = (s: string, n: number, max = 3): string[] => {
  const out: string[] = [];
  let line = '';
  for (const w of s.split(' ')) {
    if ((line + ' ' + w).trim().length > n) { out.push(line.trim()); line = w; } else line += ' ' + w;
  }
  if (line.trim()) out.push(line.trim());
  return out.slice(0, max);
};

/** Text with the words "too much" (any case) in gold once highlighted. */
const Marked: React.FC<{ text: string; h: number }> = ({ text, h }) => {
  const parts = text.split(/(too much)/i);
  return (
    <>
      {parts.map((part, i) => (
        <tspan key={i} fill={/^too much$/i.test(part) && h > 0 ? GOLD : undefined} fontWeight={/^too much$/i.test(part) && h > 0 ? 800 : undefined}>
          {part}
        </tspan>
      ))}
    </>
  );
};

const CARD = [
  { x: 470, y: 530, w: 540, size: 28 },
  { x: 525, y: 740, w: 480, size: 31 },
];

export const HookSearch: React.FC<AnimProps & HookSearchProps & { label?: Lab }> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const caret = Math.floor(Math.max(0, p.t) * 2) % 2 === 0 && s.typed < 1;
  return (
    <Canvas vertical={p.vertical} design="vertical">
      <image href={staticFile('hook/file-drawer.png')} x={-90} y={470} width={760} height={760} />
      {s.fly.map((c, i) => (
        <g key={i} transform={`translate(${c.x} ${c.y}) rotate(${c.rot})`} opacity={c.opacity * 0.9}>
          <rect x={-30} y={-38} width={60} height={78} rx={7} fill="#eef2f7" stroke={C.bg0} strokeWidth={3} />
          <rect x={-30} y={-38} width={60} height={9} rx={4} fill={TAB[c.topic]} />
        </g>
      ))}
      <rect x={60} y={270} width={960} height={110} rx={55} fill={C.card} stroke={C.accentText} strokeWidth={5} />
      <circle cx={125} cy={322} r={21} fill="none" stroke={C.muted} strokeWidth={6} />
      <line x1={141} y1={338} x2={159} y2={356} stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
      <text x={182} y={336} fontSize={33} fontWeight={700} fill={C.text}>
        <Marked text={p.query.slice(0, s.chars)} h={s.highlight} />
        {caret ? '|' : ''}
      </text>
      {CARD.map((L, i) => (
        <rect key={`slot${i}`} x={L.x} y={L.y} width={L.w} height={i ? 190 : 150} rx={18} fill={alpha('#ffffff', 0.05)} stroke={alpha('#ffffff', 0.22)} strokeWidth={3} strokeDasharray="14 10" opacity={1 - (s.cards[i] ?? 0)} />
      ))}
      {p.cards.map((c, i) => {
        const k = s.cards[i] ?? 0;
        const L = CARD[i % CARD.length];
        const lines = wrap(c.title, i === 0 ? 30 : 26);
        const h = 40 + lines.length * (L.size + 10);
        return (
          <g key={i} opacity={k} transform={`translate(${L.x} ${L.y - (1 - k) * 120 - (i === s.emIndex ? s.emph * 24 : 0)}) rotate(${(i ? 2 : -2) * k}) translate(${L.w / 2} ${h / 2}) scale(${i === s.emIndex ? 1 + 0.05 * s.emph : 1}) translate(${-L.w / 2} ${-h / 2})`}>
            {i === s.emIndex && s.emph > 0 && <rect x={-10} y={-10} width={L.w + 20} height={h + 20} rx={24} fill="none" stroke={GOLD} strokeWidth={6} opacity={s.emph} />}
            <rect width={L.w} height={h} rx={18} fill={C.card} stroke={RED} strokeWidth={4} />
            {lines.map((l, j) => (
              <text key={j} x={26} y={20 + (j + 1) * (L.size + 10)} fontSize={L.size} fill={C.text}>
                <Marked text={l} h={s.highlight} />
              </text>
            ))}
            <g transform={`translate(${L.w - 6} -6)`}>
              <circle r={30} fill={RED} stroke={C.bg0} strokeWidth={4} />
              <text y={12} textAnchor="middle" fontSize={36} fontWeight={900} fill={C.bg0}>✗</text>
            </g>
          </g>
        );
      })}
      {p.label !== undefined && (
        <g opacity={s.label} transform={`translate(0 ${(1 - s.label) * -20})`}>
          <rect x={60} y={396} width={960} height={58} rx={29} fill={alpha('#ffffff', 0.06)} stroke={alpha('#ffffff', 0.25)} />
          <text x={540} y={434} textAnchor="middle" fontSize={27} fontWeight={600} fill={C.text}>{lab(p.label, p.lang)}</text>
        </g>
      )}
    </Canvas>
  );
};
