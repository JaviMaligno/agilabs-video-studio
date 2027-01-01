// Drawing pieces shared by this reel's bespoke scenes. Everything is laid out in vertical frame
// pixels (1080x1920, stage x 72-1008, y 280-1280); the landscape cut fits it into its stage.
import React from 'react';
import { AbsoluteFill, staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import { Canvas } from './Canvas.tsx';
import { cl } from './kit.ts';

export { cl };

/** Extra colours of the drawings (ticks, crosses, the chat's green). */
export const K = {
  ok: '#34d399',
  no: '#f87171',
  warm: '#fbbf24',
  chatGreen: '#22a35a',
  bubbleGreen: '#95ec69',
  ink: '#111827',
  paper: '#eef2ee',
} as const;

/** The scene's full-frame SVG, laid out for the vertical frame. */
export const VFrame: React.FC<{ vertical: boolean; children: React.ReactNode }> = ({ vertical, children }) => (
  <AbsoluteFill style={{ fontFamily }}>
    <Canvas vertical={vertical} design="vertical">
      {children}
    </Canvas>
  </AbsoluteFill>
);

/** A pencil whose tip is at (x, y). */
export const Pencil: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y}) rotate(-40)`}>
    <path d="M 0 0 L 22 -9 L 22 9 Z" fill="#f3d9a4" stroke={K.ink} strokeWidth={2} />
    <path d="M 0 0 L 7 -3 L 7 3 Z" fill={K.ink} />
    <rect x={22} y={-9} width={78} height={18} fill={K.warm} stroke={K.ink} strokeWidth={2} />
    <rect x={100} y={-9} width={14} height={18} fill="#e5a0a0" stroke={K.ink} strokeWidth={2} />
  </g>
);

/**
 * Draws its children in as if sketched: a diagonal wipe (top-left to bottom-right) with a soft
 * edge over the box, a pencil riding the edge. `draw` 0..1; at 1 the children show unmasked.
 */
export const Reveal: React.FC<{ id: string; x: number; y: number; w: number; h: number; draw: number; pen?: boolean; children: React.ReactNode }> = ({
  id,
  x,
  y,
  w,
  h,
  draw,
  pen = true,
  children,
}) => {
  const d = cl(draw);
  if (d <= 0.001) return null;
  if (d >= 0.999) return <>{children}</>;
  const b = d * 1.25;
  const a = b - 0.25;
  const e = (Math.max(0, a) + Math.min(1, b)) / 2;
  const u = cl(e + 0.32 * Math.sin(d * 42));
  const v = cl(2 * e - u);
  return (
    <g>
      <defs>
        <linearGradient id={`rg-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset={Math.max(0, Math.min(1, a))} stopColor="#fff" />
          <stop offset={Math.max(0.0001, Math.min(1, b))} stopColor="#000" />
        </linearGradient>
        <mask id={`rm-${id}`} maskUnits="userSpaceOnUse" x={x - 4} y={y - 4} width={w + 8} height={h + 8}>
          <rect x={x - 4} y={y - 4} width={w + 8} height={h + 8} fill={`url(#rg-${id})`} />
        </mask>
      </defs>
      <g mask={`url(#rm-${id})`}>{children}</g>
      {pen && <Pencil x={x + u * w} y={y + v * h} />}
    </g>
  );
};

/** A picture from public/, centred on (x, y), width w, height w * ar. */
export const Pic: React.FC<{ src: string; x: number; y: number; w: number; ar: number; opacity?: number; rot?: number; flip?: boolean }> = ({
  src,
  x,
  y,
  w,
  ar,
  opacity = 1,
  rot = 0,
  flip = false,
}) => {
  if (opacity <= 0.001) return null;
  const h = w * ar;
  return (
    <g opacity={cl(opacity)} transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -1 : 1} 1)`}>
      <image href={staticFile(src)} x={-w / 2} y={-h / 2} width={w} height={h} preserveAspectRatio="xMidYMid meet" />
    </g>
  );
};

/** A picture sketched in (Reveal over its box). */
export const Sketch: React.FC<{ id: string; src: string; x: number; y: number; w: number; ar: number; draw: number; opacity?: number; flip?: boolean; pen?: boolean }> = ({
  id,
  src,
  x,
  y,
  w,
  ar,
  draw,
  opacity = 1,
  flip,
  pen,
}) => (
  <Reveal id={id} x={x - w / 2} y={y - (w * ar) / 2} w={w} h={w * ar} draw={draw} pen={pen}>
    <Pic src={src} x={x} y={y} w={w} ar={ar} opacity={opacity} flip={flip} />
  </Reveal>
);

/** A red cross drawn stroke by stroke over a box centred on (x, y). */
export const Cross: React.FC<{ x: number; y: number; r: number; draw: number }> = ({ x, y, r, draw }) => {
  const d = cl(draw);
  if (d <= 0.001) return null;
  const s1 = cl(d * 2);
  const s2 = cl(d * 2 - 1);
  return (
    <g stroke={K.no} strokeWidth={r * 0.16} strokeLinecap="round" fill="none">
      <line x1={x - r} y1={y - r} x2={x - r + 2 * r * s1} y2={y - r + 2 * r * s1} />
      {s2 > 0 && <line x1={x + r} y1={y - r} x2={x + r - 2 * r * s2} y2={y - r + 2 * r * s2} />}
    </g>
  );
};

/** A green round tick badge popping in. */
export const Tick: React.FC<{ x: number; y: number; r: number; pop: number }> = ({ x, y, r, pop }) => {
  const p = cl(pop);
  if (p <= 0.001) return null;
  return (
    <g opacity={p} transform={`translate(${x} ${y}) scale(${0.5 + 0.5 * p})`}>
      <circle r={r} fill={K.ok} stroke={C.bg0} strokeWidth={4} />
      <path d={`M ${-r * 0.45} 0 L ${-r * 0.1} ${r * 0.35} L ${r * 0.5} ${-r * 0.35}`} fill="none" stroke={C.bg0} strokeWidth={r * 0.22} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

/** A pill label. */
export const Chip: React.FC<{ x: number; y: number; text: string; size?: number; opacity?: number; color?: string; fill?: string; textColor?: string }> = ({
  x,
  y,
  text,
  size = 30,
  opacity = 1,
  color = C.accentText,
  fill,
  textColor = C.text,
}) => {
  if (opacity <= 0.001) return null;
  const w = text.length * size * 0.58 + size * 1.3;
  const h = size * 1.7;
  return (
    <g opacity={cl(opacity)} transform={`translate(0 ${(1 - cl(opacity)) * 14})`}>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={h / 2} fill={fill ?? alpha(color, 0.18)} stroke={color} strokeWidth={3} />
      <text x={x} y={y + size * 0.36} textAnchor="middle" fontSize={size} fontWeight={800} fill={textColor}>
        {text}
      </text>
    </g>
  );
};

/** A tilted stamp popping in ("1 day", "released"). */
export const Stamp: React.FC<{ x: number; y: number; text: string; pop: number; fade?: number; size?: number; color?: string; rot?: number }> = ({
  x,
  y,
  text,
  pop,
  fade = 1,
  size = 44,
  color = K.warm,
  rot = -8,
}) => {
  const p = cl(pop);
  if (p <= 0.001) return null;
  const w = text.length * size * 0.64 + size * 1.4;
  const h = size * 1.8;
  return (
    <g opacity={p * cl(fade)} transform={`translate(${x} ${y}) rotate(${rot}) scale(${1.5 - 0.5 * p})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={14} fill={C.bg0} stroke={color} strokeWidth={6} />
      <text x={0} y={size * 0.36} textAnchor="middle" fontSize={size} fontWeight={900} fill={color} letterSpacing="0.04em">
        {text.toUpperCase()}
      </text>
    </g>
  );
};

/** A phone body; `children` are drawn clipped to its screen. `on` < 1 darkens the screen. */
export const Phone: React.FC<{ id: string; x: number; y: number; w: number; h: number; on?: number; glow?: number; children?: React.ReactNode }> = ({
  id,
  x,
  y,
  w,
  h,
  on = 1,
  glow = 0,
  children,
}) => {
  const inset = Math.max(10, w * 0.035);
  const sx = x + inset;
  const sy = y + inset;
  const sw = w - 2 * inset;
  const sh = h - 2 * inset;
  return (
    <g style={glow > 0.01 ? { filter: `drop-shadow(0 0 ${Math.round(30 * glow)}px ${alpha(C.accentText, 0.9 * cl(glow))})` } : undefined}>
      <defs>
        <clipPath id={`ph-${id}`}>
          <rect x={sx} y={sy} width={sw} height={sh} rx={w * 0.08} />
        </clipPath>
      </defs>
      <rect x={x} y={y} width={w} height={h} rx={w * 0.12} fill="#0d0f14" stroke={alpha(C.muted, 0.75)} strokeWidth={4} />
      <g clipPath={`url(#ph-${id})`}>
        <rect x={sx} y={sy} width={sw} height={sh} fill={K.paper} />
        {children}
        {on < 0.999 && <rect x={sx} y={sy} width={sw} height={sh} fill="#05060a" opacity={0.92 * (1 - cl(on))} />}
      </g>
      <rect x={x + w / 2 - w * 0.12} y={y + inset + 8} width={w * 0.24} height={14} rx={7} fill="#0d0f14" />
    </g>
  );
};

/** Text wrapped to lines of at most `maxChars` characters. */
export const wrap = (text: string, maxChars: number): string[] => {
  const out: string[] = [];
  let cur = '';
  for (const w of text.split(' ')) {
    if (!cur) cur = w;
    else if ((cur + ' ' + w).length <= maxChars) cur += ' ' + w;
    else {
      out.push(cur);
      cur = w;
    }
  }
  if (cur) out.push(cur);
  return out;
};

/** Size of a chat bubble for `text`. */
export const bubbleSize = (text: string, size: number, maxW: number) => {
  const pad = size * 0.65;
  const maxChars = Math.max(3, Math.floor((maxW - 2 * pad) / (size * 0.56)));
  const lines = wrap(text, maxChars);
  const longest = Math.max(...lines.map((l) => l.length));
  return { w: Math.min(maxW, longest * size * 0.56 + 2 * pad), h: lines.length * size * 1.25 + pad * 1.3, lines, pad };
};

/** A chat bubble: user bubbles hang from their right edge at x, others from their left edge. */
export const Bubble: React.FC<{ x: number; y: number; side: 'user' | 'other'; text: string; size: number; maxW: number; fill: string; color?: string; pop?: number }> = ({
  x,
  y,
  side,
  text,
  size,
  maxW,
  fill,
  color = K.ink,
  pop = 1,
}) => {
  const p = cl(pop);
  if (p <= 0.001) return null;
  const { w, h, lines, pad } = bubbleSize(text, size, maxW);
  const left = side === 'user' ? x - w : x;
  const ox = side === 'user' ? x : x;
  return (
    <g opacity={p} transform={`translate(${ox} ${y}) scale(${0.85 + 0.15 * p}) translate(${-ox} ${-y})`}>
      <rect x={left} y={y} width={w} height={h} rx={Math.min(22, h / 2)} fill={fill} />
      {lines.map((ln, i) => (
        <text key={i} x={left + pad} y={y + pad * 0.65 + size * (1.25 * i + 0.95)} fontSize={size} fontWeight={600} fill={color}>
          {ln}
        </text>
      ))}
    </g>
  );
};

/** A path drawn along its length, `draw` 0..1. */
export const Wire: React.FC<{ d: string; draw: number; color?: string; width?: number }> = ({ d, draw, color = K.no, width = 7 }) => {
  const p = cl(draw);
  if (p <= 0.001) return null;
  return <path d={d} pathLength={1} strokeDasharray={`${p} 1`} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" />;
};
