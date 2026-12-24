import React from 'react';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { COLS, HELD, frameState, sheetCell, type StackProps } from './Stack.state.ts';
import { LandStage } from './land.tsx';
import { gradientText } from './Stage.tsx';

export { frameState };
export type { StackProps };

const AMBER = '#f59e0b';
const TEAL = '#2dd4bf';

// The pile on the left two thirds; labels in the right panel.
const FX = 280;
const FW = 720;
const FY = 596;
const FH = 80;
const CW = 116;
const GAP = 25;
const X0 = FX + (FW - (COLS * CW + (COLS - 1) * GAP)) / 2;
const SH = 20;
const ROW = 24;

const colX = (c: number) => X0 + c * (CW + GAP);

const Sheet: React.FC<{ x: number; y: number; k: number; p: number; dashed?: boolean; dim?: number }> = ({ x, y, k, p, dashed, dim = 0 }) => {
  if (p <= 0) return null;
  const rot = (((k * 37) % 7) - 3) * 0.5;
  const dy = -(1 - p) * 160;
  return (
    <g transform={`translate(${x}, ${y + dy}) rotate(${rot} ${CW / 2} ${SH / 2})`} opacity={Math.min(1, p * 2) * (1 - 0.45 * dim)}>
      <rect width={CW} height={SH} rx={3} fill={C.card} stroke={dashed ? AMBER : alpha(C.text, 0.55)} strokeWidth={2} strokeDasharray={dashed ? '6 5' : undefined} />
      <line x1={12} y1={7} x2={CW - 30} y2={7} stroke={alpha(C.muted, 0.6)} strokeWidth={2} />
      <line x1={12} y1={13} x2={CW - 50} y2={13} stroke={alpha(C.muted, 0.45)} strokeWidth={2} />
    </g>
  );
};

/** Papers piled on the bet: built up, weighed by Ryan Williams, and left hanging when it fell. */
export const Stack: React.FC<AnimProps & StackProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const es = p.lang === 'es';
  const colShift = (c: number) => {
    if (s.mode !== 'shelf') return { dy: 0, rot: 0, dim: 0, dashed: false };
    const held = HELD.includes(c);
    // Everything sinks as the block leaves; the supports lift the outer columns back up.
    const sag = 34 * s.sag * (held ? 1 - s.supports : 1);
    const dy = sag + (held ? 0 : 46 * s.hang);
    const rot = held ? 0 : (c - 2 || 0.6) * 3 * s.hang;
    return { dy, rot, dim: held ? 0 : s.hang, dashed: !held && s.hang > 0.5 };
  };
  const sheets: React.ReactNode[] = [];
  s.sheets.forEach((pp, k) => {
    const { col, row } = sheetCell(k);
    const sh = colShift(col);
    const cx = colX(col) + CW / 2;
    sheets.push(
      <g key={k} transform={`rotate(${sh.rot} ${cx} ${FY})`}>
        <Sheet x={colX(col)} y={FY - (row + 1) * ROW + sh.dy} k={k} p={pp} dashed={sh.dashed} dim={sh.dim} />
      </g>,
    );
  });
  const supportH = FH * s.supports;
  return (
    <LandStage vertical={p.vertical}>
      <svg width={1600} height={690} viewBox="0 0 1600 690" style={{ position: 'absolute', inset: 0 }}>
        {sheets}
        {/* The foundation: the bet. In the shelf scene it slides out from under the pile. */}
        <g opacity={s.foundation} transform={`translate(0, ${s.pull * 90})`}>
          <rect x={FX} y={FY} width={FW} height={FH} rx={14} fill={alpha(C.accentText, 0.16)} stroke={C.accentText} strokeWidth={4} />
          <text x={FX + FW / 2} y={FY + 52} textAnchor="middle" fontSize={34} fontWeight={800} fill={C.text}>
            {es ? 'la apuesta · ETH, 1999' : 'the bet · ETH, 1999'}
          </text>
        </g>
        {/* Other grounds: two supports under the outer columns. */}
        {s.mode === 'shelf'
          ? HELD.map((c) => (
              <rect key={c} x={colX(c) + 8} y={FY + FH - supportH} width={CW - 16} height={supportH} rx={8} fill={alpha(TEAL, 0.2)} stroke={TEAL} strokeWidth={4} opacity={s.supports > 0 ? 1 : 0} />
            ))
          : null}
      </svg>
      <div style={{ position: 'absolute', left: 1080, top: 40, width: 500, opacity: s.count }}>
        <div style={{ fontSize: 110, fontWeight: 900, lineHeight: 1, ...gradientText }}>800+</div>
        <div style={{ marginTop: 12, fontSize: 34, fontWeight: 600, color: C.muted, lineHeight: 1.3 }}>
          {s.mode === 'shelf'
            ? es
              ? 'artículos construidos sobre la apuesta'
              : 'papers built on the bet'
            : es
              ? 'artículos con un resultado que solo se demuestra suponiendo la apuesta'
              : 'papers with a result proved only by assuming the bet'}
        </div>
      </div>
      {s.mode === 'williams' ? (
        <div style={{ position: 'absolute', left: 1080, top: 330, width: 500 }}>
          <div style={{ opacity: s.name, fontSize: 38, fontWeight: 800, color: C.text }}>Ryan Williams, 2019</div>
          <div style={{ opacity: s.name, fontSize: 28, fontWeight: 600, color: C.muted, marginTop: 4 }}>{es ? 'la probabilidad de que fuera cierta' : 'the chance it was true'}</div>
          <div style={{ position: 'relative', marginTop: 22, width: 500, height: 56, borderRadius: 14, border: `3px solid ${alpha(C.muted, 0.6)}`, boxSizing: 'border-box', opacity: s.name }}>
            <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${70 * s.bar}%`, borderRadius: 11, background: alpha(TEAL, 0.75) }} />
            <div
              style={{
                position: 'absolute',
                top: -14,
                bottom: -14,
                left: `${70 + 20 * s.higher}%`,
                width: 0,
                borderLeft: `4px dashed ${AMBER}`,
                opacity: s.higher > 0 ? 1 : 0,
              }}
            />
          </div>
          <div style={{ position: 'relative', height: 50, marginTop: 10, fontSize: 32, fontWeight: 800, opacity: s.bar > 0.9 ? 1 : 0 }}>
            <span style={{ position: 'absolute', left: 0, color: TEAL }}>{es ? '70 %: cierta' : '70%: true'}</span>
            <span style={{ position: 'absolute', right: 0, color: C.muted }}>30%</span>
          </div>
          <div style={{ marginTop: 6, fontSize: 30, fontWeight: 700, color: AMBER, opacity: s.higher }}>{es ? 'la mayoría: más alto' : 'most of the field: higher'}</div>
        </div>
      ) : null}
      {s.mode === 'shelf' ? (
        <div style={{ position: 'absolute', left: 1080, top: 330, width: 500, fontSize: 34, fontWeight: 700, lineHeight: 1.3 }}>
          <div style={{ color: TEAL, opacity: s.supports }}>{es ? 'algunos: sobre otras bases' : 'some: on other grounds'}</div>
          <div style={{ color: AMBER, opacity: s.hang, marginTop: 26 }}>{es ? 'mucho: necesita una nueva razón para ser cierto' : 'much: needs a new reason to be true'}</div>
        </div>
      ) : null}
    </LandStage>
  );
};
