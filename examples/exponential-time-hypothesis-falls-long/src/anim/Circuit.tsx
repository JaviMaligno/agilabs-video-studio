import React from 'react';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { FAN, OLD_SLOPE, curveY, frameState, type CircuitProps } from './Circuit.state.ts';
import { LandStage } from './land.tsx';

export { frameState };
export type { CircuitProps };

const AMBER = '#f59e0b';
const TEAL = '#2dd4bf';

/** Gate layout inside the chip, in chip units (0..1): layers left to right. */
const LAYERS = [7, 6, 4, 3, 1];
const NODES = LAYERS.flatMap((n, l) => Array.from({ length: n }, (_, i) => ({ l, i, x: 0.14 + (l / (LAYERS.length - 1)) * 0.74, y: (i + 1) / (n + 1) })));
// Reveal order: every other gate of each layer first (a small web), then the rest (the big chip).
const ORDER = NODES.map((_, k) => k).sort((a, b) => {
  const A = NODES[a];
  const B = NODES[b];
  return (A.i % 2) - (B.i % 2) || A.l - B.l || A.i - B.i;
});
const RANK = new Map(ORDER.map((k, r) => [k, r]));
const idx = (l: number, i: number) => NODES.findIndex((n) => n.l === l && n.i === i);
const WIRES: [number, number][] = NODES.flatMap((n, k) => {
  if (n.l === 0) return [];
  const prev = LAYERS[n.l - 1];
  const a = Math.min(prev - 1, Math.floor((n.i * prev) / LAYERS[n.l]));
  const b = Math.min(prev - 1, a + 1);
  return [
    [idx(n.l - 1, a), k],
    [idx(n.l - 1, b), k],
  ] as [number, number][];
});

/** The circuit lower bound: a chip as a web of gates, and why its size is now bounded below. */
export const Circuit: React.FC<AnimProps & CircuitProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const es = p.lang === 'es';
  const size = (360 + 120 * s.grow) * (1 - 0.3 * s.shift);
  const cx = 800 - 470 * s.shift;
  const cy = 330;
  const x0 = cx - size / 2;
  const y0 = cy - size / 2;
  const vis = (k: number) => Math.min(1, Math.max(0, s.gates * NODES.length - (RANK.get(k) ?? 0)));
  const P = (k: number) => ({ x: x0 + NODES[k].x * size, y: y0 + NODES[k].y * size });
  const pins = 7;
  // Chart, on the right once the chip has moved.
  const X0 = 720;
  const X1 = 1540;
  const Y0 = 590;
  const Y1 = 110;
  const px = (x: number) => X0 + (X1 - X0) * x;
  const py = (y: number) => Y0 - (Y0 - Y1) * (y / 0.97);
  const linePath = (f: (x: number) => number, upto: number) =>
    Array.from({ length: 61 }, (_, i) => {
      const x = (i / 60) * upto;
      return `${i ? 'L' : 'M'}${px(x).toFixed(1)},${py(f(x)).toFixed(1)}`;
    }).join(' ');
  return (
    <LandStage vertical={p.vertical}>
      <svg width={1600} height={690} viewBox="0 0 1600 690" style={{ position: 'absolute', inset: 0 }}>
        {/* The chip: a package with pins, gates and wires inside. */}
        <g opacity={s.chip} transform={`translate(0, ${(1 - s.chip) * -40})`}>
          {Array.from({ length: pins }, (_, i) => {
            const u = (i + 1) / (pins + 1);
            return (
              <g key={i} stroke={alpha(C.muted, 0.7)} strokeWidth={5}>
                <line x1={x0 - 22} y1={y0 + u * size} x2={x0} y2={y0 + u * size} />
                <line x1={x0 + size} y1={y0 + u * size} x2={x0 + size + 22} y2={y0 + u * size} />
                <line x1={x0 + u * size} y1={y0 - 22} x2={x0 + u * size} y2={y0} />
                <line x1={x0 + u * size} y1={y0 + size} x2={x0 + u * size} y2={y0 + size + 22} />
              </g>
            );
          })}
          <rect x={x0} y={y0} width={size} height={size} rx={18} fill={C.card} stroke={C.accentText} strokeWidth={5} />
          {WIRES.map(([a, b], k) => {
            const o = Math.min(vis(a), vis(b));
            if (o <= 0) return null;
            const A = P(a);
            const B = P(b);
            return <line key={k} x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke={alpha(C.accentText, 0.55)} strokeWidth={2.5} opacity={o} />;
          })}
          {NODES.map((_, k) => {
            const o = vis(k);
            if (o <= 0) return null;
            const q = P(k);
            const w = size * 0.075;
            const h = size * 0.055;
            return <rect key={k} x={q.x - w / 2} y={q.y - h / 2} width={w} height={h} rx={h / 2} fill={C.bg1} stroke={TEAL} strokeWidth={3} opacity={o} transform={`scale(1)`} />;
          })}
        </g>
        {/* Gates against inputs. */}
        <g opacity={s.shift}>
          <line x1={X0} y1={Y0} x2={X1 + 10} y2={Y0} stroke={alpha(C.muted, 0.7)} strokeWidth={4} />
          <line x1={X0} y1={Y0} x2={X0} y2={Y1 - 20} stroke={alpha(C.muted, 0.7)} strokeWidth={4} />
          <text x={X1} y={Y0 + 40} textAnchor="end" fontSize={30} fontWeight={600} fill={C.muted}>
            {es ? 'entradas' : 'inputs'}
          </text>
          <text x={X0 + 14} y={Y1 - 4} fontSize={30} fontWeight={600} fill={C.muted}>
            {es ? 'puertas' : 'gates'}
          </text>
        </g>
        {s.old > 0 ? <path d={linePath((x) => OLD_SLOPE * x, s.old)} fill="none" stroke={TEAL} strokeWidth={6} /> : null}
        {FAN.map((m, i) => (
          <path key={i} d={linePath((x) => m * x, 1)} fill="none" stroke={alpha(C.muted, 0.55)} strokeWidth={3} strokeDasharray="12 10" opacity={s.fan} />
        ))}
        {s.curve > 0 ? <path d={linePath(curveY, s.curve)} fill="none" stroke={AMBER} strokeWidth={7} strokeLinecap="round" /> : null}
      </svg>
      <div style={{ position: 'absolute', left: X0, top: 10, width: X1 - X0, opacity: s.link, fontSize: 32, fontWeight: 700, color: C.text }}>
        Ryan Williams: <span style={{ color: C.muted }}>{es ? 'SAT más rápido ⇒ los chips han de ser grandes' : 'faster SAT ⇒ chips must be big'}</span>
      </div>
      <div style={{ position: 'absolute', left: px(0.7), top: py(OLD_SLOPE * 0.7) + 14, opacity: s.old >= 1 ? 1 : 0, fontSize: 28, fontWeight: 700, color: TEAL, whiteSpace: 'nowrap' }}>
        {es ? 'lo mejor hasta ahora: 3,1 n' : 'best known before: 3.1 n'}
      </div>
      <div style={{ position: 'absolute', left: px(0.04), top: py(0.62) - 30, width: 380, opacity: s.label, fontSize: 30, fontWeight: 800, color: AMBER, lineHeight: 1.25 }}>
        {es ? 'ahora: más que cualquier número fijo por entrada' : 'now: more than any fixed number per input'}
        <div style={{ fontSize: 26, fontWeight: 600, color: C.muted, marginTop: 4 }}>{es ? 'sin circuitos de tamaño lineal' : 'no circuits of linear size'}</div>
      </div>
    </LandStage>
  );
};
