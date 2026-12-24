import React from 'react';
import { staticFile } from 'remotion';
import { C, GRADIENT, alpha } from '../brand.ts';
import { Stage, stageOf } from './Stage.tsx';
import type { AnimProps } from './types.ts';
import { ERROR_RINGS, HALVINGS, IDEAS, READOUTS, frameState, skaterArms, type LabelId, type VortexProps, type VortexState } from './VortexCore.state.ts';
import { heightScale, project, radiusScale, type Camera } from './vortex.ts';
import { Pulses, VortexThreads } from './vortexDraw.tsx';
import { Formula } from './labels.tsx';
import { SETTINGS } from '../settings.ts';
import { clamp01 } from './steps.ts';

export { frameState };

/** Pixels per unit radius at zoom 1, per format (the landscape stage is 690 px tall). */
export const RADIUS_PX = 360;
export const RADIUS_PX_LAND = 300;

/**
 * Camera of a vortex state on a stage of w x h. Landscape (w > h) uses its own scale; dx is in
 * landscape pixels and halved on the narrow vertical stage.
 */
export const cameraOf = (s: VortexState, w: number, h: number): Camera => {
  const land = w > h;
  return {
    cx: w / 2 + s.params.dx * (land ? 1 : 0.5),
    cy: h / 2 + s.params.dy,
    scale: (land ? RADIUS_PX_LAND : RADIUS_PX) * s.params.zoom,
    elev: s.params.elev,
    angle: s.angle,
    tau: s.params.tau,
  };
};

// Chalk white, as on the board scenes; everything else is a brand token.
const CHALK = '#eef1f8';

type Box = { w: number; h: number; land: boolean };

/** Where each overlay sits, per format (stage pixels). */
const layout = ({ w, h, land }: Box) =>
  land
    ? {
        gauge: { x: 1360, y: 250, R: 100 },
        gaugeEnergy: { x: 1270, y: 190, R: 92 },
        clock: { x: 104, y: 96, R: 62 },
        ideas: { x: 1036, y: 120, w: 540, row: 128 },
        skater: { x: 190, top: 150, k: 0.85 },
        inset: { x: 1340, top: 150, k: 0.85 },
        fork: { x: 30, y: 370, h: 310 },
        flat: { x: 730, y: 330, w: 300 },
        medalH: 440,
        bars: { x: 1080, y: 210, w: 500, zoom: true },
        energy: { x: 1000, y: 380, w: 560 },
        snaps: { x: 1180, y: 520, gap: 150 },
        weight: { x: 1330, y: 300 },
        labelY: h - 60,
        lawY: h - 34,
        /** The law box sits right of the ring's lowest point (centred under it, it sat on the ring). */
        lawDx: 470,
        pagesH: 540,
      }
    : {
        gauge: { x: w / 2, y: h - 110, R: 90 },
        gaugeEnergy: { x: w - 130, y: 150, R: 90 },
        clock: { x: 96, y: 96, R: 60 },
        ideas: { x: 40, y: h - 400, w: 880, row: 120 },
        skater: { x: w - 170, top: h / 2 - 210, k: 1 },
        inset: { x: w - 170, top: h / 2 - 210, k: 1 },
        fork: { x: w - 200, y: 20, h: 300 },
        flat: { x: w - 250, y: 250, w: 300 },
        medalH: 520,
        bars: { x: 60, y: h - 300, w: 840, zoom: false },
        energy: { x: 60, y: h - 300, w: 840 },
        snaps: { x: 600, y: h - 60, gap: 130 },
        weight: { x: w - 170, y: h - 200 },
        labelY: h - 120,
        lawY: h - 40,
        lawDx: 0,
        pagesH: 560,
      };
type Layout = ReturnType<typeof layout>;

export const VortexCore: React.FC<AnimProps & VortexProps> = ({ t, beats, dur, vertical, ...props }) => {
  const s = frameState(props, t, beats, dur);
  const { w, h } = stageOf(vertical);
  const land = !vertical;
  const L = layout({ w, h, land });
  const cam0 = cameraOf(s, w, h);
  // Cold open: the drain sits a little lower while the title is up, so the title clears it.
  const cam = land && s.title.opacity > 0 ? { ...cam0, cy: cam0.cy + 12 * s.title.opacity } : cam0;
  const p = s.params;
  return (
    <Stage vertical={vertical} fill>
      <svg width={w} height={h} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        <defs>
          <filter id="vc-chalk" x="-5%" y="-20%" width="110%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="3" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <linearGradient id="vc-acc" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={C.accent} />
            <stop offset="1" stopColor={C.accent2} />
          </linearGradient>
        </defs>
        <Pages s={s} cam={cam} L={L} />
        <Pulses cam={land ? { ...cam, scale: cam.scale * 0.8 } : cam} opacity={s.pulses.opacity} phase={s.pulses.phase} amp={s.pulses.amp} id="vc" />
        <Halo s={s} cam={cam} />
        <g opacity={1 - s.dim}>
          <VortexThreads cam={cam} coil={p.coil} glow={p.glow} axial={p.axial} dashed={s.dashed} flow={p.spin > 0.05 ? s.flow : null} idPrefix="vc" />
        </g>
        <Ghosts s={s} cam={cam} />
        <Errors s={s} cam={cam} />
        <Flares s={s} cam={cam} />
        <Medal s={s} cam={cam} L={L} />
        <Ideas s={s} L={L} />
        <Fork s={s} L={L} />
        <Flat s={s} L={L} />
        <Bars s={s} L={L} />
        <Energy s={s} L={L} />
        <Snapshots s={s} L={L} />
        <Weight s={s} L={L} />
        <Parcel s={s} cam={cam} />
        <Skater s={s} L={L} />
        <Clock s={s} L={L} />
        <Gauge s={s} L={L} />
        <WidthLaw s={s} cam={cam} L={L} />
        <Stamp s={s} w={w} h={h} />
        <EndTail s={s} w={w} h={h} />
      </svg>
      {s.question.opacity > 0 && (
        <div
          style={{
            position: 'absolute',
            left: cam.cx - 100,
            top: cam.cy - 120,
            width: 200,
            textAlign: 'center',
            fontSize: land ? 170 : 190,
            fontWeight: 800,
            color: C.text,
            opacity: s.question.opacity * (0.7 + 0.3 * s.question.pulse),
            transform: `scale(${0.94 + 0.08 * s.question.pulse})`,
            textShadow: `0 0 40px ${alpha(C.accent2, 0.9)}`,
          }}
        >
          ?
        </div>
      )}
      <Title s={s} w={w} land={land} />
      <Labels s={s} w={w} L={L} />
    </Stage>
  );
};

const Title: React.FC<{ s: VortexState; w: number; land: boolean }> = ({ s, w, land }) => {
  if (s.title.opacity <= 0) return null;
  // A light band sweeps across the title, so it brightens and dims as it passes.
  const sweep = ((s.T * 0.42) % 1.6) * 100 - 30;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        width: w,
        top: land ? -14 : 70,
        textAlign: 'center',
        fontSize: land ? 100 : 118,
        fontWeight: 800,
        lineHeight: 1.04,
        letterSpacing: '-0.025em',
        opacity: s.title.opacity,
      }}
    >
      <span
        style={{
          backgroundImage: `linear-gradient(100deg, ${C.text} ${sweep - 30}%, ${C.accentText} ${sweep}%, ${C.accent2} ${sweep + 8}%, ${C.text} ${sweep + 34}%)`,
          backgroundClip: 'text',
          WebkitBackgroundClip: 'text',
          color: 'transparent',
          WebkitTextFillColor: 'transparent',
          filter: `drop-shadow(0 4px 24px ${alpha(C.bg0, 0.95)})`,
        }}
      >
        Navier–Stokes{land ? ' ' : <br />}blows up
      </span>
    </div>
  );
};

/** Corner clock: the time left running down toward t = 1, with an optional relative readout. */
const Clock: React.FC<{ s: VortexState; L: Layout }> = ({ s, L }) => {
  const c = s.clock;
  if (c.opacity <= 0) return null;
  const { x: cx, y: cy, R } = L.clock;
  const left = c.left;
  const a = 2 * Math.PI * left;
  const x = cx + R * Math.sin(a);
  const y = cy - R * Math.cos(a);
  const large = left > 0.5 ? 1 : 0;
  const readout = c.readout >= 0 ? READOUTS[c.readout] : '';
  return (
    <g opacity={c.opacity}>
      <circle cx={cx} cy={cy} r={R} stroke={alpha(C.muted, 0.3)} strokeWidth={12} fill={alpha(C.bg0, 0.7)} />
      {left > 0.002 && (
        <path
          d={left >= 0.999 ? `M${cx} ${cy - R} A${R} ${R} 0 1 1 ${cx - 0.1} ${cy - R}` : `M${cx} ${cy - R} A${R} ${R} 0 ${large} 1 ${x} ${y}`}
          stroke="url(#vc-acc)"
          strokeWidth={12}
          fill="none"
          strokeLinecap="round"
        />
      )}
      <line x1={cx} y1={cy - R - 14} x2={cx} y2={cy - R + 14} stroke={C.text} strokeWidth={4} />
      {readout && (
        <text x={cx} y={cy + 16} textAnchor="middle" fontSize={readout.length > 2 ? 34 : 50} fontWeight={800} fill={C.text}>
          {readout}
        </text>
      )}
      <text x={cx + 26} y={cy - R - 10} fontSize={30 + 8 * c.end} fontWeight={700} fill={c.end > 0.5 ? C.accentText : C.muted}>
        t = 1
      </text>
      <text x={cx} y={cy + R + 44} textAnchor="middle" fontSize={32} fontWeight={600} fill={C.text}>
        time left
      </text>
    </g>
  );
};

/** Speed gauge without numbers: only the needle reaching ∞ / leaving the dial means anything. */
const Gauge: React.FC<{ s: VortexState; L: Layout }> = ({ s, L }) => {
  const g = s.gauge;
  if (g.opacity <= 0) return null;
  const pos = s.energy.opacity > 0 || g.leave > 0 ? L.gaugeEnergy : L.gauge;
  const { x: cx, y: cy, R } = pos;
  // Off the dial: past the right end, the needle lifts off and drifts away, glowing.
  const turn = -90 + 180 * g.needle + 16 * g.leave;
  const out = 1 + 1.5 * g.leave;
  const rad = (turn * Math.PI) / 180;
  const lift = 70 * g.leave;
  const nx = cx + R * 0.92 * out * Math.sin(rad);
  const ny = cy - R * 0.92 * out * Math.cos(rad) - lift;
  const fromX = cx + R * 0.95 * g.leave * Math.sin(rad);
  const fromY = cy - R * 0.95 * g.leave * Math.cos(rad) - lift;
  const arcEnd = Math.min(Math.PI / 2, rad);
  return (
    <g opacity={g.opacity}>
      <path d={`M${cx - R} ${cy} A${R} ${R} 0 0 1 ${cx + R} ${cy}`} stroke={alpha(C.muted, 0.35)} strokeWidth={14} fill="none" strokeLinecap="round" />
      <path d={`M${cx - R} ${cy} A${R} ${R} 0 0 1 ${cx + R * Math.sin(arcEnd)} ${cy - R * Math.cos(arcEnd)}`} stroke="url(#vc-acc)" strokeWidth={14} fill="none" strokeLinecap="round" />
      <line x1={fromX} y1={fromY} x2={nx} y2={ny} stroke={C.text} strokeWidth={7} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 ${8 + 20 * g.leave}px ${alpha(C.accent2, 0.9)})` }} />
      <circle cx={cx} cy={cy} r={11} fill={C.text} opacity={1 - g.leave * 0.6} />
      <text x={cx} y={cy + 52} textAnchor="middle" fontSize={32} fontWeight={600} fill={C.muted}>
        speed
      </text>
      <text x={cx + R + 10} y={cy - 8} fontSize={84} fontWeight={800} fill={C.accentText} opacity={g.inf} transform={`translate(${cx + R + 30} ${cy - 30}) scale(${0.6 + 0.4 * g.inf}) translate(${-(cx + R + 30)} ${-(cy - 30)})`}>
        ∞
      </text>
    </g>
  );
};

/** Row 5: a prize medal in chalk over the vortex, "as written" underlined. */
const Medal: React.FC<{ s: VortexState; cam: Camera; L: Layout }> = ({ s, cam, L }) => {
  const m = s.medal;
  if (m.opacity <= 0) return null;
  const H = L.medalH;
  const W = (H * 475) / 891;
  const top = Math.max(-20, cam.cy - H / 2 - 50);
  const ty = top + H + 62;
  const ul = 250 * m.underline;
  return (
    <g opacity={m.opacity} transform={`translate(0 ${(1 - m.opacity) * 18})`}>
      <ellipse cx={cam.cx} cy={cam.cy} rx={W * 1.1} ry={H * 0.62} fill={alpha(C.bg0, 0.55)} />
      <image href={staticFile('cast/vortex-medal.png')} x={cam.cx - W / 2} y={top} width={W} height={H} />
      <g filter="url(#vc-chalk)">
        <text x={cam.cx} y={ty} textAnchor="middle" fontSize={56} fontWeight={700} fill={CHALK}>
          as written
        </text>
        {ul > 1 && <path d={`M${cam.cx - 125} ${ty + 18} q ${ul / 2} 8 ${ul} -2`} stroke={C.accentText} strokeWidth={7} fill="none" strokeLinecap="round" />}
      </g>
    </g>
  );
};

/** Chapter 3: three slots filled one idea at a time. */
const Ideas: React.FC<{ s: VortexState; L: Layout }> = ({ s, L }) => {
  const d = s.ideas;
  if (d.opacity <= 0) return null;
  const { x, y, w, row } = L.ideas;
  return (
    <g opacity={d.opacity} transform={`translate(${(1 - d.opacity) * 24} 0)`}>
      <rect x={x - 24} y={y - 70} width={w + 40} height={row * 3 + 40} rx={26} fill={alpha(C.bg1, 0.82)} stroke={alpha(C.accentText, 0.35)} strokeWidth={2} />
      {IDEAS.map((idea, i) => {
        const f = d.fill[i];
        const cy = y + i * row;
        return (
          <g key={i}>
            <circle cx={x + 26} cy={cy - 12} r={26} fill={f > 0 ? C.accent : 'none'} stroke={f > 0 ? C.accentText : alpha(C.muted, 0.7)} strokeWidth={3} />
            <text x={x + 26} y={cy - 1} textAnchor="middle" fontSize={32} fontWeight={800} fill={C.text}>
              {i + 1}
            </text>
            <line x1={x + 72} y1={cy + 6} x2={x + w - 10} y2={cy + 6} stroke={alpha(C.muted, 0.45 * (1 - f))} strokeWidth={3} strokeDasharray="10 10" />
            {f > 0 && (
              <text x={x + 72 + (1 - f) * 14} y={cy} fontSize={31} fontWeight={600} fill={CHALK} opacity={f} filter="url(#vc-chalk)">
                {idea}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
};

/** Row 29: the paper's own image, spaghetti on a fork, in chalk. */
const Fork: React.FC<{ s: VortexState; L: Layout }> = ({ s, L }) => {
  if (s.fork.opacity <= 0) return null;
  const { x, y, h } = L.fork;
  const wd = (h * 370) / 673;
  const sway = 3 * Math.sin(s.T * 1.3);
  return (
    <g opacity={s.fork.opacity} transform={`translate(${x + wd / 2} ${y + h}) rotate(${sway - 6 * (1 - s.fork.opacity)}) translate(${-(x + wd / 2)} ${-(y + h)})`}>
      <image href={staticFile('cast/vortex-fork.png')} x={x} y={y} width={wd} height={h} />
    </g>
  );
};

/** Row 30: a flat sheet of swirling arrows that has no axis to stretch along. */
const Flat: React.FC<{ s: VortexState; L: Layout }> = ({ s, L }) => {
  const f = s.flat;
  if (f.opacity <= 0) return null;
  const { x: cx, y: cy, w } = L.flat;
  const d = w * 0.36;
  // Plane seen at an angle: (u, v) in [-1, 1] -> skewed parallelogram.
  const P = (u: number, v: number) => ({ x: cx + u * (w / 2) + v * 40, y: cy + v * (d / 2) });
  const corners = [P(-1, -1), P(1, -1), P(1, 1), P(-1, 1)];
  const arrows: React.ReactNode[] = [];
  const rot = s.angle * 0.6;
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 3; j++) {
      const u = -0.8 + i * 0.4;
      const v = -0.6 + j * 0.6;
      const r = Math.hypot(u, v * 1.6);
      if (r < 0.05) continue;
      // Tangent of a flat swirl about the centre, turning with the vortex.
      const a = Math.atan2(v * 1.6, u) + Math.PI / 2 + rot * 0.15;
      const len = 0.16;
      const a0 = P(u - (Math.cos(a) * len) / 2, v - (Math.sin(a) * len * 1.6) / 2);
      const a1 = P(u + (Math.cos(a) * len) / 2, v + (Math.sin(a) * len * 1.6) / 2);
      const ang = Math.atan2(a1.y - a0.y, a1.x - a0.x);
      arrows.push(
        <g key={`${i}-${j}`} stroke={C.accentText} strokeWidth={4} strokeLinecap="round" fill="none">
          <line x1={a0.x} y1={a0.y} x2={a1.x} y2={a1.y} />
          <polyline points={`${a1.x - 12 * Math.cos(ang - 0.5)},${a1.y - 12 * Math.sin(ang - 0.5)} ${a1.x},${a1.y} ${a1.x - 12 * Math.cos(ang + 0.5)},${a1.y - 12 * Math.sin(ang + 0.5)}`} />
        </g>,
      );
    }
  }
  const pull = 60 + 50 * f.tug;
  const bulge = 6 * f.tug;
  return (
    <g opacity={f.opacity}>
      <path d={`M${corners.map((c) => `${c.x} ${c.y - bulge}`).join('L')}Z`} fill={alpha(C.accent, 0.12)} stroke={alpha(C.accentText, 0.7)} strokeWidth={3} />
      {arrows}
      {/* The tug: up and down from the sheet, crossed out. */}
      <g stroke={C.muted} strokeWidth={4} strokeLinecap="round" fill="none" strokeDasharray="10 9">
        <line x1={cx} y1={cy - 30} x2={cx} y2={cy - 30 - pull} />
        <line x1={cx} y1={cy + d / 2 + 10} x2={cx} y2={cy + d / 2 + 10 + pull * 0.6} />
      </g>
      <polyline points={`${cx - 14},${cy - 30 - pull + 16} ${cx},${cy - 30 - pull} ${cx + 14},${cy - 30 - pull + 16}`} stroke={C.muted} strokeWidth={4} fill="none" strokeLinecap="round" />
      {f.cross > 0 && (
        <g stroke={C.text} strokeWidth={8} strokeLinecap="round" opacity={f.cross} transform={`translate(${cx + 52} ${cy - 110}) scale(${0.6 + 0.4 * f.cross})`}>
          <line x1={-22} y1={-22} x2={22} y2={22} />
          <line x1={22} y1={-22} x2={-22} y2={22} />
        </g>
      )}
      <text x={cx} y={cy + d / 2 + 104} textAnchor="middle" fontSize={40} fontWeight={700} fill={C.text} opacity={f.label}>
        2D · settled decades ago
      </text>
    </g>
  );
};

/** Halvings: ghost outlines of the vortex at widths 1, ½, 1/10, labelled in a column. */
const Ghosts: React.FC<{ s: VortexState; cam: Camera }> = ({ s, cam }) => {
  if (!s.ghosts.some((g) => g.opacity > 0)) return null;
  const sinE = Math.max(0.15, Math.sin((cam.elev * Math.PI) / 180));
  const R1 = 1.06 * radiusScale(1) * cam.scale;
  const lx = cam.cx + R1 + 60;
  return (
    <g>
      {s.ghosts.map((g, i) => {
        if (g.opacity <= 0) return null;
        const r = 1.06 * radiusScale(g.tau) * cam.scale;
        const ly = cam.cy - 70 + i * 70;
        return (
          <g key={g.label} opacity={g.opacity}>
            <ellipse cx={cam.cx} cy={cam.cy} rx={r} ry={r * sinE} stroke={C.text} strokeWidth={3} strokeDasharray="10 9" fill="none" />
            <path d={`M${cam.cx + r} ${cam.cy} L${lx - 12} ${ly - 12}`} stroke={alpha(C.muted, 0.7)} strokeWidth={2} fill="none" />
            <circle cx={cam.cx + r} cy={cam.cy} r={5} fill={C.text} />
            <text x={lx} y={ly} fontSize={40} fontWeight={700} fill={C.text}>
              {i === 0 ? `width ${HALVINGS[i].label}` : HALVINGS[i].label}
            </text>
          </g>
        );
      })}
    </g>
  );
};

/** "width ∝ √(time left)", under the halvings. */
const WidthLaw: React.FC<{ s: VortexState; cam: Camera; L: Layout }> = ({ s, cam, L }) => {
  const o = s.widthLaw.opacity;
  if (o <= 0) return null;
  const cx = cam.cx + L.lawDx;
  return (
    <g opacity={o} transform={`translate(0 ${(1 - o) * 12})`}>
      <rect x={cx - 250} y={L.lawY - 50} width={500} height={70} rx={18} fill={alpha(C.bg0, 0.8)} stroke={alpha(C.accent, 0.5)} strokeWidth={2} />
      <text x={cx - 72} y={L.lawY - 2} textAnchor="end" fontSize={40} fontWeight={700} fill={C.text}>
        width
      </text>
      {/* "∝" drawn as a line: the font glyph renders too small to read. */}
      <path transform={`translate(${cx - 62} ${L.lawY - 26}) scale(1.7)`} d="M22 3 C16 3 13 13 7.5 13 C4 13 2 10.8 2 8 C2 5.2 4 3 7.5 3 C13 3 16 13 22 13" stroke={C.text} strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <text x={cx - 14} y={L.lawY - 2} textAnchor="start" fontSize={40} fontWeight={700} fill={C.text}>
        √(time left)
      </text>
    </g>
  );
};

/** Row 34: width and height race down; the height stays a hair behind. */
const Bars: React.FC<{ s: VortexState; L: Layout }> = ({ s, L }) => {
  const b = s.bars;
  if (b.opacity <= 0) return null;
  const { x, y, w, zoom } = L.bars;
  const x0 = x + 150;
  const full = w - 160;
  const row = (label: string, v: number, yy: number, col: string) => (
    <g>
      <text x={x} y={yy + 28} fontSize={38} fontWeight={700} fill={C.text}>
        {label}
      </text>
      <rect x={x0} y={yy} width={full} height={38} rx={10} fill={alpha(C.muted, 0.12)} />
      <rect x={x0} y={yy} width={Math.max(6, full * v)} height={38} rx={10} fill={col} />
    </g>
  );
  // The race itself is too close to see at this size, so once it ends a zoomed callout of the
  // two bar ends shows the height a hair behind (exaggerated, as the article's figure does).
  const zy = y + 150;
  const zx = x;
  const zw = w;
  const endX = zx + zw * 0.5;
  const hair = 46 * b.label;
  const endW = x0 + Math.max(6, full * b.width);
  return (
    <g opacity={b.opacity}>
      {row('width', b.width, y, C.accent)}
      {row('height', b.height, y + 76, C.accent2)}
      {!zoom && (
        <text x={x0} y={y + 190} fontSize={40} fontWeight={700} fill={C.muted} opacity={b.label}>
          <tspan fontStyle="italic">h</tspan> &lt; 1/100
        </text>
      )}
      {zoom && b.label > 0 && (
        <g opacity={b.label}>
          <path d={`M${endW + 8} ${y + 120} L${zx + 30} ${zy}`} stroke={alpha(C.muted, 0.6)} strokeWidth={2} strokeDasharray="6 6" fill="none" />
          <circle cx={endW} cy={y + 57} r={50} stroke={alpha(C.muted, 0.7)} strokeWidth={2.5} fill="none" />
          <rect x={zx - 10} y={zy} width={zw + 20} height={150} rx={18} fill={alpha(C.bg1, 0.9)} stroke={alpha(C.muted, 0.55)} strokeWidth={2} />
          <text x={zx + 14} y={zy + 32} fontSize={28} fontWeight={700} fill={C.text}>
            height: a hair behind
          </text>
          <text x={zx + zw + 2} y={zy + 30} textAnchor="end" fontSize={24} fontWeight={600} fill={C.muted}>
            zoomed in
          </text>
          <rect x={zx + 10} y={zy + 52} width={endX - zx - 10} height={32} rx={8} fill={C.accent} />
          <rect x={zx + 10} y={zy + 96} width={endX - zx - 10 + hair} height={32} rx={8} fill={C.accent2} />
          <line x1={endX} y1={zy + 48} x2={endX} y2={zy + 134} stroke={C.text} strokeWidth={2} strokeDasharray="4 5" />
          <path d={`M${endX + 4} ${zy + 140} H${endX + hair}`} stroke={C.accentText} strokeWidth={4} strokeLinecap="round" />
          <text x={endX + hair + 14} y={zy + 121} fontSize={30} fontWeight={700} fill={C.accentText}>
            a hair
          </text>
        </g>
      )}
      <g opacity={zoom ? b.label : 0}>
        <text x={x} y={zy + 200} fontSize={36} fontWeight={700} fill={C.muted}>
          <tspan fontStyle="italic">h</tspan> &lt; 1/100
        </text>
      </g>
    </g>
  );
};

/** Row 36: core energy drains to zero (a shrinking drop) while the whole fluid stays finite. */
const Energy: React.FC<{ s: VortexState; L: Layout }> = ({ s, L }) => {
  const e = s.energy;
  if (e.opacity <= 0) return null;
  const { x, y, w } = L.energy;
  const x0 = x + 70;
  const full = w - 80;
  const k = 0.25 + 0.75 * Math.sqrt(e.level);
  return (
    <g opacity={e.opacity}>
      <text x={x} y={y - 22} fontSize={38} fontWeight={700} fill={C.text}>
        core energy
      </text>
      <g transform={`translate(${x + 24} ${y + 22}) scale(${k})`}>
        <path d="M0 -30 C 12 -12 22 0 22 12 A 22 22 0 0 1 -22 12 C -22 0 -12 -12 0 -30 Z" fill={C.accentText} />
      </g>
      <rect x={x0} y={y} width={full} height={44} rx={12} fill={alpha(C.muted, 0.12)} stroke={alpha(C.muted, 0.4)} strokeWidth={2} />
      {e.level > 0.003 && <rect x={x0} y={y} width={full * e.level} height={44} rx={12} fill="url(#vc-acc)" />}
      <text x={x0 + 8} y={y + 92} fontSize={40} fontWeight={800} fill={C.accentText} opacity={e.zero}>
        → 0
      </text>
      <g opacity={e.finite} transform={`translate(0 ${(1 - e.finite) * 12})`}>
        <rect x={x} y={y + 128} width={w} height={68} rx={18} fill={alpha(C.bg1, 0.9)} stroke={alpha(C.muted, 0.5)} strokeWidth={2} />
        <text x={x + w / 2} y={y + 174} textAnchor="middle" fontSize={38} fontWeight={700} fill={C.text}>
          whole fluid: finite
        </text>
      </g>
    </g>
  );
};

/** Rows 37-38: viscosity as a soft outward halo pushing back against the indigo inflow. */
const Halo: React.FC<{ s: VortexState; cam: Camera }> = ({ s, cam }) => {
  const o = s.halo.opacity;
  if (o <= 0) return null;
  const rc = radiusScale(cam.tau) * cam.scale;
  const sinE = Math.max(0.3, Math.sin((cam.elev * Math.PI) / 180));
  const breathe = 0.04 * Math.sin(s.T * 2.2);
  const rh = rc * (1.45 + breathe);
  // Inflow (indigo, pointing in) and viscosity (violet, pointing out) on alternate spokes, each
  // long enough to read; the labels sit at the outer end of their own arrows.
  const n = 8;
  const pt = (a: number, r: number) => ({ x: cam.cx + r * Math.cos(a), y: cam.cy + r * Math.sin(a) * sinE });
  const arrows = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * 2 * Math.PI;
    return { a, inA: pt(a, rc * 3.1), inB: pt(a, rc * 1.75), outA: pt(a + Math.PI / n, rc * 1.15), outB: pt(a + Math.PI / n, rc * 2.6) };
  });
  const inLab = pt(Math.PI, rc * 3.1);
  // "viscosity" sits up and right of the field, with a leader to the tip of one outward arrow.
  const outTip = pt(-Math.PI / n, rc * 2.6);
  const outLab = { x: cam.cx + rc * 3.3, y: cam.cy - rc * 1.9 };
  const head = (from: { x: number; y: number }, to: { x: number; y: number }) => {
    const ang = Math.atan2(to.y - from.y, to.x - from.x);
    return `${to.x - 16 * Math.cos(ang - 0.5)},${to.y - 16 * Math.sin(ang - 0.5)} ${to.x},${to.y} ${to.x - 16 * Math.cos(ang + 0.5)},${to.y - 16 * Math.sin(ang + 0.5)}`;
  };
  return (
    <g opacity={o}>
      <defs>
        <radialGradient id="vc-halo">
          <stop offset="0.55" stopColor={C.accent2} stopOpacity={0} />
          <stop offset="0.85" stopColor={C.accent2} stopOpacity={0.45} />
          <stop offset="1" stopColor={C.accent2} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={cam.cx} cy={cam.cy} rx={rh * 1.15} ry={rh * 1.15 * sinE} fill="url(#vc-halo)" />
      {arrows.map((r, i) => (
        <g key={i} strokeLinecap="round" fill="none">
          <line x1={r.inA.x} y1={r.inA.y} x2={r.inB.x} y2={r.inB.y} stroke={C.accent} strokeWidth={6} />
          <polyline points={head(r.inA, r.inB)} stroke={C.accent} strokeWidth={6} />
          <line x1={r.outA.x} y1={r.outA.y} x2={r.outB.x} y2={r.outB.y} stroke={C.accent2} strokeWidth={6} />
          <polyline points={head(r.outA, r.outB)} stroke={C.accent2} strokeWidth={6} />
        </g>
      ))}
      <text x={inLab.x - 20} y={inLab.y + 12} textAnchor="end" fontSize={38} fontWeight={700} fill={C.accentText}>
        inflow
      </text>
      <path d={`M${outTip.x + 6} ${outTip.y - 4} L${outLab.x - 6} ${outLab.y}`} stroke={alpha(C.accent2, 0.8)} strokeWidth={2.5} fill="none" />
      <text x={outLab.x} y={outLab.y + 12} textAnchor="start" fontSize={38} fontWeight={700} fill={C.accent2}>
        viscosity
      </text>
    </g>
  );
};

/** Row 37: the same shape at each snapshot, only smaller. */
const Snapshots: React.FC<{ s: VortexState; L: Layout }> = ({ s, L }) => {
  if (!s.halo.snapshots.some((o) => o > 0)) return null;
  const { x, y, gap } = L.snaps;
  const sizes = [1, 0.6, 0.36];
  let at = x;
  return (
    <g>
      {sizes.map((k, i) => {
        const rw = 34 * k;
        const rh = 110 * k;
        const cx = at + rw;
        at += gap * (0.45 + 0.55 * k);
        return (
          <g key={i} opacity={s.halo.snapshots[i]}>
            <rect x={cx - rw} y={y - 2 * rh} width={2 * rw} height={2 * rh} rx={rw} stroke={C.text} strokeWidth={3} strokeDasharray="9 8" fill={alpha(C.accent, 0.12)} />
            <ellipse cx={cx} cy={y - rh} rx={rw * 2.2} ry={rw * 0.5} stroke={C.accentText} strokeWidth={2.5} fill="none" />
          </g>
        );
      })}
    </g>
  );
};

/** Balance: every arrow flares out (everything diverges), then the flares cancel to a calm glow. */
const Flares: React.FC<{ s: VortexState; cam: Camera }> = ({ s, cam }) => {
  const f = s.flares;
  if (f.opacity <= 0) return null;
  const n = 12;
  const r0 = Math.max(40, Math.min(110, radiusScale(cam.tau) * cam.scale * 0.8));
  const len = (1 - f.cancel) * (150 + 40 * Math.sin(s.T * 9));
  return (
    <g opacity={f.opacity}>
      <defs>
        <radialGradient id="vc-calm">
          <stop offset="0" stopColor={C.accent2} stopOpacity={0.7} />
          <stop offset="1" stopColor={C.accent} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={cam.cx} cy={cam.cy} r={r0 + 90 * f.cancel} fill="url(#vc-calm)" opacity={0.25 + 0.75 * f.cancel} />
      {len > 2 &&
        Array.from({ length: n }, (_, i) => {
          const a = (i / n) * 2 * Math.PI + 0.2;
          const x0 = cam.cx + r0 * Math.cos(a);
          const y0 = cam.cy + r0 * Math.sin(a);
          const x1 = cam.cx + (r0 + len) * Math.cos(a);
          const y1 = cam.cy + (r0 + len) * Math.sin(a);
          const hx = (k: number) => x1 - 22 * Math.cos(a + k);
          const hy = (k: number) => y1 - 22 * Math.sin(a + k);
          return (
            <g key={i} stroke={i % 2 ? C.accent2 : C.accentText} strokeWidth={6} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 10px ${alpha(C.accent2, 0.8)})` }}>
              <line x1={x0} y1={y0} x2={x1} y2={y1} />
              <polyline points={`${hx(0.5)},${hy(0.5)} ${x1},${y1} ${hx(-0.5)},${hy(-0.5)}`} fill="none" />
            </g>
          );
        })}
    </g>
  );
};

/** Row 39: the 166 pages behind the vortex. */
const Pages: React.FC<{ s: VortexState; cam: Camera; L: Layout }> = ({ s, cam, L }) => {
  const pg = s.pages;
  if (pg.opacity <= 0) return null;
  const H = L.pagesH;
  const W = (H * 678) / 788;
  const x = cam.cx - W / 2;
  const y = cam.cy - H / 2 + 10 + (1 - pg.opacity) * 60;
  return (
    <g opacity={pg.opacity}>
      <image href={staticFile('cast/vortex-stack.png')} x={x} y={y} width={W} height={H} opacity={0.85} />
      <g opacity={pg.label} transform={`translate(${x + W + 24} ${y + H - 120})`}>
        <rect x={0} y={0} width={250} height={76} rx={20} fill={alpha(C.bg1, 0.92)} stroke={alpha(C.accentText, 0.55)} strokeWidth={2.5} />
        <text x={125} y={52} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.text}>
          166 pages
        </text>
      </g>
    </g>
  );
};

/** Row 39: the line stamped across the stage. */
const Stamp: React.FC<{ s: VortexState; w: number; h: number }> = ({ s, w, h }) => {
  const k = s.pages.stamp;
  if (k <= 0) return null;
  const sc = 1.35 - 0.35 * k;
  const cx = w / 2;
  const cy = h / 2 + 10;
  const bw = Math.min(w - 40, 980);
  return (
    <g opacity={k} transform={`translate(${cx} ${cy}) rotate(-6) scale(${sc})`}>
      <rect x={-bw / 2} y={-62} width={bw} height={124} rx={16} fill={alpha(C.bg0, 0.72)} stroke={C.accentText} strokeWidth={7} />
      <text x={0} y={20} textAnchor="middle" fontSize={bw > 900 ? 58 : 44} fontWeight={800} fill={C.text} letterSpacing="0.01em">
        Intuitive to read. <tspan fill={C.accentText}>Not to prove.</tspan>
      </text>
    </g>
  );
};

/** Rows 52: the leftover push, which has to stay smooth all the way to t = 1. */
const Weight: React.FC<{ s: VortexState; L: Layout }> = ({ s, L }) => {
  const o = s.push.weight;
  if (o <= 0) return null;
  const { x, y } = L.weight;
  const pts = Array.from({ length: 41 }, (_, i) => {
    const u = i / 40;
    return `${x - 90 + 180 * u},${y + 18 + 16 * Math.sin(u * 2 * Math.PI * 1.5 + s.T * 2)}`;
  }).join(' ');
  return (
    <g opacity={o} transform={`translate(0 ${(1 - o) * 16})`}>
      <path d={`M${x - 36} ${y - 92} a36 36 0 1 1 72 0`} stroke={C.muted} strokeWidth={8} fill="none" />
      <path d={`M${x - 70} ${y - 70} H${x + 70} L${x + 118} ${y + 70} H${x - 118} Z`} fill={alpha(C.card, 0.95)} stroke={C.accentText} strokeWidth={4} strokeLinejoin="round" />
      <polyline points={pts} stroke="url(#vc-acc)" strokeWidth={6} fill="none" strokeLinecap="round" />
      <text x={x} y={y + 128} textAnchor="middle" fontSize={34} fontWeight={700} fill={C.text}>
        the push = the leftover
      </text>
    </g>
  );
};

/** Row 53: small error marks on rings round the core, removed one ring at a time. */
const Errors: React.FC<{ s: VortexState; cam: Camera }> = ({ s, cam }) => {
  if (s.push.errors <= 0) return null;
  const sinE = Math.max(0.3, Math.sin((cam.elev * Math.PI) / 180));
  return (
    <g stroke={CHALK} strokeWidth={4} strokeLinecap="round" filter="url(#vc-chalk)">
      {Array.from({ length: ERROR_RINGS }, (_, ring) => {
        const keep = s.push.rings[ring];
        if (keep <= 0) return null;
        const r = cam.scale * (1.2 - ring * 0.17);
        const n = 14 - ring * 3;
        const sz = 9 * (0.5 + 0.5 * keep);
        return (
          <g key={ring} opacity={s.push.errors * keep}>
            {Array.from({ length: n }, (_, i) => {
              const a = (i / n) * 2 * Math.PI + ring * 0.4 + 0.15 * Math.sin(s.T * 1.5 + i);
              const x = cam.cx + r * Math.cos(a);
              const y = cam.cy + r * Math.sin(a) * sinE;
              return (
                <g key={i}>
                  <line x1={x - sz} y1={y - sz} x2={x + sz} y2={y + sz} />
                  <line x1={x + sz} y1={y - sz} x2={x - sz} y2={y + sz} />
                </g>
              );
            })}
          </g>
        );
      })}
    </g>
  );
};

/**
 * Line skater spinning on the spot, drawn flat: the arms keep their length in every frame
 * (`skaterArms`: pulling them in bends the elbows, it never shortens them) and the figure is
 * never squashed to show the turn. The spin shows in the marks on the ice ring and the arcs that
 * circle her, both driven by `phase`, which runs faster as the arms come in.
 */
const Skater: React.FC<{ s: VortexState; L: Layout }> = ({ s, L }) => {
  const k = s.skater;
  if (k.opacity <= 0) return null;
  const pos = k.inset > 0.5 ? L.inset : L.skater;
  const cx = pos.x;
  const top = pos.top;
  const neckY = top + 92;
  const stroke = { stroke: C.text, strokeWidth: 9, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  const arcs = (cy: number, rx: number, ry: number, n: number, w: number, col: string) =>
    Array.from({ length: n }, (_, i) => {
      const a = k.phase + (i * 2 * Math.PI) / n;
      const b = a + 0.9;
      return (
        <path
          key={`${cy}-${i}`}
          d={`M${cx + rx * Math.cos(a)} ${cy + ry * Math.sin(a)} A${rx} ${ry} 0 0 1 ${cx + rx * Math.cos(b)} ${cy + ry * Math.sin(b)}`}
          stroke={col}
          strokeWidth={w}
          fill="none"
          strokeLinecap="round"
          // the half of each arc behind her is fainter, so the arcs read as going round her
          opacity={Math.sin(a + 0.45) > 0 ? 1 : 0.35}
        />
      );
    });
  return (
    <g opacity={k.opacity} transform={`translate(${cx} ${top}) scale(${pos.k}) translate(${-cx} ${-top})`}>
      <ellipse cx={cx} cy={top + 400} rx={130} ry={22} stroke={alpha(C.muted, 0.4)} strokeWidth={3} fill="none" />
      {arcs(top + 400, 130, 22, 3, 7, C.accentText)}
      {arcs(top + 175, 165, 34, 2, 5, alpha(C.accentText, 0.8))}
      <circle cx={cx} cy={top + 40} r={30} {...stroke} />
      <line x1={cx} y1={top + 72} x2={cx} y2={top + 230} {...stroke} />
      {skaterArms(k.span).map((a, i) => (
        <g key={i}>
          <polyline
            points={[a.shoulder, a.elbow, a.hand].map(([x, y]) => `${cx + x},${neckY + y}`).join(' ')}
            {...stroke}
            stroke={C.accentText}
          />
          <circle cx={cx + a.elbow[0]} cy={neckY + a.elbow[1]} r={6} fill={C.accentText} />
        </g>
      ))}
      <polyline points={`${cx - 46},${top + 395} ${cx},${top + 230} ${cx + 10},${top + 395}`} {...stroke} />
      <line x1={cx - 76} y1={top + 398} x2={cx - 16} y2={top + 398} {...stroke} strokeWidth={6} />
    </g>
  );
};

/** The marked drop of row 27: a bright dot with a short trail, on the vortex plane. */
const Parcel: React.FC<{ s: VortexState; cam: Camera }> = ({ s, cam }) => {
  const q = s.parcel;
  if (q.opacity <= 0 || q.pts.length === 0) return null;
  const flat = { ...cam, angle: 0 };
  const xy = q.pts.map(([r, th]) => project([r * Math.cos(th), r * Math.sin(th), 0], flat));
  return (
    <g opacity={q.opacity}>
      {xy.slice(1).map((p, i) => (
        <line key={i} x1={xy[i].x} y1={xy[i].y} x2={p.x} y2={p.y} stroke="#fbbf24" strokeOpacity={0.9 * (1 - i / xy.length)} strokeWidth={10 * (1 - i / xy.length) + 2} strokeLinecap="round" />
      ))}
      <circle cx={xy[0].x} cy={xy[0].y} r={14} fill="#fde68a" stroke="#f59e0b" strokeWidth={4} />
    </g>
  );
};

/**
 * YouTube end-screen tail (layout B). Drawn in frame pixels (1920x1080): this SVG sits in the
 * landscape stage, which starts at (160, 140), so frame coordinates are shifted by that offset.
 * Free for YouTube: the next-video box (x 1000-1720, y 120-525) and the subscribe circle
 * (centre 1360, 690, r 85).
 */
const FRAME_OFF = { x: -160, y: -140 };
const END_BAND_Y = 845;
const EndTail: React.FC<{ s: VortexState; w: number; h: number }> = ({ s, w, h }) => {
  const o = s.endtail.opacity;
  if (o <= 0 || h > w) return null;
  const credit = typeof SETTINGS.credit === 'string' ? SETTINGS.credit : SETTINGS.credit?.en ?? '';
  const parts = credit.split(' · ');
  const half = Math.ceil(parts.length / 2);
  const rows = [parts.slice(0, half).join(' · '), parts.slice(half).join(' · ')].filter(Boolean);
  const AV = 560;
  return (
    <g opacity={o} transform={`translate(${FRAME_OFF.x} ${FRAME_OFF.y})`}>
      <image href={staticFile('cast/avatar-pointing.png')} x={300} y={END_BAND_Y - AV + 22 + (1 - o) * 30} width={AV} height={AV} />
      <rect x={0} y={END_BAND_Y} width={1920} height={1080 - END_BAND_Y} fill={C.bg0} opacity={0.96} />
      <text x={120} y={END_BAND_Y + 78} fontSize={56} fontWeight={800} fill={C.accentText}>
        javieraguilar.ai
      </text>
      {rows.map((r, i) => (
        <text key={i} x={120} y={END_BAND_Y + 132 + i * 40} fontSize={28} fontWeight={500} fill={C.muted}>
          {r}
        </text>
      ))}
    </g>
  );
};

const Labels: React.FC<{ s: VortexState; w: number; L: Layout }> = ({ s, w, L }) => (
  <>
    {s.labels.map((l: { id: LabelId; opacity: number }) => {
      if (l.opacity <= 0) return null;
      return (
        <div
          key={l.id}
          style={{ position: 'absolute', left: 0, width: w, top: L.labelY - 40, display: 'flex', justifyContent: 'center', opacity: l.opacity, transform: `translateY(${(1 - l.opacity) * 16}px)` }}
        >
          <div
            style={{
              padding: '10px 26px',
              borderRadius: 18,
              background: alpha(C.bg0, 0.78),
              border: `2px solid ${alpha(l.id === 'alone' ? C.muted : C.accent, 0.5)}`,
              fontSize: 42,
              fontWeight: 700,
              color: l.id === 'energy' || l.id === 'alone' ? C.muted : C.text,
            }}
          >
            <Formula id={l.id} />
          </div>
        </div>
      );
    })}
  </>
);

// Kept for callers of the short's module surface.
export { GRADIENT, heightScale };
