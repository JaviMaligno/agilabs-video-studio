import React from 'react';
import { Img, interpolate, staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { frameState, type PourInProps } from './PourIn.state.ts';
import { Stage, stageOf } from './Stage.tsx';

export { frameState };
export type { PourInProps };

const FROM = { x: 330, y: 840 };
const TO = { x: 470, y: 560 };

/** You pour your notes into a small AI while your usual AI waits with a question; then it asks the small one. */
export const PourIn: React.FC<AnimProps & PourInProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const box = stageOf(p.vertical);
  const sx = box.w / 960;
  const at = (x: number, y: number, w: number): React.CSSProperties => ({ position: 'absolute', left: x * sx, top: y * sx, width: w * sx });
  const tilt = interpolate(s.ask, [0, 1], [0, -12]);
  return (
    <Stage vertical={p.vertical} fill>
      {/* the search box you used to need */}
      <div style={{ ...at(20, 40, 430), opacity: 1 - 0.65 * s.dim, background: C.card, border: `3px solid ${alpha(C.text, 0.18)}`, borderRadius: 60 * sx, padding: `${22 * sx}px ${30 * sx}px`, fontSize: 42 * sx, color: C.muted, display: 'flex', alignItems: 'center', gap: 18 * sx }}>
        <span style={{ fontSize: 46 * sx }}>🔍</span> search…
        <div style={{ position: 'absolute', left: 20 * sx, right: 20 * sx, top: '50%', height: 7 * sx, background: '#f59e0b', borderRadius: 3, transform: `scaleX(${s.cross}) rotate(-6deg)`, transformOrigin: 'left' }} />
      </div>
      {/* your usual AI, waiting with a question from frame 0 */}
      <Img src={staticFile('cast/usual-ai.png')} style={{ ...at(560, 0, 400), transform: `rotate(${tilt}deg)` }} />
      {/* the small AI that learns your notes */}
      <div style={{ ...at(170, 380, 600), height: 600 * sx, borderRadius: '50%', background: `radial-gradient(circle, ${alpha('#f59e0b', 0.6 * s.glow)}, transparent 68%)` }} />
      <Img src={staticFile('cast/small-ai.png')} style={at(280, 470, 400)} />
      <div style={{ ...at(400, 200, 150), background: C.text, color: C.bg0, borderRadius: 44 * sx, textAlign: 'center', fontSize: 110 * sx, fontWeight: 800, lineHeight: `${150 * sx}px`, transform: `translate(${interpolate(s.ask, [0, 1], [0, 230]) * sx}px, ${interpolate(s.ask, [0, 1], [0, 240]) * sx}px) rotate(${interpolate(s.ask, [0, 1], [0, -8])}deg)` }}>?</div>
      {/* you */}
      <Img src={staticFile('cast/you.png')} style={{ ...at(-40, 590, 500), opacity: 1 - 0.6 * s.dim, filter: `grayscale(${s.dim})` }} />
      {/* your notes in flight */}
      {s.cards.map((c, i) => {
        const x = interpolate(c.phase, [0, 1], [FROM.x, TO.x]);
        const y = interpolate(c.phase, [0, 1], [FROM.y, TO.y]) - Math.sin(Math.PI * c.phase) * 200;
        const sc = interpolate(c.phase, [0, 1], [1, 0.35]);
        return (
          <div key={i} style={{ ...at(x - 75, y - 50, 150), height: 100 * sx, opacity: c.alpha, transform: `scale(${sc}) rotate(${(i % 3 - 1) * 14 + c.phase * 40}deg)`, background: '#f8fafc', borderRadius: 12 * sx, boxShadow: '0 6px 16px rgba(0,0,0,0.4)', padding: 14 * sx }}>
            {[0, 1, 2].map((k) => (
              <div key={k} style={{ height: 10 * sx, marginBottom: 12 * sx, width: `${90 - k * 22}%`, background: k === 0 ? '#2dd4bf' : '#94a3b8', borderRadius: 5 }} />
            ))}
          </div>
        );
      })}
      {/* the paper */}
      <div style={{ ...at(700, 800, 250), opacity: s.paper, transform: `translateY(${interpolate(s.paper, [0, 1], [160, 0])}px) rotate(4deg)`, background: '#f8fafc', color: C.bg0, borderRadius: 14 * sx, padding: 26 * sx, boxShadow: '0 16px 40px rgba(0,0,0,0.5)' }}>
        <div style={{ fontSize: 36 * sx, fontWeight: 800 }}>Paper</div>
        <div style={{ fontSize: 28 * sx, color: '#475569', marginTop: 6 * sx }}>Memory as a Model</div>
        {[0, 1, 2, 3].map((k) => (
          <div key={k} style={{ height: 9 * sx, marginTop: 14 * sx, width: `${95 - k * 12}%`, background: '#cbd5e1', borderRadius: 4 }} />
        ))}
      </div>
    </Stage>
  );
};
