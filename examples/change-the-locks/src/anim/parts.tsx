// Drawn parts shared by this video's bespoke scenes: the two padlocks (old brass, new steel with
// a grid of dots), the gold coin, the quantum computer sketched in dashed lines, chips and stamps.
// Everything is SVG in vertical frame pixels, drawn inside <Canvas design="vertical">.
import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';

/** Drawing colours (objects only; text and cards use the brand tokens). */
export const K = {
  ink: '#0b1020',
  brass: '#d6a032',
  brassHi: '#f6d77e',
  brassLo: '#8a5a14',
  steel: '#a9bccf',
  steelHi: '#e8f0f8',
  steelLo: '#4d6077',
  teal: '#2dd4bf',
  tealHi: '#99f6e4',
  amber: '#fbbf24',
  amberHi: '#fde68a',
  red: '#f87171',
  redDeep: '#dc2626',
  green: '#4ade80',
  gold: '#f7b928',
  goldHi: '#fde68a',
  goldLo: '#b45309',
  wood: '#8b5a2b',
  woodHi: '#b07a43',
  woodLo: '#5b3716',
  iron: '#56617a',
  paper: '#f4f1e8',
} as const;

export const lerp = (a: number, b: number, p: number): number => a + (b - a) * p;

/** Rough width of a text in Inter at `size` px (bold), to size chips without measuring the DOM. */
export const textW = (s: string, size: number): number =>
  [...s].reduce((n, ch) => {
    if (ch === ' ') return n + 0.28;
    if (/[A-Z]/.test(ch)) return n + (/[MW]/.test(ch) ? 0.9 : /[IJ]/.test(ch) ? 0.36 : 0.7);
    if (/[0-9−%=×?]/.test(ch)) return n + 0.64;
    if (/[.,:;'’·!|]/.test(ch)) return n + 0.3;
    if (/[mw]/.test(ch)) return n + 0.88;
    if (/[iljtfr]/.test(ch)) return n + 0.38;
    return n + 0.6;
  }, 0) * size;

/** A PNG from public/ placed in frame pixels (waits for the image before the frame renders). */
export const Pic: React.FC<{ src: string; x: number; y: number; w: number; h: number; opacity?: number; radius?: number; border?: string }> = ({
  src,
  x,
  y,
  w,
  h,
  opacity = 1,
  radius = 0,
  border,
}) => (
  <foreignObject x={x} y={y} width={w} height={h}>
    <Img
      src={staticFile(src)}
      style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block', opacity, borderRadius: radius, boxSizing: 'border-box', border }}
    />
  </foreignObject>
);

const TONES = {
  plain: { bg: alpha(C.card, 0.96), border: alpha(C.muted, 0.6), color: C.text },
  ok: { bg: 'rgba(18,44,30,0.94)', border: K.green, color: '#bbf7d0' },
  bad: { bg: 'rgba(58,24,28,0.95)', border: K.red, color: '#fecaca' },
  accent: { bg: 'rgba(30,30,70,0.96)', border: C.accentText, color: C.text },
  night: { bg: 'rgba(22,34,52,0.96)', border: '#5eead4', color: '#ccfbf1' },
  amber: { bg: 'rgba(56,40,10,0.96)', border: K.amber, color: K.amberHi },
} as const;
export type Tone = keyof typeof TONES;

/** A rounded label, centred on (x, y). `text` may be several lines. `pop` scales it in. */
export const Chip: React.FC<{
  x: number;
  y: number;
  text: string | string[];
  size?: number;
  tone?: Tone;
  rot?: number;
  opacity?: number;
  scale?: number;
  weight?: number;
}> = ({ x, y, text, size = 44, tone = 'plain', rot = 0, opacity = 1, scale = 1, weight = 700 }) => {
  if (opacity <= 0.001) return null;
  const lines = Array.isArray(text) ? text : [text];
  const tn = TONES[tone];
  const lh = size * 1.22;
  const w = Math.max(...lines.map((l) => textW(l, size))) + size * 1.2;
  const h = lines.length * lh + size * 0.7;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`} opacity={opacity}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={size * 0.42} fill={tn.bg} stroke={tn.border} strokeWidth={4} />
      {lines.map((l, i) => (
        <text key={i} x={0} y={(i - (lines.length - 1) / 2) * lh} textAnchor="middle" dominantBaseline="central" fontSize={size} fontWeight={weight} fill={tn.color}>
          {l}
        </text>
      ))}
    </g>
  );
};

/**
 * A padlock centred on its body: body 200 x 160 (x -100..100, y -60..100), shackle up to y -150.
 * `kind` brass is the old lock (keyhole, scratches); steel is the new one (a grid of dots, lit
 * from the first to the last as `dots` goes 0..1). `open` 0..1 lifts and swings the shackle.
 */
export const Padlock: React.FC<{
  x: number;
  y: number;
  s?: number;
  kind: 'brass' | 'steel';
  rot?: number;
  opacity?: number;
  open?: number;
  dots?: number;
  danger?: number;
  flipX?: number;
}> = ({ x, y, s = 1, kind, rot = 0, opacity = 1, open = 0, dots = 1, danger = 0, flipX = 1 }) => {
  if (opacity <= 0.001) return null;
  const brass = kind === 'brass';
  const body = brass ? K.brass : K.steel;
  const hi = brass ? K.brassHi : K.steelHi;
  const lo = brass ? K.brassLo : K.steelLo;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * flipX} ${s})`} opacity={opacity}>
      {danger > 0.01 && <rect x={-118} y={-78} width={236} height={196} rx={34} fill="none" stroke={K.red} strokeWidth={10} opacity={danger * 0.9} />}
      <g transform={`translate(0 ${-26 * open}) rotate(${-28 * open} 55 -60)`}>
        <path d="M -55 -50 V -95 A 55 55 0 0 1 55 -95 V -50" fill="none" stroke={K.ink} strokeWidth={38} strokeLinecap="butt" />
        <path d="M -55 -50 V -95 A 55 55 0 0 1 55 -95 V -50" fill="none" stroke={brass ? '#c9ccd4' : K.steelHi} strokeWidth={26} strokeLinecap="butt" />
        <path d="M -62 -92 A 62 62 0 0 1 -20 -152" fill="none" stroke="#ffffff" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
      </g>
      <rect x={-100} y={-60} width={200} height={160} rx={24} fill={body} stroke={K.ink} strokeWidth={6} />
      <rect x={-88} y={-50} width={176} height={22} rx={11} fill={hi} opacity={0.75} />
      <path d="M -97 62 H 97 V 76 A 21 21 0 0 1 76 97 H -76 A 21 21 0 0 1 -97 76 Z" fill={lo} opacity={0.35} />
      {brass ? (
        <>
          <circle cx={0} cy={8} r={19} fill={K.ink} />
          <path d="M -9 12 L -15 62 H 15 L 9 12 Z" fill={K.ink} />
          <path d="M -78 44 l 22 -12 M 52 -8 l 26 10 M 60 70 l 18 -8" stroke={lo} strokeWidth={4} strokeLinecap="round" opacity={0.8} />
          <circle cx={-82} cy={82} r={6} fill={lo} />
          <circle cx={82} cy={82} r={6} fill={lo} />
        </>
      ) : (
        <>
          <rect x={-78} y={-22} width={156} height={108} rx={14} fill={K.ink} opacity={0.82} />
          {Array.from({ length: 16 }, (_, k) => {
            const i = k % 4;
            const j = Math.floor(k / 4);
            const lit = dots * 16 > k;
            return <circle key={k} cx={-54 + i * 36} cy={-4 + j * 24} r={8} fill={lit ? K.teal : K.steelLo} opacity={lit ? 1 : 0.7} />;
          })}
          <path d="M -54 -4 L 54 68 M -54 44 L 18 -4 M -18 68 L 54 20" stroke={K.tealHi} strokeWidth={2.5} opacity={0.35 * Math.min(1, dots)} />
        </>
      )}
    </g>
  );
};

/** A plain gold coin of radius 100 (no logo): ridged rim, inner ring, a shine. `rot` in degrees. */
export const Coin: React.FC<{ x: number; y: number; s?: number; rot?: number; opacity?: number }> = ({ x, y, s = 1, rot = 0, opacity = 1 }) => {
  if (opacity <= 0.001) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
      <g transform={`rotate(${rot})`}>
        <circle r={100} fill={K.gold} stroke={K.ink} strokeWidth={6} />
        {Array.from({ length: 24 }, (_, i) => (
          <line key={i} x1={0} y1={-97} x2={0} y2={-86} stroke={K.goldLo} strokeWidth={5} transform={`rotate(${i * 15})`} />
        ))}
        <circle r={76} fill="none" stroke={K.goldLo} strokeWidth={6} />
        <circle r={62} fill={K.goldHi} opacity={0.35} />
      </g>
      <path d="M -68 -44 A 82 82 0 0 1 -20 -78" fill="none" stroke="#ffffff" strokeWidth={8} strokeLinecap="round" opacity={0.75} />
    </g>
  );
};

/**
 * A quantum computer as a sketch: the hanging "chandelier" of plates and rods, in dashed lines.
 * Origin at the top centre; about 360 wide and 420 tall. `draw` 0..1 sketches it from the top;
 * `solid` 0..1 fills it in (it exists); `id` must be unique on the page (clip path).
 */
export const QuantumSketch: React.FC<{ id: string; x: number; y: number; s?: number; draw?: number; solid?: number; opacity?: number }> = ({
  id,
  x,
  y,
  s = 1,
  draw = 1,
  solid = 0,
  opacity = 1,
}) => {
  if (opacity <= 0.001 || draw <= 0.001) return null;
  const plates = [
    { y: 26, rx: 170 },
    { y: 122, rx: 136 },
    { y: 212, rx: 102 },
    { y: 292, rx: 70 },
  ];
  const shape = (stroke: string, dash: string | undefined, fill: string) => (
    <>
      <line x1={0} y1={0} x2={0} y2={26} stroke={stroke} strokeWidth={8} strokeDasharray={dash} />
      {plates.map((p, i) => {
        const next = plates[i + 1];
        return (
          <g key={i}>
            {next && (
              <>
                <line x1={-next.rx + 14} y1={p.y} x2={-next.rx + 14} y2={next.y} stroke={stroke} strokeWidth={6} strokeDasharray={dash} />
                <line x1={next.rx - 14} y1={p.y} x2={next.rx - 14} y2={next.y} stroke={stroke} strokeWidth={6} strokeDasharray={dash} />
                <path
                  d={`M ${-next.rx * 0.35} ${p.y + 8} q 16 ${(next.y - p.y) / 4} 0 ${(next.y - p.y) / 2} t 0 ${(next.y - p.y) / 2 - 8}`}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={4}
                  strokeDasharray={dash}
                />
                <path
                  d={`M ${next.rx * 0.35} ${p.y + 8} q -16 ${(next.y - p.y) / 4} 0 ${(next.y - p.y) / 2} t 0 ${(next.y - p.y) / 2 - 8}`}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={4}
                  strokeDasharray={dash}
                />
              </>
            )}
            <ellipse cx={0} cy={p.y} rx={p.rx} ry={p.rx * 0.17} fill={fill} stroke={stroke} strokeWidth={7} strokeDasharray={dash} />
          </g>
        );
      })}
      <path d="M -42 300 V 384 A 42 12 0 0 0 42 384 V 300" fill={fill} stroke={stroke} strokeWidth={7} strokeDasharray={dash} />
      <ellipse cx={0} cy={384} rx={42} ry={12} fill="none" stroke={stroke} strokeWidth={5} strokeDasharray={dash} />
    </>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
      <clipPath id={id}>
        <rect x={-200} y={-10} width={400} height={430 * draw} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <g opacity={1 - solid}>{shape(C.accentText, '16 11', 'none')}</g>
        {solid > 0.01 && <g opacity={solid}>{shape('#c7d2fe', undefined, alpha(C.accent, 0.55))}</g>}
      </g>
    </g>
  );
};

/** A green tick in a circle, radius 50. */
export const Tick: React.FC<{ x: number; y: number; s?: number; opacity?: number }> = ({ x, y, s = 1, opacity = 1 }) =>
  opacity <= 0.001 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
      <circle r={50} fill="#16a34a" stroke={K.ink} strokeWidth={6} />
      <path d="M -24 2 L -6 22 L 26 -18" fill="none" stroke="#ffffff" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

/** A red cross in a circle, radius 50. */
export const Cross: React.FC<{ x: number; y: number; s?: number; opacity?: number }> = ({ x, y, s = 1, opacity = 1 }) =>
  opacity <= 0.001 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
      <circle r={50} fill={K.redDeep} stroke={K.ink} strokeWidth={6} />
      <path d="M -20 -20 L 20 20 M 20 -20 L -20 20" fill="none" stroke="#ffffff" strokeWidth={12} strokeLinecap="round" />
    </g>
  );
