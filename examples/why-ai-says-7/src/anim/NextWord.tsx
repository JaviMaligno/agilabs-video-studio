// "Guess the next word" (rows 5-6): pages pour into the robot, a sentence fills its gap, then the 7.
// Vertical layout; see NextWord.state.ts.
import React from 'react';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { Canvas } from './Canvas.tsx';
import { Pic, cl, glow } from './draw.tsx';
import { loopTime } from './usual.ts';
import { ASK, NEXT, SEVEN, WORDS, frameState, type NextWordProps } from './NextWord.state.ts';

export { frameState };
export type { NextWordProps };

const CHAR = 0.6;
const HEAD = { x: 540, y: 520 };
const PAGES = 12;

export const NextWord: React.FC<AnimProps & NextWordProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const tm = loopTime(p.t, p.dur);
  const size = 62;
  const sy = 1000;
  const gapW = 190;
  const textW = WORDS.join(' ').length * size * CHAR + size * CHAR;
  const x0 = 540 - (textW + gapW) / 2;
  let x = x0;
  const placed = WORDS.map((w) => {
    const at = x;
    x += (w.length + 1) * size * CHAR;
    return at;
  });
  const gapX = x;
  return (
    <Canvas vertical={p.vertical} design="vertical">
      {/* pages written by people, pouring into the robot from both sides */}
      {Array.from({ length: PAGES }, (_, i) => {
        if (s.pages.flow <= 0) return null;
        const ph = (tm * 0.45 + i / PAGES) % 1;
        const left = i % 2 === 0;
        const sx = left ? 110 : 970;
        const sy0 = 320 + ((i * 53) % 280);
        const px = sx + (HEAD.x - sx) * ph;
        const py = sy0 + (HEAD.y - sy0) * ph;
        const k = 1 - 0.7 * ph;
        const op = Math.sin(Math.PI * ph) * cl(s.pages.flow);
        const has7 = i % 3 === 0;
        return (
          <g key={i} opacity={op} transform={`translate(${px} ${py}) scale(${k}) rotate(${(left ? -1 : 1) * 12 * (1 - ph)})`}>
            <rect x={-48} y={-62} width={96} height={124} rx={8} fill={C.text} opacity={0.92} />
            {[0, 1, 2, 3, 4].map((r) => (
              <rect key={r} x={-36} y={-48 + r * 20} width={r === 4 ? 40 : 72} height={8} rx={4} fill={alpha(C.bg0, 0.35)} />
            ))}
            {has7 && (
              <g style={glow(C.warm, s.pages.lit)}>
                <circle cx={22} cy={34} r={22} fill={s.pages.lit > 0.05 ? alpha(C.warm, 0.35 + 0.5 * s.pages.lit) : alpha(C.bg0, 0.08)} />
                <text x={22} y={46} textAnchor="middle" fontSize={34} fontWeight={900} fill={s.pages.lit > 0.05 ? '#b45309' : '#1f2937'}>
                  7
                </text>
              </g>
            )}
          </g>
        );
      })}
      <Pic src="draw/robot-neutral.png" x={540} y={610} w={440} opacity={s.robot} />

      {/* sentence 1 and its gap */}
      <g opacity={1 - s.dim1}>
        {WORDS.map((w, i) => (
          <text key={i} x={placed[i]} y={sy} fontSize={size} fontWeight={800} fill={C.text} opacity={cl(s.words - i)}>
            {w}
          </text>
        ))}
        <g opacity={cl(s.gap1)}>
          <rect x={gapX} y={sy - size * 0.85} width={gapW} height={size * 1.15} rx={14} fill={alpha(C.accent, 0.12)} stroke={alpha(C.accentText, 0.7)} strokeWidth={4} strokeDasharray="12 8" />
          <g opacity={cl(s.next.pop)} transform={`translate(0 ${(1 - s.next.pop) * -40})`}>
            <text x={gapX + gapW / 2} y={sy} textAnchor="middle" fontSize={size} fontWeight={900} fill={C.accentText}>
              {NEXT}
            </text>
          </g>
        </g>
      </g>

      {/* sentence 2: the random number */}
      <g opacity={cl(s.ask)}>
        <text x={540} y={1128} textAnchor="middle" fontSize={56} fontWeight={800} fill={C.text}>
          {ASK}
        </text>
        <rect x={465} y={1160} width={150} height={140} rx={18} fill={alpha(C.warm, 0.1)} stroke={alpha(C.warm, 0.7)} strokeWidth={4} strokeDasharray="12 8" />
        <g opacity={cl(s.seven.pop)} transform={`translate(0 ${(1 - s.seven.pop) * -50})`} style={glow(C.warm, s.seven.lit)}>
          <text x={540} y={1272} textAnchor="middle" fontSize={116} fontWeight={900} fill={C.warm}>
            {SEVEN}
          </text>
        </g>
      </g>
    </Canvas>
  );
};
