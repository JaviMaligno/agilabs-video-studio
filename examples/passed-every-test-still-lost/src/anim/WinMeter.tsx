import React from 'react';
import { fontFamily } from '../theme.ts';
import { STAGE } from '../layout.ts';
import type { AnimProps } from './types.ts';
import { C, alpha } from './FiveByFive.palette.ts';
import { WIN_AXIS, WIN_FOOTNOTE, WIN_TITLE, frameState, winPos, type WinMeterProps, type WinMeterState } from './WinMeter.state.ts';

export { frameState };
export type { WinMeterProps };

/** Plot geometry, landscape frame pixels. */
const X0 = 360;
const X1 = 1560;
const xOf = (pos: number) => X0 + pos * (X1 - X0);
const ROW_Y = { correct: 360, missing: 540 } as const;
const AXIS_Y = 660;

const Plot: React.FC<{ s: WinMeterState }> = ({ s }) => {
  const correct = s.rows.find((r) => r.id === 'correct')!;
  const missing = s.rows.find((r) => r.id === 'missing')!;
  const gapY = AXIS_Y - 40;
  const xm = xOf(missing.pos);
  const xc = xOf(correct.pos);
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, fontFamily }}>
      <text x={960} y={200} textAnchor="middle" fontSize={54} fontWeight={800} fill={C.text} opacity={s.title}>
        {WIN_TITLE}
      </text>
      {/* Axis. */}
      <g opacity={s.axis}>
        <line x1={X0} y1={AXIS_Y} x2={X0 + (X1 - X0) * s.axis} y2={AXIS_Y} stroke={alpha(C.text, 0.7)} strokeWidth={4} />
        {WIN_AXIS.ticks.map((v) => (
          <g key={v}>
            <line x1={xOf(winPos(v))} y1={AXIS_Y} x2={xOf(winPos(v))} y2={AXIS_Y + 14} stroke={alpha(C.text, 0.7)} strokeWidth={4} />
            <line x1={xOf(winPos(v))} y1={250} x2={xOf(winPos(v))} y2={AXIS_Y} stroke={alpha(C.muted, 0.1)} strokeWidth={2} />
            <text x={xOf(winPos(v))} y={AXIS_Y + 52} textAnchor="middle" fontSize={32} fontWeight={600} fill={C.muted}>
              {v.toFixed(2)}
            </text>
          </g>
        ))}
      </g>
      {/* Rows: a dot each, the value exactly as written, never interpolated. */}
      {[correct, missing].map((r) => {
        const y = ROW_Y[r.id];
        const x = xOf(r.pos);
        const dot = r.id === 'correct' ? C.accent : C.rose;
        const col = r.id === 'correct' ? C.accentText : C.roseText;
        return (
          <g key={r.id} opacity={r.appear}>
            <line x1={x} y1={y + 30} x2={x} y2={AXIS_Y} stroke={alpha(col, 0.35)} strokeWidth={3} strokeDasharray="8 8" />
            <circle cx={x} cy={y} r={26 * (0.4 + 0.6 * r.pop)} fill={dot} stroke={C.text} strokeWidth={5} />
            <text x={x} y={y - 52} textAnchor="middle" fontSize={44} fontWeight={700} fill={C.text}>
              {r.label}{' '}
              <tspan fontSize={60} fontWeight={800} fill={col} style={{ fontVariantNumeric: 'tabular-nums' }}>
                {r.text}
              </tspan>
            </text>
          </g>
        );
      })}
      {/* The gap. */}
      {s.gap.draw > 0 && (
        <g stroke={C.roseText} strokeWidth={5} opacity={0.9}>
          <line x1={xm} y1={gapY} x2={xm + (xc - xm) * s.gap.draw} y2={gapY} />
          <line x1={xm} y1={gapY - 16} x2={xm} y2={gapY + 16} />
          {s.gap.draw >= 1 && <line x1={xc} y1={gapY - 16} x2={xc} y2={gapY + 16} />}
        </g>
      )}
      <text x={960} y={790} textAnchor="middle" fontSize={32} fontWeight={500} fill={C.muted} opacity={s.footnote}>
        {WIN_FOOTNOTE}
      </text>
    </svg>
  );
};

/** Row 30: games won, correct rulebook vs the one missing the rare rule. Landscape layout. */
export const WinMeter: React.FC<AnimProps & WinMeterProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  if (!p.vertical) return <Plot s={s} />;
  const st = STAGE.vertical;
  const k = st.w / 1920;
  return (
    <div style={{ position: 'absolute', left: st.side, top: st.top + (st.h - 1080 * k) / 2, width: 1920, height: 1080, transform: `scale(${k})`, transformOrigin: '0 0' }}>
      <Plot s={s} />
    </div>
  );
};
