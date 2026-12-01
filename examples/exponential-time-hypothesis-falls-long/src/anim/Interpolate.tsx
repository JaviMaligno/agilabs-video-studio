import React from 'react';
import { Img, staticFile } from 'remotion';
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

/** A friend's caricature in a ring (public/friends). */
const Portrait: React.FC<{ f: string; x: number; y: number; r: number; opacity: number; ring?: string }> = ({ f, x, y, r, opacity, ring }) =>
  opacity <= 0.001 ? null : (
    <div
      style={{
        position: 'absolute',
        left: x - r,
        top: y - r,
        width: 2 * r,
        height: 2 * r,
        borderRadius: r,
        overflow: 'hidden',
        border: `${Math.max(3, Math.round(r / 10))}px solid ${ring ?? C.accentText}`,
        background: C.card,
        opacity,
        boxSizing: 'border-box',
      }}
    >
      <Img src={staticFile(`friends/friend-${f}.png`)} style={{ width: '112%', height: '112%', marginLeft: '-6%', objectFit: 'cover', objectPosition: 'center 20%' }} />
    </div>
  );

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
  const axis = Math.max(s.friends.appear, s.draw > 0 ? 1 : 0, s.easy[0]);
  // Dial T: an upper half-circle, T = 0 on the left, Q on the right.
  const DC = { x: 1240, y: 300 };
  const DR = 140;
  const ang = (v: number) => Math.PI - (v / EASY) * Math.PI;
  const onDial = (v: number, r: number) => ({ x: DC.x + r * Math.cos(ang(v)), y: DC.y - r * Math.sin(ang(v)) });
  const needle = onDial(s.dial.value, DR - 22);
  // The four friends: one tangle in the middle, then two small groups apart.
  const sp = s.friends.split;
  const tangleX = [560, 680, 800, 920];
  const groupX = [380, 490, 1110, 1220];
  const fx = (i: number) => tangleX[i] + (groupX[i] - tangleX[i]) * sp;
  const FY = 400;
  const pairs: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
  const inGroup = (a: number, b: number) => (a < 2) === (b < 2);
  const FRIENDS4 = ['ana', 'bea', 'carlos', 'diego'];
  // The blend in the card: Bea's slot shrinks and three small friends gather around it.
  const BX = 590;
  const BY = 150;
  const bl = s.blend;
  const small = [
    { f: 'bea', dx: -46, dy: -6 },
    { f: 'carlos', dx: 8, dy: -42 },
    { f: 'diego', dx: 62, dy: 18 },
  ];
  const hardShown = s.original > 0.001 ? Math.min(1, s.hard / s.original) : 0;
  return (
    <LandStage vertical={p.vertical}>
      {/* Line 0: a door with the minus sign on it. */}
      <div style={{ position: 'absolute', left: 800 - 130, top: 110, width: 260, height: 400, opacity: s.door }}>
        <div style={{ position: 'absolute', inset: 0, borderRadius: '130px 130px 14px 14px', border: `6px solid ${C.accentText}`, background: alpha(C.card, 0.9) }} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center', fontSize: 150, fontWeight: 900, lineHeight: 1, ...gradientText }}>−</div>
        <div style={{ position: 'absolute', right: 34, top: 220, width: 22, height: 22, borderRadius: 11, background: C.accentText }} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 540, textAlign: 'center', fontSize: 44, fontWeight: 800, color: C.text, opacity: s.door }}>OpenAI</div>
      {/* Line 1: the condition card, its formula and the blend. */}
      <div
        style={{
          position: 'absolute',
          left: 40 + (330 - 40) * (1 - s.dial.appear),
          top: 20 + (110 - 20) * (1 - s.dial.appear),
          width: 720,
          height: 240,
          borderRadius: 24,
          background: alpha(C.card, 0.95),
          border: `3px solid ${alpha(C.muted, 0.35)}`,
          opacity: s.card,
          transform: `scale(${1 + 0.3 * (1 - s.dial.appear)})`,
          transformOrigin: 'top left',
        }}
      >
        <div style={{ position: 'absolute', left: 28, top: 16, fontSize: 26, fontWeight: 700, color: C.muted }}>
          {es ? 'una condición: una fórmula pequeña en unos y ceros' : 'a condition: a small formula in 1s and 0s'}
        </div>
        <div style={{ position: 'absolute', left: 40, top: BY - 30, fontSize: 46, fontWeight: 800, fontFamily: MONO, color: C.text, opacity: s.formula }}>1 − (1 −</div>
        <Portrait f="ana" x={330} y={BY} r={52} opacity={s.formula} />
        <div style={{ position: 'absolute', left: 392, top: BY - 30, fontSize: 46, fontWeight: 800, fontFamily: MONO, color: C.text, opacity: s.formula }}>) ·</div>
        <Portrait f="bea" x={BX} y={BY} r={52 * (1 - 0.55 * bl)} opacity={s.formula * (1 - bl)} ring={AMBER} />
        {small.map((m, i) => (
          <Portrait key={m.f} f={m.f} x={BX + m.dx * bl} y={BY + m.dy * bl} r={30} opacity={s.formula * clamp(bl * 1.4 - i * 0.2)} ring={TEAL} />
        ))}
        <div style={{ position: 'absolute', left: BX - 200, width: 300, top: 200, textAlign: 'center', fontSize: 24, fontWeight: 700, color: TEAL, opacity: s.formula * bl }}>
          {es ? 'mezcla, pesos w(T)' : 'a blend, weights w(T)'}
        </div>
      </div>
      <svg width={LW} height={LH} viewBox={`0 0 ${LW} ${LH}`} style={{ position: 'absolute', inset: 0 }}>
        {/* The dial T. */}
        <g opacity={s.dial.appear}>
          <path d={`M${DC.x - DR},${DC.y} A${DR},${DR} 0 0 1 ${DC.x + DR},${DC.y}`} fill="none" stroke={alpha(C.muted, 0.6)} strokeWidth={8} strokeLinecap="round" />
          {Array.from({ length: EASY + 1 }, (_, v) => {
            const a = onDial(v, DR - 4);
            const c = onDial(v, DR + 34);
            return (
              <g key={v}>
                <circle cx={a.x} cy={a.y} r={7} fill={v === 0 ? AMBER : TEAL} />
                <text x={c.x} y={c.y + 12} textAnchor="middle" fontSize={30} fontWeight={700} fill={C.text} fontFamily={MONO}>
                  {v === EASY ? 'Q' : v === EASY - 1 ? '…' : String(v)}
                </text>
              </g>
            );
          })}
          <line x1={DC.x} y1={DC.y} x2={needle.x} y2={needle.y} stroke={C.text} strokeWidth={8} strokeLinecap="round" />
          <circle cx={DC.x} cy={DC.y} r={14} fill={C.accentText} />
        </g>
        {/* Line 2: the links between the four friends; the ones across the two groups fade. */}
        <g opacity={s.friends.appear}>
          <ellipse cx={(groupX[0] + groupX[1]) / 2} cy={FY} rx={130} ry={68} fill={alpha(TEAL, 0.08)} stroke={TEAL} strokeWidth={4} opacity={sp} />
          <ellipse cx={(groupX[2] + groupX[3]) / 2} cy={FY} rx={130} ry={68} fill={alpha(TEAL, 0.08)} stroke={TEAL} strokeWidth={4} opacity={sp} />
          {pairs.map(([a, b2]) => {
            const x1 = fx(a);
            const x2 = fx(b2);
            const bow = 28 + Math.abs(b2 - a) * 22;
            return (
              <path
                key={`${a}${b2}`}
                d={`M${x1},${FY - 30} Q${(x1 + x2) / 2},${FY - 30 - bow} ${x2},${FY - 30}`}
                fill="none"
                stroke={inGroup(a, b2) ? TEAL : AMBER}
                strokeWidth={4}
                opacity={inGroup(a, b2) ? 0.8 : 0.8 * (1 - sp)}
              />
            );
          })}
        </g>
        {/* The T axis. */}
        <g opacity={axis}>
          <line x1={X0} y1={AXIS_Y} x2={X1 + 40} y2={AXIS_Y} stroke={C.muted} strokeWidth={3} />
          <line x1={X0} y1={60} x2={X0} y2={AXIS_Y + 10} stroke={C.muted} strokeWidth={3} opacity={Math.min(1, s.draw * 3)} />
          <text x={X0} y={AXIS_Y + 50} textAnchor="middle" fontSize={34} fill={C.text} fontFamily={MONO}>0</text>
          <text x={X1 + 40} y={AXIS_Y + 50} textAnchor="end" fontSize={34} fill={C.muted} fontFamily={MONO}>T</text>
        </g>
        <path d={PATH} fill="none" stroke={C.text} strokeWidth={5} strokeDasharray={dashLen} strokeDashoffset={dashLen * (1 - s.draw)} />
        {/* The cheap points: on the axis on line 2, rising onto the curve on line 3. */}
        {Array.from({ length: EASY }, (_, i) => {
          const x = easyX(i);
          const y = AXIS_Y + (H(x) - AXIS_Y) * s.rise;
          const slope = (H(x + 1) - H(x - 1)) / 2;
          const dx = 46 / Math.sqrt(1 + slope * slope);
          return (
            <g key={i} opacity={s.easy[i]}>
              <line x1={x - dx} y1={y - slope * dx} x2={x + dx} y2={y + slope * dx} stroke={TEAL} strokeWidth={7} strokeLinecap="round" opacity={s.rise} />
              <circle cx={x} cy={y} r={12} fill={TEAL} />
              <text x={x} y={AXIS_Y + 50} textAnchor="middle" fontSize={34} fill={C.text} fontFamily={MONO}>
                {i === EASY - 1 ? 'Q' : i === EASY - 2 ? '…' : String(i + 1)}
              </text>
            </g>
          );
        })}
        <circle cx={X0} cy={AXIS_Y + (H(X0) - AXIS_Y) * s.rise} r={18} fill={C.card} stroke={AMBER} strokeWidth={6} opacity={s.h0} />
        {/* Read back: an arrow from the cheap points to T = 0. */}
        <path
          d={`M${easyX(0) - 30},${H(easyX(0)) + 70} C${easyX(0) - 120},${H(easyX(0)) + 130} ${X0 + 80},${H(X0) + 110} ${X0 + 28},${H(X0) + 26}`}
          fill="none"
          stroke={C.accentText}
          strokeWidth={5}
          strokeDasharray="14 10"
          opacity={s.back}
        />
      </svg>
      {/* The four friends' portraits over their links. */}
      {FRIENDS4.map((f, i) => (
        <Portrait key={f} f={f} x={fx(i)} y={FY} r={40} opacity={s.friends.appear} />
      ))}
      <div style={{ position: 'absolute', left: DC.x - 260, width: 520, top: 30, textAlign: 'center', fontSize: 30, fontWeight: 800, color: C.text, opacity: s.dial.appear }}>
        {es ? 'el dial T' : 'the dial T'}
      </div>
      <div style={{ position: 'absolute', left: 40, top: 282, fontSize: 36, fontWeight: 800, color: AMBER, opacity: s.original }}>
        {es ? 'T = 0: el problema original' : 'T = 0: the original problem'}
        <span style={{ opacity: hardShown }}>{es ? ' · difícil' : ' · hard'}</span>
      </div>
      <div style={{ position: 'absolute', left: easyX(0) - 120, width: easyX(EASY - 1) - easyX(0) + 240, top: AXIS_Y - 62, textAlign: 'center', fontSize: 32, fontWeight: 800, color: TEAL, opacity: s.cheap * (1 - s.rise) }}>
        {es ? 'T = 1, 2, 3 … Q: grupos pequeños, barato' : 'T = 1, 2, 3 … Q: small groups, cheap'}
      </div>
      <div style={{ position: 'absolute', left: X0 + 40, top: H(X0) - 130, fontSize: 44, fontWeight: 800, color: AMBER, opacity: s.h0label, fontFamily: MONO }}>
        H(0) = {es ? 'la cuenta' : 'the count'}
      </div>
      <div style={{ position: 'absolute', left: X0 + 40, top: 50, fontSize: 48, fontWeight: 900, opacity: s.back, ...gradientText }}>
        {es ? 'exacto, no aproximado' : 'exact, not approximate'}
      </div>
    </LandStage>
  );
};
