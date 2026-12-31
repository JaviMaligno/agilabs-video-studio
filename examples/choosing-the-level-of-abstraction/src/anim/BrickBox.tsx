import React from 'react';
import { Img, interpolate, staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import type { AnimProps } from './types.ts';
import { easeInOutCubic, easeOutCubic, progress } from './steps.ts';
import { END, frameState, type BrickBoxProps } from './BrickBox.state.ts';

export { frameState };
export type { BrickBoxProps };

// Same look as the article's hero: teal fits, amber doesn't belong, brass and wood around them.
const TEAL = '#14b8a6';
const TEAL_D = '#0f766e';
const TEAL_L = '#5eead4';
const AMBER = '#f59e0b';
const RED = '#ef4444';
const WOOD = '#8a5a33';
const WOOD_D = '#5f3b1f';
const WOOD_L = '#b98250';
const PAPER = '#fbf7ec';
const INK = '#1e293b';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const at = (x: number, y: number, w?: number, h?: number): React.CSSProperties => ({ position: 'absolute', left: x, top: y, width: w, height: h });

// The box, in frame pixels: opening on top, a glass front to see the bricks, a wooden plate below.
const U = 84; // one stud
const H = 80; // brick height without studs
const PITCH = 98;
const BOX = { x: 50, w: 720, lid: 800, floor: 1140, foot: 1236 };
const CX = BOX.x + BOX.w / 2;

const HUES = ['#2dd4bf', '#22b8cf', '#4dabf7', '#748ffc', '#9775fa', '#b197fc', '#38d9a9', '#66d9e8'];

/** A toy brick with n studs, its number on the side. (x, y) = centre of the bottom edge. */
const Brick: React.FC<{ n: number; x: number; y: number; rot?: number; o?: number; s?: number }> = ({ n, x, y, rot = 0, o = 1, s = 1 }) => {
  const w = n * U - 6;
  const c = HUES[(n - 1) % HUES.length];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
      {Array.from({ length: n }, (_, i) => (
        <rect key={i} x={-w / 2 + i * U + (U - 6) / 2 - 24} y={-H - 15} width={48} height={20} rx={6} fill={c} stroke="#0b1220" strokeWidth={4} />
      ))}
      <rect x={-w / 2} y={-H} width={w} height={H} rx={10} fill={c} stroke="#0b1220" strokeWidth={5} />
      <rect x={-w / 2 + 8} y={-H + 8} width={w - 16} height={12} rx={6} fill="#ffffff" opacity={0.35} />
      <text x={0} y={-H / 2 + 24} textAnchor="middle" fontSize={56} fontWeight={900} fill="#0b1220">{n}</text>
    </g>
  );
};

/** The thing that doesn't belong: spiky, amber, no studs. (x, y) = centre. */
const Spiky: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => {
  const pts = Array.from({ length: 24 }, (_, i) => {
    const r = i % 2 ? 78 : 112;
    const a = (i / 24) * Math.PI * 2;
    return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
  }).join(' ');
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <polygon points={pts} transform={`rotate(${rot})`} fill={AMBER} stroke="#0b1220" strokeWidth={6} strokeLinejoin="round" />
      <circle r={62} fill="#fbbf24" />
      <g transform={`rotate(${rot * 0.15})`}>
        <text x={-10} y={24} textAnchor="middle" fontSize={78} fontWeight={900} fill="#0b1220">x</text>
        <text x={26} y={-6} textAnchor="middle" fontSize={46} fontWeight={900} fill="#0b1220">2</text>
      </g>
    </g>
  );
};

/** The robot's box. `open` in pixels; children are drawn inside, behind the glass. */
const Box: React.FC<{ open: number; plate?: React.ReactNode; plateK?: number; flash?: number; glow?: number; children?: React.ReactNode }> = ({ open, plate, plateK = 1, flash = 0, glow = 0, children }) => {
  const l = CX - open / 2;
  const r = CX + open / 2;
  const id = React.useId().replace(/:/g, '');
  return (
    <g>
      {glow > 0 && <rect x={BOX.x - 22} y={BOX.lid - 24} width={BOX.w + 44} height={BOX.foot - BOX.lid + 46} rx={34} fill="none" stroke={TEAL_L} strokeWidth={16} opacity={glow} />}
      <rect x={BOX.x} y={BOX.lid} width={BOX.w} height={BOX.foot - BOX.lid} rx={18} fill="#101b33" />
      <rect x={BOX.x} y={BOX.lid} width={BOX.w} height={BOX.foot - BOX.lid} rx={18} fill={RED} opacity={0.5 * flash} />
      <clipPath id={id}><rect x={BOX.x} y={-400} width={BOX.w} height={BOX.floor + 400} /></clipPath>
      <g clipPath={`url(#${id})`}>{children}</g>
      <path d={`M${BOX.x + 60} ${BOX.lid + 50} L${BOX.x + 180} ${BOX.lid + 50} L${BOX.x + 70} ${BOX.floor - 20} L${BOX.x + 24} ${BOX.floor - 20} Z`} fill="#fff" opacity={0.07} />
      <rect x={BOX.x - 8} y={BOX.lid} width={26} height={BOX.foot - BOX.lid} rx={8} fill={WOOD} stroke={WOOD_D} strokeWidth={5} />
      <rect x={BOX.x + BOX.w - 18} y={BOX.lid} width={26} height={BOX.foot - BOX.lid} rx={8} fill={WOOD} stroke={WOOD_D} strokeWidth={5} />
      <rect x={BOX.x - 8} y={BOX.floor} width={BOX.w + 16} height={BOX.foot - BOX.floor} rx={12} fill={WOOD} stroke={WOOD_D} strokeWidth={5} />
      {/* The lid: two slabs that slide apart. */}
      <rect x={BOX.x - 14} y={BOX.lid - 12} width={Math.max(14, l - BOX.x + 14)} height={38} rx={9} fill={WOOD_L} stroke={WOOD_D} strokeWidth={5} />
      <rect x={r} y={BOX.lid - 12} width={Math.max(14, BOX.x + BOX.w + 14 - r)} height={38} rx={9} fill={WOOD_L} stroke={WOOD_D} strokeWidth={5} />
      {plate !== undefined && (
        <g opacity={plateK}>
          <rect x={CX - 215} y={BOX.floor + 10} width={430} height={76} rx={14} fill={PAPER} stroke={WOOD_D} strokeWidth={4} />
          <text x={CX} y={BOX.floor + 65} textAnchor="middle" fontSize={50} fontWeight={900} fill={INK}>{plate}</text>
        </g>
      )}
    </g>
  );
};

/** Where the k-th brick (1-based) rests once `landed` bricks are in: the last three stay in sight. */
const rowY = (k: number, landed: number) => BOX.floor - 6 - (k - 1 - Math.max(0, landed - 3)) * PITCH;
const Stack: React.FC<{ list?: number[] }> = ({ list = [1, 2, 3] }) => <>{list.map((n, i) => <Brick key={i} n={n} x={CX} y={rowY(i + 1, list.length)} />)}</>;

const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ ...at(0, 0), fontFamily, ...style }}>{children}</svg>
);

const Pic: React.FC<{ src: string; x: number; y: number; w: number; o?: number; flip?: boolean; dy?: number; rot?: number }> = ({ src, x, y, w, o = 1, flip, dy = 0, rot = 0 }) => (
  <Img src={staticFile(src)} style={{ ...at(x, y, w), opacity: o, transform: `translateY(${dy}px) rotate(${rot}deg) ${flip ? 'scaleX(-1)' : ''}`, transformOrigin: '50% 100%' }} />
);

const Bubble: React.FC<{ x: number; y: number; w: number; k: number; tail?: number; size?: number; children: React.ReactNode }> = ({ x, y, w, k, tail = 0.5, size = 44, children }) => (
  <div style={{ ...at(x, y, w), opacity: k, transform: `scale(${interpolate(k, [0, 1], [0.6, 1])})`, transformOrigin: `${tail * 100}% 110%` }}>
    <div style={{ background: C.text, color: INK, borderRadius: 28, padding: '18px 14px', fontSize: size, fontWeight: 800, lineHeight: 1.12, textAlign: 'center' }}>{children}</div>
    <svg width={46} height={30} style={{ position: 'absolute', left: tail * w - 23, bottom: -27 }}><path d="M3 0 L43 0 L23 28 Z" fill={C.text} /></svg>
  </div>
);

const Tick: React.FC<{ k: number; size: number; color?: string }> = ({ k, size, color = '#16a34a' }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ opacity: Math.min(1, k * 2), transform: `scale(${interpolate(k, [0, 1], [2, 1], clamp)})` }}>
    <path d="M7 21 L16 31 L34 8" fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Three little boxes in a row (the level scene): scaled copies of the real one. */
const Mini: React.FC<{ x: number; k: number; children: React.ReactNode }> = ({ x, k, children }) => (
  <g transform={`translate(${x} ${interpolate(k, [0, 1], [70, 0])}) scale(0.42) translate(${-BOX.x} 900)`} opacity={k}>{children}</g>
);

const ROBOT = { x: 776, y: 950, w: 296 };

export const BrickBox: React.FC<AnimProps & BrickBoxProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const { clock, starts, m, on } = s;
  const bob = Math.sin(clock * 3.2) * 5;
  const robot = (pose: string, o = 1, extra: { rot?: number; dy?: number; dx?: number } = {}) => o > 0 && <Pic src={`cast/robot-${pose}.png`} {...ROBOT} x={ROBOT.x + (extra.dx ?? 0)} o={o} dy={bob * 0.6 + (extra.dy ?? 0)} rot={extra.rot} />;
  let body: React.ReactNode = null;

  // Bricks 4 to 8 resting on the closed lid, each wider than the one below.
  const tower = (from: number, shift: number, ks: (n: number) => number) =>
    [4, 5, 6, 7, 8].filter((n) => n >= from).map((n) => {
      const k = ks(n);
      return k > 0 ? <Brick key={n} n={n} x={CX} y={BOX.lid - 14 - (n - 4 - shift) * PITCH - (1 - k) * (420 - (n - 4) * 80)} o={Math.min(1, k * 2)} /> : null;
    });

  if (p.mode === 'stop') {
    const hit = m('three', 1.7) + 0.7;
    const tip = progress(clock, hit, 0.7);
    const wob = Math.sin(tip * Math.PI * 3) * (1 - tip);
    const said = on('good', 3.2, 0.3) * (1 - on('but', starts[1] + 0.1, 0.3));
    // Close on the box first; pulling back lets the robot in, in time for its line.
    const near = 1 - easeInOutCubic(progress(clock, 0.7, 1.2));
    const Z = 1.22;
    const cam = `translate(${near * (540 - CX * Z)}px, ${near * (1320 - BOX.foot * Z)}px) scale(${1 + near * (Z - 1)})`;
    // It insists when the voice names it.
    const again = progress(clock, m('but', starts[1] + 0.1) + 0.3, 0.6);
    const hop = Math.abs(Math.sin(again * Math.PI * 2)) * 70 * (1 - again);
    // The 4 waits above the bricks, then comes down and knocks on the lid.
    const four = progress(clock, hit - 0.35, 0.35) ** 2;
    const fourWait = Math.min(BOX.lid - 190, BOX.lid - 64 - (3 - s.queue) * 108);
    const fourY = interpolate(four, [0, 1], [fourWait, BOX.lid - 14]) - Math.abs(wob) * 46 - hop;
    const done = on('said', 2.2, 0.3);
    body = (
      <div style={{ ...at(0, 0, 1080, 1920), transform: cam, transformOrigin: '0 0' }}>
        <Svg>
          <Box open={3 * U + 22} plate="up to 3" plateK={done}>
            {s.fall.map((f, i) => {
              const wait = BOX.lid - 40 - (i - s.queue) * 108 - (i > 0 ? 24 : 0);
              return <Brick key={i} n={i + 1} x={CX} y={f > 0 ? wait + (rowY(i + 1, 3) - wait) * f : wait} />;
            })}
          </Box>
          <Brick n={4} x={CX} y={fourY} rot={wob * 7} />
          {tower(5, 0, (n) => easeOutCubic(progress(clock, (n === 5 ? m('five', starts[1] + 1.4) : m('never', starts[1] + 2.4) + (n - 6) * 0.35) - 0.2, 0.4)))}
        </Svg>
        {robot('proud', 1 - on('but', starts[1] + 0.2, 0.12), { rot: Math.sin(clock * 5) * 2, dx: near * 320 })}
        {robot('oops', on('but', starts[1] + 0.2, 0.12))}
        <Bubble x={802} y={742} w={264} size={42} k={said} tail={0.5}>Good place to stop!</Bubble>
      </div>
    );
  }

  if (p.mode === 'paper') {
    const come = on('these', 0.3, 0.5) * (1 - easeOutCubic(progress(clock, p.dur - 0.75, 0.35)));
    const rows = [1, 2, 3, 4, 5];
    const any = on('any', starts[1] + 1.2);
    const upto = m('three', starts[1] + 3.2);
    body = (
      <>
        <Svg>
          <Box open={3 * U + 22} plate="up to 3"><Stack /></Box>
          {tower(4, 0, () => 1)}
        </Svg>
        {robot('oops')}
        <div style={{ ...at(0, 0, 1080, 1920), background: alpha(C.bg0, 0.82 * come) }} />
        <Pic src="avatar/avatar-neutral.png" x={-60} y={742} w={500} o={come} dy={(1 - come) * 200 + bob * 0.5} />
        <div style={{ ...at(420, 300, 610, 880), background: PAPER, borderRadius: 14, color: INK, boxShadow: '0 30px 70px rgba(0,0,0,.6)', opacity: come, transform: `translateX(${(1 - come) * 700}px) rotate(1.5deg)` }}>
          <div style={{ ...at(0, 34, 610), textAlign: 'center', fontSize: 52, fontWeight: 900 }}>My PhD paper</div>
          <div style={{ ...at(75, 108, 460, 14), background: '#cbd5e1', borderRadius: 7 }} />
          <svg width={610} height={600} viewBox="0 0 610 600" style={at(0, 140)}>
            {rows.map((n, i) => {
              const k = easeOutCubic(progress(clock, m('bricks', 0.6) + i * 0.18, 0.35));
              return <Brick key={n} n={n} x={50 + n * U * 0.45} y={100 + i * 96} s={0.9 * k} o={k} />;
            })}
            <g opacity={any}>{[0, 1, 2].map((i) => <circle key={i} cx={240 + i * 46} cy={545} r={12} fill={INK} />)}</g>
          </svg>
          {rows.map((n, i) => {
            const box = on('computer', starts[0] + 3.6);
            return (
              <div key={n} style={{ ...at(510, 172 + i * 96, 62, 62), border: `5px solid ${n > 3 && clock > upto ? RED : '#94a3b8'}`, borderRadius: 12, opacity: box, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {n <= 3 && <Tick k={easeOutCubic(progress(clock, upto - 0.5 + i * 0.2, 0.3))} size={56} />}
              </div>
            );
          })}
          <div style={{ ...at(35, 736, 540), textAlign: 'center', fontSize: 58, fontWeight: 900, color: '#fff', background: TEAL_D, borderRadius: 16, padding: '18px 0', opacity: any, transform: `scale(${interpolate(any, [0, 1], [1.4, 1])})` }}>any number</div>
        </div>
      </>
    );
  }

  if (p.mode === 'climb') {
    const two = m('two', starts[0] + 2);
    const run = easeInOutCubic(progress(clock, two, Math.max(0.6, m('done', two + 1.6) - two)));
    const mins = Math.round(111 * run);
    const clockK = on('two', starts[0] + 2);
    const think = on('just', starts[1] + 1.8, 0.12);
    const glad = on('all', starts[0] + 0.8, 0.12);
    body = (
      <>
        <Svg>
          <Box open={s.opening * U + 22} plate={run < 1 ? 'up to 3' : 'any number'}>
            {s.fall.map((f, i) => {
              if (rowY(i + 1, s.landed) > BOX.floor + 200) return null;
              const n = s.seq[i];
              const wait = BOX.lid - 14 - (i - s.queue) * PITCH;
              if (f <= 0 && wait < 150) return null;
              // Queued bricks hang over the opening; the ones past the 8 drift in from above.
              return <Brick key={i} n={n} x={CX} y={f > 0 ? wait + (rowY(i + 1, s.landed) - wait) * f : wait} o={i > 7 ? clampFade(wait) : 1} />;
            })}
          </Box>
        </Svg>
        {robot('oops', 1 - glad)}
        {robot('proud', glad * (1 - think))}
        {robot('think', think)}
        <div style={{ ...at(786, 330, 270), opacity: clockK, textAlign: 'center', color: C.text }}>
          <svg width={210} height={210} viewBox="0 0 100 100">
            <circle cx={50} cy={50} r={44} fill={PAPER} stroke={WOOD_L} strokeWidth={7} />
            <line x1={50} y1={50} x2={50} y2={18} stroke={INK} strokeWidth={5} strokeLinecap="round" transform={`rotate(${mins * 6} 50 50)`} />
            <line x1={50} y1={50} x2={50} y2={28} stroke={TEAL_D} strokeWidth={7} strokeLinecap="round" transform={`rotate(${mins * 0.5} 50 50)`} />
            <circle cx={50} cy={50} r={5} fill={INK} />
          </svg>
          <div style={{ fontSize: 50, fontWeight: 900, marginTop: 6, background: alpha(C.bg0, 0.8), borderRadius: 16, padding: '8px 0' }}>{Math.floor(mins / 60)} h {String(mins % 60).padStart(2, '0')} min</div>
        </div>
        <Bubble x={802} y={742} w={264} size={42} k={on('three', starts[1] + 3, 0.3)}>3 wasn’t enough?</Bubble>
      </>
    );
  }

  if (p.mode === 'wide') {
    const wide = easeInOutCubic(progress(clock, m('bigger', starts[0] + 1.2) - 0.1, 0.7));
    const land = m('dropped', starts[1] + 3) + 0.15;
    const f = progress(clock, land - 0.5, 0.5) ** 2;
    const enter = on('careful', starts[0] + 2.4, 0.4);
    const after = Math.max(0, clock - land);
    const flash = clock > land ? Math.max(0, Math.cos(after * 9)) * Math.max(0, 1 - after / 1.6) + 0.35 * Math.min(1, after * 3) : 0;
    const second = on('second', starts[2] + 0.2, 0.45);
    const top = rowY(2, 2) - H - 15;
    // Another time: the old bricks sink out of the box and two new ones drop in.
    const reset = m('bigger', starts[0] + 1.2) + 1.4;
    const sink = easeInOutCubic(progress(clock, Math.max(reset, starts[1] - 0.2), 0.5));
    const fresh = [4, 2].map((n, i) => ({ n, f: progress(clock, Math.max(reset, starts[1] - 0.2) + 0.35 + i * 0.3, 0.4) ** 2 }));
    const size = interpolate(f, [0, 1], [1, 0.7]);
    const y = interpolate(f, [0, 1], [500 - (1 - enter) * 420, top - 74]);
    const shake = after > 0 && after < 0.5 ? Math.sin(after * 60) * 10 * (1 - after / 0.5) : 0;
    const card = on('catch', starts[2] + 0.9);
    const ok = on('right', starts[1] + 3, 0.3) * (1 - progress(clock, land - 0.55, 0.15));
    body = (
      <>
        <Svg style={{ transform: `translateX(${shake}px)` }}>
          <Box open={interpolate(wide, [0, 1], [END[2] * U + 22, 690])} flash={flash} plate={sink < 0.5 ? 'any number' : 'too loose'} plateK={sink < 0.5 ? 1 - sink * 2 : on('loose', starts[1] + 1.5, 0.3)}>
            {sink < 1 && <g transform={`translate(0 ${sink * 420})`}><Stack list={END} /></g>}
            {fresh.map((q, i) => q.f > 0 && <Brick key={i} n={q.n} x={CX} y={interpolate(q.f, [0, 1], [BOX.lid - 60, rowY(i + 1, 2)])} o={Math.min(1, q.f * 8)} />)}
            {enter > 0 && f > 0 && <Spiky x={CX} y={y} rot={land * 70 * (1 - easeOutCubic(Math.min(1, after * 2)))} s={size} />}
          </Box>
          {enter > 0 && f <= 0 && <Spiky x={CX + Math.sin(clock * 5) * 26} y={y} rot={clock * 70} />}
          {second > 0 && <circle cx={CX} cy={y} r={102} fill="none" stroke={TEAL_L} strokeWidth={12} strokeDasharray="26 16" opacity={second} transform={`rotate(${clock * 30} ${CX} ${y})`} />}
        </Svg>
        <div style={{ ...at(560, 400, 330), opacity: ok, background: PAPER, color: INK, borderRadius: 22, padding: '14px 0', fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>formulas <Tick k={ok} size={56} /></div>
        {robot('think', 1 - on('careful', starts[0] + 2.4, 0.12))}
        {robot('proud', on('careful', starts[0] + 2.4, 0.12) * (1 - progress(clock, land, 0.12)))}
        {robot('oops', progress(clock, land, 0.12) * (1 - second))}
        <Pic src="cast/checker.png" x={770 + (1 - second) * 320} y={936} w={300} flip dy={bob * 0.6} />
        <div style={{ ...at(90, 310, 900), opacity: card, transform: `translateY(${(1 - card) * 40}px)`, background: PAPER, color: INK, borderRadius: 24, padding: '22px 0', textAlign: 'center', fontWeight: 900, fontSize: 58, lineHeight: 1.3 }}>
          <div style={{ fontSize: 44, color: '#475569' }}>These two should match</div>
          <div>(1 + 1)² = <span style={{ color: RED }}>4</span></div>
          <div>1² + 1² = <span style={{ color: RED }}>2</span></div>
        </div>
      </>
    );
  }

  if (p.mode === 'level') {
    const a = on('small', 0.4);
    const b = on('big', starts[0] + 2.6);
    const mid = on('right', starts[1] + 0.3);
    const tag = on('depends', starts[1] + 1.2);
    const ai = on('nobody', starts[2] + 0.8);
    const lab = (x: number, k: number, text: string, color: string) => (
      <div style={{ ...at(x, 838, 302), textAlign: 'center', fontSize: 46, fontWeight: 900, color, opacity: k }}>{text}</div>
    );
    const leave = m('leave', 1.6);
    const knock = Math.abs(Math.sin(progress(clock, leave, 0.8) * Math.PI * 2)) * 60 * (1 - progress(clock, leave, 0.8));
    const seven = progress(clock, m('depends', starts[1] + 1.2), 0.45) ** 2;
    const inn = progress(clock, m('gets', starts[0] + 3.6) - 0.1, 0.45) ** 2;
    body = (
      <>
        <Svg>
          <g transform="translate(0 -80)">
            {[[30, a], [389, mid], [748, b]].map(([x, k]) => k < 1 && <g key={x} opacity={0.4 * (1 - k)}><Mini x={x} k={1}><Box open={3 * U + 22} /></Mini></g>)}
            <Mini x={30} k={a}>
              <Box open={3 * U + 22}><Stack /></Box>
              <Brick n={4} x={CX} y={BOX.lid - 14 - knock} />
              <Brick n={5} x={CX} y={BOX.lid - 14 - PITCH - knock * 1.4} />
            </Mini>
            <Mini x={389} k={mid}>
              <Box open={7 * U + 22} glow={mid}>
                <Brick n={5} x={CX} y={rowY(1, 3)} />
                <Brick n={6} x={CX} y={rowY(2, 3)} />
                <Brick n={7} x={CX} y={interpolate(seven, [0, 1], [BOX.lid - 60, rowY(3, 3)])} />
              </Box>
            </Mini>
            <Mini x={748} k={b}>
              <Box open={690} flash={inn * 0.5}>
                <Stack list={[4, 2]} />
                {inn > 0 && <Spiky x={CX} y={interpolate(inn, [0, 1], [560, 867])} rot={inn * 40} s={0.72} />}
              </Box>
              {inn <= 0 && <Spiky x={CX} y={560} rot={clock * 60} s={0.95} />}
            </Mini>
          </g>
        </Svg>
        {lab(30, a, 'too small', '#fda4af')}
        {lab(389, mid, 'right', TEAL_L)}
        {lab(748, b, 'too big', '#fcd34d')}
        <div style={{ ...at(240, 318, 600), opacity: tag, transform: `scale(${interpolate(tag, [0, 1], [0.7, 1])})`, transformOrigin: '50% 100%' }}>
          <div style={{ background: TEAL, color: '#04211e', borderRadius: 24, padding: '18px 0', textAlign: 'center', fontSize: 58, fontWeight: 900 }}>What is it for?</div>
          <svg width={50} height={34} style={{ position: 'absolute', left: 275, bottom: -31 }}><path d="M3 0 L47 0 L25 32 Z" fill={TEAL} /></svg>
        </div>
        <Pic src="cast/robot-think.png" x={400} y={946} w={290} o={ai} dy={(1 - ai) * 60 + bob * 0.6} />
        <Bubble x={660} y={950} w={384} k={ai} tail={0.1} size={42}><span style={{ whiteSpace: "nowrap" }}>Nobody told me</span></Bubble>
      </>
    );
  }

  if (p.mode === 'ask') {
    const names: [string, string][] = [['list', 'List'], ['plan', 'Plan'], ['summary', 'Summary']];
    const swap = easeInOutCubic(progress(clock, starts[1] - 0.35, 0.4));
    const done = on('done', starts[0] + 3.4, 0.3);
    const cardOf = (k: number, y: number, n: string, text: string, pic: React.ReactNode) => (
      <div style={{ ...at(72, y, 936, 440), opacity: k, transform: `translateX(${(1 - k) * -120}px)`, background: alpha('#101b33', 0.96), border: `5px solid ${TEAL}`, borderRadius: 34, color: C.text }}>
        <div style={{ ...at(34, 34, 84, 84), borderRadius: 42, background: TEAL, color: '#04211e', fontSize: 56, fontWeight: 900, textAlign: 'center', lineHeight: '84px' }}>{n}</div>
        <div style={{ ...at(140, 40, 760), fontSize: 58, fontWeight: 900, lineHeight: 1.15 }}>{text}</div>
        <svg width={926} height={280} viewBox="0 0 926 280" style={at(0, 150)}>{pic}</svg>
      </div>
    );
    const out = 1 - easeOutCubic(progress(clock, p.dur - 0.95, 0.3));
    const q1 = on('what', starts[1]) * out;
    const q2 = on('what2', starts[2]) * out;
    const glad = on('list', starts[0] + 1.4, 0.12);
    body = (
      <>
        <div style={{ opacity: 1 - swap }}>
          {names.map(([k, label], i) => {
            const v = on(k, starts[0] + 1.4 + i * 0.5, 0.4);
            return (
              <div key={k} style={{ ...at(54 + i * 330, 330 + (i % 2) * 46, 312, 430), background: PAPER, borderRadius: 16, color: INK, opacity: v, transform: `translateY(${(1 - v) * 120 + Math.sin(clock * 2 + i) * 5}px) rotate(${(i - 1) * 3}deg)`, boxShadow: '0 24px 50px rgba(0,0,0,.5)' }}>
                <div style={{ textAlign: 'center', fontSize: 52, fontWeight: 900, marginTop: 26 }}>{label}</div>
                {[0, 1, 2, 3].map((j) => <div key={j} style={{ ...at(40, 130 + j * 48, 230 - ((j * 37 + i * 29) % 90), 16), background: '#94a3b8', borderRadius: 8 }} />)}
                <div style={at(200, 316)}><Tick k={easeOutCubic(progress(clock, m('done', starts[0] + 3.4) + i * 0.1, 0.25))} size={100} /></div>
              </div>
            );
          })}
          <Pic src="cast/robot-think.png" x={400} y={946} w={290} o={1 - glad} dy={bob * 0.6} />
          <Pic src="cast/robot-proud.png" x={400} y={946} w={290} o={glad} dy={bob * 0.6} rot={done * Math.sin(clock * 6) * 2} />
          <Bubble x={660} y={880} w={280} k={done} tail={0.12} size={60}>Done!</Bubble>
        </div>
        {cardOf(q1 * swap, 296, '1', 'What did you leave out?', <><rect x={150} y={176} width={626} height={34} rx={9} fill={WOOD_L} stroke={WOOD_D} strokeWidth={5} /><Brick n={4} x={463} y={174 - Math.abs(Math.sin(clock * 4)) * 24} /></>)}
        {cardOf(q2, 780, '2', 'What got in that shouldn’t?', <><Brick n={2} x={250} y={232} /><Brick n={3} x={690} y={232} /><Spiky x={446} y={140 + Math.sin(clock * 4) * 8} rot={clock * 40} s={0.95} /></>)}
      </>
    );
  }

  if (p.mode === 'close') {
    const give = easeInOutCubic(progress(clock, m('what', starts[0] + 2.3), 0.6));
    const fall = [2, 5, 3, 7, 4, 6, 1, 5].map((n, i) => ({ n, f: progress(clock, 0.1 + i * 0.7, 0.42) ** 2 }));
    const landed = fall.reduce((k, q) => k + q.f, 0);
    // The author hands over the label: it flies from his finger to the plate of the box.
    const lx = interpolate(give, [0, 1], [420, 487]);
    const ly = interpolate(give, [0, 1], [560, 1151]) - Math.sin(give * Math.PI) * 90;
    body = (
      <>
        <Svg>
          <g transform="translate(700 1236) scale(0.78) translate(-410 -1236)">
            <Box open={7 * U + 22} glow={easeOutCubic(progress(give, 0.9, 0.1))}>
              {fall.map(({ n, f }, i) => (f > 0 ? <Brick key={i} n={n} x={CX} y={interpolate(f, [0, 1], [420, rowY(i + 1, landed)])} /> : null))}
            </Box>
          </g>
        </Svg>
        <Pic src="avatar/avatar-pointing.png" x={-70} y={560} w={690} dy={bob * 0.5} />
        <Pic src="cast/robot-proud.png" x={830} y={662} w={250} dy={bob} />
        <div style={{ ...at(lx, ly, 426, 96), background: PAPER, color: INK, border: `6px solid ${TEAL}`, borderRadius: 18, opacity: on('know', starts[0] + 1.4, 0.3), transform: `scale(${1 - 0.28 * give})`, textAlign: 'center', fontSize: 54, fontWeight: 900, lineHeight: '84px', boxShadow: '0 14px 30px rgba(0,0,0,.5)' }}>what it’s for</div>
      </>
    );
  }

  return (
    <div style={{ ...at(0, 0, 1080, 1920), overflow: 'hidden', fontFamily }}>
      <Img src={staticFile('art/bg.png')} style={{ ...at(0, 0, 1080, 1920), objectFit: 'cover' }} />
      {body}
    </div>
  );
};

/** Queued bricks fade in as they come down from the top of the stage. */
const clampFade = (y: number) => interpolate(y, [290, 420], [0, 1], clamp);
