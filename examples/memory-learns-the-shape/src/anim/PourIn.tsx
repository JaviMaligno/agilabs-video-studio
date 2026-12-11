import React from 'react';
import { Img, interpolate, staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { frameState, type PourInProps } from './PourIn.state.ts';
import { Stage, stageOf } from './Stage.tsx';

export { frameState };
export type { PourInProps };

const FROM = { x: 250, y: 700 };
const TO = { x: 500, y: 520 };

/** You pour your notes, card by card, into a small AI; then your usual AI asks it instead of you or a search. */
export const PourIn: React.FC<AnimProps & PourInProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const box = stageOf(p.vertical);
  const sx = box.w / 960;
  const at = (x: number, y: number, w: number): React.CSSProperties => ({ position: 'absolute', left: x * sx, top: y * sx, width: w * sx });
  const tilt = interpolate(s.ask, [0, 1], [0, -10]);
  return (
    <Stage vertical={p.vertical} fill>
      {/* the search box you used to need */}
      <div style={{ ...at(30, 90, 420), opacity: 1 - 0.65 * s.dim, background: C.card, border: `3px solid ${alpha(C.text, 0.18)}`, borderRadius: 60, padding: '22px 30px', fontSize: 40, color: C.muted, display: 'flex', alignItems: 'center', gap: 18 }}>
        <span style={{ fontSize: 44 }}>🔍</span> search…
        <div style={{ position: 'absolute', left: 20, right: 20, top: '50%', height: 6, background: '#f59e0b', borderRadius: 3, transform: `scaleX(${s.dim}) rotate(-6deg)`, transformOrigin: 'left' }} />
      </div>
      {/* your usual AI */}
      <Img src={staticFile('cast/usual-ai.png')} style={{ ...at(580, 0, 360), transform: `rotate(${tilt}deg)` }} />
      <div style={{ ...at(520, 330, 170), opacity: s.ask, transform: `scale(${interpolate(s.ask, [0, 1], [0.4, 1])})`, background: C.text, color: C.bg0, borderRadius: 40, textAlign: 'center', fontSize: 96, fontWeight: 800, lineHeight: '130px' }}>?</div>
      {/* the small AI that learns your notes */}
      <div style={{ ...at(250, 300, 500), height: 500 * sx, borderRadius: '50%', background: `radial-gradient(circle, ${alpha('#f59e0b', 0.55 * s.glow)}, transparent 70%)` }} />
      <Img src={staticFile('cast/small-ai.png')} style={at(330, 370, 340)} />
      {/* you */}
      <Img src={staticFile('cast/you.png')} style={{ ...at(-20, 600, 500), opacity: 1 - 0.6 * s.dim, filter: `grayscale(${s.dim})` }} />
      {/* note cards in flight */}
      {s.cards.map((c, i) => {
        const x = interpolate(c.phase, [0, 1], [FROM.x, TO.x]);
        const y = interpolate(c.phase, [0, 1], [FROM.y, TO.y]) - Math.sin(Math.PI * c.phase) * 180;
        const sc = interpolate(c.phase, [0, 1], [1, 0.35]);
        return (
          <div key={i} style={{ ...at(x - 70, y - 48, 140), height: 96 * sx, opacity: c.alpha, transform: `scale(${sc}) rotate(${(i % 3 - 1) * 14 + c.phase * 40}deg)`, background: '#f8fafc', borderRadius: 10, boxShadow: '0 6px 16px rgba(0,0,0,0.4)', padding: 12 }}>
            {[0, 1, 2].map((k) => (
              <div key={k} style={{ height: 8, marginBottom: 9, width: `${90 - k * 22}%`, background: k === 0 ? '#2dd4bf' : '#94a3b8', borderRadius: 4 }} />
            ))}
          </div>
        );
      })}
      {/* the paper */}
      <div style={{ ...at(590, 780, 340), opacity: s.paper, transform: `translateY(${interpolate(s.paper, [0, 1], [160, 0])}px) rotate(4deg)`, background: '#f8fafc', color: C.bg0, borderRadius: 14, padding: 26, boxShadow: '0 16px 40px rgba(0,0,0,0.5)' }}>
        <div style={{ fontSize: 34, fontWeight: 800 }}>Paper · 2026</div>
        <div style={{ fontSize: 26, color: '#475569', marginTop: 6 }}>Memory as a Model</div>
        {[0, 1, 2, 3].map((k) => (
          <div key={k} style={{ height: 8, marginTop: 14, width: `${95 - k * 12}%`, background: '#cbd5e1', borderRadius: 4 }} />
        ))}
      </div>
    </Stage>
  );
};
