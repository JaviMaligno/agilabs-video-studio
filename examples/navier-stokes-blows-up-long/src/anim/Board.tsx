import React from 'react';
import { staticFile } from 'remotion';
import { alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { Canvas } from './Canvas.tsx';
import { fitInto, stageBox } from './canvas.ts';
import { frameState, get, linesFor, type BoardProps, type BoardState } from './Board.state.ts';

export { frameState, linesFor };
export type { BoardProps };

// Chalk on slate, laid out in landscape frame pixels (1920x1080; stage x 160-1760, y 140-830, the
// band under 830 is the captions'). The vertical cut fits the same drawing into its stage.
const CHALK = '#eef1f8';
const CHALK_SOFT = '#cfd6e6';
const GREEN = '#5ee69a';
const AMBER = '#fbbf24';
const VIOLET = '#b49cff';
const INDIGO = '#a5b4fc';
const RED = '#f87171';
const SLATE = '#1b2244';

const TICK = 'M -15 1 L -4 13 L 17 -14';

/** A path drawn in by `p` (0..1), via pathLength. */
const Stroke: React.FC<{ d: string; p: number; color?: string; w?: number; dash?: string; opacity?: number }> = ({ d, p, color = CHALK, w = 5, dash, opacity = 1 }) =>
  p <= 0 ? null : (
    <path
      d={d}
      pathLength={1}
      fill="none"
      stroke={color}
      strokeWidth={w}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={dash ?? '1 1'}
      strokeDashoffset={dash ? 0 : 1 - p}
      opacity={dash ? p * opacity : opacity}
    />
  );

/** Chalk text that fades and slides in. */
const Chalk: React.FC<{ x: number; y: number; p: number; size: number; color?: string; anchor?: 'start' | 'middle' | 'end'; weight?: number; children: React.ReactNode }> = ({
  x,
  y,
  p,
  size,
  color = CHALK,
  anchor = 'middle',
  weight = 700,
  children,
}) =>
  p <= 0 ? null : (
    <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={weight} fill={color} opacity={Math.min(1, p * 1.4)} transform={`translate(0 ${(1 - p) * 14})`}>
      {children}
    </text>
  );

/** A tick drawn in by `p`, centred at (x, y). */
const Tick: React.FC<{ x: number; y: number; p: number; s?: number }> = ({ x, y, p, s = 1.6 }) =>
  p <= 0 ? null : (
    <path d={TICK} transform={`translate(${x} ${y}) scale(${s})`} pathLength={1} fill="none" stroke={GREEN} strokeWidth={8 / s + 2} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - p} />
  );

/** A chalk cross of half-size r, drawn stroke by stroke. */
const Cross: React.FC<{ x: number; y: number; r: number; p: number; color?: string; w?: number }> = ({ x, y, r, p, color = RED, w = 10 }) => (
  <g>
    <Stroke d={`M ${x - r} ${y - r} L ${x + r} ${y + r}`} p={Math.min(1, p * 2)} color={color} w={w} />
    <Stroke d={`M ${x + r} ${y - r} L ${x - r} ${y + r}`} p={Math.max(0, p * 2 - 1)} color={color} w={w} />
  </g>
);

/** A transparent PNG wiped in from the left. */
const Wipe: React.FC<{ id: string; href: string; x: number; y: number; w: number; h: number; p: number }> = ({ id, href, x, y, w, h, p }) =>
  p <= 0 ? null : (
    <g>
      <clipPath id={id}>
        <rect x={x - 10} y={y - 10} width={(w + 20) * p} height={h + 20} />
      </clipPath>
      <image href={staticFile(href)} x={x} y={y} width={w} height={h} clipPath={`url(#${id})`} />
    </g>
  );

// ---------- The arrow field: one smooth velocity field, sampled at any zoom ----------

/** Velocity of the board's flow at normalised point (u, v): smooth, so a zoom shows nearly the same arrow everywhere. */
const vel = (u: number, v: number, T: number): [number, number] => {
  const vx = 1 + 0.45 * Math.sin(2.4 * v + 0.9 * Math.sin(1.3 * u) + 0.25 * T);
  const vy = 0.55 * Math.sin(2.1 * u + 0.6 + 0.18 * T) * Math.cos(1.2 * v);
  return [vx, vy];
};

type FieldOpts = {
  x: number;
  y: number;
  w: number;
  h: number;
  cols: number;
  rows: number;
  T: number;
  /** Left-to-right sweep of the reveal, 0..1. */
  reveal: number;
  /** Area of the flow this box shows, in field units: centre and span. */
  cu?: number;
  cv?: number;
  span?: number;
  color?: string;
  len?: number;
  w0?: number;
  opacity?: number;
  /** Lengthening near (gx, gy) in frame pixels, 0..1 (the "infinite speed" surge). */
  surge?: number;
  gx?: number;
  gy?: number;
  clip?: string;
};

const Field: React.FC<FieldOpts> = (o) => {
  if (o.reveal <= 0) return null;
  const span = o.span ?? 1;
  const cu = o.cu ?? 0;
  const cv = o.cv ?? 0;
  const out: React.ReactNode[] = [];
  const dx = o.w / o.cols;
  const dy = o.h / o.rows;
  const base = o.len ?? Math.min(dx, dy) * 0.62;
  for (let r = 0; r < o.rows; r++) {
    for (let c = 0; c < o.cols; c++) {
      const px = o.x + (c + 0.5) * dx + (r % 2 ? dx * 0.18 : -dx * 0.18);
      const py = o.y + (r + 0.5) * dy;
      const nx = (px - o.x) / o.w;
      const a = Math.max(0, Math.min(1, o.reveal * 1.35 - nx * 0.35) * 1);
      const show = Math.min(1, Math.max(0, (o.reveal * 1.3 - nx) * 4));
      if (show <= 0 || a <= 0) continue;
      const u = cu + (nx - 0.5) * span * 3.2;
      const v = cv + ((py - o.y) / o.h - 0.5) * span * 3.2 * (o.h / o.w);
      const [vx, vy] = vel(u, v, o.T);
      const m = Math.hypot(vx, vy) || 1;
      let L = base * (0.7 + 0.3 * m);
      let col = o.color ?? CHALK;
      if (o.surge && o.surge > 0 && o.gx !== undefined && o.gy !== undefined) {
        const g = Math.exp(-((px - o.gx) ** 2 + (py - o.gy) ** 2) / (2 * 190 ** 2));
        L *= 1 + 2.2 * o.surge * g;
        if (g > 0.35) col = AMBER;
      }
      const ux = vx / m;
      const uy = vy / m;
      const x0 = px - (ux * L) / 2;
      const y0 = py - (uy * L) / 2;
      const x1 = px + (ux * L) / 2;
      const y1 = py + (uy * L) / 2;
      const hx = (s: number) => x1 - ux * 13 + -uy * 8 * s;
      const hy = (s: number) => y1 - uy * 13 + ux * 8 * s;
      out.push(
        <g key={`${r}-${c}`} opacity={show * (o.opacity ?? 0.85)} stroke={col} strokeWidth={o.w0 ?? 3.6} strokeLinecap="round" fill="none">
          <line x1={x0} y1={y0} x2={x1} y2={y1} />
          <polyline points={`${hx(1)},${hy(1)} ${x1},${y1} ${hx(-1)},${hy(-1)}`} />
        </g>,
      );
    }
  }
  return <g clipPath={o.clip ? `url(#${o.clip})` : undefined}>{out}</g>;
};

/** A zoom: a small ring on the source, two guide lines and a big inset ring holding `children`. */
const Zoom: React.FC<{ id: string; sx: number; sy: number; sr: number; ix: number; iy: number; ir: number; p: number; children: React.ReactNode; ring?: string }> = ({
  id,
  sx,
  sy,
  sr,
  ix,
  iy,
  ir,
  p,
  children,
  ring = VIOLET,
}) => {
  if (p <= 0) return null;
  const ang = Math.atan2(iy - sy, ix - sx);
  const n1 = ang + Math.PI / 2;
  const n2 = ang - Math.PI / 2;
  return (
    <g opacity={Math.min(1, p * 1.5)}>
      <circle cx={sx} cy={sy} r={sr} fill="none" stroke={ring} strokeWidth={4} />
      <line x1={sx + sr * Math.cos(n1)} y1={sy + sr * Math.sin(n1)} x2={ix + ir * p * Math.cos(n1)} y2={iy + ir * p * Math.sin(n1)} stroke={alpha(ring, 0.6)} strokeWidth={2.5} strokeDasharray="10 8" />
      <line x1={sx + sr * Math.cos(n2)} y1={sy + sr * Math.sin(n2)} x2={ix + ir * p * Math.cos(n2)} y2={iy + ir * p * Math.sin(n2)} stroke={alpha(ring, 0.6)} strokeWidth={2.5} strokeDasharray="10 8" />
      <clipPath id={id}>
        <circle cx={ix} cy={iy} r={ir * p} />
      </clipPath>
      <circle cx={ix} cy={iy} r={ir * p} fill={alpha(SLATE, 0.96)} />
      <g clipPath={`url(#${id})`}>{children}</g>
      <circle cx={ix} cy={iy} r={ir * p} fill="none" stroke={ring} strokeWidth={5} />
    </g>
  );
};

// ---------- Modes ----------

const Newton: React.FC<{ s: BoardState }> = ({ s }) => {
  const e = (k: string) => get(s, k);
  const pop = (p: number) => 1 + 0.16 * Math.sin(Math.PI * p);
  const letter = (x: number, ch: string, hi: number, col: string) => (
    <text x={x} y={560} textAnchor="middle" fontSize={190} fontWeight={800} fill={hi > 0.5 ? col : CHALK} transform={`translate(${x} 500) scale(${pop(hi)}) translate(${-x} -500)`}>
      {ch}
    </text>
  );
  const drift = 6 * Math.sin(s.T * 0.9);
  const blob = 'M -120 -10 C -125 -80 -40 -112 25 -100 C 95 -88 132 -30 118 30 C 104 92 30 112 -35 100 C -100 88 -116 40 -120 -10 Z';
  return (
    <g>
      <Chalk x={590} y={300} p={e('name')} size={84} weight={800}>
        Navier–Stokes
      </Chalk>
      {e('fma') > 0 && (
        <g opacity={Math.min(1, e('fma') * 1.3)}>
          <clipPath id="bd-fma">
            <rect x={180} y={300} width={820 * e('fma')} height={360} />
          </clipPath>
          <g clipPath="url(#bd-fma)">
            {letter(360, 'F', e('hiF'), AMBER)}
            {letter(540, '=', 0, CHALK)}
            {letter(730, 'm', e('hiM'), INDIGO)}
            {letter(900, 'a', e('hiA'), VIOLET)}
          </g>
        </g>
      )}
      <g transform={`translate(${1260 + drift} 480)`}>
        {e('parcel') > 0 && (
          <g>
            <path d={blob} fill={alpha(INDIGO, 0.16 * e('parcel'))} stroke="none" />
            {[-60, -20, 20, 60].map((k, i) => (
              <line key={i} x1={k - 40} y1={70} x2={k + 30} y2={-60} stroke={alpha(INDIGO, 0.45)} strokeWidth={3} opacity={e('parcel')} clipPath="url(#bd-parcel)" />
            ))}
            <clipPath id="bd-parcel">
              <path d={blob} />
            </clipPath>
          </g>
        )}
        <Stroke d={blob} p={e('parcel')} color={INDIGO} w={6} />
        <Stroke d="M 0 0 L 300 -40" p={e('arrow')} color={VIOLET} w={9} />
        {e('arrow') > 0.9 && <Stroke d="M 262 -68 L 300 -40 L 268 -4" p={(e('arrow') - 0.9) * 10} color={VIOLET} w={9} />}
        {e('parcel') > 0 && <circle cx={0} cy={0} r={9} fill={CHALK} opacity={e('parcel')} />}
      </g>
    </g>
  );
};

const Continuum: React.FC<{ s: BoardState }> = ({ s }) => {
  const e = (k: string) => get(s, k);
  const dim = 1 - 0.45 * e('point');
  const I1 = { sx: 700, sy: 470, sr: 62, ix: 1140, iy: 500, ir: 230 };
  const I2 = { sx: 1190, sy: 470, sr: 48, ix: 1560, iy: 330, ir: 160 };
  return (
    <g>
      <g opacity={dim}>
        <Field x={190} y={170} w={1540} h={640} cols={16} rows={7} T={s.T} reveal={e('field')} />
      </g>
      <Zoom id="bd-z1" {...I1} p={e('lens1')}>
        <g opacity={dim}>
          <Field x={I1.ix - I1.ir} y={I1.iy - I1.ir} w={I1.ir * 2} h={I1.ir * 2} cols={8} rows={8} T={s.T} reveal={1} cu={-0.75} cv={0} span={0.12} w0={3} />
        </g>
      </Zoom>
      <Zoom id="bd-z2" {...I2} p={e('lens2')}>
        <g opacity={dim}>
          <Field x={I2.ix - I2.ir} y={I2.iy - I2.ir} w={I2.ir * 2} h={I2.ir * 2} cols={7} rows={7} T={s.T} reveal={1} cu={-0.7} cv={-0.03} span={0.02} w0={2.6} />
        </g>
      </Zoom>
      {e('point') > 0 && (
        <g opacity={e('point')}>
          <circle cx={I2.ix} cy={I2.iy} r={26 + 6 * Math.sin(s.T * 3)} fill={alpha(VIOLET, 0.18)} />
          <circle cx={I2.ix} cy={I2.iy} r={10} fill={VIOLET} />
          <line x1={I2.ix} y1={I2.iy} x2={I2.ix + 110} y2={I2.iy - 8} stroke={VIOLET} strokeWidth={8} strokeLinecap="round" />
          <polyline points={`${I2.ix + 84},${I2.iy - 30} ${I2.ix + 110},${I2.iy - 8} ${I2.ix + 86},${I2.iy + 16}`} fill="none" stroke={VIOLET} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </g>
  );
};

const Uses: React.FC<{ s: BoardState }> = ({ s }) => {
  const e = (k: string) => get(s, k);
  const bob = (ph: number) => 5 * Math.sin(s.T * 1.1 + ph);
  return (
    <g>
      <Field x={190} y={170} w={1540} h={640} cols={16} rows={7} T={s.T} reveal={e('field')} opacity={0.12} />
      <g transform={`translate(0 ${bob(0)})`}>
        <Wipe id="bd-wing" href="cast/board-wing.png" x={180} y={330} w={560} h={311} p={e('wing')} />
      </g>
      <g transform={`translate(0 ${bob(1.6)})`}>
        <Wipe id="bd-cloud" href="cast/board-cloud.png" x={750} y={280} w={430} h={369} p={e('cloud')} />
      </g>
      <g transform={`translate(0 ${bob(3.1)})`}>
        <Wipe id="bd-artery" href="cast/board-artery.png" x={1195} y={350} w={560} h={280} p={e('artery')} />
      </g>
    </g>
  );
};

const Leray: React.FC<{ s: BoardState }> = ({ s }) => {
  const e = (k: string) => get(s, k);
  const q = e('qmark');
  const G = { x: 1100, y: 520 };
  return (
    <g>
      <Field x={190} y={330} w={1540} h={480} cols={16} rows={5} T={s.T} reveal={e('field')} opacity={0.75} surge={e('surge')} gx={G.x} gy={G.y} />
      {e('leray') > 0 && (
        <g>
          <clipPath id="bd-leray">
            <rect x={190} y={170} width={760 * e('leray')} height={140} />
          </clipPath>
          <text x={220} y={270} fontSize={92} fontWeight={800} fill={CHALK} clipPath="url(#bd-leray)">
            Leray <tspan fill={VIOLET}>· 1934</tspan>
          </text>
        </g>
      )}
      {q > 0 && (
        <g transform={`translate(${G.x} ${G.y - 40}) scale(${(0.6 + 0.4 * q) * (1 + 0.04 * Math.sin(s.T * 2.4))})`} opacity={Math.min(1, q * 1.5)}>
          <circle r={150} fill={alpha(SLATE, 0.85)} />
          <text x={0} y={95} textAnchor="middle" fontSize={280} fontWeight={800} fill={AMBER}>
            ?
          </text>
        </g>
      )}
    </g>
  );
};

/** A smooth wave and a kinked one, each with a zoom; the kink is crossed out. */
const Smooth: React.FC<{ s: BoardState }> = ({ s }) => {
  const e = (k: string) => get(s, k);
  const wave = (x0: number, x1: number, y: number, a: number, n = 60) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const x = x0 + ((x1 - x0) * i) / n;
      return `${i ? 'L' : 'M'} ${x.toFixed(1)} ${(y - a * Math.sin(((x - x0) / (x1 - x0)) * Math.PI * 2)).toFixed(1)}`;
    }).join(' ');
  const WY = 300;
  const WA = 80;
  const wy = (x: number) => WY - WA * Math.sin(((x - 220) / 680) * Math.PI * 2);
  const S = { sx: 470, sy: wy(470), sr: 46, ix: 560, iy: 640, ir: 175 };
  const K = { sx: 1360, sy: 390, sr: 46, ix: 1360, iy: 650, ir: 170 };
  // Inside the smooth zoom: an ever gentler arc (zooming further flattens it, never a corner).
  const flat = 1 - 0.75 * e('deeper');
  const arc = `M ${S.ix - 200} ${S.iy + 50 * flat} Q ${S.ix} ${S.iy - 60 * flat} ${S.ix + 200} ${S.iy + 50 * flat}`;
  const kink = `M 1040 250 L 1200 320 L 1360 390 L 1520 320 L 1680 250`;
  return (
    <g>
      <Stroke d={wave(220, 900, WY, WA)} p={e('curve')} color={CHALK} w={7} />
      <Zoom id="bd-zs" {...S} p={e('lensS')} ring={INDIGO}>
        <path d={arc} fill="none" stroke={CHALK} strokeWidth={8} strokeLinecap="round" />
      </Zoom>
      {e('deeper') > 0 && <Tick x={S.ix + S.ir + 70} y={S.iy} p={e('deeper')} s={2.4} />}
      <Stroke d={kink} p={e('kink')} color={CHALK} w={7} />
      <Zoom id="bd-zk" {...K} p={e('lensK')} ring={INDIGO}>
        <path d={`M ${K.ix - 200} ${K.iy - 110} L ${K.ix} ${K.iy + 40} L ${K.ix + 200} ${K.iy - 110}`} fill="none" stroke={CHALK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="miter" />
        <circle cx={K.ix} cy={K.iy + 40} r={14} fill="none" stroke={AMBER} strokeWidth={4} opacity={e('lensK')} />
      </Zoom>
      {e('cross') > 0 && <Cross x={K.ix} y={K.iy} r={115} p={e('cross')} w={12} />}
    </g>
  );
};

/** The medal; with `lock`, behind glass with a padlock. */
const Prize: React.FC<{ s: BoardState }> = ({ s }) => {
  const e = (k: string) => get(s, k);
  const m = e('medal');
  const glass = e('glass');
  const lock = e('padlock');
  const glint = e('glint');
  const M = { x: 1330, y: 470, w: 280, h: 490 };
  const sway = 2 * Math.sin(s.T * 1.2);
  return (
    <g>
      <Chalk x={620} y={400} p={e('year')} size={160} weight={800}>
        2000
      </Chalk>
      <Chalk x={620} y={500} p={e('clay')} size={54} color={CHALK_SOFT}>
        Clay Mathematics Institute
      </Chalk>
      {m > 0 && (
        <g transform={`translate(${M.x} ${M.y - (1 - m) * 60}) rotate(${sway * (1 - glass)}) scale(${0.7 + 0.3 * m})`} opacity={Math.min(1, m * 1.4) * (1 - 0.25 * glass)}>
          <ellipse cx={0} cy={M.h / 2 + 18} rx={140} ry={14} fill="#000" opacity={0.3} />
          <image href={staticFile('cast/prize-medal.png')} x={-M.w / 2} y={-M.h / 2} width={M.w} height={M.h} />
          {glint > 0 && glint < 1 && (
            <g>
              <clipPath id="bd-glint">
                <circle cx={0} cy={M.h / 2 - 140} r={136} />
              </clipPath>
              <rect x={-260 + 520 * glint} y={-20} width={46} height={480} fill="#ffffff" opacity={0.55} transform={`rotate(24 0 ${M.h / 2 - 140})`} clipPath="url(#bd-glint)" />
            </g>
          )}
        </g>
      )}
      {glass > 0 && (
        <g transform={`translate(0 ${-(1 - glass) * 520})`} opacity={Math.min(1, glass * 1.6)}>
          <rect x={M.x - 200} y={185} width={400} height={590} rx={18} fill={alpha(INDIGO, 0.1)} stroke={alpha(CHALK, 0.85)} strokeWidth={5} />
          <path d={`M ${M.x - 150} 260 L ${M.x - 90} 230 M ${M.x - 160} 330 L ${M.x - 60} 280 M ${M.x + 110} 700 L ${M.x + 170} 670`} stroke={alpha('#ffffff', 0.55)} strokeWidth={6} strokeLinecap="round" />
          <rect x={M.x - 230} y={770} width={460} height={34} rx={8} fill={alpha(CHALK_SOFT, 0.25)} stroke={CHALK_SOFT} strokeWidth={4} />
        </g>
      )}
      {lock > 0 && (
        <g transform={`translate(${M.x + 160} 700) scale(${0.5 + 0.5 * lock})`} opacity={Math.min(1, lock * 1.5)}>
          <path d="M -26 -10 V -38 A 26 26 0 0 1 26 -38 V -10" fill="none" stroke={CHALK} strokeWidth={9} />
          <rect x={-40} y={-12} width={80} height={64} rx={10} fill={AMBER} stroke={'#7c5a12'} strokeWidth={4} />
          <circle cx={0} cy={14} r={8} fill="#5b4210" />
          <rect x={-3} y={16} width={6} height={18} rx={3} fill="#5b4210" />
        </g>
      )}
    </g>
  );
};

// Grid geometry: row labels, then the two columns; the crowd stands right of the right column.
const G = { lx: 300, c1: 440, c2: 910, cw: 470, top: 175, head: 125, r1: 300, r2: 555, rh: 245 };

const Grid: React.FC<{ s: BoardState }> = ({ s }) => {
  const e = (k: string) => get(s, k);
  const frame = e('frame');
  const right = G.c2 + G.cw;
  const bottom = G.r2 + G.rh;
  const bubble = e('bubble') * (1 - e('bubbleOut'));
  const turn = e('turn');
  const hop = 18 * Math.sin(Math.PI * turn);
  const cellText = (cx: number, y: number, p: number, tick: boolean, text: string) =>
    p <= 0 ? null : (
      <g>
        {tick ? (
          <Tick x={cx} y={y - 40} p={p} s={2.6} />
        ) : (
          <text x={cx} y={y - 14} textAnchor="middle" fontSize={84} fontWeight={800} fill={AMBER} opacity={p}>
            ?
          </text>
        )}
        <Chalk x={cx} y={y + 62} p={p} size={tick ? 42 : 46} color={tick ? GREEN : AMBER}>
          {text}
        </Chalk>
      </g>
    );
  return (
    <g>
      {/* Cell tints: left as the rows are named, right as it splits. */}
      <rect x={G.c1} y={G.r1} width={G.cw} height={G.rh} fill={alpha(INDIGO, 0.09 * e('rowOpen'))} />
      <rect x={G.c1} y={G.r2} width={G.cw} height={G.rh} fill={alpha(INDIGO, 0.09 * e('rowBox'))} />
      <rect x={G.c2} y={G.r1} width={G.cw} height={G.rh} fill={alpha(VIOLET, 0.11 * e('fillOpen'))} />
      <rect x={G.c2} y={G.r2} width={G.cw} height={G.rh} fill={alpha(VIOLET, 0.11 * e('fillBox'))} />
      <rect x={G.c2} y={G.r1} width={G.cw} height={G.rh} fill={alpha(GREEN, 0.08 * e('tickOpen'))} />
      <rect x={G.c2} y={G.r2} width={G.cw} height={G.rh} fill={alpha(GREEN, 0.08 * e('tickBox'))} />

      {/* The frame: four cells (the right column's divider faint until it splits). */}
      <Stroke d={`M ${G.c1} ${G.top} H ${right} V ${bottom} H ${G.c1} Z`} p={frame} w={5} />
      <Stroke d={`M ${G.c2} ${G.top} V ${bottom}`} p={frame} w={5} />
      <Stroke d={`M ${G.c1} ${G.r1} H ${right}`} p={frame} w={4} />
      <Stroke d={`M ${G.c1} ${G.r2} H ${G.c2}`} p={frame} w={4} />
      {frame > 0 && e('split') < 1 && <path d={`M ${G.c2} ${G.r2} H ${right}`} stroke={alpha(CHALK, 0.3 * frame * (1 - e('split')))} strokeWidth={3} strokeDasharray="12 12" />}
      <Stroke d={`M ${G.c2} ${G.r2} H ${right}`} p={e('split')} w={4} />

      {/* Headers. */}
      <Chalk x={G.c1 + G.cw / 2} y={G.top + 55} p={e('hLeft')} size={46}>
        left alone
      </Chalk>
      <Chalk x={G.c1 + G.cw / 2} y={G.top + 105} p={e('hLeft')} size={40} color={INDIGO}>
        stays smooth
      </Chalk>
      <Chalk x={G.c2 + G.cw / 2} y={G.top + 55} p={e('hRight')} size={46}>
        pushed
      </Chalk>
      <Chalk x={G.c2 + G.cw / 2} y={G.top + 105} p={e('hRight')} size={40} color={VIOLET}>
        breaks
      </Chalk>

      {/* Row labels. */}
      <Chalk x={G.lx} y={G.r1 + G.rh / 2 + 16} p={e('rowOpen')} size={42}>
        open space
      </Chalk>
      <Chalk x={G.lx} y={G.r2 + G.rh / 2 + 16} p={e('rowBox')} size={42}>
        a box
      </Chalk>

      {/* Row 56: left "still open", right "done · Sep 2026". */}
      {cellText(G.c1 + G.cw / 2, G.r1 + G.rh / 2, e('stillOpen'), false, 'still open')}
      {cellText(G.c1 + G.cw / 2, G.r2 + G.rh / 2, e('stillOpen'), false, 'still open')}
      {cellText(G.c2 + G.cw / 2, G.r1 + G.rh / 2, e('tickOpen'), true, 'done · Sep 2026')}
      {cellText(G.c2 + G.cw / 2, G.r2 + G.rh / 2, e('tickBox'), true, 'done · Sep 2026')}

      {/* The crowd that expected "won't break", pointing at the right column; it turns round in row 56. */}
      {e('crowd') > 0 && (
        <g transform={`translate(${1405 + (1 - e('crowd')) * 300} ${402 - hop})`} opacity={Math.min(1, e('crowd') * 1.5)}>
          <image href={staticFile('cast/board-crowd-point.png')} x={0} y={0} width={340} height={397} opacity={1 - turn} />
          {turn > 0 && <image href={staticFile('cast/board-crowd-turn.png')} x={0} y={0} width={340} height={397} opacity={turn} />}
        </g>
      )}
      {bubble > 0 && (
        <g transform={`translate(1520 395) scale(${0.6 + 0.4 * Math.min(1, e('bubble'))}) translate(-1520 -395)`} opacity={Math.min(1, bubble * 1.6)}>
          <path
            d="M 1480 175 H 1720 Q 1750 175 1750 205 V 325 Q 1750 355 1720 355 H 1545 L 1520 400 L 1505 355 H 1480 Q 1450 355 1450 325 V 205 Q 1450 175 1480 175 Z"
            fill={alpha(SLATE, 0.92)}
            stroke={CHALK}
            strokeWidth={4}
          />
          <Cross x={1600} y={225} r={22} p={1} w={9} />
          <text x={1600} y={325} textAnchor="middle" fontSize={40} fontWeight={700} fill={CHALK}>
            won't break
          </text>
        </g>
      )}
    </g>
  );
};

/** Row 51: an "equations" scale tipped by the flow, balanced by the push. */
const Residual: React.FC<{ s: BoardState; overlay: boolean }> = ({ s, overlay }) => {
  const e = (k: string) => get(s, k);
  const P = overlay ? { x: 1380, y: 400 } : { x: 960, y: 400 };
  const tilt = -13 * e('tip') * (1 - e('balance'));
  const rad = (tilt * Math.PI) / 180;
  const half = 250;
  const end = (side: -1 | 1) => ({ x: P.x + side * half * Math.cos(rad), y: P.y + side * half * Math.sin(rad) });
  const L = end(-1);
  const R = end(1);
  const str = 120;
  const pan = (c: { x: number; y: number }, children?: React.ReactNode) => (
    <g>
      <line x1={c.x} y1={c.y} x2={c.x - 70} y2={c.y + str} stroke={CHALK_SOFT} strokeWidth={3} />
      <line x1={c.x} y1={c.y} x2={c.x + 70} y2={c.y + str} stroke={CHALK_SOFT} strokeWidth={3} />
      <path d={`M ${c.x - 95} ${c.y + str} Q ${c.x} ${c.y + str + 60} ${c.x + 95} ${c.y + str}`} fill={alpha(CHALK, 0.08)} stroke={CHALK} strokeWidth={5} />
      <line x1={c.x - 95} y1={c.y + str} x2={c.x + 95} y2={c.y + str} stroke={CHALK} strokeWidth={4} />
      {children}
    </g>
  );
  const sc = e('scale');
  const w = e('weight');
  const swirl = Array.from({ length: 40 }, (_, i) => {
    const a = i * 0.42 + s.T * 2;
    const r = 6 + i * 1.25;
    return `${i ? 'L' : 'M'} ${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a) * 0.6).toFixed(1)}`;
  }).join(' ');
  return (
    <g>
      {overlay && <rect x={1010} y={150} width={750} height={670} rx={28} fill={alpha(SLATE, 0.9)} stroke={alpha(CHALK, 0.35)} strokeWidth={3} />}
      {sc > 0 && (
        <g opacity={Math.min(1, sc * 1.4)}>
          <line x1={P.x} y1={P.y} x2={P.x} y2={P.y + 300} stroke={CHALK} strokeWidth={8} strokeLinecap="round" />
          <path d={`M ${P.x - 120} ${P.y + 320} L ${P.x - 60} ${P.y + 296} H ${P.x + 60} L ${P.x + 120} ${P.y + 320} Z`} fill={alpha(CHALK, 0.12)} stroke={CHALK} strokeWidth={5} />
          <Chalk x={P.x} y={P.y + 382} p={sc} size={46} color={CHALK_SOFT}>
            equations
          </Chalk>
          <path d={`M ${P.x - 18} ${P.y + 4} L ${P.x} ${P.y - 26} L ${P.x + 18} ${P.y + 4} Z`} fill={CHALK} />
          <line x1={L.x} y1={L.y} x2={R.x} y2={R.y} stroke={CHALK} strokeWidth={9} strokeLinecap="round" />
          {pan(L, e('flow') > 0 && (
            <g transform={`translate(${L.x} ${L.y + str - 40}) scale(${e('flow')})`}>
              <path d={swirl} fill="none" stroke={INDIGO} strokeWidth={5} strokeLinecap="round" />
            </g>
          ))}
          {pan(R, w > 0 && (
            <g transform={`translate(${R.x} ${R.y + str - 4 - (1 - w) * 300})`} opacity={Math.min(1, w * 2)}>
              <path d="M -60 0 L -44 -78 H 44 L 60 0 Z" fill={alpha(VIOLET, 0.28)} stroke={VIOLET} strokeWidth={5} />
              <circle cx={0} cy={-96} r={18} fill="none" stroke={VIOLET} strokeWidth={5} />
            </g>
          ))}
        </g>
      )}
      {e('label') > 0 && (
        <g>
          <Chalk x={P.x} y={215} p={e('label')} size={46} color={e('cheat') > 0.5 ? AMBER : VIOLET}>
            the push = the leftover
          </Chalk>
          <Stroke d={`M ${P.x + 150} 240 Q ${R.x + 40} 290 ${R.x + 10} ${R.y + str - 110}`} p={e('label')} color={alpha(VIOLET, 0.8)} w={3.5} />
        </g>
      )}
    </g>
  );
};

/** Row 54: two mathematicians, "solution" and "loophole", both ticked. */
const Bubbles: React.FC<{ s: BoardState }> = ({ s }) => {
  const e = (k: string) => get(s, k);
  const bubble = (cx: number, tx: number, ty: number, p: number, word: string, tick: number) =>
    p <= 0 ? null : (
      <g transform={`translate(${tx} ${ty}) scale(${0.6 + 0.4 * p}) translate(${-tx} ${-ty})`} opacity={Math.min(1, p * 1.6)}>
        <path
          d={`M ${cx - 200} 165 H ${cx + 200} Q ${cx + 235} 165 ${cx + 235} 200 V 285 Q ${cx + 235} 320 ${cx + 200} 320 H ${tx + 26} L ${tx} ${ty} L ${tx - 22} 320 H ${cx - 200} Q ${cx - 235} 320 ${cx - 235} 285 V 200 Q ${cx - 235} 165 ${cx - 200} 165 Z`}
          fill={alpha(SLATE, 0.6)}
          stroke={CHALK}
          strokeWidth={5}
        />
        <text x={cx - (tick > 0 ? 30 : 0)} y={265} textAnchor="middle" fontSize={64} fontWeight={800} fill={CHALK}>
          {word}
        </text>
        <Tick x={cx + 170} y={240} p={tick} s={2.2} />
      </g>
    );
  return (
    <g>
      {e('pair') > 0 && (
        <g opacity={Math.min(1, e('pair') * 1.5)} transform={`translate(0 ${2 * Math.sin(s.T * 1.3)})`}>
          <image href={staticFile('cast/board-pair.png')} x={480} y={232} width={960} height={595} />
        </g>
      )}
      {bubble(620, 735, 395, e('solution'), 'solution', e('tickSolution'))}
      {bubble(1300, 1195, 385, e('loophole'), 'loophole', e('tickLoophole'))}
    </g>
  );
};

/** Chalk-on-slate board: Navier–Stokes chapter 1 and the chapter 6 overlays (see Board.state.ts). */
export const Board: React.FC<AnimProps & BoardProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const vfit = p.vertical ? fitInto(stageBox(false), stageBox(true)).transform : undefined;
  const overlay = !!p.overlay;
  const body = (() => {
    switch (p.mode) {
      case 'continuum':
        return <Continuum s={s} />;
      case 'uses':
        return <Uses s={s} />;
      case 'leray':
        return <Leray s={s} />;
      case 'smooth':
        return <Smooth s={s} />;
      case 'prize':
        return <Prize s={s} />;
      case 'grid':
      case 'griddone':
        return <Grid s={s} />;
      case 'residual':
        return <Residual s={s} overlay={overlay} />;
      case 'bubbles':
        return <Bubbles s={s} />;
      default:
        return <Newton s={s} />;
    }
  })();
  return (
    <Canvas vertical={p.vertical}>
      <defs>
        <filter id="bd-chalk" x="-5%" y="-20%" width="110%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="5" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
      {!overlay && <image href={staticFile('bg/bg-board.jpg')} x={0} y={0} width={p.vertical ? 1080 : 1920} height={p.vertical ? 1920 : 1080} preserveAspectRatio="xMidYMid slice" />}
      <g transform={vfit}>
        <g filter="url(#bd-chalk)">{body}</g>
      </g>
    </Canvas>
  );
};
