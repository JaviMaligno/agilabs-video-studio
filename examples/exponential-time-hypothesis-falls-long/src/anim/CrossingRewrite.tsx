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

/** The check of all four corners together (x xor y xor u xor v = 0), drawn in each piece: a small hub
 *  in the middle with dashed spokes to the corners. */
const FourCorner: React.FC<{ P: Corner[]; lit: number; es: boolean }> = ({ P, lit, es }) => {
  const cx = (P[0].x + P[3].x) / 2;
  const cy = (P[0].y + P[3].y) / 2;
  return (
    <g>
      {P.map((q) => (
        <line key={q.l} x1={cx} y1={cy} x2={q.x} y2={q.y} stroke={C.muted} strokeWidth={3} strokeDasharray="6 7" opacity={0.55 + 0.45 * lit} />
      ))}
      <rect x={cx - 13} y={cy - 13} width={26} height={26} transform={`rotate(45 ${cx} ${cy})`} fill={C.bg0} stroke={C.muted} strokeWidth={4} />
      <rect x={cx - 92} y={cy + 30} width={184} height={34} rx={10} fill={C.bg0} opacity={0.9} />
      <text x={cx} y={cy + 55} textAnchor="middle" fontSize={22} fontWeight={700} fill={C.muted}>
        {es ? 'chequeo de 4 esquinas' : '4-corner check'}
      </text>
    </g>
  );
};

type ShrinkState = { chip: number; levels: number[]; merge: number[]; arrows: number[]; bigger: number };

/** One level of the recursion: a 4x4 grid of big dots whose rows merge into bands. */
const LevelGrid: React.FC<{ cx: number; cy: number; gap: number; r: number; on: number; merge: number; label: string }> = ({ cx, cy, gap, r, on, merge, label }) => {
  const n = 4;
  const x = (i: number) => cx + (i - 1.5) * gap;
  const y = (j: number) => cy + (j - 1.5) * gap;
  return (
    <g opacity={on} transform={`translate(${(1 - on) * 30} 0)`}>
      {Array.from({ length: n }, (_, j) => (
        <rect key={`b${j}`} x={x(0) - r - 10} y={y(j) - r - 8} width={x(n - 1) - x(0) + 2 * r + 20} height={2 * r + 16} rx={r + 8} fill={alpha(TEAL, 0.12)} stroke={TEAL} strokeWidth={3} opacity={merge} />
      ))}
      {Array.from({ length: n * n }, (_, k) => (
        <circle key={k} cx={x(k % n)} cy={y(Math.floor(k / n))} r={r} fill={C.card} stroke={C.accentText} strokeWidth={Math.max(3, r / 4)} />
      ))}
      <text x={cx} y={cy + 1.5 * gap + r + 58} textAnchor="middle" fontSize={34} fontWeight={800} fill={C.text}>
        {label}
      </text>
    </g>
  );
};

/** "…does it all again, one level down, on the merged pieces, and again": three levels, each smaller. */
const Shrink: React.FC<{ s: ShrinkState; vertical: boolean; es: boolean }> = ({ s, vertical, es }) => {
  const L = [
    { cx: 300, gap: 88, r: 24 },
    { cx: 840, gap: 62, r: 17 },
    { cx: 1300, gap: 42, r: 12 },
  ];
  const cy = 330;
  const lvl = es ? 'nivel' : 'level';
  return (
    <LandStage vertical={vertical} opacity={1}>
      <svg width={LW} height={LH} viewBox={`0 0 ${LW} ${LH}`} style={{ position: 'absolute', inset: 0 }}>
        {L.map((g, i) => (
          <LevelGrid key={i} cx={g.cx} cy={cy} gap={g.gap} r={g.r} on={s.levels[i]} merge={s.merge[i]} label={`${lvl} ${i + 1}`} />
        ))}
        {[0, 1].map((i) => {
          const x1 = L[i].cx + 1.5 * L[i].gap + L[i].r + 30;
          const x2 = L[i + 1].cx - 1.5 * L[i + 1].gap - L[i + 1].r - 30;
          return (
            <g key={i} opacity={s.arrows[i]}>
              <line x1={x1} y1={cy} x2={x2 - 14} y2={cy} stroke={C.muted} strokeWidth={5} />
              <path d={`M ${x2} ${cy} l -22 -14 l 0 28 z`} fill={C.muted} />
              <text x={(x1 + x2) / 2} y={cy - 22} textAnchor="middle" fontSize={24} fontWeight={700} fill={C.muted}>
                {es ? 'fundir, reagrupar' : 'merge, regroup'}
              </text>
            </g>
          );
        })}
      </svg>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 18, display: 'flex', justifyContent: 'center', opacity: s.chip }}>
        <div style={{ padding: '10px 30px', borderRadius: 40, border: `3px solid ${C.accentText}`, background: C.bg0, fontSize: 38, fontWeight: 800, color: C.text }}>
          <span style={gradientText}>11/12</span> {es ? 'de los bits que cruzan' : 'of the crossing bits'}
        </div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 600, textAlign: 'center', fontSize: 40, fontWeight: 800, color: AMBER, opacity: s.bigger }}>
        {es ? 'cada nivel necesita una cena mucho más grande' : 'each level needs a much bigger dinner'}
      </div>
    </LandStage>
  );
};

/** Claude's route: the grid, one rectangle, and the identity that splits its crossing in two. */
export const CrossingRewrite: React.FC<AnimProps & CrossingRewriteProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const es = p.lang === 'es';
  if (s.mode === 'grid') {
    const G = s.grid;
    const n = 4;
    const gx = (i: number) => 470 + i * 190;
    const gy = (j: number) => 60 + j * 190;
    const pts = Array.from({ length: n * n }, (_, k) => ({ i: k % n, j: Math.floor(k / n) }));
    // Every pair of big dots is linked: lines inside a row, inside a column, and diagonals.
    const pairs: { a: number; b: number; kind: 'row' | 'col' | 'diag' }[] = [];
    pts.forEach((p1, ka) =>
      pts.forEach((p2, kb) => {
        if (kb <= ka) return;
        pairs.push({ a: ka, b: kb, kind: p1.j === p2.j ? 'row' : p1.i === p2.i ? 'col' : 'diag' });
      }),
    );
    // The zoomed line and its two ends.
    const A = { i: 0, j: 1 };
    const B = { i: 2, j: 2 };
    const isZoom = (q: { a: number; b: number }) => pts[q.a].i === A.i && pts[q.a].j === A.j && pts[q.b].i === B.i && pts[q.b].j === B.j;
    const R = { i: 1, j: 1 };
    const LEGEND = es
      ? ['punto grande = un grupo de condiciones', 'cada línea: dos copias que deben coincidir', 'filas fundidas: lo de dentro de una fila, gratis', 'columnas fundidas: lo de dentro de una columna, gratis', 'diagonal: nunca gratis']
      : ['big dot = a bundle of conditions', 'each line: two copies that must match', 'merge rows: lines inside a row are free', 'merge columns: lines inside a column are free', 'a diagonal is never free'];
    const COPY = ['yes', 'no', 'yes'];
    const chip = (x: number, y: number, w: string, k: number) => (
      <g key={k}>
        <rect x={x} y={y} width={54} height={34} rx={17} fill={C.bg0} stroke={w === 'yes' ? '#34d399' : '#f87171'} strokeWidth={3} />
        <text x={x + 27} y={y + 24} textAnchor="middle" fontSize={19} fontWeight={800} fill={w === 'yes' ? '#34d399' : '#f87171'}>
          {w}
        </text>
      </g>
    );
    return (
      <LandStage vertical={p.vertical} opacity={G.nodes}>
        <svg width={LW} height={LH} viewBox={`0 0 ${LW} ${LH}`} style={{ position: 'absolute', inset: 0 }}>
          {/* Merge bands: rows (horizontal) and columns (vertical). */}
          {Array.from({ length: n }, (_, j) => (
            <rect key={`rb${j}`} x={gx(0) - 50} y={gy(j) - 46} width={gx(n - 1) - gx(0) + 100} height={92} rx={46} fill={alpha(TEAL, 0.1)} stroke={TEAL} strokeWidth={3} opacity={G.rows} />
          ))}
          {Array.from({ length: n }, (_, i) => (
            <rect key={`cb${i}`} x={gx(i) - 46} y={gy(0) - 50} width={92} height={gy(n - 1) - gy(0) + 100} rx={46} fill={alpha(C.accentText, 0.1)} stroke={C.accentText} strokeWidth={3} opacity={G.cols} />
          ))}
          {pairs.map((q, k) => {
            const zoomed = isZoom(q);
            // Lines inside a merged band are free: they fade.
            const free = q.kind === 'row' ? G.rows : q.kind === 'col' ? G.cols : 0;
            const diag = q.kind === 'diag' ? G.diagonals : 0;
            const base = 0.32 * G.lines * (1 - 0.75 * G.zoom * (zoomed ? 0 : 1)) * (1 - 0.8 * free);
            const op = Math.max(base, zoomed ? G.zoom : 0, diag * 0.85);
            const color = zoomed && G.zoom > diag ? C.text : diag > 0.01 ? AMBER : C.accentText;
            return (
              <line
                key={k}
                x1={gx(pts[q.a].i)}
                y1={gy(pts[q.a].j)}
                x2={gx(pts[q.b].i)}
                y2={gy(pts[q.b].j)}
                stroke={color}
                strokeWidth={zoomed ? 3 + 4 * G.zoom : q.kind === 'diag' ? 3 + 1.5 * diag : 3}
                opacity={op}
              />
            );
          })}
          <rect x={gx(R.i) - 40} y={gy(R.j) - 40} width={190 + 80} height={190 + 80} rx={28} fill="none" stroke={C.text} strokeWidth={5} strokeDasharray="16 12" opacity={G.rect} />
          {pts.map((q, k) => (
            <circle key={k} cx={gx(q.i)} cy={gy(q.j)} r={26} fill={C.card} stroke={C.accentText} strokeWidth={6} />
          ))}
          {/* The zoomed line: each end's copy of the friends the two dots share. */}
          <g opacity={G.zoom}>
            {COPY.map((w, k) => chip(gx(A.i) - 220 + k * 58, gy(A.j) - 17, w, k))}
            {COPY.map((w, k) => chip(gx(B.i) - 87 + k * 58, gy(B.j) + 40, w, k))}
          </g>
        </svg>
        <div
          style={{
            position: 'absolute',
            // On the line, between the dots it passes (clear of all of them).
            left: 640,
            width: 240,
            top: 374,
            textAlign: 'center',
            fontSize: 32,
            fontWeight: 800,
            color: C.text,
            opacity: G.match,
          }}
        >
          <span style={{ background: C.bg0, padding: '4px 14px', borderRadius: 14 }}>{es ? 'deben coincidir' : 'must match'}</span>
        </div>
        <div style={{ position: 'absolute', left: 1130, top: 70, width: 450, display: 'flex', flexDirection: 'column', gap: 26 }}>
          {LEGEND.map((txt, k) => (
            <div
              key={k}
              style={{
                opacity: G.legend[k],
                transform: `translateX(${(1 - G.legend[k]) * 30}px)`,
                fontSize: 32,
                fontWeight: k === 4 ? 800 : 600,
                lineHeight: 1.25,
                color: k === 4 ? AMBER : k === 2 ? TEAL : k === 3 ? C.accentText : C.text,
              }}
            >
              {txt}
            </div>
          ))}
        </div>
      </LandStage>
    );
  }
  if (s.mode === 'shrink') return <Shrink s={s.shrink} vertical={p.vertical} es={es} />;
  const r = s.rect;
  const h = 140;
  const panel2 = r.split;
  // Until the pieces arrive the rectangle sits large in the middle; it slides left as they appear.
  const cx1 = 800 + (260 - 800) * panel2;
  const k1 = 1.45 - 0.45 * panel2;
  const P1 = corners(cx1, 330, h * k1);
  const P2 = corners(800, 330, h);
  const P3 = corners(1340, 330, h);
  const sides: [number, number][] = [[0, 1], [2, 3], [0, 2], [1, 3]];
  return (
    <LandStage vertical={p.vertical} opacity={r.appear}>
      <svg width={LW} height={LH} viewBox={`0 0 ${LW} ${LH}`} style={{ position: 'absolute', inset: 0 }}>
        {/* Panel 1: the rectangle (faint sides) and its two diagonal checks x = v and y = u. */}
        {sides.map(([a, b2]) => (
          <line key={`${a}${b2}`} x1={P1[a].x} y1={P1[a].y} x2={P1[b2].x} y2={P1[b2].y} stroke={C.muted} strokeWidth={3} strokeDasharray="10 9" opacity={0.6 * r.sides} />
        ))}
        <line x1={P1[0].x} y1={P1[0].y} x2={P1[3].x} y2={P1[3].y} stroke={r.cut > 0.5 ? AMBER : C.text} strokeWidth={7} />
        <line x1={P1[1].x} y1={P1[1].y} x2={P1[2].x} y2={P1[2].y} stroke={r.cut > 0.5 ? AMBER : C.text} strokeWidth={7} />
        <line x1={cx1 - 190 * k1} y1={330} x2={cx1 + 190 * k1} y2={330} stroke={C.text} strokeWidth={4} strokeDasharray="18 12" opacity={r.cut} />
        <Nodes P={P1} />
        <Strings P={P1} on={r.strings * (1 - panel2)} yesno={r.yesno * (1 - panel2)} morph={r.morph} />
        <Packet {...along(P1[0], P1[3], r.px)} text="101" color={AMBER} on={blip(r.px)} />
        <Packet {...along(P1[1], P1[2], r.py)} text="011" color={AMBER} on={blip(r.py)} />
        <g opacity={panel2}>
          <text x={530} y={350} textAnchor="middle" fontSize={64} fill={C.muted}>=</text>
          <text x={1070} y={352} textAnchor="middle" fontSize={72} fontWeight={900} fill={r.plus > 0.5 ? C.accent2 : C.muted}>+</text>
          {/* Panel 2: the row piece, ties of +-1 along the rows and the four-corner check. */}
          <FourCorner P={P2} lit={r.row} es={es} />
          <line x1={P2[0].x} y1={P2[0].y} x2={P2[1].x} y2={P2[1].y} stroke={TEAL} strokeWidth={4 + 5 * r.row} />
          <line x1={P2[2].x} y1={P2[2].y} x2={P2[3].x} y2={P2[3].y} stroke={TEAL} strokeWidth={4 + 5 * r.row} />
          <text x={800} y={P2[0].y - 18} textAnchor="middle" fontSize={30} fontWeight={800} fill={TEAL} fontFamily={MONO}>±1</text>
          <text x={800} y={P2[2].y - 16} textAnchor="middle" fontSize={30} fontWeight={800} fill={TEAL} fontFamily={MONO}>±1</text>
          <line x1={610} y1={330} x2={990} y2={330} stroke={C.text} strokeWidth={4} strokeDasharray="18 12" opacity={r.row} />
          <Nodes P={P2} />
          <Packet x={800} y={P2[0].y + (P2[2].y - P2[0].y) * r.prow} text="110" color={TEAL} on={blip(r.prow)} />
          {/* Panel 3: the column piece, ties along the columns and the same four-corner check. */}
          <line x1={P3[0].x} y1={P3[0].y} x2={P3[2].x} y2={P3[2].y} stroke={AMBER} strokeWidth={4 + 5 * r.col} />
          <line x1={P3[1].x} y1={P3[1].y} x2={P3[3].x} y2={P3[3].y} stroke={AMBER} strokeWidth={4 + 5 * r.col} />
          <text x={P3[0].x - 16} y={340} textAnchor="end" fontSize={30} fontWeight={800} fill={AMBER} fontFamily={MONO}>±1</text>
          <text x={P3[1].x + 16} y={340} textAnchor="start" fontSize={30} fontWeight={800} fill={AMBER} fontFamily={MONO}>±1</text>
          <line x1={1340} y1={150} x2={1340} y2={510} stroke={C.text} strokeWidth={4} strokeDasharray="18 12" opacity={r.col} />
          {/* Drawn after the column cut so its label sits on top of the cut line. */}
          <FourCorner P={P3} lit={r.col} es={es} />
          <Nodes P={P3} />
          <Packet x={P3[0].x + (P3[1].x - P3[0].x) * r.pcol} y={330} text="110" color={AMBER} on={blip(r.pcol)} />
        </g>
      </svg>
      {/* The titles read as one equation once the identity arrives: 2 x [x = v] x [y = u] = row piece + column piece. */}
      <div style={{ position: 'absolute', left: cx1 - 260, width: 520, top: 14, textAlign: 'center', fontSize: 40, fontWeight: 700, color: C.text, fontFamily: MONO, opacity: 1 - panel2 }}>
        <span style={{ opacity: r.xv }}>x = v</span>
        <span style={{ opacity: r.yu }}>{es ? ', y = u' : ' and y = u'}</span>
      </div>
      <div style={{ position: 'absolute', left: 20, width: 480, top: 14, textAlign: 'center', fontSize: 36, fontWeight: 800, color: C.text, fontFamily: MONO, opacity: panel2 }}>
        2 × [x = v] × [y = u]
        <div style={{ fontSize: 22, fontWeight: 600, color: C.muted, fontFamily: 'inherit', marginTop: 4 }}>{es ? '[ ] = 1 si coinciden, 0 si no' : '[ ] = 1 if they match, 0 if not'}</div>
      </div>
      <div style={{ position: 'absolute', left: 600, width: 400, top: 14, textAlign: 'center', fontSize: 40, fontWeight: 700, color: TEAL, opacity: panel2 }}>{es ? 'pieza de filas' : 'row piece'}</div>
      <div style={{ position: 'absolute', left: 1140, width: 400, top: 14, textAlign: 'center', fontSize: 40, fontWeight: 700, color: AMBER, opacity: panel2 }}>{es ? 'pieza de columnas' : 'column piece'}</div>
      <div style={{ position: 'absolute', left: cx1 - 200, width: 400, top: 515 + 85 * (1 - panel2), textAlign: 'center', fontSize: 54, fontWeight: 800, color: AMBER, opacity: r.bits }}>3 + 3 = 6 bits</div>
      <div style={{ position: 'absolute', left: 600, width: 400, top: 515, textAlign: 'center', fontSize: 54, fontWeight: 800, color: TEAL, opacity: r.rowBits }}>3 bits</div>
      <div style={{ position: 'absolute', left: 1100, width: 480, top: 515, textAlign: 'center', fontSize: 54, fontWeight: 800, color: AMBER, opacity: r.colBits, lineHeight: 1.1 }}>
        3 bits
        <div style={{ fontSize: 32, fontWeight: 600, color: C.muted }}>{es ? 'fundiendo columnas' : 'merging columns'}</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 630, textAlign: 'center', fontSize: 44, fontWeight: 800, opacity: r.note, ...gradientText }}>
        {es ? 'pueden ser negativas · solo la suma es una cuenta' : 'they can be negative · only the sum is a count'}
      </div>
    </LandStage>
  );
};
