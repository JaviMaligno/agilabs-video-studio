// Shared drawings for this video's bespoke scenes (SVG, in the 960 x 1090 stage units used by
// Prompts, Notes and TestBars). The page and the rubber stamp are generated drawings (Codex, in
// the house style of the booklets of the longer-manual reel) under public/draw/.
import React from 'react';
import { staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';

export const W = 960;
export const H = 1090;
export const GREEN = '#4ade80';
export const RED = '#f87171';
export const AMBER = '#fbbf24';
export const INK = '#1b2a44';
export const PAPER = '#eef2f8';
export const STICKY_K = '#fde68a';
export const STICKY_V = '#fbcfe8';

/** The generated page: where the drawn sheet sits inside its square PNG (alpha bbox, fractions). */
const PAGE = { src: 'draw/page.png', left: 0.2, right: 0.8, top: 0.071, bottom: 0.929 };
/** The generated rubber stamp: its drawn box and where the rubber pad's bottom edge sits. */
const RSTAMP = { src: 'draw/stamp.png', left: 0.189, right: 0.81, top: 0.097, bottom: 0.903 };

/** The document page placed so its drawn sheet fills the box x, y, w, h. */
export const Page: React.FC<{ x: number; y: number; w: number; h: number; opacity?: number }> = ({ x, y, w, h, opacity = 1 }) => {
  const sw = w / (PAGE.right - PAGE.left);
  const sh = h / (PAGE.bottom - PAGE.top);
  return (
    <image
      href={staticFile(PAGE.src)}
      x={x - PAGE.left * sw}
      y={y - PAGE.top * sh}
      width={sw}
      height={sh}
      preserveAspectRatio="none"
      opacity={opacity}
    />
  );
};

/** The rubber stamp, its pad's bottom centre at (cx, bottom), drawn `h` tall. */
export const RubberStamp: React.FC<{ cx: number; bottom: number; h: number; rot?: number; opacity?: number }> = ({ cx, bottom, h, rot = 0, opacity = 1 }) => {
  const size = h / (RSTAMP.bottom - RSTAMP.top);
  const x = cx - size / 2;
  const y = bottom - RSTAMP.bottom * size;
  return (
    <g transform={`rotate(${rot} ${cx} ${bottom})`} opacity={opacity}>
      <image href={staticFile(RSTAMP.src)} x={x} y={y} width={size} height={size} />
    </g>
  );
};

/** A landscape paper card (the document as a block of a prompt): dog-ear, text lines, a label. */
export const DocCard: React.FC<{ x: number; y: number; w: number; h: number; label?: string; glow?: string; glowOn?: number; grey?: number }> = ({
  x,
  y,
  w,
  h,
  label = 'document',
  glow,
  glowOn = 0,
  grey = 0,
}) => {
  const ear = Math.min(34, h * 0.3);
  const paper = grey > 0 ? mix(PAPER, '#64748b', grey) : PAPER;
  return (
    <g>
      {glow && glowOn > 0.01 && <rect x={x - 12} y={y - 12} width={w + 24} height={h + 24} rx={26} fill="none" stroke={glow} strokeWidth={10} opacity={glowOn} />}
      <path d={`M ${x + 14} ${y} L ${x + w - ear} ${y} L ${x + w} ${y + ear} L ${x + w} ${y + h - 14} Q ${x + w} ${y + h} ${x + w - 14} ${y + h} L ${x + 14} ${y + h} Q ${x} ${y + h} ${x} ${y + h - 14} L ${x} ${y + 14} Q ${x} ${y} ${x + 14} ${y} Z`} fill={paper} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M ${x + w - ear} ${y} L ${x + w - ear} ${y + ear} L ${x + w} ${y + ear}`} fill={mix(paper, '#94a3b8', 0.4)} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <text x={x + 26} y={y + 46} fontSize={34} fontWeight={800} fill={INK}>
        {label}
      </text>
      {[0, 1].map((i) => (
        <rect key={i} x={x + 26} y={y + 66 + i * 22} width={(w - 70) * (i === 1 ? 0.6 : 0.9)} height={10} rx={5} fill={alpha('#64748b', 0.55)} />
      ))}
    </g>
  );
};

/** A plain block of a prompt (other text): slate card with text lines; `wiggle` shuffles them. */
export const Block: React.FC<{ x: number; y: number; w: number; h: number; seed?: number; changing?: number; label?: string; labelColor?: string; dim?: number }> = ({
  x,
  y,
  w,
  h,
  seed = 0,
  changing = 0,
  label,
  labelColor,
  dim = 0,
}) => {
  const lens = [0.85, 0.55, 0.7, 0.4, 0.9, 0.6];
  const k = Math.floor(seed);
  return (
    <g opacity={1 - 0.6 * dim}>
      <rect x={x} y={y} width={w} height={h} rx={18} fill="#334155" stroke={changing > 0.01 ? AMBER : '#64748b'} strokeWidth={changing > 0.01 ? 6 : 4} />
      {label && (
        <text x={x + 22} y={y + 40} fontSize={28} fontWeight={700} fill={labelColor ?? C.muted}>
          {label}
        </text>
      )}
      {[0, 1, 2].map((i) => {
        const l = lens[(i + k) % lens.length];
        const yy = y + (label ? 58 : 26) + i * 24;
        if (yy + 10 > y + h - 8) return null;
        return <rect key={i} x={x + 22} y={yy} width={(w - 44) * l} height={11} rx={5} fill={changing > 0.01 && i === (k % 3) ? AMBER : alpha(C.muted, 0.45)} />;
      })}
    </g>
  );
};

/** A rounded chip with a label (the price tags, "KV cache", "exact"...). */
export const Chip: React.FC<{ x: number; y: number; text: string; color: string; p: number; font?: number; rot?: number; fill?: string; textColor?: string }> = ({
  x,
  y,
  text,
  color,
  p,
  font = 36,
  rot = 0,
  fill,
  textColor,
}) => {
  if (p <= 0.001) return null;
  const w = text.length * font * 0.56 + 50;
  const h = font * 1.75;
  const s = 0.75 + 0.25 * Math.min(1, p);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={Math.min(1, p * 1.6)}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.4} fill={fill ?? alpha(color, 0.18)} stroke={color} strokeWidth={5} />
      <text x={0} y={font * 0.35} textAnchor="middle" fontSize={font} fontWeight={800} fill={textColor ?? C.text}>
        {text}
      </text>
    </g>
  );
};

/** An ink mark left by the rubber stamp: a bordered label, slightly rotated. */
export const Ink: React.FC<{ x: number; y: number; text: string; p: number; color?: string; font?: number; rot?: number }> = ({ x, y, text, p, color = RED, font = 26, rot = -6 }) => {
  if (p <= 0.001) return null;
  const w = text.length * font * 0.6 + 22;
  const h = font * 1.45;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${1 + 0.4 * (1 - Math.min(1, p))})`} opacity={Math.min(1, p * 2)}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6} fill="none" stroke={color} strokeWidth={3.5} />
      <text x={0} y={font * 0.36} textAnchor="middle" fontSize={font} fontWeight={800} fill={color}>
        {text}
      </text>
    </g>
  );
};

export const Eye: React.FC<{ x: number; y: number; on: number; s?: number }> = ({ x, y, on, s = 1 }) =>
  on <= 0.01 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={on}>
      <ellipse cx={0} cy={0} rx={38} ry={23} fill={C.text} stroke={INK} strokeWidth={6} />
      <circle cx={6} cy={2} r={13} fill={C.accent} />
      <circle cx={8} cy={0} r={5} fill={INK} />
    </g>
  );

/** A two-part sticky note (key | value), stuck on a word. `fill` greys it out (0 = pale). */
export const Sticky: React.FC<{ x: number; y: number; p: number; w?: number; h?: number; pale?: number; vColor?: string; letters?: boolean; rot?: number }> = ({
  x,
  y,
  p,
  w = 104,
  h = 62,
  pale = 0,
  vColor = STICKY_V,
  letters = true,
  rot = -4,
}) => {
  if (p <= 0.001) return null;
  const k = mix(STICKY_K, '#475569', pale);
  const v = mix(vColor, '#475569', pale);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${0.4 + 0.6 * Math.min(1, p)})`} opacity={Math.min(1, p * 2)}>
      <rect x={-w / 2} y={-h / 2} width={w / 2} height={h} fill={k} stroke={INK} strokeWidth={3.5} />
      <rect x={0} y={-h / 2} width={w / 2} height={h} fill={v} stroke={INK} strokeWidth={3.5} />
      {letters && (
        <>
          <text x={-w / 4} y={h * 0.18} textAnchor="middle" fontSize={h * 0.5} fontWeight={900} fill={INK}>
            K
          </text>
          <text x={w / 4} y={h * 0.18} textAnchor="middle" fontSize={h * 0.5} fontWeight={900} fill={INK}>
            V
          </text>
        </>
      )}
    </g>
  );
};

export const Coin: React.FC<{ x: number; y: number; r?: number; opacity?: number }> = ({ x, y, r = 22, opacity = 1 }) => (
  <g opacity={opacity}>
    <circle cx={x} cy={y} r={r} fill={AMBER} stroke={INK} strokeWidth={4} />
    <circle cx={x} cy={y} r={r * 0.6} fill="none" stroke="#b45309" strokeWidth={3} />
  </g>
);

export const Cross: React.FC<{ x: number; y: number; p: number; size?: number }> = ({ x, y, p, size = 110 }) =>
  p <= 0.01 ? null : (
    <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight={900} fill={RED} opacity={Math.min(1, p * 2)} transform={`rotate(${-10 * (1 - p)} ${x} ${y})`}>
      ✗
    </text>
  );

export const Check: React.FC<{ x: number; y: number; p: number; size?: number }> = ({ x, y, p, size = 110 }) =>
  p <= 0.01 ? null : (
    <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight={900} fill={GREEN} opacity={Math.min(1, p * 2)}>
      ✓
    </text>
  );

/** Mix two #rrggbb colours (t = 0 → a, 1 → b). */
export function mix(a: string, b: string, t: number): string {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const k = Math.min(1, Math.max(0, t));
  const ch = (s: number) => Math.round(((pa >> s) & 255) * (1 - k) + ((pb >> s) & 255) * k);
  return `#${[16, 8, 0].map((s) => ch(s).toString(16).padStart(2, '0')).join('')}`;
}
