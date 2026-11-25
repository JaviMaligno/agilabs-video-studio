import React from 'react';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { frameState, type CrossingRewriteProps } from './CrossingRewrite.state.ts';
import { LH, LW, LandStage } from './land.tsx';
import { gradientText } from './Stage.tsx';

export { frameState };
export type { CrossingRewriteProps };

const AMBER = '#f59e0b';
const TEAL = '#2dd4bf';
const MONO = "ui-monospace, 'JetBrains Mono', monospace";

type Corner = { x: number; y: number; l: string };
const corners = (cx: number, cy: number, h: number): Corner[] => [
  { x: cx - h, y: cy - h, l: 'x' },
  { x: cx + h, y: cy - h, l: 'y' },
  { x: cx - h, y: cy + h, l: 'u' },
  { x: cx + h, y: cy + h, l: 'v' },
];

const Nodes: React.FC<{ P: Corner[] }> = ({ P }) => (
  <>
    {P.map((q) => (
      <g key={q.l}>
        <circle cx={q.x} cy={q.y} r={34} fill={C.card} stroke={C.accentText} strokeWidth={6} />
        <text x={q.x} y={q.y + 13} textAnchor="middle" fontSize={38} fontWeight={700} fill={C.text} fontFamily={MONO}>
          {q.l}
        </text>
      </g>
    ))}
  </>
);

/** Claude's route: the grid, one rectangle, and the identity that splits its crossing in two. */
export const CrossingRewrite: React.FC<AnimProps & CrossingRewriteProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const es = p.lang === 'es';
  if (s.mode === 'grid') {
    const g = 4;
    const gx = (i: number) => 520 + i * 190;
    const gy = (j: number) => 60 + j * 190;
    const pts = Array.from({ length: g * g }, (_, k) => ({ i: k % g, j: Math.floor(k / g) }));
    const diag: [number, number][] = [];
    const straight: [number, number][] = [];
    pts.forEach((a, ka) =>
      pts.forEach((b, kb) => {
        if (kb <= ka) return;
        if (a.i === b.i || a.j === b.j) straight.push([ka, kb]);
        else if (Math.abs(a.i - b.i) === 1 && Math.abs(a.j - b.j) === 1) diag.push([ka, kb]);
      }),
    );
    const R = { i: 1, j: 1 };
    return (
      <LandStage vertical={p.vertical} opacity={s.grid.nodes}>
        <svg width={LW} height={LH} viewBox={`0 0 ${LW} ${LH}`} style={{ position: 'absolute', inset: 0 }}>
          {straight.map(([a, b], k) => (
            <line key={`s${k}`} x1={gx(pts[a].i)} y1={gy(pts[a].j)} x2={gx(pts[b].i)} y2={gy(pts[b].j)} stroke={alpha(C.muted, 0.25)} strokeWidth={3} />
          ))}
          {diag.map(([a, b], k) => (
            <line key={`d${k}`} x1={gx(pts[a].i)} y1={gy(pts[a].j)} x2={gx(pts[b].i)} y2={gy(pts[b].j)} stroke={AMBER} strokeWidth={5} opacity={0.25 + 0.75 * s.grid.diagonals} />
          ))}
          <rect x={gx(R.i) - 30} y={gy(R.j) - 30} width={190 + 60} height={190 + 60} rx={24} fill="none" stroke={C.text} strokeWidth={5} strokeDasharray="16 12" opacity={s.grid.rect} />
          {pts.map((q, k) => (
            <circle key={k} cx={gx(q.i)} cy={gy(q.j)} r={26} fill={C.card} stroke={C.accentText} strokeWidth={6} />
          ))}
        </svg>
        <div style={{ position: 'absolute', left: 1180, top: 120, width: 420, fontSize: 42, fontWeight: 700, color: AMBER, opacity: s.grid.diagonals }}>
          {es ? 'los enlaces en diagonal: los caros' : 'the diagonal links: the expensive ones'}
        </div>
      </LandStage>
    );
  }
  const r = s.rect;
  const h = 110;
  const P1 = corners(260, 300, h);
  const P2 = corners(800, 300, h);
  const P3 = corners(1340, 300, h);
  const panel2 = r.split;
  return (
    <LandStage vertical={p.vertical} opacity={r.appear}>
      <svg width={LW} height={LH} viewBox={`0 0 ${LW} ${LH}`} style={{ position: 'absolute', inset: 0 }}>
        {/* Panel 1: the crossing, two diagonal checks x = v and y = u. */}
        <line x1={P1[0].x} y1={P1[0].y} x2={P1[3].x} y2={P1[3].y} stroke={r.cut > 0.5 ? AMBER : C.text} strokeWidth={7} />
        <line x1={P1[1].x} y1={P1[1].y} x2={P1[2].x} y2={P1[2].y} stroke={r.cut > 0.5 ? AMBER : C.text} strokeWidth={7} />
        <line x1={100} y1={300} x2={420} y2={300} stroke={C.text} strokeWidth={4} strokeDasharray="18 12" opacity={r.cut} />
        <Nodes P={P1} />
        <g opacity={panel2}>
          <text x={530} y={318} textAnchor="middle" fontSize={64} fill={C.muted}>=</text>
          <text x={1070} y={318} textAnchor="middle" fontSize={72} fontWeight={900} fill={r.plus > 0.5 ? C.accent2 : C.muted}>+</text>
          {/* Panel 2: row choice, links along the rows. */}
          <line x1={P2[0].x} y1={P2[0].y} x2={P2[1].x} y2={P2[1].y} stroke={TEAL} strokeWidth={4 + 5 * r.row} />
          <line x1={P2[2].x} y1={P2[2].y} x2={P2[3].x} y2={P2[3].y} stroke={TEAL} strokeWidth={4 + 5 * r.row} />
          <Nodes P={P2} />
          {/* Panel 3: column choice, links along the columns. */}
          <line x1={P3[0].x} y1={P3[0].y} x2={P3[2].x} y2={P3[2].y} stroke={AMBER} strokeWidth={4 + 5 * r.col} />
          <line x1={P3[1].x} y1={P3[1].y} x2={P3[3].x} y2={P3[3].y} stroke={AMBER} strokeWidth={4 + 5 * r.col} />
          <Nodes P={P3} />
        </g>
      </svg>
      <div style={{ position: 'absolute', left: 60, width: 400, top: 40, textAlign: 'center', fontSize: 40, fontWeight: 700, color: C.text }}>{es ? '2 × el cruce' : '2 × crossing'}</div>
      <div style={{ position: 'absolute', left: 600, width: 400, top: 40, textAlign: 'center', fontSize: 40, fontWeight: 700, color: TEAL, opacity: panel2 }}>{es ? 'elección por filas' : 'row choice'}</div>
      <div style={{ position: 'absolute', left: 1140, width: 400, top: 40, textAlign: 'center', fontSize: 40, fontWeight: 700, color: AMBER, opacity: panel2 }}>{es ? 'elección por columnas' : 'column choice'}</div>
      <div style={{ position: 'absolute', left: 60, width: 400, top: 470, textAlign: 'center', fontSize: 54, fontWeight: 800, color: AMBER, opacity: r.bits }}>6 bits</div>
      <div style={{ position: 'absolute', left: 600, width: 400, top: 470, textAlign: 'center', fontSize: 54, fontWeight: 800, color: TEAL, opacity: r.row }}>3 bits</div>
      <div style={{ position: 'absolute', left: 1100, width: 480, top: 470, textAlign: 'center', fontSize: 54, fontWeight: 800, color: AMBER, opacity: r.col, lineHeight: 1.1 }}>
        3 bits
        <div style={{ fontSize: 32, fontWeight: 600, color: C.muted }}>{es ? 'cortando por columnas' : 'cut by columns'}</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 610, textAlign: 'center', fontSize: 44, fontWeight: 800, opacity: r.note, ...gradientText }}>
        {es ? 'pueden ser negativas · solo la suma es una cuenta' : 'they can be negative · only the sum is a count'}
      </div>
    </LandStage>
  );
};
