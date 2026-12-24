import React from 'react';
import { C, alpha } from '../brand.ts';
import { Stage, stageOf } from './Stage.tsx';
import type { AnimProps } from './types.ts';
import { BAR, DISC, PARTICLES, STRANDS, frameState, frameStateLong, particleAt, strandX, type ContinuumLongState, type ContinuumProps } from './ContinuumBreak.state.ts';
import { VortexThreads } from './vortexDraw.tsx';
import { MFP_LABEL } from './labels.tsx';

const TUBE = { top: 250, bottom: 1040 };
const EDGE_Y = 450;

/** No mode: the short's scene (vertical design). With a mode: the long cut's chapter 5. */
export const ContinuumBreak: React.FC<AnimProps & ContinuumProps> = (p) =>
  p.mode ? <ContinuumLong {...p} mode={p.mode} /> : <ContinuumShort {...p} />;

const ContinuumShort: React.FC<AnimProps> = ({ t, beats, dur, vertical }) => {
  const s = frameState({}, t, beats, dur);
  const { w, h } = stageOf(vertical);
  const cx = w / 2;
  const tubeH = Math.min(h - 50, TUBE.bottom) - TUBE.top;
  const wd = s.width * s.zoom;
  const hw = wd / 2 + (DISC - wd / 2) * s.pull;
  const hh = tubeH / 2 + (DISC - tubeH / 2) * s.pull;
  const cy = TUBE.top + tubeH / 2 + (EDGE_Y - TUBE.top - tubeH / 2) * s.pull;
  const tm = s.time;

  const strands =
    s.strands.opacity > 0.01
      ? Array.from({ length: STRANDS }, (_, k) => {
          const pts: string[] = [];
          let depth = 0;
          for (let y = 0; y <= tubeH; y += 12) {
            const p = strandX(k, y, wd, tm);
            depth += p.depth;
            pts.push(`${(cx + p.x).toFixed(1)} ${(TUBE.top + y).toFixed(1)}`);
          }
          return { d: 'M' + pts.join('L'), depth: depth / (tubeH / 12 + 1) };
        })
      : [];
  const parts =
    s.particles.opacity > 0.01 ? Array.from({ length: PARTICLES }, (_, i) => particleAt(i, tm, hw, hh, wd, s.particles.bounce, s.pull)) : [];
  const barW = BAR * s.zoom;
  return (
    <Stage vertical={vertical} fill>
      <svg width={w} height={h} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        <defs>
          <filter id="cb-glow" x="-30%" y="-10%" width="160%" height="120%">
            <feGaussianBlur stdDeviation="7" />
          </filter>
          <linearGradient id="cb-ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={C.accent} />
            <stop offset="1" stopColor={C.accent2} />
          </linearGradient>
        </defs>
        {s.outer.opacity > 0 && (
          <g>
            <VortexThreads
              cam={{ cx, cy: EDGE_Y, scale: 430, elev: 90, angle: tm * 0.55, tau: 1 }}
              coil={1}
              glow={1}
              axial={0}
              guides={0}
              flow={(tm * 0.12) % 1}
              opacity={s.outer.opacity}
              idPrefix="cb"
            />
            <circle cx={cx} cy={EDGE_Y} r={DISC + 12} fill={C.bg0} opacity={s.outer.opacity} />
          </g>
        )}
        {strands.length > 0 && (
          <g opacity={s.strands.opacity}>
            <g filter="url(#cb-glow)" opacity={0.7}>
              {strands.map((st, k) => (
                <path key={k} d={st.d} stroke={k % 3 === 0 ? C.accent2 : C.accent} strokeWidth={7} fill="none" />
              ))}
            </g>
            {strands.map((st, k) => (
              <path key={k} d={st.d} stroke={k % 3 === 0 ? C.accent2 : C.accentText} strokeWidth={3} strokeOpacity={0.55 + 0.45 * Math.abs(st.depth)} fill="none" />
            ))}
          </g>
        )}
        {parts.length > 0 && (
          <g opacity={s.particles.opacity}>
            {parts.map((p, i) => (
              <circle key={i} cx={cx + p.x} cy={cy + p.y} r={7 - 2.5 * s.pull} fill={i % 4 === 0 ? C.accent2 : C.accentText} />
            ))}
          </g>
        )}
        {s.ring.opacity > 0 && (
          <circle cx={cx} cy={EDGE_Y} r={DISC + 12} stroke="url(#cb-ring)" strokeWidth={6} fill="none" opacity={s.ring.opacity} style={{ filter: `drop-shadow(0 0 14px ${alpha(C.accent2, 0.9)})` }} />
        )}
        {s.bar.opacity > 0 && (
          <g opacity={s.bar.opacity} stroke={s.bar.under > 0.5 ? C.accentText : C.text} strokeWidth={6} strokeLinecap="round">
            <line x1={cx - barW / 2} y1={190} x2={cx + barW / 2} y2={190} />
            <line x1={cx - barW / 2} y1={168} x2={cx - barW / 2} y2={212} />
            <line x1={cx + barW / 2} y1={168} x2={cx + barW / 2} y2={212} />
          </g>
        )}
        <Icons s={s} w={w} h={h} />
      </svg>
      {s.bar.opacity > 0 && (
        <div style={{ position: 'absolute', left: 0, width: w, top: 70, textAlign: 'center', fontSize: 46, fontWeight: 700, color: C.text, opacity: s.bar.opacity }}>
          {MFP_LABEL}
        </div>
      )}
    </Stage>
  );
};

/** Line drawing of icon i (0 wing, 1 cloud, 2 artery), centred on the origin, ~200 x 100. */
const IconArt: React.FC<{ i: number; k?: number }> = ({ i, k = 1 }) => {
  // `k`: the scale the icon is drawn at, so the line weight stays the same when it grows.
  const stroke = { stroke: C.text, strokeWidth: 6 / k, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  if (i === 0)
    return (
      <g {...stroke}>
        <path d="M-80 4 C-60 -30 20 -34 82 -2 C30 10 -40 16 -80 4 Z" />
        <path d="M-90 30 L-50 30 M-30 34 L20 34 M40 30 L84 30" stroke={C.accentText} strokeWidth={4 / k} />
      </g>
    );
  if (i === 1)
    return (
      <g {...stroke}>
        <path d="M-62 26 C-92 26 -92 -16 -60 -14 C-58 -48 -8 -56 6 -26 C22 -46 60 -36 56 -8 C88 -6 86 26 58 26 Z" />
      </g>
    );
  return (
    <g {...stroke}>
      <path d="M-90 -18 C-40 -40 20 6 90 -22" />
      <path d="M-90 22 C-40 0 20 46 90 18" />
      {[-52, 0, 48].map((cx2, k) => (
        <ellipse key={k} cx={cx2} cy={k === 1 ? 4 : k === 0 ? -6 : -2} rx={13} ry={8} stroke={C.accentText} strokeWidth={4} />
      ))}
    </g>
  );
};

const ICON_LABELS = ['wing', 'weather', 'blood flow'];

/** Wing, cloud, artery: line icons that sit calmly outside the ring. */
const Icons: React.FC<{ s: ReturnType<typeof frameState>; w: number; h: number }> = ({ s, w, h }) => {
  const y = h - 190;
  const xs = [w * 0.18, w * 0.5, w * 0.82];
  const stroke = { stroke: C.text, strokeWidth: 6, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  const labels = ['wing', 'weather', 'blood flow'];
  return (
    <g>
      {xs.map((x, i) => {
        const o = s.icons[i].opacity;
        if (o <= 0) return null;
        return (
          <g key={i} opacity={o} transform={`translate(${x} ${y + (1 - o) * 14})`}>
            <rect x={-125} y={-70} width={250} height={140} rx={28} fill={alpha(C.card, 0.85)} stroke={alpha(C.accent, 0.45)} strokeWidth={2.5} />
            {i === 0 && (
              <g {...stroke}>
                <path d="M-80 4 C-60 -30 20 -34 82 -2 C30 10 -40 16 -80 4 Z" />
                <path d="M-90 30 L-50 30 M-30 34 L20 34 M40 30 L84 30" stroke={C.accentText} strokeWidth={4} />
              </g>
            )}
            {i === 1 && (
              <g {...stroke}>
                <path d="M-62 26 C-92 26 -92 -16 -60 -14 C-58 -48 -8 -56 6 -26 C22 -46 60 -36 56 -8 C88 -6 86 26 58 26 Z" />
              </g>
            )}
            {i === 2 && (
              <g {...stroke}>
                <path d="M-90 -18 C-40 -40 20 6 90 -22" />
                <path d="M-90 22 C-40 0 20 46 90 18" />
                {[-52, 0, 48].map((cx2, k) => (
                  <ellipse key={k} cx={cx2} cy={k === 1 ? 4 : k === 0 ? -6 : -2} rx={13} ry={8} stroke={C.accentText} strokeWidth={4} />
                ))}
              </g>
            )}
            <text x={0} y={112} textAnchor="middle" fontSize={34} fontWeight={600} fill={C.muted} stroke="none">
              {labels[i]}
            </text>
          </g>
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------
// Long cut, laid out on the landscape stage (1600 x 690); the vertical cut scales it to fit.
const LW = 1600;
const LH = 690;
const LX = 800;
const TUBE_L = { top: 120, bottom: 676 };
const EDGE_L = { x: 800, y: 320 };
const ICONS_L = [
  { x: 230, y: 320 },
  { x: 1400, y: 190 },
  { x: 1400, y: 470 },
];
/** Where the wing goes for the grid, how much it grows, and where the edge sits on it. */
const GRID_L = { x: 800, y: 340, k: 3.1, cell: 150, dot: { x: 725, y: 320 } };
const SOUND_L = { x: 1370, y: 230, R: 100, tick: 0.7 };

const mix = (a: number, b: number, k: number) => a + (b - a) * k;

const ContinuumLong: React.FC<AnimProps & { mode: NonNullable<ContinuumProps['mode']> }> = ({ t, beats, dur, vertical, mode }) => {
  const s = frameStateLong({ mode }, t, beats, dur);
  const { w, h } = stageOf(vertical);
  const k = vertical ? w / LW : 1;
  const fit = vertical ? `translate(0 ${(h - LH * k) / 2}) scale(${k})` : undefined;
  const tm = s.time;
  const tubeH = TUBE_L.bottom - TUBE_L.top;
  const wd = s.width * BAR * s.zoom;
  const hw = wd / 2 + (DISC - wd / 2) * s.pull;
  const hh = tubeH / 2 + (DISC - tubeH / 2) * s.pull;
  const cy = TUBE_L.top + tubeH / 2 + (EDGE_L.y - TUBE_L.top - tubeH / 2) * s.pull;
  const strands =
    s.strands.opacity > 0.01
      ? Array.from({ length: STRANDS }, (_, kk) => {
          const pts: string[] = [];
          let depth = 0;
          for (let y = 0; y <= tubeH; y += 12) {
            const q = strandX(kk, y, wd, tm);
            depth += q.depth;
            pts.push(`${(LX + q.x).toFixed(1)} ${(TUBE_L.top + y).toFixed(1)}`);
          }
          return { d: 'M' + pts.join('L'), depth: depth / (tubeH / 12 + 1) };
        })
      : [];
  const parts = s.particles.opacity > 0.01 ? Array.from({ length: PARTICLES }, (_, i) => particleAt(i, tm, hw, hh, wd, s.particles.bounce, s.pull)) : [];
  const barW = BAR * s.zoom;
  // The ring: at the centre, or shrunk to a speck inside one grid cell over the wing.
  const mv = s.grid.move;
  const ringR = (DISC + 12) * (1 - 0.95 * mv);
  const ringX = mix(EDGE_L.x, GRID_L.dot.x, mv);
  const ringY = mix(EDGE_L.y, GRID_L.dot.y, mv);
  return (
    <Stage vertical={vertical} fill>
      <svg width={w} height={h} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        <defs>
          <filter id="cbl-glow" x="-30%" y="-10%" width="160%" height="120%">
            <feGaussianBlur stdDeviation="7" />
          </filter>
          <linearGradient id="cbl-ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={C.accent} />
            <stop offset="1" stopColor={C.accent2} />
          </linearGradient>
          <radialGradient id="cbl-halo">
            <stop offset="0.6" stopColor={C.accent2} stopOpacity={0} />
            <stop offset="0.85" stopColor={C.accent2} stopOpacity={0.5} />
            <stop offset="1" stopColor={C.accent2} stopOpacity={0} />
          </radialGradient>
        </defs>
        <g transform={fit}>
          {/* Row 41-42: the vortex from the side, then the dive into its core. */}
          {s.vortex.opacity > 0.01 && (
            <VortexThreads
              cam={{ cx: LX, cy: 380, scale: 250 * (1 + 3 * s.dive), elev: 12, angle: tm * 0.9, tau: 0.25 }}
              coil={1}
              glow={1}
              axial={0.9}
              flow={(tm * 0.15) % 1}
              opacity={s.vortex.opacity}
              idPrefix="cbl-v"
            />
          )}
          {s.outer.opacity > 0 && (
            <g>
              <VortexThreads cam={{ cx: EDGE_L.x, cy: EDGE_L.y, scale: 300, elev: 90, angle: tm * 0.55, tau: 1 }} coil={1} glow={1} axial={0} guides={0} flow={(tm * 0.12) % 1} opacity={s.outer.opacity} idPrefix="cbl" />
              <circle cx={EDGE_L.x} cy={EDGE_L.y} r={DISC + 12} fill={C.bg0} opacity={s.outer.opacity * (1 - mv)} />
            </g>
          )}
          {strands.length > 0 && (
            <g opacity={s.strands.opacity}>
              <g filter="url(#cbl-glow)" opacity={0.7}>
                {strands.map((st, kk) => (
                  <path key={kk} d={st.d} stroke={kk % 3 === 0 ? C.accent2 : C.accent} strokeWidth={7} fill="none" />
                ))}
              </g>
              {strands.map((st, kk) => (
                <path key={kk} d={st.d} stroke={kk % 3 === 0 ? C.accent2 : C.accentText} strokeWidth={3} strokeOpacity={0.55 + 0.45 * Math.abs(st.depth)} fill="none" />
              ))}
            </g>
          )}
          {parts.length > 0 && (
            <g opacity={s.particles.opacity * (1 - mv)}>
              {parts.map((q, i) => (
                <circle key={i} cx={LX + q.x} cy={cy + q.y} r={7 - 2.5 * s.pull} fill={i % 4 === 0 ? C.accent2 : C.accentText} />
              ))}
            </g>
          )}
          {/* Row 48: the wing under a simulation grid whose cells dwarf the edge. */}
          <LongIcons s={s} />
          {s.grid.opacity > 0 && <Grid opacity={s.grid.opacity} />}
          {s.ring.opacity > 0 && (
            <g opacity={s.ring.opacity}>
              {s.ring.glow > 0 && <circle cx={ringX} cy={ringY} r={ringR * (1.35 + 0.05 * Math.sin(tm * 3))} fill="url(#cbl-halo)" opacity={s.ring.glow} />}
              <circle
                cx={ringX}
                cy={ringY}
                r={Math.max(7, ringR)}
                stroke="url(#cbl-ring)"
                strokeWidth={6 + 4 * s.ring.glow}
                fill={mv > 0.5 ? C.accent2 : 'none'}
                style={{ filter: `drop-shadow(0 0 ${14 + 20 * s.ring.glow}px ${alpha(C.accent2, 0.9)})` }}
              />
            </g>
          )}
          {s.ring.label > 0 && (
            <g opacity={s.ring.label}>
              {mv > 0.02 && <line x1={ringX - 10} y1={ringY - 10} x2={mix(EDGE_L.x, 520, mv)} y2={mix(EDGE_L.y + DISC + 50, 150, mv) + 10} stroke={C.text} strokeWidth={3} opacity={mv} />}
              <Pill x={mix(EDGE_L.x, 470, mv)} y={mix(EDGE_L.y + DISC + 60, 140, mv)} text="the edge" size={46} />
            </g>
          )}
          {s.inside.opacity > 0 && (
            <g opacity={s.inside.opacity} transform={`translate(0 ${(1 - s.inside.opacity) * 14})`}>
              {/* Under the vortex, clear of the ring, of the blood-flow card and of the threads' ends. */}
              <Pill x={EDGE_L.x} y={EDGE_L.y + 310} text="the edge is inside the equations" size={50} strong />
            </g>
          )}
          {/* Row 43: the scale bar the core slips under. */}
          {s.bar.opacity > 0 && (
            <g opacity={s.bar.opacity}>
              <text x={LX} y={44} textAnchor="middle" fontSize={44} fontWeight={700} fill={C.text}>
                {MFP_LABEL}
              </text>
              <g stroke={s.bar.under > 0.5 ? C.accentText : C.text} strokeWidth={6} strokeLinecap="round">
                <line x1={LX - barW / 2} y1={84} x2={LX + barW / 2} y2={84} />
                <line x1={LX - barW / 2} y1={64} x2={LX - barW / 2} y2={104} />
                <line x1={LX + barW / 2} y1={64} x2={LX + barW / 2} y2={104} />
              </g>
            </g>
          )}
          <Sound s={s} />
        </g>
      </svg>
    </Stage>
  );
};

const Pill: React.FC<{ x: number; y: number; text: string; size: number; strong?: boolean }> = ({ x, y, text, size, strong }) => {
  const wd = text.length * size * 0.54 + 56;
  return (
    <g>
      {/* The strong pill sits on the vortex threads: an opaque backing so none shows through it, and
          a soft dark halo so the threads fade out before they reach its edge. */}
      {strong && (
        <>
          <filter id="cbl-pill-halo" x="-20%" y="-60%" width="140%" height="220%">
            <feGaussianBlur stdDeviation="16" />
          </filter>
          <rect x={x - wd / 2 - 24} y={y - size * 1.05 - 34} width={wd + 48} height={size * 1.6 + 58} rx={40} fill={C.bg0} opacity={0.95} filter="url(#cbl-pill-halo)" />
        </>
      )}
      <rect x={x - wd / 2} y={y - size * 1.05} width={wd} height={size * 1.6} rx={18} fill={strong ? C.bg0 : alpha(C.bg0, 0.85)} stroke={alpha(strong ? C.accentText : C.accent, strong ? 0.8 : 0.5)} strokeWidth={strong ? 3 : 2} />
      <text x={x} y={y + size * 0.05} textAnchor="middle" fontSize={size} fontWeight={800} fill={C.text}>
        {text}
      </text>
    </g>
  );
};

/** Row 44: the speed passes the "faster than sound" tick; incompressibility is crossed out. */
const Sound: React.FC<{ s: ContinuumLongState }> = ({ s }) => {
  if (s.sound.opacity <= 0 && s.squeeze.opacity <= 0) return null;
  const { x: cx, y: cy, R, tick } = SOUND_L;
  const ang = (v: number) => ((-90 + 180 * v) * Math.PI) / 180;
  const a = ang(s.sound.needle);
  const ta = ang(tick);
  return (
    <g>
      <g opacity={s.sound.opacity}>
        <path d={`M${cx - R} ${cy} A${R} ${R} 0 0 1 ${cx + R} ${cy}`} stroke={alpha(C.muted, 0.35)} strokeWidth={14} fill="none" strokeLinecap="round" />
        <line x1={cx + (R - 22) * Math.sin(ta)} y1={cy - (R - 22) * Math.cos(ta)} x2={cx + (R + 22) * Math.sin(ta)} y2={cy - (R + 22) * Math.cos(ta)} stroke={C.accentText} strokeWidth={7} opacity={s.sound.tick} strokeLinecap="round" />
        <text x={cx + (R + 30) * Math.sin(ta) - 10} y={cy - (R + 30) * Math.cos(ta) - 14} fontSize={32} fontWeight={700} fill={C.accentText} opacity={s.sound.tick} textAnchor="middle">
          faster than sound
        </text>
        <line x1={cx} y1={cy} x2={cx + R * 0.92 * Math.sin(a)} y2={cy - R * 0.92 * Math.cos(a)} stroke={C.text} strokeWidth={7} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={11} fill={C.text} />
        <text x={cx} y={cy + 50} textAnchor="middle" fontSize={32} fontWeight={600} fill={C.muted}>
          speed
        </text>
      </g>
      {s.squeeze.opacity > 0 && (
        <g opacity={s.squeeze.opacity} transform={`translate(0 ${(1 - s.squeeze.opacity) * 14})`}>
          <rect x={cx - 240} y={cy + 110} width={470} height={80} rx={20} fill={alpha(C.bg1, 0.92)} stroke={alpha(C.muted, 0.55)} strokeWidth={2} />
          <text x={cx - 218} y={cy + 165} textAnchor="start" fontSize={40} fontWeight={700} fill={C.text}>
            can&apos;t be squeezed
          </text>
          <g transform={`translate(${cx + 192} ${cy + 150}) scale(${0.5 + 0.5 * s.squeeze.cross})`} opacity={s.squeeze.cross} stroke={C.accentText} strokeWidth={8} strokeLinecap="round">
            <line x1={-18} y1={-18} x2={18} y2={18} />
            <line x1={18} y1={-18} x2={-18} y2={18} />
          </g>
        </g>
      )}
    </g>
  );
};

const LongIcons: React.FC<{ s: ContinuumLongState }> = ({ s }) => (
  <g>
    {ICONS_L.map((pos, i) => {
      const o = s.icons[i].opacity;
      if (o <= 0) return null;
      const mv = i === 0 ? s.grid.move : 0;
      const x = mix(pos.x, GRID_L.x, mv);
      const y = mix(pos.y, GRID_L.y, mv);
      const sc = mix(1, GRID_L.k, mv);
      return (
        <g key={i} opacity={o} transform={`translate(${x} ${y + (1 - o) * 14}) scale(${sc})`}>
          <rect x={-125} y={-70} width={250} height={140} rx={28} fill={alpha(C.card, 0.85)} stroke={alpha(C.accent, 0.45)} strokeWidth={2.5 / sc} opacity={1 - mv} />
          <IconArt i={i} k={sc} />
          <text x={0} y={112} textAnchor="middle" fontSize={34} fontWeight={600} fill={C.muted} stroke="none" opacity={1 - mv}>
            {ICON_LABELS[i]}
          </text>
        </g>
      );
    })}
  </g>
);

/** A coarse simulation grid over the enlarged wing. */
const Grid: React.FC<{ opacity: number }> = ({ opacity }) => {
  const { x, y, cell } = GRID_L;
  const hw = 3 * cell;
  const hh = 1.6 * cell;
  const lines: React.ReactNode[] = [];
  for (let gx = -hw; gx <= hw + 0.1; gx += cell) lines.push(<line key={`x${gx}`} x1={x + gx} y1={y - hh} x2={x + gx} y2={y + hh} />);
  for (let gy = -hh; gy <= hh + 0.1; gy += cell) lines.push(<line key={`y${gy}`} x1={x - hw} y1={y + gy} x2={x + hw} y2={y + gy} />);
  return (
    <g opacity={opacity}>
      <g stroke={alpha(C.muted, 0.7)} strokeWidth={2.5} strokeDasharray="8 8">
        {lines}
      </g>
      <text x={x + hw} y={y + hh + 52} textAnchor="end" fontSize={34} fontWeight={600} fill={C.muted}>
        simulation grid
      </text>
    </g>
  );
};
