// The robot reaching for its nearest book while the library door stays shut. See ShelfReach.state.ts.
import React from 'react';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { LFrame, Mark, Pic, cl, glow } from './draw.tsx';
import { AnswerCard } from './ChatDiet.tsx';
import { ABILITIES, frameState, type ShelfReachProps } from './ShelfReach.state.ts';

export { frameState };
export type { ShelfReachProps };

const BOOKS = [C.warm, C.accent, C.ok, C.accent2, C.accentText, C.muted, C.ok];

/** The robot's own small shelf. */
const Shelf: React.FC<{ x: number; y: number; take: number; lit: number }> = ({ x, y, take, lit }) => (
  <g>
    {[0, 1].map((r) => (
      <g key={r}>
        <rect x={x} y={y + 130 + r * 150} width={300} height={14} rx={5} fill={alpha(C.muted, 0.6)} />
        {BOOKS.map((c, i) => {
          if (r === 0 && i === 0) return null;
          const h = 90 + ((i * 29 + r * 13) % 35);
          return <rect key={i} x={x + 14 + i * 40} y={y + 130 + r * 150 - h} width={32} height={h} rx={5} fill={alpha(c, 0.8)} stroke={C.bg0} strokeWidth={2} />;
        })}
      </g>
    ))}
    <rect x={x - 8} y={y - 10} width={316} height={300 + 30} rx={12} fill="none" stroke={alpha(C.muted, 0.45)} strokeWidth={4} />
    {/* the nearest book: lit, then into the robot's hand */}
    <g transform={`translate(${x + 14 - 110 * take} ${y + 130 - 110 - 70 * take}) rotate(${-25 * take})`} style={glow(C.warm, lit)}>
      <rect x={0} y={0} width={32} height={110} rx={5} fill={C.warm} stroke={C.bg0} strokeWidth={2} />
    </g>
  </g>
);

/** The library door, `open` 0..1 (swings away to show the shelves inside). */
const Door: React.FC<{ x: number; y: number; w: number; h: number; lit: number; open: number }> = ({ x, y, w, h, lit, open }) => {
  const o = cl(open);
  return (
    <g>
      {/* inside: tall shelves full of books */}
      <rect x={x} y={y} width={w} height={h} rx={16} fill={C.bg1} />
      {Array.from({ length: 4 }, (_, r) =>
        Array.from({ length: 7 }, (_, i) => (
          <rect key={`${r}-${i}`} x={x + 16 + i * ((w - 32) / 7)} y={y + 30 + r * (h / 4.2)} width={(w - 32) / 7 - 6} height={h / 4.2 - 22} rx={3} fill={alpha(BOOKS[(i + r) % BOOKS.length], 0.75)} />
        )),
      )}
      {/* the door leaf, hinged on the left */}
      <g transform={`translate(${x} ${y}) scale(${1 - 0.86 * o} 1)`}>
        <rect x={0} y={0} width={w} height={h} rx={16} fill={'#3b2f4a'} stroke={alpha(C.accentText, 0.4 + 0.6 * cl(lit))} strokeWidth={5} style={glow(C.accentText, lit)} />
        <rect x={w * 0.12} y={h * 0.08} width={w * 0.76} height={h * 0.36} rx={10} fill="none" stroke={alpha(C.text, 0.2)} strokeWidth={4} />
        <rect x={w * 0.12} y={h * 0.52} width={w * 0.76} height={h * 0.38} rx={10} fill="none" stroke={alpha(C.text, 0.2)} strokeWidth={4} />
        <circle cx={w * 0.85} cy={h * 0.5} r={12} fill={C.warm} />
      </g>
    </g>
  );
};

export const ShelfReach: React.FC<AnimProps & ShelfReachProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const D = { x: 1330, y: 250, w: 330, h: 470 };
  const fist = s.door.knock;
  return (
    <LFrame vertical={p.vertical}>
      <g opacity={s.scene * (1 - 0.75 * s.dim)}>
        <Shelf x={830} y={330} take={s.book.take} lit={s.book.lit} />
        <Pic src="draw/robot-reach.png" x={560} y={470} w={520} />
        <Door {...D} lit={s.door.lit} open={s.door.open} />
        <text x={D.x + D.w / 2} y={D.y - 24} textAnchor="middle" fontSize={34} fontWeight={800} fill={C.text}>
          search the web
        </text>
        <g opacity={s.abilities[0]}>
          <text x={D.x + D.w / 2} y={D.y + D.h + 56} textAnchor="middle" fontSize={30} fontWeight={700} fill={C.accentText}>
            {ABILITIES.slice(0, 1 + (s.abilities[1] > 0.5 ? 1 : 0) + (s.abilities[2] > 0.5 ? 1 : 0)).join(' · ')}
          </text>
        </g>
        {/* the knock */}
        {fist > 0.01 && (
          <g opacity={fist} transform={`translate(${D.x - 40 + 20 * Math.sin(fist * Math.PI * 3)} ${D.y + D.h * 0.45})`}>
            <rect x={-70} y={-34} width={76} height={68} rx={22} fill="#e8b48f" stroke={C.bg0} strokeWidth={3} />
            {[0, 1, 2].map((k) => (
              <path key={k} d={`M ${20 + k * 16} ${-40 - k * 10} q ${14 + k * 6} ${40 + k * 10} 0 ${80 + k * 20}`} fill="none" stroke={alpha(C.text, 0.7)} strokeWidth={4} />
            ))}
          </g>
        )}
      </g>
      <AnswerCard x={490} y={220} k={1} opacity={s.answer} />
      {s.ribbon > 0 && (
        <g opacity={s.ribbon} transform={`translate(${1290} ${250}) rotate(18) scale(${1.3 - 0.3 * s.ribbon})`}>
          <rect x={-170} y={-36} width={340} height={72} rx={8} fill={C.accent2} />
          <text x={0} y={14} textAnchor="middle" fontSize={40} fontWeight={900} fill={C.text}>
            well argued
          </text>
        </g>
      )}
      <Mark x={960} y={720} r={52} kind="q" pop={s.q} />
    </LFrame>
  );
};
