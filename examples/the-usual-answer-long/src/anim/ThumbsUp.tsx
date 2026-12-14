// The second round of training: people rate answers on a belt; the AI bar reaches 900/900. See ThumbsUp.state.ts.
import React from 'react';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { Chip, LFrame, Pic, cl, glow } from './draw.tsx';
import { PERSON_AR, cardAt } from './crowd.ts';
import { Bars, CHART } from './SurveyBars.tsx';
import { BELT, BELT_X0, BELT_X1, RATE_X, frameState, type ThumbsUpProps } from './ThumbsUp.state.ts';

export { frameState };
export type { ThumbsUpProps };

/** A thumb, up (v > 0, teal) or down (v < 0, rose), centred on (x, y). */
export const Thumb: React.FC<{ x: number; y: number; size: number; v: number }> = ({ x, y, size, v }) => {
  if (Math.abs(v) < 0.02) return null;
  const up = v > 0;
  const c = up ? C.ok : C.marker;
  const s = size;
  return (
    <g opacity={cl(Math.abs(v))} transform={`translate(${x} ${y}) rotate(${up ? 0 : 180}) scale(${0.7 + 0.3 * cl(Math.abs(v))})`}>
      <rect x={-s * 0.3} y={-s * 0.02} width={s * 0.62} height={s * 0.5} rx={s * 0.12} fill={c} />
      <rect x={-s * 0.3} y={-s * 0.5} width={s * 0.22} height={s * 0.58} rx={s * 0.11} fill={c} />
      <rect x={-s * 0.48} y={0} width={s * 0.14} height={s * 0.46} rx={s * 0.05} fill={c} />
    </g>
  );
};

const RATERS = [1, 4, 5];

export const ThumbsUp: React.FC<AnimProps & ThumbsUpProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const W = 140;
  const beltY = 640;
  return (
    <LFrame vertical={p.vertical}>
      {/* the raters, over the rating point */}
      {RATERS.map((pi, r) => {
        const x = RATE_X - 170 + r * 170;
        const y = 330;
        const c = cardAt(pi, x, y, W);
        return (
          <g key={r} opacity={s.raters}>
            <Pic src={`draw/person-${pi + 1}.png`} x={x} y={y} w={W} ar={PERSON_AR} />
            <Thumb x={c.cx + c.h * 0.05} y={c.cy - c.h * 0.02} size={c.h * 0.8} v={s.verdicts[r]} />
          </g>
        );
      })}
      {/* the belt */}
      <g opacity={s.raters}>
        <rect x={BELT_X0 - 40} y={beltY + 50} width={BELT_X1 - BELT_X0 + 80} height={18} rx={9} fill={alpha(C.muted, 0.35)} />
        {Array.from({ length: 12 }, (_, i) => (
          <circle key={i} cx={BELT_X0 - 20 + i * ((BELT_X1 - BELT_X0 + 40) / 11)} cy={beltY + 59} r={6} fill={alpha(C.muted, 0.6)} />
        ))}
        <path d={`M ${RATE_X} ${beltY - 78} v 30`} stroke={alpha(C.text, 0.5)} strokeWidth={4} strokeDasharray="6 6" />
      </g>
      {BELT.map((a, i) => {
        const st = s.answers[i];
        if (st.opacity <= 0.01) return null;
        return (
          <g key={i} opacity={st.opacity} style={glow(C.ok, st.lit * 0.8)}>
            <rect x={st.x - 46} y={beltY - 44} width={92} height={88} rx={22} fill={C.card} stroke={a === '7' ? alpha(C.ok, 0.4 + 0.6 * st.lit) : alpha(C.accentText, 0.6)} strokeWidth={4} />
            <text x={st.x} y={beltY + 20} textAnchor="middle" fontSize={56} fontWeight={900} fill={C.text}>
              {a}
            </text>
          </g>
        );
      })}
      <Bars people={s.bar.people} ai={s.bar.ai} label={1} chance={1} aiLabel={1} aiLit={s.bar.done} />
      <text x={CHART.aiX + CHART.barW / 2} y={CHART.base - CHART.axisH * s.bar.ai - 22} textAnchor="middle" fontSize={52} fontWeight={900} fill={C.accentText} opacity={s.bar.done}>
        900/900
      </text>
      <Chip x={420} y={785} text="most likely" size={36} anchor="middle" opacity={s.likely} lit={s.likely} />
      <g opacity={s.evidence * 0.55}>
        <Chip x={800} y={785} text="best evidence" size={36} anchor="middle" color={C.muted} />
      </g>
    </LFrame>
  );
};
