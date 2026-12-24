import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { STEPS, blockShape, frameState, type DoublingProps } from './Doubling.state.ts';
import { FRIENDS } from './DinnerParty.state.ts';
import { LandStage } from './land.tsx';
import { gradientText } from './Stage.tsx';

export { frameState };
export type { DoublingProps };

const CX = 600;
const CY = 360;
const AREA = 570;
const cellOf = (k: number) => {
  const { cols, rows } = blockShape(k);
  return Math.min(110, AREA / Math.max(cols, rows));
};

/** One guest list: a small card with four dots (yes = lit, no = dim) for the first four friends. */
const Tile: React.FC<{ x: number; y: number; c: number; i: number; o?: number }> = ({ x, y, c, i, o = 1 }) => {
  const g = c * 0.12;
  const w = c - g;
  return (
    <g opacity={o}>
      <rect x={x + g / 2} y={y + g / 2} width={w} height={w} rx={w * 0.14} fill={C.card} stroke={alpha(C.accentText, 0.7)} strokeWidth={Math.max(1, w * 0.05)} />
      {w >= 26
        ? [0, 1, 2, 3].map((b) => (
            <circle key={b} cx={x + g / 2 + w * (0.2 + 0.2 * b)} cy={y + g / 2 + w / 2} r={w * 0.075} fill={(i >> b) & 1 ? alpha(C.muted, 0.35) : C.accentText} />
          ))
        : null}
    </g>
  );
};

/** The block of 2^k guest lists, with the newest half sliding out of the old one (p of the way). */
const Block: React.FC<{ growth: number; start: number }> = ({ growth, start }) => {
  const g = Math.min(STEPS, Math.max(0, growth));
  const k = Math.min(STEPS - 1, Math.floor(g));
  const p = g >= STEPS ? 1 : g - k;
  if (g <= 0) return <Tile x={CX - 55} y={CY - 55} c={110} i={0} o={start} />;
  const n = k + 1;
  const { cols, rows } = blockShape(n);
  const horiz = n % 2 === 1;
  const c = cellOf(k) + (cellOf(n) - cellOf(k)) * p;
  const w = (horiz ? cols / 2 + (cols / 2) * p : cols) * c;
  const h = (horiz ? rows : rows / 2 + (rows / 2) * p) * c;
  const x0 = CX - w / 2;
  const y0 = CY - h / 2;
  const tiles: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let q = 0; q < cols; q++) {
      const isNew = horiz ? q >= cols / 2 : r >= rows / 2;
      const qx = isNew && horiz ? q - (cols / 2) * (1 - p) : q;
      const ry = isNew && !horiz ? r - (rows / 2) * (1 - p) : r;
      tiles.push(<Tile key={`${r}-${q}`} x={x0 + qx * c} y={y0 + ry * c} c={c} i={r * cols + q} o={isNew ? Math.min(1, p * 3) : 1} />);
    }
  }
  return <>{tiles}</>;
};

/** A plain laptop: screen and base. */
const Laptop: React.FC<{ x: number; y: number; s: number; o: number }> = ({ x, y, s, o }) => (
  <g opacity={o} transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-30} y={-26} width={60} height={38} rx={4} fill={C.card} stroke={C.accentText} strokeWidth={3} />
    <rect x={-24} y={-20} width={48} height={26} rx={2} fill={alpha(C.accent, 0.35)} />
    <path d="M -38 14 L 38 14 L 32 22 L -32 22 Z" fill={alpha(C.accentText, 0.85)} />
  </g>
);

const Hourglass: React.FC<{ x: number; y: number; sand: number; o: number }> = ({ x, y, sand, o }) => {
  const top = 1 - sand;
  return (
    <g opacity={o} transform={`translate(${x} ${y})`}>
      <path d="M -45 -80 L 45 -80 L 4 0 L 45 80 L -45 80 L -4 0 Z" fill="none" stroke={C.accentText} strokeWidth={5} strokeLinejoin="round" />
      {/* Sand: the top cone empties from its surface, the bottom fills from the base. */}
      <path d={`M ${-40 * top} ${-72 * top} L ${40 * top} ${-72 * top} L 0 0 Z`} fill={alpha('#f59e0b', 0.85)} />
      <path d={`M -40 74 L 40 74 L ${40 - 36 * sand} ${74 - 60 * sand} L ${-40 + 36 * sand} ${74 - 60 * sand} Z`} fill={alpha('#f59e0b', 0.85)} />
      {sand > 0 && sand < 1 ? <line x1={0} y1={0} x2={0} y2={70} stroke="#f59e0b" strokeWidth={3} /> : null}
      <line x1={-55} y1={-80} x2={55} y2={-80} stroke={C.accentText} strokeWidth={8} strokeLinecap="round" />
      <line x1={-55} y1={80} x2={55} y2={80} stroke={C.accentText} strokeWidth={8} strokeLinecap="round" />
    </g>
  );
};

const Figure: React.FC<{ value: string; label: string; on: number; top: number; left?: number }> = ({ value, label, on, top, left = 980 }) => (
  <div style={{ position: 'absolute', left, top, width: 600, opacity: on, transform: `translateY(${(1 - on) * 14}px)` }}>
    <div style={{ fontSize: 52, fontWeight: 900, lineHeight: 1.05, ...gradientText }}>{value}</div>
    <div style={{ fontSize: 28, fontWeight: 600, color: C.muted, marginTop: 2, lineHeight: 1.25 }}>{label}</div>
  </div>
);

/** Every friend added doubles the guest lists to try: 1,024 for 10, a billion for 30. */
export const Doubling: React.FC<AnimProps & DoublingProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const es = p.lang === 'es';
  const lists = 1 - s.listsOut;
  // Zoom out: the 1,024 block shrinks to a speck in the corner of a field a million times bigger.
  const k = 1 - 0.95 * s.zoom;
  const speckX = (CX - AREA / 2 + 14 - CX * k) * s.zoom;
  const speckY = (CY - AREA / 2 + 14 - CY * k) * s.zoom;
  const cols = 8;
  const rows = 5;
  return (
    <LandStage vertical={p.vertical}>
      <svg width={1600} height={690} viewBox="0 0 1600 690" style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <pattern id="dbl-dots" width={5} height={5} patternUnits="userSpaceOnUse">
            <rect x={0.75} y={0.75} width={3.5} height={3.5} rx={0.8} fill={alpha(C.accentText, 0.5)} />
          </pattern>
        </defs>
        <g opacity={lists}>
          <rect x={CX - AREA / 2} y={CY - AREA / 2} width={AREA} height={AREA} rx={10} fill="url(#dbl-dots)" opacity={s.zoom} />
          <g transform={`translate(${speckX} ${speckY}) scale(${k})`}>
            <Block growth={s.growth} start={s.start} />
          </g>
          {s.zoom > 0.5 ? (
            <g opacity={(s.zoom - 0.5) * 2}>
              <rect x={CX - AREA / 2 + 6} y={CY - AREA / 2 + 6} width={44} height={44} rx={6} fill="none" stroke="#f59e0b" strokeWidth={4} />
              <rect x={CX - AREA / 2 + 58} y={CY - AREA / 2 + 6} width={150} height={44} rx={10} fill={C.bg0} />
              <text x={CX - AREA / 2 + 64} y={CY - AREA / 2 + 40} fontSize={32} fontWeight={800} fill="#f59e0b">
                1,024
              </text>
            </g>
          ) : null}
        </g>
        {/* 100 friends: computers fill the stage one after another. */}
        {Array.from({ length: cols * rows }, (_, i) => {
          const on = Math.min(1, Math.max(0, s.computers * cols * rows - i));
          const x = 150 + (i % cols) * 100;
          const y = 80 + Math.floor(i / cols) * 92;
          return <Laptop key={i} x={x} y={y + (1 - on) * 16} s={1} o={on * (1 - 0.6 * s.question)} />;
        })}
        <Hourglass x={1040} y={548}sand={s.sand} o={s.hourglass} />
      </svg>
      {/* The friends who join, one per doubling: four portraits, then the rest. */}
      <div style={{ position: 'absolute', left: 20, top: 14, opacity: lists }}>
        {Array.from({ length: STEPS }, (_, i) => {
          const on = Math.min(1, Math.max(0, (s.friends - i) * 3));
          const name = FRIENDS[i];
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                top: i * 66,
                width: 56,
                height: 56,
                borderRadius: 28,
                overflow: 'hidden',
                border: `3px solid ${C.accentText}`,
                background: C.card,
                opacity: on,
                transform: `translateX(${(1 - on) * -24}px)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: C.muted,
                fontSize: 30,
                fontWeight: 800,
              }}
            >
              {name ? <Img src={staticFile(`friends/friend-${name.toLowerCase()}.png`)} style={{ width: '115%', height: '115%', objectFit: 'cover', objectPosition: 'center 20%' }} /> : '+'}
            </div>
          );
        })}
      </div>
      <div style={{ position: 'absolute', left: 92, top: 18, fontSize: 28, fontWeight: 700, color: C.muted, opacity: Math.min(1, s.friends) * lists }}>
        {es ? '×2 por amigo' : '×2 per friend'}
      </div>
      <Figure value="1,024" label={es ? 'listas con 10 amigos' : 'lists with 10 friends'} on={s.first} top={20} />
      <Figure value="≈ 1 billion" label={es ? 'con 30 amigos' : 'with 30 friends'} on={s.billion} top={135} />
      <Figure value={es ? '100 amigos' : '100 friends'} label={es ? 'un millón de ordenadores, mil millones de listas por segundo cada uno' : 'a million computers, a billion lists a second each'} on={s.computersLabel} top={250} />
      <Figure value="≈ 40M years" label={es ? 'para probarlas todas' : 'to try them all'} on={s.years} top={482} left={1110} />
      <div style={{ position: 'absolute', left: 80, top: 570, width: 880, textAlign: 'center', whiteSpace: 'nowrap', opacity: s.question, fontSize: 42, fontWeight: 800, color: C.text }}>
        {es ? '¿Cuánto mejor que «probarlas todas»?' : 'How much better than “try them all”?'}
      </div>
    </LandStage>
  );
};
