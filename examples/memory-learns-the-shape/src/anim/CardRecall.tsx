import React from 'react';
import { interpolate } from 'remotion';
import { C, GRADIENT, alpha } from '../brand.ts';
import { tx } from '../types.ts';
import type { AnimProps } from './types.ts';
import { frameState, type CardRecallProps } from './CardRecall.state.ts';
import { Stage } from './Stage.tsx';

export { frameState };
export type { CardRecallProps };

const card = (w: number): React.CSSProperties => ({
  width: w,
  background: C.card,
  border: `2px solid ${alpha(C.text, 0.12)}`,
  borderRadius: 28,
  padding: '34px 40px',
  boxShadow: `0 20px 60px ${alpha('#000000', 0.45)}`,
});

/** A study card that taught "53 days", and the three answers the memory gave: same unit, wrong number. */
export const CardRecall: React.FC<AnimProps & CardRecallProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const w = p.vertical ? 860 : 900;
  const unit = tx(p.unit, p.lang);
  return (
    <Stage vertical={p.vertical}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 56 }}>
        <div style={{ ...card(w), opacity: s.card, transform: `translateY(${interpolate(s.card, [0, 1], [40, 0])}px)` }}>
          <div style={{ fontSize: 44, fontWeight: 600, color: C.muted, lineHeight: 1.3 }}>{tx(p.question, p.lang)}</div>
          <div style={{ height: 4, background: GRADIENT, borderRadius: 2, margin: '26px 0' }} />
          <div style={{ fontSize: 110, fontWeight: 800, color: C.text, letterSpacing: '-0.02em' }}>
            {p.trained} <span style={{ fontSize: 70, color: C.accentText }}>{unit}</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 28 }}>
          {p.answers.map((a, i) => {
            const k = s.answers[i] ?? 0;
            return (
              <div
                key={i}
                style={{
                  ...card(p.vertical ? 260 : 280),
                  padding: '30px 20px',
                  textAlign: 'center',
                  opacity: k,
                  transform: `translateY(${interpolate(k, [0, 1], [-60, 0])}px) rotate(${(i - 1) * 3}deg)`,
                  borderColor: alpha('#f59e0b', 0.6),
                }}
              >
                <div style={{ fontSize: 96, fontWeight: 800, color: '#fbbf24', filter: `blur(${s.blur * 14}px)`, opacity: 1 - s.blur * 0.55 }}>{a}</div>
                <div style={{ fontSize: 52, fontWeight: 700, color: C.accentText }}>{unit}</div>
              </div>
            );
          })}
        </div>
      </div>
    </Stage>
  );
};
