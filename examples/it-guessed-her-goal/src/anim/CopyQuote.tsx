// The closing advice card (row 11): see CopyQuote.state.ts.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, alpha } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import type { AnimProps } from './types.ts';
import { frameState, type CopyQuoteProps } from './CopyQuote.state.ts';
import { fitInto, stageBox } from './canvas.ts';

export { frameState };
export type { CopyQuoteProps };

const cl = (x: number) => (Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0);
const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9']/g, '');

const Words: React.FC<{ text: string; on: { opacity: number }[]; emphasis?: string[] }> = ({ text, on, emphasis = [] }) => {
  const words = text.split(/\s+/).filter(Boolean);
  const em = new Set(emphasis.map(norm));
  return (
    <>
      {words.map((w, i) => {
        const o = cl(on[i]?.opacity ?? 0);
        const hot = em.has(norm(w));
        return (
          <React.Fragment key={i}>
            <span
              style={{
                opacity: o,
                display: 'inline-block',
                transform: `translateY(${(1 - o) * 14}px)`,
                color: hot ? C.warm : undefined,
                textDecoration: hot && o > 0.9 ? 'underline' : undefined,
                textDecorationColor: hot ? alpha(C.warm, 0.8) : undefined,
                textUnderlineOffset: 8,
                textDecorationThickness: 5,
              }}
            >
              {w}
            </span>{' '}
          </React.Fragment>
        );
      })}
    </>
  );
};

export const CopyQuote: React.FC<AnimProps & CopyQuoteProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const card = (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, fontFamily }}>
      <div style={{ position: 'absolute', left: 90, width: 900, top: 560, fontSize: 46, fontWeight: 700, color: C.muted }}>
        <Words text={p.lead} on={s.lead} />
      </div>
      <div
        style={{
          position: 'absolute',
          left: 72,
          width: 936,
          top: 680,
          minHeight: 440,
          boxSizing: 'border-box',
          padding: '48px 56px 120px',
          borderRadius: 36,
          background: C.card,
          border: `4px solid ${alpha(C.accentText, 0.35 + 0.65 * s.card)}`,
          boxShadow: `0 0 ${40 * s.copy}px ${alpha(C.accent, 0.35)}`,
          opacity: s.card,
          transform: `scale(${0.94 + 0.06 * s.card})`,
          fontSize: 64,
          lineHeight: 1.22,
          fontWeight: 800,
          color: C.text,
        }}
      >
        <Words text={`“${p.quote}”`} on={s.quote} emphasis={p.emphasis} />
        {s.copy > 0.001 && (
          <div
            style={{
              position: 'absolute',
              right: 36,
              bottom: 30,
              width: 72,
              height: 72,
              borderRadius: 18,
              background: s.tick > 0.5 ? alpha(C.ok, 0.25) : alpha(C.accent, 0.25),
              border: `3px solid ${s.tick > 0.5 ? C.ok : C.accentText}`,
              opacity: s.copy,
              transform: `scale(${0.6 + 0.4 * s.copy})`,
            }}
          >
            <svg width={72} height={72} viewBox="0 0 72 72">
              {s.tick > 0.5 ? (
                <path d="M 22 37 L 32 47 L 51 26" fill="none" stroke={C.ok} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - cl((s.tick - 0.5) * 2)} />
              ) : (
                <g fill="none" stroke={C.text} strokeWidth={4} strokeLinejoin="round">
                  <rect x={27} y={17} width={28} height={32} rx={6} />
                  <rect x={17} y={25} width={28} height={32} rx={6} fill={C.card} />
                </g>
              )}
            </svg>
          </div>
        )}
      </div>
    </div>
  );
  if (p.vertical) return <AbsoluteFill style={{ fontFamily }}>{card}</AbsoluteFill>;
  const src = stageBox(true);
  const f = fitInto(src, stageBox(false));
  return (
    <AbsoluteFill style={{ fontFamily }}>
      <div style={{ position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `translate(${f.x}px, ${f.y}px) scale(${f.scale}) translate(${-src.x}px, ${-src.y}px)` }}>{card}</div>
    </AbsoluteFill>
  );
};
