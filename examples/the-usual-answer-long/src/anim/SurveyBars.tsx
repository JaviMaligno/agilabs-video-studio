// The random-number survey: six people with their numbers, the 33% bar and the AI bar. See SurveyBars.state.ts.
import React from 'react';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { LFrame, Note, Pic, cl, glow } from './draw.tsx';
import { PERSON_AR, cardAt } from './crowd.ts';
import { CHANCE_PCT, PEOPLE_PCT, PICKS, SOURCE, frameState, type SurveyBarsProps } from './SurveyBars.state.ts';

export { frameState };
export type { SurveyBarsProps };

/** The bar chart, shared with ThumbsUp: axis from BASE up AXIS_H px. */
export const CHART = { base: 740, axisH: 500, peopleX: 1230, aiX: 1480, barW: 170 };

export const Bars: React.FC<{ people: number; ai: number; label: number; chance: number; aiLabel: number; aiText?: string; aiLit?: number }> = ({
  people,
  ai,
  label,
  chance,
  aiLabel,
  aiText = 'AI',
  aiLit = 0,
}) => {
  const { base, axisH, peopleX, aiX, barW } = CHART;
  const ph = axisH * people;
  const ah = axisH * ai;
  const cy = base - axisH * (CHANCE_PCT / 100);
  return (
    <g>
      <line x1={peopleX - 50} x2={aiX + barW + 60} y1={base} y2={base} stroke={alpha(C.muted, 0.6)} strokeWidth={3} />
      <g style={glow(C.warm, 0.4 * label)}>
        <rect x={peopleX} y={base - ph} width={barW} height={ph} rx={10} fill={C.warm} />
      </g>
      <text x={peopleX + barW / 2} y={base - ph - 22} textAnchor="middle" fontSize={58} fontWeight={900} fill={C.warm} opacity={cl(label)}>
        {PEOPLE_PCT}%
      </text>
      <text x={peopleX + barW / 2} y={base + 44} textAnchor="middle" fontSize={32} fontWeight={800} fill={C.text}>
        people
      </text>
      <g opacity={cl(chance)}>
        <line x1={peopleX - 50} x2={aiX + barW + 14} y1={cy} y2={cy} stroke={C.text} strokeWidth={4} strokeDasharray="14 10" />
        <text x={aiX + barW + 26} y={cy - 6} fontSize={28} fontWeight={800} fill={C.text}>
          10%
        </text>
        <text x={aiX + barW + 26} y={cy + 26} fontSize={26} fontWeight={700} fill={C.muted}>
          by chance
        </text>
      </g>
      <g opacity={cl(aiLabel)}>
        <g style={glow(C.accentText, aiLit)}>
          <rect x={aiX} y={base - ah} width={barW} height={ah} rx={10} fill={C.accent} />
        </g>
        <text x={aiX + barW / 2} y={base + 44} textAnchor="middle" fontSize={32} fontWeight={800} fill={C.text}>
          {aiText}
        </text>
      </g>
    </g>
  );
};

export const SurveyBars: React.FC<AnimProps & SurveyBarsProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const W = 165;
  return (
    <LFrame vertical={p.vertical}>
      {PICKS.map((n, i) => {
        const x = 250 + i * 150;
        const y = 500;
        const c = cardAt(i, x, y, W);
        const seven = n === 7;
        return (
          <g key={i} opacity={s.people[i]} transform={`translate(0 ${(1 - s.people[i]) * 30})`}>
            <Pic src={`draw/person-${i + 1}.png`} x={x} y={y} w={W} ar={PERSON_AR} />
            <g opacity={s.cards} style={seven ? glow(C.warm, s.sevens) : undefined}>
              {seven && <rect x={c.cx - c.w / 2} y={c.cy - c.h / 2} width={c.w} height={c.h} rx={3} fill={alpha(C.warm, 0.45 * s.sevens)} />}
              <text x={c.cx} y={c.cy + c.h * 0.33} textAnchor="middle" fontSize={c.h * 0.95} fontWeight={900} fill={seven ? '#b45309' : '#1f2937'}>
                {n}
              </text>
            </g>
          </g>
        );
      })}
      <Note x={625} y={800} text={SOURCE} size={26} opacity={s.source} />
      <Bars people={s.bar.people} ai={s.bar.ai} label={s.label} chance={s.chance} aiLabel={s.aiLabel} />
    </LFrame>
  );
};
