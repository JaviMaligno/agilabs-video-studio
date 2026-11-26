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

/** The 3-bit strings each corner holds (x = v and y = u, so the checks pass). x ⊕ y = 110. */
const BITS: Record<string, string> = { x: '101', y: '011', u: '011', v: '101' };

/** A string of bits travelling along a cord, as a small pill. */
const Packet: React.FC<{ x: number; y: number; text: string; color: string; on: number }> = ({ x, y, text, color, on }) =>
  on <= 0 ? null : (
    <g opacity={on}>
      <rect x={x - 62} y={y - 26} width={124} height={52} rx={26} fill={C.bg0} stroke={color} strokeWidth={4} />
      <text x={x} y={y + 12} textAnchor="middle" fontSize={34} fontWeight={800} fill={color} fontFamily={MONO}>
        {text}
      </text>
    </g>
  );

const along = (a: Corner, b: Corner, k: number) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });
const blip = (k: number) => (k > 0 && k < 1 ? Math.min(1, k * 6, (1 - k) * 6) : 0);

const YESNO: Record<string, string[]> = { x: ['yes', 'no', 'yes'], y: ['no', 'yes', 'yes'], u: ['no', 'yes', 'yes'], v: ['yes', 'no', 'yes'] };

/** Each corner's shared friends: yes/no chips (above the top corners, below the bottom ones) that
 *  turn into the corner's bit string beside it. */
const Strings: React.FC<{ P: Corner[]; on: number; yesno: number; morph: number }> = ({ P, on, yesno, morph }) => (
  <g>
    {P.map((q) => {
      const top = q.l === 'x' || q.l === 'y';
      const left = q.l === 'x' || q.l === 'u';
      return (
        <g key={q.l}>
          <g opacity={yesno * (1 - morph)}>
            {YESNO[q.l].map((w, k) => (
              <g key={k}>
                <rect x={q.x - 87 + k * 60} y={q.y + (top ? -92 : 50)} width={54} height={36} rx={18} fill={C.bg0} stroke={w === 'yes' ? '#34d399' : '#f87171'} strokeWidth={3} />
                <text x={q.x - 60 + k * 60} y={q.y + (top ? -67 : 75)} textAnchor="middle" fontSize={20} fontWeight={800} fill={w === 'yes' ? '#34d399' : '#f87171'}>
                  {w}
                </text>
              </g>
            ))}
          </g>
          <text x={q.x + (left ? -48 : 48)} y={q.y + 11} textAnchor={left ? 'end' : 'start'} opacity={on} fontSize={32} fontWeight={700} fill={C.muted} fontFamily={MONO}>
            {BITS[q.l]}
          </text>
        </g>
      );
    })}
  </g>
);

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
  const h = 140;
  const P1 = corners(260, 330, h);
  const P2 = corners(800, 330, h);
  const P3 = corners(1340, 330, h);
  const panel2 = r.split;
  return (
    <LandStage vertical={p.vertical} opacity={r.appear}>
      <svg width={LW} height={LH} viewBox={`0 0 ${LW} ${LH}`} style={{ position: 'absolute', inset: 0 }}>
        {/* Panel 1: the crossing, two diagonal checks x = v and y = u. */}
        <line x1={P1[0].x} y1={P1[0].y} x2={P1[3].x} y2={P1[3].y} stroke={r.cut > 0.5 ? AMBER : C.text} strokeWidth={7} />
        <line x1={P1[1].x} y1={P1[1].y} x2={P1[2].x} y2={P1[2].y} stroke={r.cut > 0.5 ? AMBER : C.text} strokeWidth={7} />
        <line x1={70} y1={330} x2={450} y2={330} stroke={C.text} strokeWidth={4} strokeDasharray="18 12" opacity={r.cut} />
        <Nodes P={P1} />
        <Strings P={P1} on={r.strings * (1 - panel2)} yesno={r.yesno * (1 - panel2)} morph={r.morph} />
        <Packet {...along(P1[0], P1[3], r.px)} text="101" color={AMBER} on={blip(r.px)} />
        <Packet {...along(P1[1], P1[2], r.py)} text="011" color={AMBER} on={blip(r.py)} />
        <g opacity={panel2}>
          <text x={530} y={350} textAnchor="middle" fontSize={64} fill={C.muted}>=</text>
          <text x={1070} y={352} textAnchor="middle" fontSize={72} fontWeight={900} fill={r.plus > 0.5 ? C.accent2 : C.muted}>+</text>
          {/* Panel 2: row choice, links along the rows. */}
          <line x1={P2[0].x} y1={P2[0].y} x2={P2[1].x} y2={P2[1].y} stroke={TEAL} strokeWidth={4 + 5 * r.row} />
          <line x1={P2[2].x} y1={P2[2].y} x2={P2[3].x} y2={P2[3].y} stroke={TEAL} strokeWidth={4 + 5 * r.row} />
          <line x1={610} y1={330} x2={990} y2={330} stroke={C.text} strokeWidth={4} strokeDasharray="18 12" opacity={r.row} />
          <Nodes P={P2} />
          <Packet x={800} y={P2[0].y + (P2[2].y - P2[0].y) * r.prow} text="110" color={TEAL} on={blip(r.prow)} />
          {/* Panel 3: column choice, links along the columns. */}
          <line x1={P3[0].x} y1={P3[0].y} x2={P3[2].x} y2={P3[2].y} stroke={AMBER} strokeWidth={4 + 5 * r.col} />
          <line x1={P3[1].x} y1={P3[1].y} x2={P3[3].x} y2={P3[3].y} stroke={AMBER} strokeWidth={4 + 5 * r.col} />
          <line x1={1340} y1={150} x2={1340} y2={510} stroke={C.text} strokeWidth={4} strokeDasharray="18 12" opacity={r.col} />
          <Nodes P={P3} />
          <Packet x={P3[0].x + (P3[1].x - P3[0].x) * r.pcol} y={330} text="110" color={AMBER} on={blip(r.pcol)} />
        </g>
      </svg>
      <div style={{ position: 'absolute', left: 60, width: 400, top: 14, textAlign: 'center', fontSize: 40, fontWeight: 700, color: C.text }}>{es ? '2 × el cruce' : '2 × crossing'}</div>
      <div style={{ position: 'absolute', left: 600, width: 400, top: 14, textAlign: 'center', fontSize: 40, fontWeight: 700, color: TEAL, opacity: panel2 }}>{es ? 'elección por filas' : 'row choice'}</div>
      <div style={{ position: 'absolute', left: 1140, width: 400, top: 14, textAlign: 'center', fontSize: 40, fontWeight: 700, color: AMBER, opacity: panel2 }}>{es ? 'elección por columnas' : 'column choice'}</div>
      <div style={{ position: 'absolute', left: 60, width: 400, top: 515, textAlign: 'center', fontSize: 54, fontWeight: 800, color: AMBER, opacity: r.bits }}>3 + 3 = 6 bits</div>
      <div style={{ position: 'absolute', left: 600, width: 400, top: 515, textAlign: 'center', fontSize: 54, fontWeight: 800, color: TEAL, opacity: r.row }}>3 bits</div>
      <div style={{ position: 'absolute', left: 1100, width: 480, top: 515, textAlign: 'center', fontSize: 54, fontWeight: 800, color: AMBER, opacity: r.col, lineHeight: 1.1 }}>
        3 bits
        <div style={{ fontSize: 32, fontWeight: 600, color: C.muted }}>{es ? 'cortando por columnas' : 'cut by columns'}</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 630, textAlign: 'center', fontSize: 44, fontWeight: 800, opacity: r.note, ...gradientText }}>
        {es ? 'pueden ser negativas · solo la suma es una cuenta' : 'they can be negative · only the sum is a count'}
      </div>
    </LandStage>
  );
};
