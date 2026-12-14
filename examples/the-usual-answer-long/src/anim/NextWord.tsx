// "Guess the next word": the robot reading, a sentence up to a gap, the candidates' bars. See NextWord.state.ts.
import React from 'react';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { LFrame, Mark, Note, Pic, cl, glow } from './draw.tsx';
import { CANDS, TRUE_WORD, WORDS, frameState, type NextWordProps } from './NextWord.state.ts';

export { frameState };
export type { NextWordProps };

const CHAR = 0.6;

export const NextWord: React.FC<AnimProps & NextWordProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const size = 60;
  const x0 = 760;
  const sy = 300;
  let x = x0;
  const placed = WORDS.map((w) => {
    const at = x;
    x += (w.length + 1) * size * CHAR;
    return at;
  });
  const gapX = x;
  const gapW = 220;
  const shownWord = s.guess.word ? TRUE_WORD : CANDS[0];
  const best = s.bars.indexOf(Math.max(...s.bars));
  return (
    <LFrame vertical={p.vertical}>
      {/* pages flowing into the robot */}
      {Array.from({ length: 9 }, (_, i) => {
        const ph = cl(s.pages * 1.6 - i * 0.07);
        if (ph <= 0 || ph >= 1) return null;
        const px = 180 + 200 * ph;
        const py = 220 + ((i * 97) % 380) * (1 - ph) + 200 * ph;
        return (
          <g key={i} opacity={Math.sin(Math.PI * ph)} transform={`translate(${px} ${py}) rotate(${(i % 2 ? 1 : -1) * 14 * (1 - ph)})`}>
            <rect x={-34} y={-44} width={68} height={88} rx={6} fill={C.text} opacity={0.9} />
            {[0, 1, 2, 3].map((k) => (
              <rect key={k} x={-24} y={-30 + k * 16} width={k === 3 ? 30 : 48} height={6} rx={3} fill={alpha(C.bg0, 0.4)} />
            ))}
          </g>
        );
      })}
      <Pic src="draw/robot-neutral.png" x={420} y={470} w={420} opacity={s.robot} />

      {/* the sentence and its gap */}
      {WORDS.map((w, i) => (
        <text key={i} x={placed[i]} y={sy} fontSize={size} fontWeight={800} fill={C.text} opacity={cl(s.words - i)}>
          {w}
        </text>
      ))}
      <g opacity={cl(s.words - WORDS.length + 1)}>
        <rect x={gapX} y={sy - size * 0.85} width={gapW} height={size * 1.15} rx={14} fill={alpha(C.accent, 0.12)} stroke={alpha(C.accentText, 0.7)} strokeWidth={4} strokeDasharray="12 8" />
        {s.guess.opacity > 0 && (
          <text x={gapX + gapW / 2} y={sy} textAnchor="middle" fontSize={size} fontWeight={900} fill={s.guess.word ? C.ok : C.warm} opacity={cl(s.guess.opacity)}>
            {shownWord}
          </text>
        )}
        <Mark x={gapX + gapW + 46} y={sy - size * 0.3} r={30} kind="cross" pop={s.guess.wrong} />
        <Mark x={gapX + gapW + 46} y={sy - size * 0.3} r={30} kind="tick" pop={s.guess.right} />
      </g>
      <Note x={gapX + gapW / 2} y={sy + 60} text={`the text said: ${TRUE_WORD}`} size={30} opacity={s.truth} color={C.ok} />

      {/* candidates for the gap */}
      <g opacity={s.cands}>
        {CANDS.map((c, i) => {
          const y = 470 + i * 88;
          const w = 760 * s.bars[i];
          const top = i === best;
          return (
            <g key={c}>
              <text x={x0 + 180} y={y + 40} textAnchor="end" fontSize={44} fontWeight={800} fill={top ? C.text : C.muted}>
                {c}
              </text>
              <g style={top ? glow(C.accentText, 0.6) : undefined}>
                <rect x={x0 + 210} y={y} width={Math.max(8, w)} height={56} rx={12} fill={top ? C.accent : alpha(C.muted, 0.45)} />
              </g>
            </g>
          );
        })}
        <Note x={x0 + 210} y={448} text="how likely each word is next" size={26} anchor="start" />
      </g>
    </LFrame>
  );
};
