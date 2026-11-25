import React from 'react';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { EASY, frameState, type InterpolateProps } from './Interpolate.state.ts';
import { LH, LW, LandStage } from './land.tsx';
import { gradientText } from './Stage.tsx';

export { frameState };
export type { InterpolateProps };

const AMBER = '#f59e0b';
const TEAL = '#2dd4bf';
const MONO = "ui-monospace, 'JetBrains Mono', monospace";

// The curve H(T) over the board: x from T = 0 at X0 to T = Q at X1.
const X0 = 160;
const X1 = 1480;
const AXIS_Y = 560;
const H = (x: number) => 300 + 120 * Math.sin((x - X0) / 170) + 60 * Math.cos((x - X0) / 95);
const PATH = Array.from({ length: 121 }, (_, k) => {
  const x = X0 + ((X1 - X0) * k) / 120;
  return `${k ? 'L' : 'M'}${x.toFixed(1)},${H(x).toFixed(1)}`;
}).join(' ');
const easyX = (i: number) => X0 + 330 + i * 235;

/** OpenAI's route: a deformed count H(T), cheap at T = 1…Q, read back exactly at T = 0. */
export const Interpolate: React.FC<AnimProps & InterpolateProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const es = p.lang === 'es';
  if (s.mode === 'swaps') {
    const sw = s.swap;
    const ax = 240 + 240 * sw.turn;
    const bx = 480 - 240 * sw.turn;
    const lift = Math.sin(Math.PI * sw.turn) * 70;
    // Bell curve on the right half.
    const bx0 = 860;
    const bw = 700;
    const bell = (u: number) => Math.exp(-((u - 0.5) ** 2) / (2 * 0.09 ** 2));
    const bpath = Array.from({ length: 101 }, (_, k) => {
      const u = k / 100;
      return `${k ? 'L' : 'M'}${(bx0 + u * bw).toFixed(1)},${(540 - 380 * bell(u)).toFixed(1)}`;
    }).join(' ');
    const w0 = bx0 + bw * 0.38;
    const w1 = bx0 + bw * 0.62;
    return (
      <LandStage vertical={p.vertical}>
        <div style={{ position: 'absolute', left: 0, top: 20, width: 720, opacity: sw.appear }}>
          <div style={{ fontSize: 44, fontWeight: 700, color: C.text, textAlign: 'center' }}>{es ? 'un intercambio' : 'a swap'}</div>
        </div>
        <svg width={LW} height={LH} viewBox={`0 0 ${LW} ${LH}`} style={{ position: 'absolute', inset: 0 }}>
          <g opacity={sw.appear}>
            <circle cx={ax} cy={200 - lift} r={56} fill={C.card} stroke={C.accentText} strokeWidth={6} />
            <text x={ax} y={216 - lift} textAnchor="middle" fontSize={50} fontWeight={800} fill={C.text} fontFamily={MONO}>a</text>
            <circle cx={bx} cy={200 + lift} r={56} fill={C.card} stroke={AMBER} strokeWidth={6} />
            <text x={bx} y={216 + lift} textAnchor="middle" fontSize={50} fontWeight={800} fill={C.text} fontFamily={MONO}>b</text>
          </g>
          <g opacity={s.bell.appear}>
            <line x1={bx0} y1={540} x2={bx0 + bw} y2={540} stroke={C.muted} strokeWidth={3} />
            <rect x={w0} y={140} width={w1 - w0} height={400} fill={alpha(TEAL, 0.18)} stroke={TEAL} strokeWidth={3} opacity={s.bell.window} />
            <path d={bpath} fill="none" stroke={C.text} strokeWidth={5} />
            <rect x={bx0} y={440} width={w0 - bx0} height={100} fill={alpha(AMBER, 0.18)} opacity={s.bell.tails} />
            <rect x={w1} y={440} width={bx0 + bw - w1} height={100} fill={alpha(AMBER, 0.18)} opacity={s.bell.tails} />
          </g>
        </svg>
        <div style={{ position: 'absolute', left: 40, top: 340, width: 640, fontSize: 42, fontWeight: 700, fontFamily: MONO, lineHeight: 1.6, opacity: sw.signs }}>
          <div style={{ color: TEAL }}>a + b → b + a&nbsp;&nbsp;(+1)</div>
          <div style={{ color: AMBER }}>a − b → b − a&nbsp;&nbsp;(−1)</div>
        </div>
        <div style={{ position: 'absolute', left: 860, width: 700, top: 570, textAlign: 'center', fontSize: 36, fontWeight: 700, color: TEAL, opacity: s.bell.window }}>
          {es ? 'aquí copia los cambios de signo, exacto' : 'copies the flips here, exactly'}
        </div>
        <div style={{ position: 'absolute', left: 860, width: 700, top: 620, textAlign: 'center', fontSize: 32, fontWeight: 600, color: AMBER, opacity: s.bell.tails }}>
          {es ? 'los pocos de fuera se pagan aparte' : 'the few outside: paid for separately'}
        </div>
      </LandStage>
    );
  }
  const dashLen = 3200;
  return (
    <LandStage vertical={p.vertical}>
      <svg width={LW} height={LH} viewBox={`0 0 ${LW} ${LH}`} style={{ position: 'absolute', inset: 0 }}>
        <line x1={X0} y1={AXIS_Y} x2={X1 + 40} y2={AXIS_Y} stroke={C.muted} strokeWidth={3} opacity={Math.min(1, s.draw * 3)} />
        <line x1={X0} y1={60} x2={X0} y2={AXIS_Y + 10} stroke={C.muted} strokeWidth={3} opacity={Math.min(1, s.draw * 3)} />
        <path d={PATH} fill="none" stroke={C.text} strokeWidth={5} strokeDasharray={dashLen} strokeDashoffset={dashLen * (1 - s.draw)} />
        {Array.from({ length: EASY }, (_, i) => {
          const x = easyX(i);
          const y = H(x);
          const slope = (H(x + 1) - H(x - 1)) / 2;
          const dx = 46 / Math.sqrt(1 + slope * slope);
          return (
            <g key={i} opacity={s.easy[i]}>
              <line x1={x - dx} y1={y - slope * dx} x2={x + dx} y2={y + slope * dx} stroke={TEAL} strokeWidth={7} strokeLinecap="round" />
              <circle cx={x} cy={y} r={11} fill={TEAL} />
              <text x={x} y={AXIS_Y + 50} textAnchor="middle" fontSize={34} fill={C.text} fontFamily={MONO}>
                {i === EASY - 1 ? 'Q' : i === EASY - 2 ? '…' : String(i + 1)}
              </text>
            </g>
          );
        })}
        <text x={X0} y={AXIS_Y + 50} textAnchor="middle" fontSize={34} fill={C.text} fontFamily={MONO} opacity={s.draw > 0 ? 1 : 0}>0</text>
        <text x={X1 + 40} y={AXIS_Y + 50} textAnchor="end" fontSize={34} fill={C.muted} fontFamily={MONO} opacity={s.draw > 0 ? 1 : 0}>T</text>
        <circle cx={X0} cy={H(X0)} r={18} fill={C.card} stroke={AMBER} strokeWidth={6} opacity={s.h0} />
        {/* Read back: an arrow from the easy points to T = 0. */}
        <path
          d={`M${easyX(0) - 30},${H(easyX(0)) + 70} C${easyX(0) - 120},${H(easyX(0)) + 130} ${X0 + 80},${H(X0) + 110} ${X0 + 28},${H(X0) + 26}`}
          fill="none"
          stroke={C.accentText}
          strokeWidth={5}
          strokeDasharray="14 10"
          opacity={s.back}
        />
      </svg>
      <div style={{ position: 'absolute', left: X0 + 40, top: H(X0) - 120, fontSize: 44, fontWeight: 800, color: AMBER, opacity: s.h0, fontFamily: MONO }}>
        H(0) = {es ? 'la cuenta' : 'the count'}
        <div style={{ fontSize: 34, fontWeight: 600, color: C.muted, fontFamily: 'inherit' }}>{es ? 'difícil aquí' : 'hard here'}</div>
      </div>
      <div style={{ position: 'absolute', left: 700, width: 800, top: 20, textAlign: 'center', fontSize: 40, fontWeight: 700, color: TEAL, opacity: s.easy[EASY - 1] }}>
        {es ? 'grupos pequeños: barato' : 'small groups: cheap'}
      </div>
      <div style={{ position: 'absolute', left: X0 + 40, top: 60, fontSize: 48, fontWeight: 900, opacity: s.back, ...gradientText }}>
        {es ? 'exacto, no aproximado' : 'exact, not approximate'}
      </div>
    </LandStage>
  );
};
