// Drawn parts shared by this video's bespoke scenes: the two padlocks (old brass, new steel with
// a grid of dots), the hairline scratch, the quantum computer sketched in dashed lines, the
// marker that climbs the chart, pills, chips, a bank and a chat bubble.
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
  /** Keypad of the new padlock: a neutral, since teal means "solved" in this video. */
  ice: '#dbeafe',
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
  /** An ice-white halo around the body, 0..1 (this one wins). */
  glow?: number;
}> = ({ x, y, s = 1, kind, rot = 0, opacity = 1, open = 0, dots = 1, danger = 0, flipX = 1, glow = 0 }) => {
  if (opacity <= 0.001) return null;
  const brass = kind === 'brass';
  const body = brass ? K.brass : K.steel;
  const hi = brass ? K.brassHi : K.steelHi;
  const lo = brass ? K.brassLo : K.steelLo;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * flipX} ${s})`} opacity={opacity}>
      {danger > 0.01 && <rect x={-118} y={-78} width={236} height={196} rx={34} fill="none" stroke={K.red} strokeWidth={10} opacity={danger * 0.9} />}
      {glow > 0.01 && (
        <>
          <rect x={-126} y={-86} width={252} height={212} rx={40} fill="none" stroke={K.ice} strokeWidth={22} opacity={glow * 0.22} />
          <rect x={-116} y={-76} width={232} height={192} rx={32} fill="none" stroke={K.ice} strokeWidth={8} opacity={glow * 0.9} />
        </>
      )}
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
            return <circle key={k} cx={-54 + i * 36} cy={-4 + j * 24} r={8} fill={lit ? K.ice : K.steelLo} opacity={lit ? 1 : 0.7} />;
          })}
          <path d="M -54 -4 L 54 68 M -54 44 L 18 -4 M -18 68 L 54 20" stroke={K.ice} strokeWidth={2.5} opacity={0.3 * Math.min(1, dots)} />
        </>
      )}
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


/**
 * The one scratch on the new padlock: a short amber notch on the top-right corner of the body,
 * outside the keypad, never a line across the lock (that reads as crossed out, broken). Same
 * x, y, s as the <Padlock> it lies on; `draw` 0..1 scores it.
 */
export const NOTCH = { x0: 62, y0: -57, x1: 89, y1: -33 };
export const Notch: React.FC<{ x: number; y: number; s?: number; draw?: number; opacity?: number }> = ({ x, y, s = 1, draw = 1, opacity = 1 }) => {
  if (draw <= 0.001 || opacity <= 0.001) return null;
  const x1 = lerp(NOTCH.x0, NOTCH.x1, draw);
  const y1 = lerp(NOTCH.y0, NOTCH.y1, draw);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
      <line x1={NOTCH.x0} y1={NOTCH.y0} x2={x1} y2={y1} stroke={K.ink} strokeWidth={13} strokeLinecap="round" />
      <line x1={NOTCH.x0} y1={NOTCH.y0} x2={x1} y2={y1} stroke={K.amber} strokeWidth={6.5} strokeLinecap="round" />
    </g>
  );
};

/** A small outlined label that starts at x (left edge), centred on y: a dot or a tick, then the text. */
export const Pill: React.FC<{ x: number; y: number; text: string; color: string; size?: number; opacity?: number; scale?: number; tick?: number; dot?: boolean }> = ({
  x,
  y,
  text,
  color,
  size = 28,
  opacity = 1,
  scale = 1,
  tick = 0,
  dot = true,
}) => {
  if (opacity <= 0.001) return null;
  const h = size * 1.5;
  const lead = dot ? size * 0.9 : 0;
  const w = textW(text, size) + size * 1.1 + lead;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      <rect x={0} y={-h / 2} width={w} height={h} rx={h / 2} fill="rgba(10,14,28,0.92)" stroke={color} strokeWidth={3.5} />
      {dot && <circle cx={size * 0.8} cy={0} r={size * 0.26} fill={color} opacity={1 - tick} />}
      {dot && tick > 0.01 && (
        <path d={`M ${size * 0.5} 0 l ${size * 0.22} ${size * 0.24} l ${size * 0.42} ${-size * 0.5}`} fill="none" stroke={color} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" opacity={tick} />
      )}
      <text x={size * 0.55 + lead} y={1} dominantBaseline="central" fontSize={size} fontWeight={700} fill={color}>
        {text}
      </text>
    </g>
  );
};
/** Width of a <Pill> with this text, to lay several out. */
export const pillW = (text: string, size = 28, dot = true): number => textW(text, size) + size * 1.1 + (dot ? size * 0.9 : 0);

/** The marker that climbs the chart: the AI, as the cast's robot in a ring. Centred on (x, y). */
export const Marker: React.FC<{ x: number; y: number; r?: number; opacity?: number }> = ({ x, y, r = 46, opacity = 1 }) => (
  <g opacity={opacity}>
    <circle cx={x} cy={y} r={r + 9} fill={K.teal} opacity={0.22} />
    <circle cx={x} cy={y} r={r} fill="#e9eef8" stroke={K.teal} strokeWidth={5} />
    <Pic src="cast/robot-my-agent.png" x={x - r * 0.86} y={y - r * 0.9} w={r * 1.72} h={r * 1.72} />
  </g>
);

/** The rail the marker moves on: a dotted line, no arrowhead. */
export const Rail: React.FC<{ x: number; y0: number; y1: number; opacity?: number }> = ({ x, y0, y1, opacity = 1 }) => (
  <line x1={x} y1={y0} x2={x} y2={y1} stroke={alpha(C.muted, 0.5)} strokeWidth={5} strokeDasharray="2 14" strokeLinecap="round" opacity={opacity} />
);

/** A bank: pediment, four columns, steps. Origin at the middle of its base; 200 wide, 190 tall. */
export const Bank: React.FC<{ x: number; y: number; s?: number; opacity?: number }> = ({ x, y, s = 1, opacity = 1 }) =>
  opacity <= 0.001 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity} stroke={K.ink} strokeWidth={6} strokeLinejoin="round">
      <rect x={-100} y={-22} width={200} height={22} rx={3} fill="#9aa7bd" />
      {[-66, -22, 22, 66].map((cx) => (
        <rect key={cx} x={cx - 13} y={-118} width={26} height={96} fill="#dfe6f1" />
      ))}
      <rect x={-92} y={-138} width={184} height={22} fill="#b9c4d6" />
      <path d="M -104 -138 L 0 -190 L 104 -138 Z" fill="#dfe6f1" />
    </g>
  );

/** A hospital: a block with windows and a cross. Origin at the middle of its base; 180 wide, 230 tall. */
export const Hospital: React.FC<{ x: number; y: number; s?: number; opacity?: number }> = ({ x, y, s = 1, opacity = 1 }) =>
  opacity <= 0.001 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity} stroke={K.ink} strokeWidth={6} strokeLinejoin="round">
      <rect x={-90} y={-230} width={180} height={230} rx={6} fill="#dfe6f1" />
      <rect x={-34} y={-206} width={68} height={68} rx={8} fill="#ffffff" />
      <path d="M -9 -194 h 18 v 13 h 13 v 18 h -13 v 13 h -18 v -13 h -13 v -18 h 13 Z" fill={K.redDeep} stroke="none" />
      {[-58, 58].map((cx) => [-120, -74].map((cy) => <rect key={`${cx}${cy}`} x={cx - 15} y={cy} width={30} height={30} fill="#7f93b3" strokeWidth={4} />))}
      <rect x={-22} y={-56} width={44} height={56} fill="#7f93b3" />
    </g>
  );

/** A power pylon: a lattice tower with three arms. Origin at the middle of its base; 150 wide, 300 tall. */
export const Pylon: React.FC<{ x: number; y: number; s?: number; opacity?: number }> = ({ x, y, s = 1, opacity = 1 }) =>
  opacity <= 0.001 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity} fill="none" stroke="#b9c4d6" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round">
      <path d="M -52 0 L -12 -300 M 52 0 L 12 -300 M -12 -300 H 12" />
      <path d="M -44 -60 L 36 -120 M 44 -60 L -36 -120 M -36 -120 L 24 -190 M 36 -120 L -24 -190 M -44 -60 H 44 M -36 -120 H 36" strokeWidth={5} />
      <path d="M -75 -190 H 75 M -60 -248 H 60 M -75 -190 L -20 -214 M 75 -190 L 20 -214 M -60 -248 L -16 -270 M 60 -248 L 16 -270" />
      <path d="M -75 -190 v 16 M 75 -190 v 16 M -60 -248 v 16 M 60 -248 v 16" stroke={K.amber} />
    </g>
  );

/** A chat bubble with three dots. Centred on (x, y); 100 wide, 80 tall. */
export const Bubble: React.FC<{ x: number; y: number; s?: number; opacity?: number }> = ({ x, y, s = 1, opacity = 1 }) =>
  opacity <= 0.001 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
      <path d="M -50 -40 H 50 A 14 14 0 0 1 64 -26 V 12 A 14 14 0 0 1 50 26 H -8 L -34 48 V 26 H -50 A 14 14 0 0 1 -64 12 V -26 A 14 14 0 0 1 -50 -40 Z" fill="#dfe6f1" stroke={K.ink} strokeWidth={6} strokeLinejoin="round" transform="scale(0.78)" />
      {[-22, 0, 22].map((cx) => (
        <circle key={cx} cx={cx} cy={-6} r={6} fill={K.ink} />
      ))}
    </g>
  );
