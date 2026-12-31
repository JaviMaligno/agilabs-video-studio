import React from 'react';
import { Img, interpolate, staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import type { AnimProps } from './types.ts';
import { easeInOutCubic, easeOutCubic, progress } from './steps.ts';
import { BOARDS, POSTS, TALL, frameState, type FenceProps } from './Fence.state.ts';

export { frameState };
export type { FenceProps };

const TEAL = '#14b8a6';
const TEAL_L = '#2dd4bf';
const WOOD = ['#a8937c', '#9a856e', '#b09c86'];
const EDGE = '#3f2f22';
const PAPER = '#fbf7ec';
const INK = '#1e293b';

const at = (x: number, y: number, w?: number, h?: number): React.CSSProperties => ({ position: 'absolute', left: x, top: y, width: w, height: h });

/** One picket between two posts; `low` cuts it from below (paint goes on from the top down). */
const picket = (i: number, low = 0) => {
  const a = POSTS[i];
  const b = POSTS[i + 1];
  const gap = 0.05;
  const mix = (t: number, h: number) => {
    const k = a.k + (b.k - a.k) * t;
    return `${(a.x + (b.x - a.x) * t).toFixed(1)},${(a.y + (b.y - a.y) * t - h * TALL * k).toFixed(1)}`;
  };
  const side = Math.max(low, 0.86);
  return [mix(gap, low), mix(gap, side), mix(0.5, 1), mix(1 - gap, side), mix(1 - gap, low)].join(' ');
};

const Bubble: React.FC<{ x: number; y: number; w: number; k: number; tail?: number; size?: number; bg?: string; children: React.ReactNode }> = ({ x, y, w, k, tail = 0.5, size = 52, bg = PAPER, children }) => (
  <div style={{ ...at(x, y, w), opacity: k, transform: `scale(${interpolate(k, [0, 1], [0.6, 1])})`, transformOrigin: `${tail * 100}% 110%` }}>
    <div style={{ background: bg, color: INK, borderRadius: 30, padding: '20px 18px', fontSize: size, fontWeight: 900, lineHeight: 1.12, textAlign: 'center' }}>{children}</div>
    <svg width={50} height={32} style={{ position: 'absolute', left: tail * w - 25, bottom: -29 }}><path d="M3 0 L47 0 L25 30 Z" fill={bg} /></svg>
  </div>
);

const Z = 2.6;

export const Fence: React.FC<AnimProps & FenceProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const { clock, starts, near, wave, on, m } = s;
  const bob = Math.sin(clock * 3.2) * 4;
  const push = 1 + 0.05 * easeInOutCubic(progress(clock, starts[3], p.dur - starts[3]));
  const cam = `translate(${near * (540 - 345 * Z)}px, ${near * (1262 - 1226 * Z)}px) scale(${1 + near * (Z - 1)})`;

  // The robot paints, stops to boast, and later runs along the fence with the paint.
  const boast = clock > 1.85 ? 1 : 0;
  const running = wave > 0 && wave < 1;
  const f = Math.min(BOARDS - 1, s.front);
  const i0 = Math.floor(f);
  const post = POSTS[i0];
  const next = POSTS[i0 + 1];
  const rx = post.x + (next.x - post.x) * (f - i0);
  const ry = post.y + (next.y - post.y) * (f - i0);
  const rs = (post.k + (next.k - post.k) * (f - i0)) / POSTS[3].k;
  // The brush over the board it paints, then a step aside.
  const step = 71 * easeInOutCubic(progress(clock, 0.35, 0.3)) + 40 * easeInOutCubic(progress(clock, 1.35, 0.45));
  const w = 219 * rs;
  const painting = boast < 0.5 || wave > 0;
  const hopY = running ? Math.abs(Math.sin(clock * 16)) * 26 * rs : 0;
  const robotX = wave > 0 ? rx - 0.1 * w : 229 + step;
  const robotY = wave > 0 ? ry : POSTS[3].y;

  const stop1 = easeOutCubic(progress(clock, m('told', 1.6) + 0.25, 0.25)) * (1 - easeOutCubic(progress(clock, starts[1] + 0.5, 0.3)));
  // The author steps out while the paint runs.
  const from = m('asked', starts[3] + 1.8);
  const me = easeOutCubic(progress(clock, starts[2] - 0.1, 0.45)) * (1 - easeInOutCubic(progress(clock, from - 0.35, 0.4)) + easeInOutCubic(progress(clock, starts[4] - 0.15, 0.45)));
  const paper = on('gave', starts[2] + 1.6) * (1 - easeOutCubic(progress(clock, starts[3], 0.3)));
  const hand = easeInOutCubic(progress(clock, m('paper', starts[2] + 2.6) + 0.15, 0.55));
  const nums = on('three', starts[2] + 3.4);
  const stop2 = on('said', starts[2] + 5, 0.25) * (1 - easeOutCubic(progress(clock, starts[3], 0.3)));
  const inf = on('infinitely', starts[3] + 0.6);
  const clockK = on('asked', starts[3] + 1.8) * (1 - easeOutCubic(progress(clock, starts[4] + 1, 0.3)));
  const mins = Math.round(111 * wave);
  const back = easeOutCubic(progress(clock, starts[4] + 0.1, 0.35));
  const ask = easeOutCubic(progress(clock, m('ask', starts[4] + 3.4) - 0.25, 0.3));

  return (
    <div style={{ ...at(0, 0, 1080, 1920), overflow: 'hidden', fontFamily, background: '#0b1220' }}>
      <div style={{ ...at(0, 0, 1080, 1920), transform: `scale(${push})`, transformOrigin: '540px 620px' }}>
        <div style={{ ...at(0, 0, 1080, 1920), transform: cam, transformOrigin: '0 0' }}>
          <Img src={staticFile('art/meadow.png')} style={{ ...at(0, 0, 1080, 1920), objectFit: 'cover' }} />
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={at(0, 0)}>
            {Array.from({ length: BOARDS }, (_, j) => {
              const i = BOARDS - 1 - j;
              const v = s.painted(i);
              const line = Math.min(4, POSTS[i].k / 95);
              const mid = { x: (POSTS[i].x + POSTS[i + 1].x) / 2, y: (POSTS[i].y + POSTS[i + 1].y) / 2, k: POSTS[i].k };
              return (
                <g key={i}>
                  {v < 1 && <polygon points={picket(i)} fill={WOOD[i % 3]} stroke={EDGE} strokeWidth={line} strokeLinejoin="round" />}
                  {v > 0 && <polygon points={picket(i, 1 - v)} fill={i % 2 ? TEAL : TEAL_L} stroke={v < 1 ? 'none' : '#0b4f49'} strokeWidth={line} strokeLinejoin="round" />}
                  {i < 8 && nums > 0 && <text x={mid.x} y={mid.y - mid.k * 0.8} textAnchor="middle" fontSize={mid.k * 0.19} fontWeight={900} fill={i < 3 || v > 0.5 ? '#04211e' : '#3f2f22'} opacity={nums}>{i + 1}</text>}
                </g>
              );
            })}
          </svg>
          {wave < 0.97 && <Img src={staticFile(painting ? 'cast/robot-paint.png' : 'cast/robot-done.png')} style={{ ...at(robotX, robotY - w * 0.94 + 19 * rs, w), transform: `translateY(${-hopY + (painting ? 0 : bob * 0.5)}px) rotate(${painting ? Math.sin(clock * 9) * 3 : 0}deg)`, transformOrigin: '50% 100%' }} />}
          {back > 0 && <Img src={staticFile('cast/robot-done.png')} style={{ ...at(362, POSTS[3].y - 219 * 0.94 + 19, 219), transform: `translateY(${bob * 0.5}px) scale(${back})`, transformOrigin: '50% 100%' }} />}
          <Bubble x={340} y={916} w={190} k={stop1} tail={0.64} size={23}>Good place to stop!</Bubble>
        </div>
        <Bubble x={300} y={766} w={390} k={stop2} tail={0.4} size={46}>A reasonable<br />place to stop.</Bubble>
      </div>

      <div style={{ ...at(0, 300, 1080), textAlign: 'center', fontSize: 280, fontWeight: 900, lineHeight: 1, color: C.text, opacity: inf * (1 - on('asked', starts[3] + 1.8)), transform: `scale(${interpolate(inf, [0, 1], [0.5, 1])})`, textShadow: '0 8px 30px rgba(0,0,0,.5)' }}>∞</div>

      <div style={{ ...at(265, 270, 550), opacity: clockK, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, background: alpha('#0b1220', 0.82), borderRadius: 34, padding: '20px 0', color: C.text }}>
        <svg width={130} height={130} viewBox="0 0 100 100">
          <circle cx={50} cy={50} r={44} fill={PAPER} stroke={TEAL} strokeWidth={8} />
          <line x1={50} y1={50} x2={50} y2={18} stroke={INK} strokeWidth={5} strokeLinecap="round" transform={`rotate(${mins * 6} 50 50)`} />
          <line x1={50} y1={50} x2={50} y2={28} stroke={TEAL} strokeWidth={7} strokeLinecap="round" transform={`rotate(${mins * 0.5} 50 50)`} />
        </svg>
        <div style={{ fontSize: 62, fontWeight: 900, whiteSpace: 'nowrap' }}>{Math.floor(mins / 60)} h {String(mins % 60).padStart(2, '0')} min</div>
      </div>

      <div style={{ ...at(690 - 265 * hand, 690 + 325 * hand, 330, 210), opacity: paper, transform: `translateY(${(1 - paper) * 160 - Math.sin(hand * Math.PI) * 60}px) scale(${1 - 0.42 * hand}) rotate(3deg)`, background: PAPER, color: INK, borderRadius: 14, boxShadow: '0 18px 40px rgba(0,0,0,.5)', textAlign: 'center', fontSize: 42, fontWeight: 900, paddingTop: 22 }}>
        My PhD paper
        {[0, 1, 2].map((j) => <div key={j} style={{ ...at(36, 98 + j * 32, [228, 190, 214][j], 12), background: '#94a3b8', borderRadius: 6 }} />)}
      </div>

      <div style={{ ...at(700, 950, 330, 330), borderRadius: 165, overflow: 'hidden', border: `10px solid ${TEAL}`, background: '#16233f', opacity: me, transform: `translateX(${(1 - me) * 420}px)`, boxSizing: 'border-box' }}>
        <Img src={staticFile(ask > 0.5 ? 'avatar/avatar-pointing.png' : 'avatar/avatar-neutral.png')} style={{ ...at(ask > 0.5 ? -14 : -2, 12 + bob * 0.6, ask > 0.5 ? 340 : 314), transform: ask > 0.5 ? 'scaleX(-1)' : undefined }} />
      </div>
      <Bubble x={90} y={300} w={900} k={ask} tail={0.8} size={100} bg={PAPER}>What did you<br /><span style={{ color: '#0f766e' }}>leave out?</span></Bubble>
    </div>
  );
};
