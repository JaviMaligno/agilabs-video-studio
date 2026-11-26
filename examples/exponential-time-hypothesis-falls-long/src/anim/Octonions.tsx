import React from 'react';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { FANO_AT, LADDER, frameState, mul, type OctonionsProps } from './Octonions.state.ts';
import { LandStage } from './land.tsx';
import { gradientText } from './Stage.tsx';

export { frameState };
export type { OctonionsProps };

const AMBER = '#f59e0b';
const TEAL = '#2dd4bf';
const MONO = "ui-monospace, 'JetBrains Mono', monospace";
const SUB = ['', '₁', '₂', '₃', '₄', '₅', '₆', '₇'];
const el = (i: number) => (i === 0 ? '1' : `e${SUB[i]}`);

// Fano plane on the right half of the board.
const T = { x: 1240, y: 172 };
const BL = { x: 960, y: 648 };
const BR = { x: 1520, y: 648 };
const O = { x: (T.x + BL.x + BR.x) / 3, y: (T.y + BL.y + BR.y) / 3 };
const mid = (a: { x: number; y: number }, b: { x: number; y: number }) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const PT: Record<keyof typeof FANO_AT, { x: number; y: number }> = { T, BL, BR, ML: mid(T, BL), MR: mid(T, BR), MB: mid(BL, BR), O };
const R_IN = Math.hypot(PT.ML.x - O.x, PT.ML.y - O.y);
const posOf = (e: number) => PT[(Object.keys(FANO_AT) as (keyof typeof FANO_AT)[]).find((k) => FANO_AT[k] === e)!];
// The six straight lines, as points in drawing order; the seventh line is the circle (2, 3, 5).
const STRAIGHT: (keyof typeof FANO_AT)[][] = [
  ['T', 'ML', 'BL'],
  ['T', 'MR', 'BR'],
  ['BL', 'MB', 'BR'],
  ['T', 'O', 'MB'],
  ['BL', 'O', 'MR'],
  ['BR', 'O', 'ML'],
];
/** True when a → b is the arrow's direction (a, b consecutive in a cyclic triple). */
const forward = (a: number, b: number) => mul(a, b)[0] === 1;

const Arrow: React.FC<{ x: number; y: number; dx: number; dy: number; color: string; size?: number }> = ({ x, y, dx, dy, color, size = 18 }) => {
  const n = Math.hypot(dx, dy) || 1;
  const ux = dx / n;
  const uy = dy / n;
  const pts = [
    [x + ux * size, y + uy * size],
    [x - ux * size * 0.6 - uy * size * 0.7, y - uy * size * 0.6 + ux * size * 0.7],
    [x - ux * size * 0.6 + uy * size * 0.7, y - uy * size * 0.6 - ux * size * 0.7],
  ];
  return <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={color} />;
};

const Fano: React.FC<{ draw: number; line: number; run: number }> = ({ draw, line, run }) => {
  const lineCol = alpha(C.accentText, 0.75);
  const lit = (a: number, b: number) => line > 0.05 && [1, 2, 4].includes(a) && [1, 2, 4].includes(b);
  const segs: React.ReactNode[] = [];
  STRAIGHT.forEach((names, k) => {
    const [p, q, r] = names.map((n) => PT[n]);
    const [ep, eq, er] = names.map((n) => FANO_AT[n]);
    const on = lit(ep, er);
    const col = on ? AMBER : lineCol;
    const kk = Math.min(1, Math.max(0, draw * 7 - k));
    segs.push(<line key={`l${k}`} x1={p.x} y1={p.y} x2={p.x + (r.x - p.x) * kk} y2={p.y + (r.y - p.y) * kk} stroke={col} strokeWidth={on ? 8 : 4} />);
    if (kk >= 1) {
      // One arrowhead per segment, pointing the way of the cyclic triple.
      for (const [a, b, ea, eb] of [
        [p, q, ep, eq],
        [q, r, eq, er],
      ] as const) {
        const m = mid(a, b);
        const f = forward(ea, eb);
        segs.push(<Arrow key={`a${k}${ea}`} x={m.x} y={m.y} dx={(b.x - a.x) * (f ? 1 : -1)} dy={(b.y - a.y) * (f ? 1 : -1)} color={col} />);
      }
    }
  });
  const kc = Math.min(1, Math.max(0, draw * 7 - 6));
  const circ = 2 * Math.PI * R_IN;
  // The circle carries 2 → 3 → 5, which runs the way of increasing screen angle (clockwise).
  const arcArrows = [-60, 60, 180].map((deg) => {
    const a = (deg * Math.PI) / 180;
    return <Arrow key={deg} x={O.x + R_IN * Math.cos(a)} y={O.y + R_IN * Math.sin(a)} dx={-Math.sin(a)} dy={Math.cos(a)} color={lineCol} />;
  });
  // The marker that runs e₁ → e₂ → e₄ along the lit line.
  const a1 = posOf(1);
  const a4 = posOf(4);
  const mk = { x: a1.x + (a4.x - a1.x) * run, y: a1.y + (a4.y - a1.y) * run };
  return (
    <svg width={1600} height={690} viewBox="0 0 1600 690" style={{ position: 'absolute', inset: 0 }}>
      {segs}
      <circle cx={O.x} cy={O.y} r={R_IN} fill="none" stroke={lineCol} strokeWidth={4} strokeDasharray={`${circ * kc} ${circ}`} transform={`rotate(-150 ${O.x} ${O.y})`} />
      {kc >= 1 ? arcArrows : null}
      {line > 0.05 && run > 0 && run < 1 ? <circle cx={mk.x} cy={mk.y} r={14} fill={AMBER} /> : null}
      {(Object.keys(FANO_AT) as (keyof typeof FANO_AT)[]).map((k, i) => {
        const q = PT[k];
        const e = FANO_AT[k];
        const on = line > 0.05 && [1, 2, 4].includes(e);
        const a = Math.min(1, Math.max(0, draw * 8 - i));
        return (
          <g key={k} opacity={a}>
            <circle cx={q.x} cy={q.y} r={36} fill={C.card} stroke={on ? AMBER : C.accentText} strokeWidth={on ? 7 : 5} />
            <text x={q.x} y={q.y + 13} textAnchor="middle" fontSize={34} fontWeight={800} fill={C.text} fontFamily={MONO}>
              {el(e)}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

/** The minus sign of a rule, glowing amber when `minus` is on. */
const Rule: React.FC<{ text: string; minus: number }> = ({ text, minus }) => {
  const parts = text.split('−');
  return (
    <span>
      {parts.map((p, i) => (
        <React.Fragment key={i}>
          {i > 0 ? <span style={{ color: minus > 0.5 ? AMBER : C.text, fontSize: minus > 0.5 ? '1.25em' : '1em', textShadow: minus > 0.5 ? `0 0 18px ${alpha(AMBER, 0.8)}` : 'none' }}>−</span> : null}
          {p}
        </React.Fragment>
      ))}
    </span>
  );
};

const DateChip: React.FC<{ text: string; on: number; style: React.CSSProperties }> = ({ text, on, style }) => (
  <div style={{ position: 'absolute', opacity: on, transform: `translateY(${(1 - on) * 12}px)`, padding: '6px 18px', borderRadius: 18, border: `2px solid ${alpha(C.accentText, 0.6)}`, color: C.accentText, fontSize: 30, fontWeight: 700, whiteSpace: 'nowrap', ...style }}>
    {text}
  </div>
);

/** Degen, Graves, Hurwitz: the eight-square identity, the octonions' rulebook, and their table. */
export const Octonions: React.FC<AnimProps & OctonionsProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const es = p.lang === 'es';
  if (s.mode === 'table') {
    const cell = 62;
    const x0 = 60;
    const y0 = 70;
    return (
      <LandStage vertical={p.vertical}>
        <div style={{ position: 'absolute', left: x0 - 80, top: 6, width: cell * 9 + 160, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 32, fontWeight: 700, color: C.muted, opacity: s.tableRows[0] }}>
          {es ? 'la tabla de multiplicar de los octoniones' : "the octonions' multiplication table"}
        </div>
        <svg width={1600} height={690} viewBox="0 0 1600 690" style={{ position: 'absolute', inset: 0 }}>
          {Array.from({ length: 8 }, (_, i) => (
            <g key={`h${i}`} opacity={s.tableRows[0]}>
              <text x={x0 + cell * (i + 1.5)} y={y0 + cell * 0.65} textAnchor="middle" fontSize={26} fontWeight={800} fill={C.accentText} fontFamily={MONO}>
                {el(i)}
              </text>
              <text x={x0 + cell * 0.5} y={y0 + cell * (i + 1.65)} textAnchor="middle" fontSize={26} fontWeight={800} fill={C.accentText} fontFamily={MONO}>
                {el(i)}
              </text>
            </g>
          ))}
          {Array.from({ length: 64 }, (_, k) => {
            const a = Math.floor(k / 8);
            const b = k % 8;
            const [sg, c] = mul(a, b);
            const neg = sg < 0;
            const glow = neg ? s.signs : 0;
            return (
              <g key={k} opacity={s.tableRows[a]}>
                <rect x={x0 + cell * (b + 1) + 2} y={y0 + cell * (a + 1) + 2} width={cell - 4} height={cell - 4} rx={8} fill={neg ? alpha(AMBER, 0.08 + 0.3 * glow) : alpha(TEAL, 0.07)} stroke={neg ? alpha(AMBER, 0.3 + 0.7 * glow) : alpha(TEAL, 0.25)} strokeWidth={2} />
                <text x={x0 + cell * (b + 1.5)} y={y0 + cell * (a + 1.62)} textAnchor="middle" fontSize={24} fontWeight={700} fill={neg ? (glow > 0.5 ? AMBER : C.text) : C.text} fontFamily={MONO}>
                  {(neg ? '−' : '') + el(c)}
                </text>
              </g>
            );
          })}
        </svg>
        <div style={{ position: 'absolute', left: 720, top: 150, width: 840, opacity: s.signs, fontSize: 40, fontWeight: 600, color: C.muted, lineHeight: 1.35 }}>
          {es ? '“la tabla de signos de la multiplicación de los octoniones”' : '“the table of signs of the multiplication of the octonions”'}
          <div style={{ fontSize: 30, marginTop: 8, color: alpha(C.muted, 0.8) }}>{es ? '— el artículo de Anthropic' : "— Anthropic's paper"}</div>
        </div>
        <div style={{ position: 'absolute', left: 720, top: 380, width: 840, opacity: s.key, transform: `translateY(${(1 - s.key) * 16}px)`, fontSize: 58, fontWeight: 800, lineHeight: 1.2, color: C.text }}>
          {es ? 'Lo que rompió la apuesta: ' : 'What broke the bet: '}
          <span style={gradientText}>{es ? 'esta tabla' : 'this table'}</span>
        </div>
      </LandStage>
    );
  }
  return (
    <LandStage vertical={p.vertical}>
      {/* Degen's identity across the top. */}
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1600, textAlign: 'center', opacity: s.identity, fontSize: 44, fontWeight: 700, color: C.text, fontFamily: MONO, whiteSpace: 'nowrap' }}>
        (a₁² + … + a₈²) · (b₁² + … + b₈²) = c₁² + … + c₈²
      </div>
      <DateChip text={es ? '1818 · Degen' : '1818 · Degen'} on={s.dates[0]} style={{ left: 640, top: 66 }} />
      {/* The ladder of number systems. */}
      {LADDER.map((r, i) => {
        const on = s.rows[i];
        const sz = s.sizes[i];
        const eight = i === 3;
        return (
          <div key={r.n} style={{ position: 'absolute', left: 20, top: 130 + i * 118, width: 840, height: 100, display: 'flex', alignItems: 'center', gap: 28, opacity: on, transform: `translateX(${(1 - on) * -30}px)` }}>
            <div
              style={{
                width: 92,
                height: 92,
                borderRadius: 46,
                flexShrink: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 52,
                fontWeight: 900,
                color: sz > 0.5 ? C.bg0 : C.accentText,
                background: sz > 0.5 ? (eight ? AMBER : C.accentText) : 'transparent',
                border: `5px solid ${eight && sz > 0.5 ? AMBER : C.accentText}`,
                transform: `scale(${1 + 0.15 * Math.sin(Math.PI * sz)})`,
              }}
            >
              {r.n}
            </div>
            <div style={{ width: 300, fontSize: 38, fontWeight: 700, color: C.text }}>{es ? r.es : r.en}</div>
            <div style={{ fontSize: 40, fontWeight: 700, color: C.text, fontFamily: MONO, whiteSpace: 'pre' }}>
              <Rule text={r.rule} minus={i === 1 || i === 2 ? s.minus : 0} />
            </div>
          </div>
        );
      })}
      <DateChip text="1843 · Graves" on={s.dates[1]} style={{ left: 680, top: 508 }} />
      <DateChip text="1898 · Hurwitz" on={s.dates[2]} style={{ left: 20, top: 622 }} />
      <div style={{ position: 'absolute', left: 290, top: 622, fontSize: 36, fontWeight: 800, color: AMBER, opacity: s.only8, whiteSpace: 'nowrap' }}>
        {es ? 'solo el 8 ahorra' : 'only 8 leaves a saving'}
      </div>
      <Fano draw={s.fano} line={s.line} run={s.run} />
      <div style={{ position: 'absolute', left: 900, top: 62, width: 680, textAlign: 'center', opacity: s.eq, fontSize: 40, fontWeight: 700, color: C.text, fontFamily: MONO, whiteSpace: 'nowrap' }}>
        e₁·e₂ = e₄ <span style={{ opacity: s.eqNeg }}><span style={{ color: C.muted }}>·</span> e₂·e₁ = <span style={{ color: AMBER }}>−</span>e₄</span>
      </div>
    </LandStage>
  );
};
