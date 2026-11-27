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
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const easyX = (i: number) => X0 + 330 + i * 235;

/** OpenAI's route: a deformed count H(T), cheap at T = 1…Q, read back exactly at T = 0. */
export const Interpolate: React.FC<AnimProps & InterpolateProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const es = p.lang === 'es';
  if (s.mode === 'swaps') {
    const sw = s.swap;
    const z = s.zig;
    // Left half, top: two groups trading members (the groupings the blends must reach).
    const k = (1 - Math.cos(2 * Math.PI * s.groups.hop)) / 2;
    const G1 = { x: 190, y: 160 };
    const G2 = { x: 530, y: 160 };
    const slots = [-70, 0, 70];
    const member = (g: { x: number; y: number }, i: number) => ({ x: g.x + slots[i], y: g.y + (i === 1 ? -36 : 30) });
    const m1a = member(G1, 2);
    const m2a = member(G2, 0);
    const hopper = (a: { x: number; y: number }, b: { x: number; y: number }, up: number) => ({
      x: a.x + (b.x - a.x) * k,
      y: a.y + (b.y - a.y) * k - Math.sin(Math.PI * k) * up,
    });
    const h1 = hopper(m1a, m2a, 90);
    const h2 = hopper(m2a, m1a, -40);
    // Left half, bottom: the swap of a and b.
    const ax = 240 + 240 * sw.turn;
    const bx = 480 - 240 * sw.turn;
    const lift = Math.sin(Math.PI * sw.turn) * 50;
    // Right half: the sign of many swaps over the number of parts flipped.
    const N = 17;
    const ux = (u: number) => 820 + u * 45;
    const MID = 8;
    const yZig = (u: number) => 300 - 90 * Math.cos(Math.PI * u);
    const yTry = (u: number) => 300 - 60 * Math.cos((2 * Math.PI * u) / 16);
    const w = (u: number) => Math.exp(-(((u - MID) / 2.6) ** 8));
    const yFit = (u: number) => 300 - 90 * Math.cos(Math.PI * u) * w(u) - (1 - w(u)) * 150 * (Math.abs(u - MID) / MID);
    const path = (f: (u: number) => number) =>
      Array.from({ length: 321 }, (_, i) => {
        const u = (i / 320) * (N - 1);
        return `${i ? 'L' : 'M'}${ux(u).toFixed(1)},${f(u).toFixed(1)}`;
      }).join(' ');
    const yMorph = (u: number) => yTry(u) + (yFit(u) - yTry(u)) * z.fit;
    const bell = (u: number) => 560 - 130 * Math.exp(-((u - MID) ** 2) / (2 * 1.8 ** 2));
    const W0 = ux(5.5);
    const W1 = ux(10.5);
    return (
      <LandStage vertical={p.vertical}>
        <svg width={LW} height={LH} viewBox={`0 0 ${LW} ${LH}`} style={{ position: 'absolute', inset: 0 }}>
          <g opacity={s.groups.appear}>
            <ellipse cx={G1.x} cy={G1.y} rx={150} ry={95} fill={alpha(TEAL, 0.08)} stroke={TEAL} strokeWidth={4} />
            <ellipse cx={G2.x} cy={G2.y} rx={150} ry={95} fill={alpha(C.accentText, 0.08)} stroke={C.accentText} strokeWidth={4} />
            {[0, 1].map((i) => {
              const q = member(G1, i);
              return <circle key={`g1${i}`} cx={q.x} cy={q.y} r={24} fill={C.card} stroke={TEAL} strokeWidth={5} />;
            })}
            {[1, 2].map((i) => {
              const q = member(G2, i);
              return <circle key={`g2${i}`} cx={q.x} cy={q.y} r={24} fill={C.card} stroke={C.accentText} strokeWidth={5} />;
            })}
            <circle cx={h1.x} cy={h1.y} r={24} fill={C.card} stroke={TEAL} strokeWidth={5} />
            <circle cx={h2.x} cy={h2.y} r={24} fill={C.card} stroke={C.accentText} strokeWidth={5} />
          </g>
          <g opacity={sw.appear}>
            <circle cx={ax} cy={430 - lift} r={48} fill={C.card} stroke={C.accentText} strokeWidth={6} />
            <text x={ax} y={445 - lift} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.text} fontFamily={MONO}>a</text>
            <circle cx={bx} cy={430 + lift} r={48} fill={C.card} stroke={AMBER} strokeWidth={6} />
            <text x={bx} y={445 + lift} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.text} fontFamily={MONO}>b</text>
          </g>
          <line x1={740} y1={40} x2={740} y2={650} stroke={alpha(C.muted, 0.25)} strokeWidth={2} opacity={z.appear} />
          <g opacity={z.appear}>
            <rect x={W0} y={110} width={W1 - W0} height={450} fill={alpha(TEAL, 0.14)} stroke={TEAL} strokeWidth={3} opacity={s.bell.window} />
            <rect x={ux(0) - 20} y={500} width={W0 - ux(0) + 20} height={60} fill={alpha(AMBER, 0.2)} opacity={s.bell.tails} />
            <rect x={W1} y={500} width={ux(N - 1) + 20 - W1} height={60} fill={alpha(AMBER, 0.2)} opacity={s.bell.tails} />
            <line x1={ux(0) - 20} y1={560} x2={ux(N - 1) + 20} y2={560} stroke={C.muted} strokeWidth={3} />
            <line x1={ux(0) - 20} y1={300} x2={ux(N - 1) + 20} y2={300} stroke={alpha(C.muted, 0.35)} strokeWidth={2} strokeDasharray="8 8" />
            <text x={ux(0) - 30} y={218} textAnchor="end" fontSize={26} fontWeight={800} fill={TEAL} fontFamily={MONO}>+1</text>
            <text x={ux(0) - 30} y={398} textAnchor="end" fontSize={26} fontWeight={800} fill={AMBER} fontFamily={MONO}>−1</text>
            <path d={path(bell)} fill="none" stroke={C.text} strokeWidth={4} opacity={s.bell.appear} />
            <path d={path(yZig)} fill="none" stroke={C.muted} strokeWidth={3} opacity={z.wiggle} />
            <path d={path(yMorph)} fill="none" stroke={C.accentText} strokeWidth={5} opacity={z.tryCurve + z.fit * (1 - z.tryCurve)} />
            {Array.from({ length: N }, (_, u) => (
              <circle key={u} cx={ux(u)} cy={yZig(u)} r={10} fill={u % 2 === 0 ? TEAL : AMBER} opacity={clamp(z.dots * N - u)} />
            ))}
          </g>
        </svg>
        <div style={{ position: 'absolute', left: 0, width: 720, top: 268, textAlign: 'center', fontSize: 28, fontWeight: 600, color: C.muted, opacity: s.groups.appear }}>
          {es ? 'cada punto fácil: otra forma de agrupar' : 'each easy point: a different grouping'}
        </div>
        <div style={{ position: 'absolute', left: 20, top: 520, width: 700, fontSize: 36, fontWeight: 700, fontFamily: MONO, lineHeight: 1.5, opacity: sw.signs }}>
          <div style={{ color: TEAL }}>a + b → b + a&nbsp;&nbsp;(+1)</div>
          <div style={{ color: AMBER }}>a − b → b − a&nbsp;&nbsp;(−1)</div>
        </div>
        <div style={{ position: 'absolute', left: 770, width: 820, top: 18, textAlign: 'center', fontSize: 30, fontWeight: 700, color: C.text, opacity: z.label }}>
          {es ? 'signo: +1 si cambian un número par, −1 si impar' : 'sign: +1 if an even number flipped, −1 if odd'}
        </div>
        <div style={{ position: 'absolute', left: 770, width: 820, top: 62, textAlign: 'center', fontSize: 28, fontWeight: 700, color: C.muted, opacity: z.degree }}>
          {es ? 'zigzag en todas partes = grado alto = más lecturas' : 'zigzag everywhere = high degree = more readings'}
        </div>
        <div style={{ position: 'absolute', left: W0, width: W1 - W0, top: 66, textAlign: 'center', fontSize: 34, fontWeight: 900, color: TEAL, opacity: z.exact }}>
          {es ? 'exacto' : 'exact'}
        </div>
        <div style={{ position: 'absolute', left: ux(0) - 20, width: W0 - ux(0) + 20, top: 454, textAlign: 'center', fontSize: 24, fontWeight: 700, color: AMBER, opacity: s.bell.tails }}>
          {es ? 'aparte' : 'paid separately'}
        </div>
        <div style={{ position: 'absolute', left: W1, width: ux(N - 1) + 20 - W1, top: 454, textAlign: 'center', fontSize: 24, fontWeight: 700, color: AMBER, opacity: s.bell.tails }}>
          {es ? 'aparte' : 'paid separately'}
        </div>
        <div style={{ position: 'absolute', left: 770, width: 820, top: 572, textAlign: 'center', fontSize: 24, fontWeight: 600, color: C.muted, opacity: z.appear }}>
          {es ? 'cuántas partes cambian: 0, 1, 2, …' : 'how many parts flipped: 0, 1, 2, …'}
        </div>
        <div style={{ position: 'absolute', left: 770, width: 820, top: 610, textAlign: 'center', fontSize: 28, fontWeight: 700, color: C.text, opacity: s.bell.appear }}>
          {es ? 'como contar caras al lanzar monedas: casi siempre cerca del medio' : 'like coin tosses: almost always near the middle'}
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
