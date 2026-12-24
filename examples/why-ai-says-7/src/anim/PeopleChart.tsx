// The people-vs-AI chart (rows 3, 4, 7a, 7b): the crowd with their numbers, the people's bars 1-10
// with the chance line, then the AI's 7 bar. Vertical layout; see PeopleChart.state.ts.
import React from 'react';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { Canvas } from './Canvas.tsx';
import { Chip, Note, Pic, cl, glow } from './draw.tsx';
import { PERSON_AR, cardAt } from './crowd.ts';
import { lerp } from './usual.ts';
import { AI_7, CHANCE_LABEL, CHANCE_PCT, MODELS, PEOPLE, PEOPLE_7, PICKS, SOURCE, frameState, type PeopleChartProps } from './PeopleChart.state.ts';

export { frameState };
export type { PeopleChartProps };

/** Where person i stands: two rows of three (crowd) or one row above the chart (survey, ai). */
const crowdAt = (i: number) => ({ x: [215, 540, 865][i % 3], y: i < 3 ? 480 : 975, w: 275 });
const rowAt = (i: number) => ({ x: 540 + (i - 2.5) * 150, y: 385, w: 135 });

const CH = { x0: 100, x1: 1000, base: 1196, axisH: 560, barW: 54 };
/** Width of one number's slot; the 7 gets a second slot (`gap` 0..1) when the AI bar comes in. */
const unitOf = (gap: number) => (CH.x1 - CH.x0) / (10 + gap);
/** Centre of number n's bar (1..10): people's bar, or the AI's beside the 7. */
const slotX = (n: number, gap: number, ai = false) => {
  const u = unitOf(gap);
  const before = n <= 7 ? n - 1 : n - 1 + gap;
  const x = CH.x0 + before * u + u / 2;
  return n === 7 && ai ? x + u : x;
};
/** The number under the bars: under the 7's two slots once they are both open. */
const numX = (n: number, gap: number) => (n === 7 ? slotX(7, gap) + (unitOf(gap) * gap) / 2 : slotX(n, gap));
const barH = (pct: number) => (CH.axisH * pct) / 100;

export const PeopleChart: React.FC<AnimProps & PeopleChartProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const g = s.gap;
  const chanceY = CH.base - barH(CHANCE_PCT);
  const p7 = barH(PEOPLE[6]) * s.bars[6];
  const ai = barH(100) * s.ai.grow;
  return (
    <Canvas vertical={p.vertical} design="vertical">
      {PICKS.map((n, i) => {
        const a = crowdAt(i);
        const b = rowAt(i);
        const x = lerp(a.x, b.x, s.move);
        const y = lerp(a.y, b.y, s.move);
        const w = lerp(a.w, b.w, s.move);
        const c = cardAt(i, x, y, w);
        const seven = n === 7;
        return (
          <g key={i} opacity={cl(s.people[i])} transform={`translate(0 ${(1 - s.people[i]) * 30})`}>
            <Pic src={`draw/person-${i + 1}.png`} x={x} y={y} w={w} ar={PERSON_AR} />
            <g opacity={cl(s.cards)} style={seven ? glow(C.warm, s.sevens) : undefined}>
              {seven && <rect x={c.cx - c.w / 2} y={c.cy - c.h / 2} width={c.w} height={c.h} rx={3} fill={alpha(C.warm, 0.5 * s.sevens)} />}
              <text x={c.cx} y={c.cy + c.h * 0.33} textAnchor="middle" fontSize={c.h * 0.95} fontWeight={900} fill={seven ? '#b45309' : '#1f2937'}>
                {n}
              </text>
            </g>
          </g>
        );
      })}

      {/* legend */}
      <g opacity={cl(s.axis)}>
        <rect x={CH.x0} y={560} width={30} height={30} rx={6} fill={C.ok} />
        <text x={CH.x0 + 44} y={586} fontSize={30} fontWeight={700} fill={C.text}>
          people
        </text>
        <g opacity={cl(s.ai.legend)}>
          <rect x={CH.x0 + 190} y={560} width={30} height={30} rx={6} fill={C.warm} />
          <text x={CH.x0 + 234} y={586} fontSize={30} fontWeight={700} fill={C.text}>
            AI
          </text>
        </g>
      </g>

      {/* axis, bars and numbers */}
      <g opacity={cl(s.axis)}>
        <line x1={CH.x0 - 10} x2={CH.x1 + 10} y1={CH.base} y2={CH.base} stroke={alpha(C.muted, 0.6)} strokeWidth={3} />
        {PEOPLE.map((pct, i) => {
          const n = i + 1;
          const h = barH(pct) * s.bars[i];
          const top = n === 7;
          return (
            <g key={n}>
              <g style={top ? glow(C.ok, 0.35 + 0.65 * s.pulse7) : undefined}>
                {h > 0.5 && <rect x={slotX(n, g) - CH.barW / 2} y={CH.base - h} width={CH.barW} height={h} rx={6} fill={top ? C.ok : alpha(C.ok, 0.55)} />}
              </g>
              <text x={numX(n, g)} y={CH.base + 46} textAnchor="middle" fontSize={34} fontWeight={top ? 900 : 700} fill={top ? C.text : C.muted}>
                {n}
              </text>
            </g>
          );
        })}
      </g>
      <text
        x={slotX(7, g) - 16 * g}
        y={CH.base - p7 - 22}
        textAnchor="middle"
        fontSize={50 + 8 * s.pulse7}
        fontWeight={900}
        fill={C.ok}
        opacity={cl(s.label7)}
      >
        {PEOPLE_7}
      </text>

      {/* the AI's 7 */}
      <g opacity={cl(s.ai.legend)} style={glow(C.warm, 0.5 * s.ai.label)}>
        {ai > 0.5 && <rect x={slotX(7, g, true) - CH.barW / 2} y={CH.base - ai} width={CH.barW} height={ai} rx={6} fill={C.warm} />}
      </g>
      <text x={slotX(7, g, true) + 6} y={CH.base - ai - 22} textAnchor="middle" fontSize={56} fontWeight={900} fill={C.warm} opacity={cl(s.ai.label)}>
        {AI_7}
      </text>
      {/* the nine models beside the AI bar: Claude ×5 in one column, GPT ×4 in the next */}
      {MODELS.map((name, i) => {
        const col = i < 5 ? 0 : 1;
        const row = i < 5 ? i : i - 5;
        const x = slotX(7, g, true) + CH.barW / 2 + 18 + col * 165;
        const y = 690 + row * 70;
        return (
          <g key={i} transform={`translate(${(1 - s.chips[i]) * -16} 0)`}>
            <Chip x={x} y={y} text={name} size={30} opacity={s.chips[i]} lit={0.35 * s.chips[i]} color={col ? C.ok : C.accentText} />
          </g>
        );
      })}
      <Chip x={slotX(7, g)} y={CH.base - barH(PEOPLE[6]) - 120} text="most likely" size={32} anchor="middle" color={C.ok} opacity={s.likely} lit={0.5 * s.likely} />

      {/* chance */}
      <g opacity={cl(s.chance)}>
        <line x1={CH.x0 - 10} x2={CH.x1 + 10} y1={chanceY} y2={chanceY} stroke={C.text} strokeWidth={4} strokeDasharray="14 10" />
        <text x={CH.x0} y={chanceY - 16} fontSize={30} fontWeight={800} fill={C.text}>
          {CHANCE_LABEL}
        </text>
      </g>
      <Note x={540} y={1300} text={SOURCE} size={26} opacity={s.source} />
    </Canvas>
  );
};
