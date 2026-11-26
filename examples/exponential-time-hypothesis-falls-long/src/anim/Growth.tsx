import React from 'react';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { CURVES, frameState, type GrowthProps } from './Growth.state.ts';
import { LandStage } from './land.tsx';

export { frameState };
export type { GrowthProps };

const AMBER = '#f59e0b';
const TEAL = '#2dd4bf';

// Plot box on the board.
const X0 = 120;
const X1 = 1060;
const Y0 = 640;
const Y1 = 70;
const px = (x: number) => X0 + (X1 - X0) * x;
const py = (y: number) => Y0 - (Y0 - Y1) * y;

/** Path of f over x in [0, upto], clipped at the top of the plot. Returns the path and its last point. */
const path = (f: (x: number) => number, upto: number) => {
  const pts: string[] = [];
  let last = { x: px(0), y: py(0) };
  const n = 120;
  for (let i = 0; i <= n; i++) {
    const x = (i / n) * upto;
    const y = f(x);
    if (y > 1.02) break;
    last = { x: px(x), y: py(y) };
    pts.push(`${i === 0 ? 'M' : 'L'}${last.x.toFixed(1)},${last.y.toFixed(1)}`);
  }
  return { d: pts.join(' '), last };
};

/** P vs NP: what polynomial growth looks like next to the exponential the bet was about. */
export const Growth: React.FC<AnimProps & GrowthProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const es = p.lang === 'es';
  const poly = path(CURVES.poly, s.poly);
  const expo = path(CURVES.expo, s.expo);
  return (
    <LandStage vertical={p.vertical}>
      <svg width={1600} height={690} viewBox="0 0 1600 690" style={{ position: 'absolute', inset: 0 }}>
        <g opacity={s.title}>
          <line x1={X0} y1={Y0} x2={X1 + 20} y2={Y0} stroke={alpha(C.muted, 0.7)} strokeWidth={4} />
          <line x1={X0} y1={Y0} x2={X0} y2={Y1 - 20} stroke={alpha(C.muted, 0.7)} strokeWidth={4} />
          <text x={X1 + 10} y={Y0 + 46} textAnchor="end" fontSize={32} fontWeight={600} fill={C.muted}>
            {es ? 'n: amigos (variables)' : 'n: friends (variables)'}
          </text>
          <text x={X0 - 20} y={Y1 - 30} textAnchor="start" fontSize={32} fontWeight={600} fill={C.muted}>
            {es ? 'trabajo' : 'work'}
          </text>
        </g>
        {s.poly > 0 ? <path d={poly.d} fill="none" stroke={TEAL} strokeWidth={8} strokeLinecap="round" /> : null}
        {s.expo > 0 ? <path d={expo.d} fill="none" stroke={AMBER} strokeWidth={8} strokeLinecap="round" /> : null}
      </svg>
      <div style={{ position: 'absolute', left: 1120, top: 40, width: 460, opacity: s.title, fontSize: 64, fontWeight: 900, color: C.text, lineHeight: 1.05 }}>
        P vs NP
        <div style={{ fontSize: 40, fontWeight: 700, color: C.muted }}>{es ? 'intacto' : 'untouched'}</div>
      </div>
      <div style={{ position: 'absolute', left: 1120, top: 400, width: 460, opacity: s.poly >= 1 ? 1 : s.poly, fontSize: 44, fontWeight: 800, color: TEAL }}>
        n²
        <div style={{ fontSize: 30, fontWeight: 600, color: C.muted }}>{es ? 'el crecimiento que pide P' : 'the growth P asks for'}</div>
      </div>
      <div style={{ position: 'absolute', left: 1120, top: 215, width: 460, opacity: Math.min(1, s.expo * 2), fontSize: 44, fontWeight: 800, color: AMBER }}>
        cⁿ
        <div style={{ fontSize: 30, fontWeight: 600, color: C.muted }}>{es ? 'la apuesta: el 3-SAT necesita al menos esto' : 'the bet: 3-SAT needs at least this'}</div>
      </div>
      <div style={{ position: 'absolute', left: 1120, top: 560, width: 460, opacity: s.note, fontSize: 28, fontWeight: 600, color: C.text, lineHeight: 1.3 }}>
        {es ? 'la mejora solo llega a problemas que se traducen sin crecer mucho' : 'the speed-up only reaches problems that translate without growing much'}
      </div>
    </LandStage>
  );
};
