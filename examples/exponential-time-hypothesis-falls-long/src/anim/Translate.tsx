import React from 'react';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { PROBLEMS, frameState, type TranslateProps } from './Translate.state.ts';
import { LH, LW, LandStage } from './land.tsx';
import { gradientText } from './Stage.tsx';

export { frameState };
export type { TranslateProps };

const TEAL = '#2dd4bf';

/** Cook, 1971: four everyday problems translate into 3-SAT. */
export const Translate: React.FC<AnimProps & TranslateProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const es = p.lang === 'es';
  const cardY = (i: number) => 30 + i * 160;
  const TX = 1150;
  const TY = LH / 2 - 20;
  return (
    <LandStage vertical={p.vertical}>
      <svg width={LW} height={LH} viewBox={`0 0 ${LW} ${LH}`} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <marker id="tr-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0,0 L10,5 L0,10 z" fill={s.fast > 0.5 ? TEAL : C.accentText} />
          </marker>
        </defs>
        {PROBLEMS.map((_, i) => {
          const y0 = cardY(i) + 60;
          return (
            <path
              key={i}
              d={`M560,${y0} C760,${y0} 860,${TY} ${TX - 30},${TY}`}
              fill="none"
              stroke={s.fast > 0.5 ? TEAL : C.accentText}
              strokeWidth={s.fast > 0.5 ? 6 : 4}
              markerEnd="url(#tr-ar)"
              opacity={s.arrows[i]}
            />
          );
        })}
      </svg>
      {PROBLEMS.map((pr, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: 60,
            top: cardY(i),
            width: 500,
            height: 120,
            boxSizing: 'border-box',
            borderRadius: 22,
            background: alpha(C.card, 0.95),
            border: `3px solid ${alpha(s.fast > 0.5 ? TEAL : C.muted, s.fast > 0.5 ? 0.9 : 0.35)}`,
            display: 'flex',
            alignItems: 'center',
            paddingLeft: 36,
            fontSize: 46,
            fontWeight: 700,
            color: C.text,
            opacity: s.cards[i],
            transform: `translateX(${(1 - s.cards[i]) * -60}px)`,
          }}
        >
          {es ? pr.es : pr.en}
        </div>
      ))}
      <div style={{ position: 'absolute', left: TX - 40, top: TY - 80, width: 500, textAlign: 'center', whiteSpace: 'nowrap', opacity: s.target }}>
        <div style={{ fontSize: 130, fontWeight: 900, lineHeight: 1, ...gradientText }}>3-SAT</div>
        <div style={{ marginTop: 18, fontSize: 52, fontWeight: 800, color: TEAL, opacity: s.fast }}>{es ? 'rápido → todos rápidos' : 'fast → all fast'}</div>
      </div>
      <div style={{ position: 'absolute', left: 640, top: 0, fontSize: 34, fontWeight: 700, color: C.muted, opacity: s.arrows[0] }}>
        {es ? 'Cook, 1971: se traducen a…' : 'Cook, 1971: they translate into…'}
      </div>
    </LandStage>
  );
};
