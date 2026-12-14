// The closing recipe, built item by item, and the YouTube end-screen tail. See Recipe.state.ts.
import React from 'react';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { Card, LFrame, Pic, cl, glow } from './draw.tsx';
import { lerp } from './usual.ts';
import { ITEMS, frameState, type RecipeProps } from './Recipe.state.ts';

export { frameState };
export type { RecipeProps };

/**
 * End-screen tail (landscape, 1920x1080). Kept free for YouTube: the next-video box (x 1000-1720,
 * y 120-525) and the subscribe circle (centre 1360, 690, r 85). The card ends left of x ~880.
 */
const BAND_Y = 845;
const AV = 350;
const SOURCES = ['From my articles: Oracle or tool · What AI makes you learn', 'Real ChatGPT run: 14 Dec 2026, temporary chat, memory off'];

export const Recipe: React.FC<AnimProps & RecipeProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const m = s.move;
  const k = lerp(1, 0.74, m);
  const x = lerp(460, 70, m);
  const y = lerp(180, 130, m);
  return (
    <LFrame vertical={p.vertical}>
      <g opacity={s.card * (1 - 0.45 * m)} transform={`translate(${x} ${y}) scale(${k})`}>
        <Card x={0} y={0} w={1000} h={560} color={C.accentText} lit={0.5} />
        <text x={60} y={110} fontSize={64} fontWeight={900} fill={C.accentText}>
          Next time
        </text>
        {ITEMS.map((it, i) => (
          <g key={it} opacity={s.items[i]} transform={`translate(${(1 - s.items[i]) * -30} 0)`}>
            <g style={glow(C.ok, 0.4 * s.items[i])}>
              <circle cx={90} cy={218 + i * 120} r={30} fill={C.ok} />
            </g>
            <text x={90} y={232 + i * 120} textAnchor="middle" fontSize={36} fontWeight={900} fill={C.bg0}>
              {i + 1}
            </text>
            <text x={150} y={236 + i * 120} fontSize={54} fontWeight={800} fill={C.text}>
              {it}
            </text>
          </g>
        ))}
      </g>
      {!p.vertical && s.avatar > 0 && (
        <g opacity={s.avatar}>
          <Pic src="avatar/avatar-pointing.png" x={930 + AV / 2} y={BAND_Y - AV / 2 + 22 + (1 - s.avatar) * 30} w={AV} />
        </g>
      )}
      {!p.vertical && s.band > 0 && (
        <g opacity={cl(s.band)}>
          <rect x={0} y={BAND_Y} width={1920} height={1080 - BAND_Y} fill={C.bg0} opacity={0.96} />
          <text x={120} y={BAND_Y + 78} fontSize={56} fontWeight={800} fill={C.accentText}>
            javieraguilar.ai
          </text>
          {SOURCES.map((r, i) => (
            <text key={i} x={120} y={BAND_Y + 132 + i * 40} fontSize={28} fontWeight={500} fill={alpha(C.muted, 1)}>
              {r}
            </text>
          ))}
        </g>
      )}
    </LFrame>
  );
};
