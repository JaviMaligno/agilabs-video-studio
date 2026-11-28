import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, GRADIENT, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { frameState, type RecapProps } from './Recap.state.ts';
import { LandStage } from './land.tsx';
import { gradientText } from './Stage.tsx';

export { frameState };
export type { RecapProps };

const AMBER = '#f59e0b';
const TILE_W = 340;
const TILE_H = 400;
const TILE_TOP = 30;
const GAP = 40;
const LEFT = (1600 - 4 * TILE_W - 3 * GAP) / 2;
const FRIENDS = ['ana', 'bea', 'carlos', 'diego'];

/** The dinner: a small table with the four friends around it. */
const Dinner: React.FC = () => (
  <>
    <svg width={TILE_W} height={300} viewBox={`0 0 ${TILE_W} 300`} style={{ position: 'absolute', left: 0, top: 0 }}>
      <rect x={60} y={150} width={220} height={90} rx={26} fill={alpha(C.card, 1)} stroke={alpha(C.accentText, 0.6)} strokeWidth={4} />
      {[0, 1, 2, 3].map((i) => (
        <ellipse key={i} cx={95 + i * 50} cy={175} rx={18} ry={6} fill="none" stroke={alpha(C.muted, 0.6)} strokeWidth={2} />
      ))}
    </svg>
    {FRIENDS.map((f, i) => (
      <div
        key={f}
        style={{
          position: 'absolute',
          left: 22 + i * 76,
          top: i % 2 === 0 ? 70 : 52,
          width: 68,
          height: 68,
          borderRadius: 34,
          overflow: 'hidden',
          border: `4px solid ${C.accentText}`,
          background: C.card,
        }}
      >
        <Img src={staticFile(`friends/friend-${f}.png`)} style={{ width: '112%', height: '112%', objectFit: 'cover', objectPosition: 'center 20%' }} />
      </div>
    ))}
  </>
);

/** The bet: a base dial from 1 to 2 with a floor above 1 that the needle never passed. */
const Dial: React.FC = () => {
  const cx = TILE_W / 2;
  const cy = 210;
  const r = 120;
  // Angle from the left (base 1) to the right (base 2).
  const pt = (base: number, rr: number) => {
    const a = Math.PI * (1 - (base - 1));
    return [cx + rr * Math.cos(a), cy - rr * Math.sin(a)] as const;
  };
  const [fx0, fy0] = pt(1.25, r - 26);
  const [fx1, fy1] = pt(1.25, r + 16);
  const [nx, ny] = pt(1.3, r - 20);
  return (
    <svg width={TILE_W} height={300} viewBox={`0 0 ${TILE_W} 300`} style={{ position: 'absolute', left: 0, top: 0 }}>
      <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="none" stroke={alpha(C.muted, 0.55)} strokeWidth={14} strokeLinecap="round" />
      {/* The floor: the needle never got past it. */}
      <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${pt(1.25, r)[0]} ${pt(1.25, r)[1]}`} fill="none" stroke={alpha(AMBER, 0.35)} strokeWidth={14} />
      <line x1={fx0} y1={fy0} x2={fx1} y2={fy1} stroke={AMBER} strokeWidth={6} strokeLinecap="round" />
      <line x1={cx} y1={cy} x2={nx} y2={ny} stroke={C.text} strokeWidth={7} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={10} fill={C.text} />
      <text x={cx - r} y={cy + 44} textAnchor="middle" fontSize={30} fontWeight={800} fill={C.muted}>1</text>
      <text x={cx + r} y={cy + 44} textAnchor="middle" fontSize={30} fontWeight={800} fill={C.muted}>2</text>
    </svg>
  );
};

/** The wall: a drawing tangled everywhere, and a cut that crosses many lines. */
const Tangle: React.FC = () => {
  const cx = TILE_W / 2;
  const cy = 150;
  const R = 105;
  const n = 9;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (2 * Math.PI * i) / n - Math.PI / 2;
    return [cx + R * Math.cos(a), cy + R * Math.sin(a)] as const;
  });
  const edges: [number, number][] = [];
  for (let i = 0; i < n; i++) for (const k of [2, 4]) edges.push([i, (i + k) % n]);
  return (
    <svg width={TILE_W} height={300} viewBox={`0 0 ${TILE_W} 300`} style={{ position: 'absolute', left: 0, top: 0 }}>
      {edges.map(([a, b], i) => (
        <line key={i} x1={pts[a][0]} y1={pts[a][1]} x2={pts[b][0]} y2={pts[b][1]} stroke={alpha(C.muted, 0.7)} strokeWidth={3} />
      ))}
      <line x1={cx - 20} y1={20} x2={cx + 20} y2={285} stroke={AMBER} strokeWidth={5} strokeDasharray="14 9" />
      {pts.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={11} fill={C.card} stroke={C.accentText} strokeWidth={4} />
      ))}
    </svg>
  );
};

/** The way through: the minus sign. */
const Minus: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: TILE_W, height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <div style={{ width: 170, height: 40, borderRadius: 20, background: GRADIENT, boxShadow: `0 0 30px ${alpha(C.accentText, 0.35)}` }} />
  </div>
);

const LABELS = { en: ['puzzle', 'bet', 'wall', 'way through'], es: ['puzle', 'apuesta', 'muro', 'la salida'] };
const DRAWINGS = [Dinner, Dial, Tangle, Minus];

/** The closer: the puzzle, the bet, the wall and the way through, one drawing each, lit as named. */
export const Recap: React.FC<AnimProps & RecapProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const es = p.lang === 'es';
  const labels = es ? LABELS.es : LABELS.en;
  return (
    <LandStage vertical={p.vertical}>
      {DRAWINGS.map((Drawing, i) => {
        const on = s.tiles[i];
        const glow = s.glow[i];
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: LEFT + i * (TILE_W + GAP),
              top: TILE_TOP + (p.beats.length < 2 ? 115 : 0) + (1 - on) * 16,
              width: TILE_W,
              height: TILE_H,
              borderRadius: 28,
              background: alpha(C.card, 0.35 + 0.6 * on),
              border: `3px solid ${glow > 0.05 ? alpha(C.accentText, 0.4 + 0.6 * glow) : alpha(C.muted, 0.18 + 0.27 * on)}`,
              boxShadow: glow > 0.05 ? `0 0 ${36 * glow}px ${alpha(C.accentText, 0.45 * glow)}` : 'none',
              opacity: s.frames,
              overflow: 'hidden',
            }}
          >
            <div style={{ position: 'absolute', inset: 0, opacity: on, transform: `scale(${0.92 + 0.08 * on})` }}>
              <Drawing />
            </div>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 316, textAlign: 'center', fontSize: 44, fontWeight: 800, color: C.text, opacity: on }}>
              {labels[i]}
            </div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 490, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 28 }}>
        <div
          style={{
            opacity: s.odds,
            transform: `translateY(${(1 - s.odds) * 14}px)`,
            padding: '12px 30px',
            borderRadius: 999,
            border: `3px solid ${alpha(C.muted, 0.5)}`,
            background: alpha(C.card, 0.95),
            fontSize: 38,
            fontWeight: 800,
            color: C.text,
            whiteSpace: 'nowrap',
          }}
        >
          70 : 30 {es ? 'en contra' : 'against'} <span style={{ color: C.muted, fontWeight: 600 }}>(2019)</span>
        </div>
        <div style={{ opacity: s.found, transform: `translateX(${(1 - s.found) * -20}px)`, fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap', ...gradientText }}>
          → {es ? 'lo encuentran los modelos' : 'found by models'}
        </div>
      </div>
    </LandStage>
  );
};
