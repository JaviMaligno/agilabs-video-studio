import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { FANO_AT, FANO_STRAIGHT, LADDER, cancelPair, fanoParts, frameState, mul, type OctonionsProps } from './Octonions.state.ts';
import { LandStage } from './land.tsx';
import { gradientText } from './Stage.tsx';

export { frameState };
export type { OctonionsProps };

const AMBER = '#f59e0b';
const TEAL = '#2dd4bf';
const MONO = "ui-monospace, 'JetBrains Mono', monospace";
const SUB = ['', '₁', '₂', '₃', '₄', '₅', '₆', '₇'];
const el = (i: number) => (i === 0 ? '1' : `e${SUB[i]}`);
/** The cell lit as a row tie in the table: e₂ · e₁ = −e₄ (against the arrow). */
const TIE: [number, number] = [2, 1];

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
const STRAIGHT = FANO_STRAIGHT;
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
  const parts = fanoParts(draw);
  STRAIGHT.forEach((names, k) => {
    const [p, q, r] = names.map((n) => PT[n]);
    const [ep, eq, er] = names.map((n) => FANO_AT[n]);
    const on = lit(ep, er);
    const col = on ? AMBER : lineCol;
    const kk = parts[k];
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
  // The circle (e₂ → e₃ → e₅) draws with the straight lines, so it is never left half drawn.
  const kc = parts[6];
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

const MIXED = ['a₁a₂b₁b₂', 'a₁a₃b₁b₃', 'a₂a₄b₂b₄', 'a₃a₄b₃b₄'];
const FRIEND_PNG = ['ana', 'bea', 'carlos', 'diego'];
const TAGS = ['row', 'column', 'row', 'row', 'column', 'row'] as const;

const Mini: React.FC<{ i: number }> = ({ i }) => (
  <div style={{ width: 46, height: 46, borderRadius: 23, overflow: 'hidden', border: `3px solid ${C.accentText}`, background: C.card }}>
    <Img src={staticFile(`friends/friend-${FRIEND_PNG[i % 4]}.png`)} style={{ width: '112%', height: '112%', objectFit: 'cover', objectPosition: 'center 20%' }} />
  </div>
);

const Bridge: React.FC<{ s: ReturnType<typeof frameState>; es: boolean }> = ({ s, es }) => {
  const chipW = 160;
  const x0 = 90;
  const LIT = 5; // 101
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1600, textAlign: 'center', opacity: s.bits, fontSize: 46, fontWeight: 800, color: C.text, whiteSpace: 'nowrap' }}>
        {es ? '3 bits → 2 × 2 × 2 = ' : '3 bits → 2 × 2 × 2 = '}
        <span style={gradientText}>{es ? '8 valores' : '8 values'}</span>
      </div>
      {Array.from({ length: 8 }, (_, k) => {
        const on = k === LIT ? s.lit : 0;
        return (
          <div key={k} style={{ position: 'absolute', left: x0 + k * (chipW + 20), top: 100, width: chipW, opacity: s.values[k], transform: `translateY(${(1 - s.values[k]) * 14}px)` }}>
            <div style={{ height: 88, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontSize: 46, fontWeight: 800, color: on > 0.5 ? C.bg0 : C.text, background: on > 0.5 ? AMBER : alpha(C.card, 0.95), border: `3px solid ${on > 0.5 ? AMBER : alpha(C.accentText, 0.55)}` }}>
              {k.toString(2).padStart(3, '0')}
            </div>
            <div style={{ height: 40, marginTop: 8, textAlign: 'center', fontSize: 28, fontWeight: 700, color: AMBER, opacity: on }}>{es ? 'x y v: 1' : 'x and v: 1'}</div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 0, top: 290, width: 1600, textAlign: 'center', opacity: s.sum, fontFamily: MONO, fontSize: 40, fontWeight: 700, color: C.text, whiteSpace: 'nowrap' }}>
        [x = v] = Σ<span style={{ fontSize: 28, color: C.muted }}>{es ? ' 8 valores a ' : ' 8 values a '}</span>[x = a]·[v = a]
      </div>
      <div style={{ position: 'absolute', left: 0, top: 356, width: 1600, textAlign: 'center', opacity: s.lit, fontSize: 30, fontWeight: 600, color: C.muted }}>
        {es ? 'un término vale 1, los otros siete valen 0' : 'one term is 1, the other seven are 0'}
      </div>
      <div style={{ position: 'absolute', left: 0, top: 470, width: 1600, textAlign: 'center', opacity: s.product, transform: `translateY(${(1 - s.product) * 16}px)`, fontSize: 52, fontWeight: 800, color: C.text, whiteSpace: 'nowrap' }}>
        <span style={{ fontFamily: MONO, fontSize: 44 }}>[x = v] · [y = u]</span> = ({es ? 'suma de 8' : 'sum of 8'}) <span style={gradientText}>×</span> ({es ? 'suma de 8' : 'sum of 8'})
      </div>
    </>
  );
};

const Bill: React.FC<{ s: ReturnType<typeof frameState>; es: boolean }> = ({ s, es }) => {
  const gw = 200;
  const x0 = 110;
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1600, textAlign: 'center', opacity: s.identity, fontSize: 40, fontWeight: 800, color: C.text }}>
        {es ? 'media pieza ≠ media factura' : 'half a piece ≠ half the bill'}
      </div>
      {TAGS.map((tag, k) => {
        const row = tag === 'row';
        const cost = row ? s.cheap : s.full;
        const col = row ? TEAL : AMBER;
        return (
          <div key={k} style={{ position: 'absolute', left: x0 + k * (gw + 30), top: 66, width: gw, opacity: s.groups[k], transform: `translateY(${(1 - s.groups[k]) * 14}px)` }}>
            <div style={{ textAlign: 'center', fontSize: 26, fontWeight: 700, color: C.muted }}>{row ? (es ? 'fila' : 'row') : es ? 'columna' : 'column'}</div>
            <div style={{ marginTop: 6, height: 96, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, background: alpha(C.card, 0.95), border: `3px solid ${cost > 0.5 ? col : alpha(C.muted, 0.35)}` }}>
              {[0, 1, 2].map((j) => (
                <Mini key={j} i={k + j} />
              ))}
            </div>
            <div style={{ marginTop: 8, textAlign: 'center', fontSize: 32, fontWeight: 800, color: col, opacity: cost }}>{row ? '3 bits' : '6 bits'}</div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: x0, top: 298, fontSize: 30, fontWeight: 700, color: C.accentText, opacity: s.merge }}>{es ? 'filas fusionadas' : 'rows merged'}</div>
      <div style={{ position: 'absolute', right: 110, top: 298, fontSize: 30, fontWeight: 700, color: C.muted, opacity: s.books }}>{es ? '+1 +1 contabilidad' : '+1 +1 bookkeeping'}</div>
      <div style={{ position: 'absolute', left: x0, top: 520, opacity: s.twelve, fontSize: 40, fontWeight: 700, color: C.muted, whiteSpace: 'nowrap' }}>
        {es ? 'dos cruces: ' : 'two crossings: '}
        <span style={{ fontFamily: MONO }}>6 + 6 = 12</span> bits
      </div>
      <div style={{ position: 'absolute', left: x0, top: 380, opacity: s.eleven, transform: `translateY(${(1 - s.eleven) * 14}px)`, whiteSpace: 'nowrap' }}>
        <div style={{ fontSize: 48, fontWeight: 800, color: C.text }}>
          <span style={{ fontFamily: MONO }}>
            <span style={{ color: TEAL }}>3</span> + <span style={{ color: AMBER }}>6</span> + 1 + 1 = 11
          </span>{' '}
          bits
        </div>
        <div style={{ marginTop: 6, fontSize: 26, fontWeight: 600, color: C.muted }}>
          <span style={{ color: TEAL }}>{es ? 'pieza barata' : 'cheap piece'}</span> · <span style={{ color: AMBER }}>{es ? 'precio completo' : 'full price'}</span> · {es ? 'contabilidad' : 'bookkeeping'}
        </div>
      </div>
      <div style={{ position: 'absolute', left: 1080, top: 400, width: 420, textAlign: 'center', opacity: s.twelve, transform: `scale(${0.85 + 0.15 * s.twelve})`, fontSize: 130, fontWeight: 900, lineHeight: 1, ...gradientText }}>11/12</div>
    </>
  );
};

const Hurwitz: React.FC<{ s: ReturnType<typeof frameState>; es: boolean }> = ({ s, es }) => {
  const SIZES = [1, 2, 4, 8];
  const BITS = es ? ['0 bits', '1 bit', '2 bits', '3 bits'] : ['0 bits', '1 bit', '2 bits', '3 bits'];
  return (
    <>
      <DateChip text="1898 · Hurwitz" on={s.hurwitz} style={{ left: 690, top: 0 }} />
      {SIZES.map((n, k) => {
        const eight = k === 3;
        const lit = eight ? s.save : 0;
        return (
          <div key={n} style={{ position: 'absolute', left: 120 + k * 360, top: 90, width: 280, opacity: s.boxes[k], transform: `translateY(${(1 - s.boxes[k]) * 16}px)` }}>
            <div style={{ height: 230, borderRadius: 28, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: alpha(C.card, 0.95), border: `${lit > 0.5 ? 6 : 3}px solid ${lit > 0.5 ? AMBER : alpha(C.accentText, 0.55)}`, boxShadow: lit > 0.5 ? `0 0 36px ${alpha(AMBER, 0.35)}` : 'none' }}>
              <div style={{ fontSize: 110, fontWeight: 900, lineHeight: 1, color: lit > 0.5 ? AMBER : C.text }}>{n}</div>
              <div style={{ fontSize: 30, fontWeight: 600, color: C.muted }}>{n === 1 ? (es ? 'cuadrado' : 'square') : es ? 'cuadrados' : 'squares'}</div>
            </div>
            <div style={{ marginTop: 14, textAlign: 'center', fontSize: 36, fontWeight: 800, color: eight && s.three > 0.5 ? AMBER : C.accentText, transform: `scale(${eight ? 1 + 0.18 * s.three : 1})` }}>{BITS[k]}</div>
            {k === 1 || k === 2 ? (
              <div style={{ marginTop: 12, textAlign: 'center', fontSize: 34, fontWeight: 700, color: C.muted, opacity: s.none }}>{es ? 'sin ahorro' : 'no saving'}</div>
            ) : null}
            {eight ? (
              <div style={{ marginTop: 12, textAlign: 'center', fontSize: 40, fontWeight: 900, color: AMBER, opacity: s.save }}>
                {es ? 'factura × 11/12' : 'bill × 11/12'}
              </div>
            ) : null}
            {eight ? (
              <div style={{ marginTop: 10, textAlign: 'center', fontSize: 30, fontWeight: 700, color: C.text, opacity: s.three }}>{es ? '8 valores = 3 bits' : '8 values = 3 bits'}</div>
            ) : null}
          </div>
        );
      })}
    </>
  );
};

const Table: React.FC<{ s: ReturnType<typeof frameState>; es: boolean }> = ({ s, es }) => {
  const cell = 62;
  const x0 = 60;
  const y0 = 70;
  return (
    <>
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
          const tie = a === TIE[0] && b === TIE[1] ? s.tie : 0;
          return (
            <g key={k} opacity={s.tableRows[a] * (1 - 0.55 * s.tie * (1 - tie))}>
              {tie > 0 ? <rect x={x0 + cell * (b + 1) - 4} y={y0 + cell * (a + 1) - 4} width={cell + 8} height={cell + 8} rx={12} fill="none" stroke={C.text} strokeWidth={5} opacity={tie} /> : null}
              <rect x={x0 + cell * (b + 1) + 2} y={y0 + cell * (a + 1) + 2} width={cell - 4} height={cell - 4} rx={8} fill={neg ? alpha(AMBER, 0.08 + 0.3 * glow) : alpha(TEAL, 0.07)} stroke={neg ? alpha(AMBER, 0.3 + 0.7 * glow) : alpha(TEAL, 0.25)} strokeWidth={2} />
              <text x={x0 + cell * (b + 1.5)} y={y0 + cell * (a + 1.62)} textAnchor="middle" fontSize={24} fontWeight={700} fill={neg ? (glow > 0.5 ? AMBER : C.text) : C.text} fontFamily={MONO}>
                {(neg ? '−' : '') + el(c)}
              </text>
            </g>
          );
        })}
      </svg>
      <div style={{ position: 'absolute', left: 720, top: 120, width: 840, opacity: s.key, transform: `translateY(${(1 - s.key) * 16}px)`, fontSize: 54, fontWeight: 800, lineHeight: 1.2, color: C.text }}>
        {es ? 'Los signos de Degen (1818)' : "Degen's signs (1818)"}
        <div>
          = <span style={gradientText}>{es ? 'esta tabla' : 'this table'}</span>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 720, top: 545, width: 860, opacity: s.tie, fontSize: 36, fontWeight: 700, color: C.text, lineHeight: 1.3 }}>
        {es ? 'fila con ' : 'a row with '}
        <span style={{ fontFamily: MONO, color: C.accentText }}>{el(TIE[0])}</span>
        {es ? ' y ' : ' and '}
        <span style={{ fontFamily: MONO, color: C.accentText }}>{el(TIE[1])}</span>
        {es ? ' → lazo = ' : ' → its tie = '}
        <span style={{ fontFamily: MONO, color: AMBER, fontWeight: 900 }}>{mul(TIE[0], TIE[1])[0] < 0 ? '−1' : '+1'}</span>
      </div>
      <div style={{ position: 'absolute', left: 720, top: 340, width: 840, opacity: s.quote, fontSize: 38, fontWeight: 600, color: C.muted, lineHeight: 1.35 }}>
        {es ? '“la tabla de signos de la multiplicación de los octoniones”' : '“the table of signs of the multiplication of the octonions”'}
        <div style={{ fontSize: 30, marginTop: 8, color: alpha(C.muted, 0.8) }}>{es ? '— el artículo de Anthropic' : "— Anthropic's paper"}</div>
      </div>
    </>
  );
};

/** Degen, Graves, Hurwitz: the eight-square identity, the octonions' rulebook, and their table. */
export const Octonions: React.FC<AnimProps & OctonionsProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const es = p.lang === 'es';
  if (s.mode === 'table' || s.mode === 'bridge' || s.mode === 'bill' || s.mode === 'hurwitz') {
    return (
      <LandStage vertical={p.vertical}>
        {s.mode === 'table' ? <Table s={s} es={es} /> : s.mode === 'bridge' ? <Bridge s={s} es={es} /> : s.mode === 'bill' ? <Bill s={s} es={es} /> : <Hurwitz s={s} es={es} />}
      </LandStage>
    );
  }
  return (
    <LandStage vertical={p.vertical}>
      {/* Degen's identity across the top. */}
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1600, textAlign: 'center', opacity: s.identity, fontSize: 44, fontWeight: 700, color: C.text, fontFamily: MONO, whiteSpace: 'nowrap' }}>
        (a₁² + … + a₈²) · (b₁² + … + b₈²) = c₁² + … + c₈²
      </div>
      <DateChip text="1818 · Degen" on={s.dates[0]} style={{ left: 640, top: 66 }} />
      <div style={{ position: 'absolute', left: 900, top: 72, width: 680, textAlign: 'center', opacity: s.pairs, fontSize: 32, fontWeight: 700, color: C.accentText, whiteSpace: 'nowrap' }}>
        {es ? 'Claude: la versión para parejas' : "Claude: its version for pairs"}
      </div>
      {/* Mixed terms: +/− pairs that slide together and cancel. */}
      {MIXED.map((term, k) => {
        // The pair slides together and is gone (still apart) before its "0" fades in: no glyph soup.
        const pc = cancelPair(s.cancel[k]);
        const o = s.mixed[k] * pc.terms;
        const dx = 160 * pc.slide;
        return (
          <React.Fragment key={term}>
            <div style={{ position: 'absolute', left: 330 + dx, top: 170 + k * 100, width: 340, textAlign: 'center', opacity: o, fontFamily: MONO, fontSize: 40, fontWeight: 700, color: TEAL }}>+ 2{term}</div>
            <div style={{ position: 'absolute', left: 930 - dx, top: 170 + k * 100, width: 340, textAlign: 'center', opacity: o, fontFamily: MONO, fontSize: 40, fontWeight: 700, color: AMBER }}>− 2{term}</div>
            <div style={{ position: 'absolute', left: 700, top: 166 + k * 100, width: 200, textAlign: 'center', opacity: Math.min(s.mixed[k], pc.zero) * (1 - s.twoSq) * (1 - s.rows[0]), fontFamily: MONO, fontSize: 46, fontWeight: 900, color: C.text }}>0</div>
          </React.Fragment>
        );
      })}
      <div style={{ position: 'absolute', left: 0, top: 590, width: 1600, textAlign: 'center', opacity: s.rulebook, fontSize: 40, fontWeight: 800, color: C.accentText }}>
        {es ? 'hace falta un reglamento de signos' : 'it takes a rulebook of signs'}
      </div>
      {/* The two-square identity, in the right half until the octonions arrive. */}
      <div style={{ position: 'absolute', left: 880, top: 130, width: 700, textAlign: 'center', opacity: s.twoSq, whiteSpace: 'nowrap' }}>
        <div style={{ fontSize: 30, fontWeight: 700, color: C.muted }}>{es ? 'dos cuadrados' : 'two squares'}</div>
        <div style={{ marginTop: 10, fontFamily: MONO, fontSize: 40, fontWeight: 700, color: C.text }}>(a² + b²)(c² + d²)</div>
        <div style={{ marginTop: 10, fontFamily: MONO, fontSize: 40, fontWeight: 700, color: C.text }}>
          = (ac <Rule text="−" minus={s.twoMinus} /> bd)² + (ad + bc)²
        </div>
      </div>
      {/* The ladder of number systems. */}
      {LADDER.map((r, i) => {
        const on = s.rows[i];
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
                color: eight ? C.bg0 : C.accentText,
                background: eight ? AMBER : 'transparent',
                border: `5px solid ${eight ? AMBER : C.accentText}`,
              }}
            >
              {r.n}
            </div>
            <div style={{ width: 300, fontSize: 38, fontWeight: 700, color: C.text }}>{es ? r.es : r.en}</div>
            <div style={{ fontSize: 40, fontWeight: 700, color: C.text, fontFamily: MONO, whiteSpace: 'pre' }}>
              <Rule text={r.rule} minus={i === 1 ? s.minusC : i === 2 ? s.minus : 0} />
            </div>
          </div>
        );
      })}
      <DateChip text="1843 · Graves" on={s.dates[1]} style={{ left: 140, top: 600 }} />
      <Fano draw={s.fano} line={s.line} run={s.run} />
      <div style={{ position: 'absolute', left: 900, top: 62, width: 680, textAlign: 'center', opacity: s.eq, fontSize: 40, fontWeight: 700, color: C.text, fontFamily: MONO, whiteSpace: 'nowrap' }}>
        e₁·e₂ = e₄ <span style={{ opacity: s.eqNeg }}><span style={{ color: C.muted }}>·</span> e₂·e₁ = <span style={{ color: AMBER }}>−</span>e₄</span>
      </div>
    </LandStage>
  );
};
