// The cost picture (lines 6-7). See Cost.state.ts.
import React from 'react';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { Chip, K, Reveal, Sketch, VFrame, cl } from './kit.tsx';
import { mix } from './kit.ts';
import { frameState, type CostProps } from './Cost.state.ts';

export { frameState };
export type { CostProps };

const CARD = { w: 410, h: 400, y: 360 };
const DAYS = 35;

/** One month sheet: a header strip and a 7x5 grid whose first `crossed` days are crossed off. */
const Month: React.FC<{ x: number; label: string; crossed: number }> = ({ x, label, crossed }) => {
  const cw = (CARD.w - 40) / 7;
  const ch = (CARD.h - 110) / 5;
  return (
    <g>
      <rect x={x} y={CARD.y} width={CARD.w} height={CARD.h} rx={22} fill="#f8fafc" stroke={K.ink} strokeWidth={5} />
      <rect x={x} y={CARD.y} width={CARD.w} height={80} rx={22} fill={K.no} />
      <rect x={x} y={CARD.y + 50} width={CARD.w} height={30} fill={K.no} />
      {[0.25, 0.75].map((f) => (
        <rect key={f} x={x + CARD.w * f - 8} y={CARD.y - 18} width={16} height={40} rx={8} fill="#9ca3af" stroke={K.ink} strokeWidth={3} />
      ))}
      <text x={x + CARD.w / 2} y={CARD.y + 56} textAnchor="middle" fontSize={36} fontWeight={800} fill="#ffffff">
        {label}
      </text>
      {Array.from({ length: DAYS }, (_, i) => {
        const cx = x + 20 + (i % 7) * cw + cw / 2;
        const cy = CARD.y + 95 + Math.floor(i / 7) * ch + ch / 2;
        const on = i < crossed;
        return (
          <g key={i}>
            <rect x={cx - cw / 2 + 4} y={cy - ch / 2 + 4} width={cw - 8} height={ch - 8} rx={6} fill={on ? '#fee2e2' : '#e5e7eb'} />
            {on && <path d={`M ${cx - 14} ${cy - 14} L ${cx + 14} ${cy + 14} M ${cx + 14} ${cy - 14} L ${cx - 14} ${cy + 14}`} stroke={K.no} strokeWidth={5} strokeLinecap="round" />}
          </g>
        );
      })}
    </g>
  );
};

/** A price tag row: label, big price, optional sub-price and a bar of `bar` (share of full width). */
const Tag: React.FC<{ id: string; y: number; label: string; price: string; sub?: string; show: number; num: number; sub2: number; bar: number; barColor: string }> = ({
  id,
  y,
  label,
  price,
  sub,
  show,
  num,
  sub2,
  bar,
  barColor,
}) => (
  <Reveal id={id} x={300} y={y} w={710} h={290} draw={show} pen={false}>
    <g opacity={cl(show * 1.5)}>
      <path d={`M 330 ${y + 10} L 990 ${y + 10} L 990 ${y + 280} L 330 ${y + 280} L 300 ${y + 145} Z`} fill={alpha(C.card, 0.95)} stroke={alpha(C.accentText, 0.8)} strokeWidth={4} strokeLinejoin="round" />
      <circle cx={338} cy={y + 145} r={12} fill={C.bg0} stroke={alpha(C.accentText, 0.8)} strokeWidth={3} />
      <text x={370} y={y + 62} fontSize={34} fontWeight={700} fill={C.muted}>
        {label}
      </text>
      <text x={370} y={y + 148} fontSize={78} fontWeight={900} fill={C.text} opacity={cl(num)}>
        {price.startsWith('under ') ? (
          <>
            <tspan fontSize={48} fontWeight={700}>
              under{' '}
            </tspan>
            {price.slice(6)}
          </>
        ) : (
          price
        )}
      </text>
      {sub && (
        <text x={370} y={y + 205} fontSize={44} fontWeight={700} fill={C.accentText} opacity={cl(sub2)}>
          {sub}
        </text>
      )}
      <rect x={370} y={y + 228} width={580} height={26} rx={13} fill={alpha(C.muted, 0.15)} />
      {bar > 0.001 && <rect x={370} y={y + 228} width={Math.max(26, 580 * bar)} height={26} rx={13} fill={barColor} />}
    </g>
  </Reveal>
);

export const Cost: React.FC<AnimProps & CostProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const crossed = Math.floor(s.days * DAYS * 2 + 1e-6);
  const S = mix(1, 0.6, s.shrink);
  const Y = mix(CARD.y, 300, s.shrink);
  return (
    <VFrame vertical={p.vertical}>
      <g transform={`translate(540 ${Y}) scale(${S}) translate(-540 ${-CARD.y})`}>
        <Reveal id="m1" x={90} y={CARD.y - 20} w={CARD.w} h={CARD.h + 20} draw={s.cal}>
          <Month x={90} label="Month 1" crossed={Math.min(DAYS, crossed)} />
        </Reveal>
        <Reveal id="m2" x={580} y={CARD.y - 20} w={CARD.w} h={CARD.h + 20} draw={s.cal2}>
          <Month x={580} label="Month 2" crossed={Math.max(0, crossed - DAYS)} />
        </Reveal>
        <Chip x={540} y={CARD.y + CARD.h + 80} text="~2 months" size={46} color={K.warm} opacity={s.tag} />
      </g>
      <Sketch id="tech" src="draw/technician.png" x={170} y={800} w={170} ar={1.6} draw={s.tech} />
      <Tag
        id="t1"
        y={655}
        label="Hiring it out"
        price="~¥1,000,000"
        sub="(≈ $6,200)"
        show={s.hire}
        num={s.price1}
        sub2={s.usd}
        bar={s.bar1}
        barColor={K.no}
      />
      <Sketch id="farmer2" src="draw/farmer.png" x={170} y={1118} w={170} ar={1.6} draw={s.farmer} />
      <Tag id="t2" y={975} label="He spent" price="under ¥200,000" show={s.spentTag} num={s.price2} sub2={0} bar={0.18 * s.fifth} barColor={K.ok} />
      {s.fifth > 0.001 && (
        <g opacity={cl(s.fifth)}>
          <rect x={370} y={975 + 166} width={390} height={56} rx={28} fill={C.accent} />
          <text x={565} y={975 + 205} textAnchor="middle" fontSize={32} fontWeight={800} fill="#ffffff">
            less than a fifth
          </text>
        </g>
      )}
    </VFrame>
  );
};
