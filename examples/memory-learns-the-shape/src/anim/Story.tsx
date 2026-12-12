import React from 'react';
import { Img, interpolate, staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { frameState, type StoryProps } from './Story.state.ts';
import { Stage, stageOf } from './Stage.tsx';

export { frameState };
export type { StoryProps };

const AMBER = '#f59e0b';
const AMBER_T = '#fbbf24';
const TEAL = '#2dd4bf';
const RED = '#f87171';
const INK = '#1e293b';
const HAND = "'Segoe Print','Comic Sans MS','Bradley Hand',cursive";

/** The recurring cast (you, the small AI, your usual AI, your notebook) through every part of the story. */
export const Story: React.FC<AnimProps & StoryProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const box = stageOf(p.vertical);
  const sx = box.w / 960;
  const pos = (x: number, y: number, w: number, h?: number): React.CSSProperties => ({
    position: 'absolute', left: x * sx, top: y * sx, width: w * sx, ...(h !== undefined ? { height: h * sx } : {}),
  });
  const pop = (k: number, from = 0.6): React.CSSProperties => ({ opacity: k, transform: `scale(${interpolate(k, [0, 1], [from, 1])})` });
  const label = (text: string, x: number, y: number, w: number, k: number, color: string = C.text, size = 46) => (
    <div style={{ ...pos(x, y, w), opacity: k, textAlign: 'center', fontSize: size * sx, fontWeight: 800, color }}>{text}</div>
  );
  const img = (src: string, x: number, y: number, w: number, style: React.CSSProperties = {}) => (
    <Img src={staticFile(src)} style={{ ...pos(x, y, w), ...style }} />
  );
  const [k0, k1, k2] = s.k;
  const after = (start: number, len = 0.5) => Math.min(1, Math.max(0, (p.t - start) / len));

  let body: React.ReactNode = null;

  if (p.mode === 'small') {
    const blogK = s.on('blog', s.starts[1] + 1.5);
    const flow = blogK > 0 ? s.clock : 0;
    body = (
      <>
        {img('cast/small-ai.png', 300, 40, 360, pop(k0))}
        {label('a small AI', 0, 200, 300, s.on('small', s.starts[0] + 1), AMBER_T, 52)}
        {img('cast/props/free-gpu.png', 0, 540, 440, { opacity: s.on('free', s.starts[0] + 2), transform: `translateX(${interpolate(s.on('free', s.starts[0] + 2), [0, 1], [-120, 0])}px)` })}
        {label('free GPU', 0, 980, 440, s.on('free', s.starts[0] + 2), C.muted, 48)}
        {img('cast/props/notebook.png', 500, 520, 460, pop(s.on('blog', s.starts[1] + 1.5)))}
        {label('my blog: 102 articles', 470, 980, 520, s.on('blog', s.starts[1] + 1.5), C.text, 48)}
        {blogK > 0 &&
          Array.from({ length: 7 }, (_, i) => {
            const ph = ((flow * 0.8 + i / 7) % 1 + 1) % 1;
            const x = interpolate(ph, [0, 1], [730, 480]);
            const y = interpolate(ph, [0, 1], [680, 300]) - Math.sin(Math.PI * ph) * 120;
            return (
              <div key={i} style={{ ...pos(x - 50, y - 34, 100, 68), opacity: blogK * Math.sin(Math.PI * ph), transform: `scale(${interpolate(ph, [0, 1], [1, 0.4])}) rotate(${(i % 3 - 1) * 15}deg)`, background: '#f8fafc', borderRadius: 8 * sx, padding: 10 * sx }}>
                <div style={{ height: 7 * sx, width: '80%', background: TEAL, borderRadius: 4 }} />
                <div style={{ height: 7 * sx, width: '60%', background: '#94a3b8', borderRadius: 4, marginTop: 8 * sx }} />
              </div>
            );
          })}
      </>
    );
  }

  if (p.mode === 'recall') {
    const askAt = s.starts[1];
    const write53 = s.on('n53', s.starts[0] + 1.5, 0.5);
    const saidAt = s.m('said', askAt + 1);
    const blur = s.on('not', s.starts[2], 0.9);
    const answers = ['43', '49', '19'];
    body = (
      <>
        {img('cast/props/notebook.png', 170, -90, 620, { opacity: k0 })}
        <div style={{ ...pos(215, 40, 260), opacity: k0, fontFamily: HAND, color: INK, fontSize: 36 * sx, lineHeight: 1.3, transform: 'rotate(-2deg)' }}>
          push notifications broken for <span style={{ fontWeight: 800, fontSize: 64 * sx, color: '#0f766e', opacity: write53 }}>53 days</span>
        </div>
        {img('cast/small-ai.png', 30, 780, 280)}
        {img('cast/usual-ai.png', 660, 780, 270)}
        <div style={{ ...pos(620, 640, 320), opacity: k1, background: C.text, color: C.bg0, borderRadius: 30 * sx, padding: `${18 * sx}px ${22 * sx}px`, fontSize: 38 * sx, fontWeight: 700, textAlign: 'center' }}>
          How many days?
        </div>
        {answers.map((a, i) => {
          const k = after(saidAt + i * 0.55);
          return (
            <div key={a} style={{ ...pos(30 + i * 195, 540, 180), opacity: k, transform: `translateY(${interpolate(k, [0, 1], [180, 0])}px) rotate(${(i - 1) * 4}deg)`, background: C.card, border: `3px solid ${alpha(AMBER, 0.8)}`, borderRadius: 24 * sx, padding: `${14 * sx}px 0`, textAlign: 'center' }}>
              <div style={{ fontSize: 88 * sx, fontWeight: 900, color: AMBER_T, filter: `blur(${blur * 13}px)`, opacity: 1 - 0.5 * blur }}>{a}</div>
              <div style={{ fontSize: 46 * sx, fontWeight: 800, color: TEAL }}>days</div>
            </div>
          );
        })}
      </>
    );
  }

  if (p.mode === 'invent') {
    const stamp = s.on('made', s.starts[1] + 0.8, 0.35);
    const madeAt = s.m('made', s.starts[1] + 0.8);
    // the small AI leans up to the page to stamp it, then settles back
    const lean = after(madeAt - 0.45, 0.35) - after(madeAt + 1.1, 0.45);
    const nod = k2 > 0 ? Math.sin(s.clock * 9) * 6 * k2 : 0;
    body = (
      <>
        <div style={{ ...pos(300, 20, 360, 420), opacity: k0, background: '#f8fafc', borderRadius: 16 * sx, boxShadow: '0 16px 40px rgba(0,0,0,0.5)', transform: 'rotate(-3deg)' }} />
        {label('?', 300, 120, 360, k0 * (1 - stamp), '#94a3b8', 170)}
        <div style={{ ...pos(330, 160, 300), opacity: stamp, transform: `rotate(-12deg) scale(${interpolate(stamp, [0, 1], [2.2, 1])})`, border: `7px solid ${AMBER}`, color: AMBER, borderRadius: 16 * sx, textAlign: 'center', fontSize: 60 * sx, fontWeight: 900, padding: `${8 * sx}px 0` }}>
          ANSWER
        </div>
        {img('cast/small-ai.png', 30, 780, 280, { transform: `translate(${lean * 120 * sx}px, ${-lean * 380 * sx}px)` })}
        {img('cast/usual-ai.png', 660, 780, 270, { transform: `rotate(${nod}deg)` })}
        {label('✓ believed it', 330, 860, 330, s.on('believed', s.starts[2] + 1), TEAL, 44)}
        <div style={{ ...pos(40, 480, 880), opacity: s.on('fix', s.starts[4] ?? s.starts[3]), display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20 * sx }}>
          <div style={{ flex: 1, background: C.card, borderRadius: 24 * sx, padding: 22 * sx, textAlign: 'center', fontSize: 38 * sx, fontWeight: 700, border: `3px solid ${alpha(AMBER, 0.6)}` }}>stop it inventing</div>
          <div style={{ fontSize: 80 * sx, fontWeight: 900, color: C.muted }}>≈</div>
          <div style={{ flex: 1, background: C.card, borderRadius: 24 * sx, padding: 22 * sx, textAlign: 'center', fontSize: 38 * sx, fontWeight: 700, border: `3px solid ${alpha(TEAL, 0.7)}` }}>🔍 build a search</div>
        </div>
      </>
    );
  }

  if (p.mode === 'big') {
    const grow = interpolate(k0, [0, 1], [300, 560]);
    body = (
      <>
        {img('cast/small-ai.png', 480 - grow / 2, 600 - grow * 0.95, grow, { opacity: 0.35 + 0.65 * k0 })}
        {img('cast/props/big-gpus.png', 30, 560, 380, pop(k1))}
        {img('cast/props/clock.png', 560, 640, 320, { ...pop(k1), transform: `rotate(${k1 > 0 ? s.clock * 120 : 0}deg)` })}
        {label('hundreds of GPU hours', 60, 1000, 840, k1, AMBER_T, 56)}
      </>
    );
  }

  if (p.mode === 'retrain') {
    const fall = k0 > 0 ? s.clock : 0;
    const marks = ['✓', '✗', '✓', '✗'];
    body = (
      <>
        {img('cast/props/notebook.png', 160, -70, 640)}
        <div style={{ ...pos(205, 80, 250), fontFamily: HAND, color: INK, fontSize: 48 * sx, fontWeight: 800, transform: 'rotate(-2deg)' }}>
          <span style={{ position: 'relative' }}>
            53 days
            <span style={{ position: 'absolute', left: -6, right: -6, top: '52%', height: 7 * sx, background: RED, transform: `scaleX(${s.on('changes', s.starts[0] + 1.5, 0.5)})`, transformOrigin: 'left' }} />
          </span>
          <div style={{ fontSize: 40 * sx, color: '#0f766e', opacity: s.on('changes', s.starts[0] + 1.5, 0.5) }}>new value</div>
        </div>
        {img('cast/small-ai.png', 330, 520, 300)}
        {k0 > 0 &&
          Array.from({ length: 8 }, (_, i) => {
            const ph = ((fall * 0.9 + i / 8) % 1 + 1) % 1;
            return (
              <div key={i} style={{ ...pos(300 + (i * 53) % 260, interpolate(ph, [0, 1], [380, 760]), 90, 60), opacity: k0 * Math.sin(Math.PI * ph), transform: `rotate(${(i % 4 - 1.5) * 18}deg)`, background: '#f8fafc', borderRadius: 8 * sx }} />
            );
          })}
        {img('cast/props/clock.png', 680, 520, 230, { opacity: s.on('hours', s.starts[1]), transform: `rotate(${fall * 200}deg)` })}
        {label('hours', 640, 760, 310, s.on('hours', s.starts[1]), AMBER_T, 52)}
        <div style={{ ...pos(110, 900, 740), display: 'flex', justifyContent: 'space-between' }}>
          {marks.map((m, i) => {
            const k = after(s.starts[1] + 0.8 + i * 0.4);
            const ok = m === '✓';
            return (
              <div key={i} style={{ width: 150 * sx, height: 150 * sx, borderRadius: 24 * sx, background: C.card, border: `4px solid ${ok ? TEAL : RED}`, color: ok ? TEAL : RED, fontSize: 96 * sx, fontWeight: 900, textAlign: 'center', lineHeight: `${142 * sx}px`, opacity: k, transform: `scale(${interpolate(k, [0, 1], [0.5, 1])})` }}>
                {m}
              </div>
            );
          })}
        </div>
      </>
    );
  }

  if (p.mode === 'search') {
    body = (
      <>
        {img('cast/props/notebook.png', 160, -70, 640)}
        <div style={{ ...pos(205, 80, 250), fontFamily: HAND, color: INK, fontSize: 48 * sx, fontWeight: 800, transform: 'rotate(-2deg)' }}>
          <span style={{ textDecoration: 'line-through', textDecorationColor: RED }}>53 days</span>
          <div style={{ fontSize: 40 * sx, color: '#0f766e' }}>new value</div>
        </div>
        <div style={{ ...pos(110, 470, 740), ...pop(k0, 0.8), background: C.card, border: `4px solid ${TEAL}`, borderRadius: 80 * sx, padding: `${26 * sx}px ${40 * sx}px`, fontSize: 52 * sx, color: C.text, display: 'flex', alignItems: 'center', gap: 24 * sx }}>
          🔍 <span style={{ color: C.muted }}>{s.on('updates', s.starts[0] + 0.8, 0.3) < 0.5 ? 'search: 53 days' : 'search: new value ✓'}</span>
        </div>
        {label('2 seconds', 110, 640, 740, s.on('two', s.starts[0] + 1), TEAL, 96)}
        {img('cast/usual-ai.png', 330, 790, 300, { opacity: k0 })}
      </>
    );
  }

  return (
    <Stage vertical={p.vertical} fill>
      {body}
    </Stage>
  );
};
