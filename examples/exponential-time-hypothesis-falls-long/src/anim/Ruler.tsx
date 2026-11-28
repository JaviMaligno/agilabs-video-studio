import React from 'react';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { frameState, type RulerProps } from './Ruler.state.ts';
import { LandStage } from './land.tsx';
import { gradientText } from './Stage.tsx';

export { frameState };
export type { RulerProps };

const AMBER = '#f59e0b';
const TEAL = '#2dd4bf';
const RX0 = 120;
const RX1 = 1480;
const RY = 430;

const Pow: React.FC<{ e: number }> = ({ e }) =>
  e === 1 ? (
    <>10</>
  ) : e === 2 ? (
    <>100</>
  ) : e === 3 ? (
    <>1,000</>
  ) : (
    <>
      10<sup style={{ fontSize: '0.62em' }}>{e.toLocaleString('en-US')}</sup>
    </>
  );

/** Ticks at "nice" powers of ten so they stay about 120 px apart at any zoom. */
const ticks = (maxExp: number): number[] => {
  const raw = maxExp / 10;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = Math.max(1, [1, 2, 5, 10].map((m) => m * mag).find((v) => v >= raw) ?? raw);
  const out: number[] = [];
  for (let e = Math.max(1, step); e <= maxExp + 1e-9; e += step) out.push(Math.round(e));
  return out;
};

/** "Does your software get faster?": a ruler of the number of variables that zooms out to 10^10,000. */
export const Ruler: React.FC<AnimProps & RulerProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const es = p.lang === 'es';
  const x = (e: number) => RX0 + ((RX1 - RX0) * e) / s.maxExp;
  const tk = ticks(s.maxExp);
  const x100 = x(2);
  const x80 = x(80);
  return (
    <LandStage vertical={p.vertical}>
      <div style={{ position: 'absolute', left: 40, top: 10, opacity: s.no, transform: `scale(${0.85 + 0.15 * s.no})`, transformOrigin: 'left top' }}>
        <div style={{ fontSize: 130, fontWeight: 900, lineHeight: 1, ...gradientText }}>{es ? 'No' : 'No'}</div>
        <div style={{ fontSize: 34, fontWeight: 700, color: C.muted }}>{es ? 'software más rápido' : 'faster software'}</div>
      </div>
      <svg width={1600} height={690} viewBox="0 0 1600 690" style={{ position: 'absolute', inset: 0 }}>
        <g opacity={s.ruler}>
          <rect x={RX0 - 20} y={RY - 34} width={RX1 - RX0 + 40} height={68} rx={10} fill={alpha(C.card, 0.9)} stroke={alpha(C.muted, 0.5)} strokeWidth={3} />
          {tk.map((e) => (
            <line key={e} x1={x(e)} y1={RY - 34} x2={x(e)} y2={RY + 6} stroke={alpha(C.muted, 0.8)} strokeWidth={3} />
          ))}
          {/* The 100 mark, squeezed to the left as the ruler zooms out. */}
          <line x1={x100} y1={RY - 34} x2={x100} y2={RY + 34} stroke={TEAL} strokeWidth={5} opacity={s.hundred} />
          <line x1={RX1} y1={RY - 60} x2={RX1} y2={RY + 34} stroke={AMBER} strokeWidth={6} opacity={s.far} />
          {/* 10^80: the atoms in the observable universe, still squeezed against the left end. */}
          <g opacity={s.atoms}>
            <line x1={x80} y1={RY - 34} x2={x80} y2={RY + 34} stroke={C.accentText} strokeWidth={5} />
            <path d={`M ${x80} ${RY + 34} L ${x80} ${RY + 150} L ${RX0 + 40} ${RY + 150}`} fill="none" stroke={alpha(C.accentText, 0.7)} strokeWidth={3} />
          </g>
          <polygon points={`${RX1},${RY - 60} ${RX1 - 60},${RY - 76} ${RX1},${RY - 92}`} fill={AMBER} opacity={s.far} />
        </g>
      </svg>
      <div style={{ opacity: s.ruler }}>
        {tk.map((e) => (
          <div key={e} style={{ position: 'absolute', left: x(e) - 80, width: 160, top: RY + 44, textAlign: 'center', fontSize: 26, fontWeight: 600, color: C.muted, fontVariantNumeric: 'tabular-nums' }}>
            <Pow e={e} />
          </div>
        ))}
        <div style={{ position: 'absolute', left: 880, width: RX1 - 880, top: RY + 110, textAlign: 'right', fontSize: 28, fontWeight: 600, color: alpha(C.muted, 0.85) }}>{es ? 'número de amigos (variables)' : 'number of friends (variables)'}</div>
      </div>
      <div style={{ position: 'absolute', left: RX0 + 56, top: RY + 128, opacity: s.atoms, fontSize: 34, fontWeight: 800, color: C.accentText, lineHeight: 1.2, whiteSpace: 'nowrap' }}>
        <Pow e={80} />
        <span style={{ fontSize: 28, fontWeight: 600, color: C.text }}> {es ? 'amigos · tantos como átomos en el universo observable' : 'friends · as many as the atoms in the observable universe'}</span>
      </div>
      <div style={{ position: 'absolute', left: 880, width: 600, top: RY - 230, textAlign: 'right', opacity: s.far, fontSize: 34, fontWeight: 800, color: AMBER, lineHeight: 1.25 }}>
        <Pow e={10000} />
        <div style={{ fontSize: 28, fontWeight: 600, color: C.text }}>{es ? 'solo a partir de aquí gana la nueva cota' : 'only past here does the new bound beat trying every list'}</div>
      </div>
      <div style={{ position: 'absolute', left: Math.max(RX0 - 20, x100 - 20), top: RY - 190, width: 520, opacity: s.hundred, fontSize: 34, fontWeight: 800, color: TEAL, lineHeight: 1.25 }}>
        {es ? '100 amigos' : '100 friends'}
        <div style={{ fontSize: 28, fontWeight: 600, color: C.text }}>
          {es ? 'probar las ' : 'trying all '}
          <span style={{ fontWeight: 800, color: TEAL }}>
            2<sup style={{ fontSize: '0.62em' }}>100</sup>
          </span>
          {es ? ' listas ya es imposible' : ' lists is already impossible'}
        </div>
      </div>
    </LandStage>
  );
};
