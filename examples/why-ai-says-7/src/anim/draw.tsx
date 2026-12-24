// Shared drawing pieces of this video's bespoke scenes. Every scene is laid out in landscape frame
// pixels (1920x1080; stage x 160-1760, y 140-830). The long video renders landscape only; in the
// vertical frame the same drawing is fitted, scaled down, into the vertical stage (a stopgap).
import React from 'react';
import { AbsoluteFill, staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import { fitInto, stageBox } from './canvas.ts';
import { wrap } from './chat.tsx';

export const cl = (x: number) => (Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0);

/** A soft glow around a group, `a` in [0, 1]. */
export const glow = (color: string, a: number): React.CSSProperties =>
  a > 0.01 ? { filter: `drop-shadow(0 0 ${Math.round(22 * a)}px ${alpha(color, 0.8 * cl(a))})` } : {};

/** The full frame, drawn in landscape pixels; fitted into the vertical stage for the vertical cut. */
export const LFrame: React.FC<{ vertical: boolean; children: React.ReactNode; zoom?: number; zx?: number; zy?: number }> = ({
  vertical,
  children,
  zoom = 1,
  zx = 960,
  zy = 485,
}) => {
  const z = <g transform={`translate(${zx} ${zy}) scale(${zoom}) translate(${-zx} ${-zy})`}>{children}</g>;
  return (
    <AbsoluteFill style={{ fontFamily }}>
      <svg
        width={vertical ? 1080 : 1920}
        height={vertical ? 1920 : 1080}
        viewBox={vertical ? '0 0 1080 1920' : '0 0 1920 1080'}
        style={{ position: 'absolute', left: 0, top: 0, fontFamily }}
      >
        {vertical ? <g transform={fitInto(stageBox(false), stageBox(true)).transform}>{z}</g> : z}
      </svg>
    </AbsoluteFill>
  );
};

/** A picture from public/, centred on (x, y) at width w (height from the aspect `ar` = h/w). */
export const Pic: React.FC<{ src: string; x: number; y: number; w: number; ar?: number; opacity?: number; rot?: number; flip?: boolean; scale?: number }> = ({
  src,
  x,
  y,
  w,
  ar = 1,
  opacity = 1,
  rot = 0,
  flip = false,
  scale = 1,
}) => {
  if (opacity <= 0.001) return null;
  const h = w * ar;
  return (
    <g opacity={cl(opacity)} transform={`translate(${x} ${y}) rotate(${rot}) scale(${(flip ? -1 : 1) * scale} ${scale})`}>
      <image href={staticFile(src)} x={-w / 2} y={-h / 2} width={w} height={h} preserveAspectRatio="xMidYMid meet" />
    </g>
  );
};

/** Text wrapped to `maxChars` per line, top-left at (x, y) (first baseline at y + size). */
export const Para: React.FC<{
  x: number;
  y: number;
  text: string;
  size: number;
  maxChars: number;
  color?: string;
  weight?: number;
  anchor?: 'start' | 'middle';
  lineH?: number;
  opacity?: number;
  /** Characters shown, 0..1 (typed out). */
  typed?: number;
  italic?: boolean;
}> = ({ x, y, text, size, maxChars, color = C.text, weight = 700, anchor = 'start', lineH = 1.3, opacity = 1, typed = 1, italic = false }) => {
  if (opacity <= 0.001) return null;
  const lines = wrap(text, maxChars);
  let shown = Math.ceil(text.length * cl(typed));
  return (
    <g opacity={cl(opacity)}>
      {lines.map((ln, i) => {
        const part = ln.slice(0, Math.max(0, shown));
        shown -= ln.length + 1;
        if (!part) return null;
        return (
          <text key={i} x={x} y={y + size + i * size * lineH} fontSize={size} fontWeight={weight} fill={color} textAnchor={anchor} fontStyle={italic ? 'italic' : undefined}>
            {part}
          </text>
        );
      })}
    </g>
  );
};

/** Number of lines `text` wraps into. */
export const linesOf = (text: string, maxChars: number) => wrap(text, maxChars).length;

/** A rounded card with an optional title strip. */
export const Card: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  opacity?: number;
  lit?: number;
  color?: string;
  fill?: string;
  dashed?: boolean;
  r?: number;
}> = ({ x, y, w, h, opacity = 1, lit = 0, color = C.accentText, fill = C.card, dashed = false, r = 24 }) => {
  if (opacity <= 0.001) return null;
  return (
    <g opacity={cl(opacity)} style={glow(color, lit)}>
      <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke={alpha(color, 0.45 + 0.55 * cl(lit))} strokeWidth={4} strokeDasharray={dashed ? '14 10' : undefined} />
    </g>
  );
};

/** A tilted rubber stamp ("seen most", "mixed up"). `pop` 0..1 drops it in. */
export const Stamp: React.FC<{ x: number; y: number; text: string; pop: number; color?: string; size?: number; rot?: number; opaque?: boolean }> = ({
  x,
  y,
  text,
  pop,
  color = C.marker,
  size = 40,
  rot = -8,
  opaque = false,
}) => {
  const p = cl(pop);
  if (p <= 0.001) return null;
  const w = text.length * size * 0.66 + size * 1.4;
  const h = size * 1.8;
  const s = 1.6 - 0.6 * p;
  return (
    <g opacity={p} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={12} fill={opaque ? C.bg0 : alpha(C.bg0, 0.85)} stroke={color} strokeWidth={6} />
      <rect x={-w / 2 + 9} y={-h / 2 + 9} width={w - 18} height={h - 18} rx={8} fill="none" stroke={alpha(color, 0.6)} strokeWidth={2} />
      <text x={0} y={size * 0.36} textAnchor="middle" fontSize={size} fontWeight={900} fill={color} letterSpacing="0.06em">
        {text.toUpperCase()}
      </text>
    </g>
  );
};

/** A round badge with a tick or a cross. */
export const Mark: React.FC<{ x: number; y: number; r: number; kind: 'tick' | 'cross' | 'q'; pop: number; color?: string }> = ({ x, y, r, kind, pop, color }) => {
  const p = cl(pop);
  if (p <= 0.001) return null;
  const c = color ?? (kind === 'tick' ? C.ok : kind === 'cross' ? C.marker : C.warm);
  return (
    <g opacity={p} transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * p})`}>
      <circle r={r} fill={c} />
      {kind === 'tick' && (
        <path d={`M ${-r * 0.45} ${0} L ${-r * 0.1} ${r * 0.35} L ${r * 0.5} ${-r * 0.35}`} fill="none" stroke={C.bg0} strokeWidth={r * 0.22} strokeLinecap="round" strokeLinejoin="round" />
      )}
      {kind === 'cross' && (
        <path d={`M ${-r * 0.35} ${-r * 0.35} L ${r * 0.35} ${r * 0.35} M ${r * 0.35} ${-r * 0.35} L ${-r * 0.35} ${r * 0.35}`} stroke={C.bg0} strokeWidth={r * 0.22} strokeLinecap="round" />
      )}
      {kind === 'q' && (
        <text x={0} y={r * 0.38} textAnchor="middle" fontSize={r * 1.15} fontWeight={900} fill={C.bg0}>
          ?
        </text>
      )}
    </g>
  );
};

/** A pill-shaped label ("mechanism", "PubMed"). */
export const Chip: React.FC<{ x: number; y: number; text: string; size?: number; opacity?: number; lit?: number; color?: string; anchor?: 'start' | 'middle' }> = ({
  x,
  y,
  text,
  size = 26,
  opacity = 1,
  lit = 0,
  color = C.accentText,
  anchor = 'start',
}) => {
  if (opacity <= 0.001) return null;
  const w = text.length * size * 0.56 + size * 1.4;
  const h = size * 1.7;
  const left = anchor === 'middle' ? x - w / 2 : x;
  return (
    <g opacity={cl(opacity)} style={glow(color, lit)}>
      <rect x={left} y={y - h / 2} width={w} height={h} rx={h / 2} fill={alpha(color, 0.14 + 0.2 * cl(lit))} stroke={alpha(color, 0.5 + 0.5 * cl(lit))} strokeWidth={3} />
      <text x={left + w / 2} y={y + size * 0.36} textAnchor="middle" fontSize={size} fontWeight={700} fill={C.text}>
        {text}
      </text>
    </g>
  );
};

/** Width of a Chip, for layout. */
export const chipW = (text: string, size = 26) => text.length * size * 0.56 + size * 1.4;

/** A title over the stage. */
export const Title: React.FC<{ x?: number; y: number; text: string; size?: number; opacity?: number; color?: string }> = ({ x = 960, y, text, size = 52, opacity = 1, color = C.text }) =>
  opacity <= 0.001 ? null : (
    <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight={800} fill={color} opacity={cl(opacity)} letterSpacing="-0.01em">
      {text}
    </text>
  );

/** A small muted caption-like label. */
export const Note: React.FC<{ x: number; y: number; text: string; size?: number; opacity?: number; anchor?: 'start' | 'middle' | 'end'; color?: string; weight?: number }> = ({
  x,
  y,
  text,
  size = 26,
  opacity = 1,
  anchor = 'middle',
  color = C.muted,
  weight = 600,
}) =>
  opacity <= 0.001 ? null : (
    <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={weight} fill={color} opacity={cl(opacity)}>
      {text}
    </text>
  );
