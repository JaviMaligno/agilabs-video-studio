import React from 'react';
import { staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { Canvas } from './Canvas.tsx';
import { fitInto, stageBox } from './canvas.ts';
import { rnd } from './SwarmToVortex.state.ts';
import {
  CLUSTERS,
  CLUSTER_R,
  DOTS,
  EULER,
  GROW,
  STACK,
  TEXT,
  clusterOf,
  dotAt,
  frameState,
  roleOf,
  type SwarmMapProps,
  type SwarmMapState,
} from './SwarmMap.state.ts';

export { frameState };
export type { SwarmMapProps };

// Laid out in landscape frame pixels (1920x1080; stage x 160-1760, y 140-830). The vertical cut
// fits the same drawing into its stage. Dark stage, like SwarmToVortex on either side of it.
const TEAL = '#5eead4'; // "stays smooth" (the article figure's teal)
const AMBER = '#fbbf24'; // "breaks" (the article figure's amber)
const GREEN = '#5ee69a'; // the Lean check
const PAPER = '#f6f5fd';
const INK = '#1c1a3a';

const tintOf = (cluster: number) => (cluster < 3 ? TEAL : AMBER);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** Rounded label chip centred on cx; y is its top. */
const Chip: React.FC<{ cx: number; y: number; w: number; h?: number; opacity: number; size?: number; color?: string; border?: string; children: React.ReactNode }> = ({
  cx,
  y,
  w,
  h = 66,
  opacity,
  size = 40,
  color = C.text,
  border = alpha(C.accentText, 0.55),
  children,
}) =>
  opacity <= 0 ? null : (
    <g opacity={opacity} transform={`translate(0 ${(1 - Math.min(1, opacity)) * 14})`}>
      <rect x={cx - w / 2} y={y} width={w} height={h} rx={h / 2.6} fill={alpha(C.card, 0.92)} stroke={border} strokeWidth={2.5} />
      <text x={cx} y={y + h / 2 + size * 0.36} textAnchor="middle" fontSize={size} fontWeight={800} fill={color}>
        {children}
      </text>
    </g>
  );

/** The courier's note: a small folded card. */
const Note: React.FC<{ x: number; y: number; rot: number; opacity: number; glow: number }> = ({ x, y, rot, opacity, glow }) =>
  opacity <= 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${0.6 + 0.4 * opacity})`} opacity={Math.min(1, opacity * 1.5)}>
      {glow > 0 && <rect x={-30} y={-24} width={60} height={48} rx={8} fill={AMBER} opacity={0.55 * glow} filter="url(#sm-glow)" />}
      <rect x={-24} y={-18} width={48} height={36} rx={4} fill={PAPER} stroke={alpha(INK, 0.55)} strokeWidth={2} />
      <path d="M -24 -18 L 0 -2 L 24 -18" fill="none" stroke={alpha(INK, 0.4)} strokeWidth={2} />
      <rect x={-15} y={4} width={22} height={3} rx={1.5} fill={alpha(INK, 0.4)} />
      <rect x={-15} y={10} width={14} height={3} rx={1.5} fill={alpha(INK, 0.3)} />
    </g>
  );

const notePos = (c: number, grow: number) => {
  const R = CLUSTER_R * (1 + GROW * grow);
  const k = CLUSTERS[c];
  return { x: k.x + R * 0.78, y: k.y - R * 0.82, rot: c % 2 ? 8 : -7 };
};

/** Feet of the courier when it stands at cluster c. */
const standAt = (c: number) => ({ x: CLUSTERS[c].x, y: CLUSTERS[c].y + 30 });

const Dots: React.FC<{ s: SwarmMapState }> = ({ s }) => {
  const dots = Array.from({ length: DOTS }, (_, i) => dotAt(i, s));
  // Message lines: only between dots of the same group (groups talk among themselves).
  const slot = Math.floor(s.T * 7);
  const links: [number, number][] = [];
  const linkOp = s.links * (0.5 + 0.5 * s.burst) * (1 - 0.85 * s.dim);
  if (linkOp > 0.01) {
    const share = 0.1 + 0.22 * s.burst;
    for (let i = 0; i < DOTS && links.length < 110; i += 5) {
      if (roleOf(i) === 'euler' || rnd(i, slot) > share) continue;
      const j = (i + CLUSTERS.length * (1 + Math.floor(rnd(i, slot + 9) * 40))) % DOTS;
      if (clusterOf(j) !== clusterOf(i) || roleOf(j) === 'euler') continue;
      if (dots[i].o < 0.05 || dots[j].o < 0.05) continue;
      if (Math.hypot(dots[i].x - dots[j].x, dots[i].y - dots[j].y) < 130) links.push([i, j]);
    }
  }
  return (
    <g>
      <g strokeWidth={2} strokeOpacity={0.6 * linkOp}>
        {links.map(([i, j]) => (
          <line key={`${i}-${j}`} x1={dots[i].x} y1={dots[i].y} x2={dots[j].x} y2={dots[j].y} stroke={dots[i].role === 'ns' && s.smoothTag + s.breaksTag > 0 ? tintOf(clusterOf(i)) : C.accentText} />
        ))}
      </g>
      {dots.map((d, i) => {
        if (d.o <= 0.01) return null;
        const tag = d.cluster < 3 ? s.smoothTag : s.breaksTag;
        const pick = rnd(i, 19);
        let fill: string = pick < 0.2 ? C.accent2 : pick < 0.5 ? C.text : C.accentText;
        let r = 3.3;
        if (d.role === 'euler') {
          fill = s.euler.light > rnd(i, 18) * 0.8 ? C.text : C.accentText;
          r = 3.3 + 1.2 * s.euler.light;
        } else {
          const joined = d.role === 'ns' || s.pull > 0.25 + 0.5 * rnd(i, 16);
          if (!joined) fill = C.muted;
          else if (rnd(i, 12) < tag * 0.8) fill = tintOf(d.cluster);
        }
        return <circle key={i} cx={d.x} cy={d.y} r={r} fill={fill} fillOpacity={d.o} />;
      })}
    </g>
  );
};

/** Chapter 2: the model, then the swarm as a map of groups (script rows 16, 18-23). */
export const SwarmMap: React.FC<AnimProps & SwarmMapProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const T = s.T;
  const vfit = p.vertical ? fitInto(stageBox(false), stageBox(true)).transform : undefined;
  const fade = 1 - s.lean.condense; // the map's labels leave while the swarm condenses
  const dimK = 1 - 0.75 * s.dim;
  const R = CLUSTER_R * (1 + GROW * s.pull);

  // Courier position along its hop.
  const a = standAt(s.courier.from);
  const b = standAt(s.courier.to);
  const hk = s.courier.hop < 0.15 ? 0 : (s.courier.hop - 0.15) / 0.85; // a short pause at each stop
  const he = hk * hk * (3 - 2 * hk);
  const cx = lerp(a.x, b.x, he);
  const cy = lerp(a.y, b.y, he) - 150 * 4 * he * (1 - he);
  const faceLeft = b.x < a.x && hk > 0;

  return (
    <Canvas vertical={p.vertical}>
      <defs>
        <filter id="sm-glow" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        <filter id="sm-grey">
          <feColorMatrix type="saturate" values={String(1 - 0.9 * s.robots.dim)} />
        </filter>
        <radialGradient id="sm-halo">
          <stop offset="0%" stopColor={C.accent} stopOpacity={0.55} />
          <stop offset="100%" stopColor={C.accent} stopOpacity={0} />
        </radialGradient>
        <radialGradient id="sm-euler">
          <stop offset="0%" stopColor={C.text} stopOpacity={0.5} />
          <stop offset="100%" stopColor={C.accentText} stopOpacity={0} />
        </radialGradient>
      </defs>
      <g transform={vfit}>
        {/* Row 16: GPT-6 Astra (released, dimmed) and the internal model (still training, lit). */}
        {s.mode === 'model' && (
          <g transform="translate(0 -34)">
            <g opacity={s.robots.astra * (1 - 0.6 * s.robots.dim)} transform={`translate(0 ${(1 - s.robots.astra) * 30 + 3 * Math.sin(T * 1.6)})`} filter="url(#sm-grey)">
              <ellipse cx={640} cy={742} rx={120} ry={12} fill="#000" opacity={0.35} />
              <image href={staticFile('cast/swarm-astra.png')} x={640 - 120} y={300} width={240} height={450} />
            </g>
            <g opacity={s.robots.internal} transform={`translate(0 ${(1 - s.robots.internal) * 30 + 4 * Math.sin(T * 1.3 + 1)})`}>
              <circle cx={1280} cy={500} r={330} fill="url(#sm-halo)" opacity={s.robots.lit * (0.8 + 0.2 * Math.sin(T * 2.4))} />
              <ellipse cx={1280} cy={742} rx={200} ry={14} fill="#000" opacity={0.35} />
              <g transform={`translate(1280 745) scale(${1 + 0.06 * s.robots.lit}) translate(-1280 -745)`}>
                <image href={staticFile('cast/swarm-internal.png')} x={1280 - 220} y={262} width={440} height={486} />
              </g>
            </g>
            <Chip cx={640} y={764} w={500} opacity={s.robots.astraTag * (1 - 0.45 * s.robots.dim)} size={38} color={alpha(C.text, 1 - 0.35 * s.robots.dim)} border={alpha(C.muted, 0.5)}>
              {TEXT.astra}
            </Chip>
            <Chip cx={1280} y={764} w={660} opacity={s.robots.internalTag} size={38} border={alpha(C.accentText, 0.55 + 0.4 * s.robots.lit)}>
              {TEXT.internal}
            </Chip>
          </g>
        )}

        {s.mode !== 'model' && (
          <g>
            {/* Group rings: dashed once tagged, solid "walls" when only their own talk counts. */}
            {CLUSTERS.map((k, c) => {
              const tag = c < 3 ? s.smoothTag : s.breaksTag;
              const op = Math.max(0.32 * tag, 0.85 * s.walls) * fade * dimK;
              if (op <= 0.01) return null;
              return (
                <circle
                  key={c}
                  cx={k.x}
                  cy={k.y}
                  r={R + 12}
                  fill={alpha(tintOf(c), 0.05 * tag * fade)}
                  stroke={tintOf(c)}
                  strokeOpacity={op}
                  strokeWidth={2.5 + 2.5 * s.walls}
                  strokeDasharray={s.walls > 0.5 ? undefined : '10 9'}
                />
              );
            })}

            {/* The Euler group: a small separate cluster, lit when it falls first. */}
            {s.euler.form > 0 && (
              <g opacity={fade * dimK}>
                <circle cx={EULER.x} cy={EULER.y} r={EULER.r + 70} fill="url(#sm-euler)" opacity={s.euler.light * (0.85 + 0.15 * Math.sin(T * 3))} />
                <circle cx={EULER.x} cy={EULER.y} r={EULER.r + 16} fill="none" stroke={C.text} strokeOpacity={(0.35 + 0.5 * s.euler.light) * Math.min(1, s.euler.form * 2)} strokeWidth={2.5 + 1.5 * s.euler.light} strokeDasharray={s.euler.light > 0.5 ? undefined : '7 7'} />
              </g>
            )}

            <Dots s={s} />

            {/* Tags over the two halves. */}
            {[
              { x: 520, tag: s.smoothTag, text: TEXT.smooth, c: TEAL },
              { x: 1400, tag: s.breaksTag, text: TEXT.breaks, c: AMBER },
            ].map((g) =>
              g.tag > 0 ? (
                <g key={g.text} opacity={g.tag * fade * dimK} transform={`translate(0 ${(1 - g.tag) * 14})`}>
                  <text x={g.x} y={228} textAnchor="middle" fontSize={50} fontWeight={800} fill={g.c}>
                    {g.text}
                  </text>
                </g>
              ) : null,
            )}

            {/* The figure under the map. */}
            {s.count > 0 && (
              <text x={960} y={808} textAnchor="middle" fontSize={38} fontWeight={600} fill={alpha(C.text, 0.9)} opacity={s.count * fade}>
                {TEXT.count}
              </text>
            )}

            {/* Euler label (its two parts light on their words) and, on the hand-off, its figure. */}
            {s.euler.viscosity > 0 && (
              // Two whole strings cross-fade, so the label never shows a gap reserved for ", no push".
              <g opacity={fade * dimK}>
                <text x={EULER.x} y={712} textAnchor="middle" fontSize={38} fontWeight={700} fill={C.text} opacity={s.euler.viscosity * (1 - s.euler.push)}>
                  no viscosity
                  <tspan fill={C.accentText}>{' (Euler)'}</tspan>
                </text>
                <text x={EULER.x} y={712} textAnchor="middle" fontSize={38} fontWeight={700} fill={C.text} opacity={s.euler.push * s.euler.viscosity}>
                  no viscosity, no push
                  <tspan fill={C.accentText}>{' (Euler)'}</tspan>
                </text>
              </g>
            )}
            <Chip cx={EULER.x} y={740} w={420} h={62} size={38} opacity={s.euler.stat * fade * dimK}>
              {TEXT.eulerStat}
            </Chip>

            {/* Hand-off: a glowing sheet flies from the Euler group to every Navier–Stokes group. */}
            {s.sheet > 0 &&
              s.sheet < 1 &&
              CLUSTERS.map((k, c) => {
                const kk = Math.min(1, Math.max(0, (s.sheet - c * 0.05) / 0.75));
                if (kk <= 0 || kk >= 1) return null;
                const e = kk * kk * (3 - 2 * kk);
                const mx = (EULER.x + k.x) / 2;
                const my = Math.min(EULER.y, k.y) - 170;
                const x = (1 - e) ** 2 * EULER.x + 2 * (1 - e) * e * mx + e * e * k.x;
                const y = (1 - e) ** 2 * EULER.y + 2 * (1 - e) * e * my + e * e * k.y;
                const op = kk > 0.85 ? (1 - kk) / 0.15 : Math.min(1, kk * 6);
                return (
                  <g key={c} transform={`translate(${x} ${y}) rotate(${(k.x < EULER.x ? -1 : 1) * 14 * (1 - e)})`} opacity={op}>
                    <rect x={-34} y={-42} width={68} height={84} rx={8} fill={C.text} opacity={0.6} filter="url(#sm-glow)" />
                    <rect x={-26} y={-34} width={52} height={68} rx={5} fill={PAPER} stroke={C.accentText} strokeWidth={2.5} />
                    {[0, 1, 2, 3].map((l) => (
                      <rect key={l} x={-17} y={-22 + l * 13} width={l === 0 ? 34 : 22 + 10 * rnd(c, l)} height={4} rx={2} fill={alpha(INK, 0.4)} />
                    ))}
                  </g>
                );
              })}
            {s.sheet > 0 &&
              s.sheet < 1 &&
              CLUSTERS.map((k, c) => {
                const kk = Math.min(1, Math.max(0, (s.sheet - c * 0.05) / 0.75));
                const flash = kk > 0.8 && kk < 1 ? Math.sin(((kk - 0.8) / 0.2) * Math.PI) : 0;
                return flash > 0 ? <circle key={c} cx={k.x} cy={k.y} r={R + 12 + 30 * (kk - 0.8) * 5} fill="none" stroke={C.text} strokeOpacity={0.8 * flash} strokeWidth={4} /> : null;
              })}

            {/* The courier's notes, left at each group it visits; in "notes" they are what stays lit. */}
            {CLUSTERS.map((_, c) => {
              const n = notePos(c, s.pull);
              return <Note key={c} x={n.x} y={n.y + 3 * Math.sin(T * 1.7 + c)} rot={n.rot} opacity={s.courier.notes[c]} glow={s.glow} />;
            })}

            {/* Codex, the courier, hopping between groups. */}
            {s.courier.appear > 0 && (
              <g opacity={s.courier.appear}>
                <g transform={`translate(${cx} ${cy - (hk > 0 ? 0 : 3 * Math.abs(Math.sin(T * 4)))}) scale(${faceLeft ? -1 : 1} 1)`}>
                  <ellipse cx={0} cy={4} rx={44} ry={7} fill="#000" opacity={0.35 * (1 - 4 * he * (1 - he))} />
                  <image href={staticFile('cast/swarm-courier.png')} x={-58} y={-140} width={116} height={141} />
                </g>
                <Chip cx={cx} y={cy + 14} w={150} h={52} size={32} opacity={1} border={alpha(AMBER, 0.7)}>
                  {TEXT.courier}
                </Chip>
              </g>
            )}

            {/* Lean: the swarm condenses into the paper; the checker stamps it. */}
            {s.lean.stack > 0 && (
              <g opacity={Math.min(1, s.lean.stack * 1.4)} transform={`translate(${STACK.x} ${STACK.y + 150}) scale(${0.7 + 0.3 * s.lean.stack}) translate(${-STACK.x} ${-(STACK.y + 150)})`}>
                <ellipse cx={STACK.x} cy={STACK.y + 150} rx={210} ry={18} fill="#000" opacity={0.35} />
                <image href={staticFile('cast/swarm-paper-stack.png')} x={STACK.x - 210} y={STACK.y - 166} width={420} height={316} />
              </g>
            )}
            {s.lean.pages > 0 && (
              <text x={STACK.x} y={772} textAnchor="middle" fontSize={54} fontWeight={800} fill={C.text} opacity={s.lean.pages} transform={`translate(0 ${(1 - s.lean.pages) * 14})`}>
                {TEXT.pages}
              </text>
            )}
            {s.lean.checker > 0 && (
              <g transform={`translate(${lerp(2080, 1390, s.lean.checker * (2 - s.lean.checker))} ${400 - (s.lean.checker < 1 ? 12 * Math.abs(Math.sin(T * 7)) : 4 * Math.sin(T * 1.6) + 14 * Math.sin(Math.PI * Math.min(1, s.lean.stamp * 1.4)))})`}>
                <ellipse cx={150} cy={316} rx={120} ry={13} fill="#000" opacity={0.35} />
                <g transform="translate(300 0) scale(-1 1)">
                  <image href={staticFile('cast/checker.png')} x={0} y={0} width={300} height={310} />
                </g>
              </g>
            )}
            {s.lean.stamp > 0 && (
              <g transform={`translate(${STACK.x} ${STACK.y - 10}) rotate(-8) scale(${1.6 - 0.6 * s.lean.stamp})`} opacity={s.lean.stamp}>
                <rect x={-170} y={-62} width={340} height={124} rx={18} fill={alpha('#0f2a1d', 0.88)} stroke={GREEN} strokeWidth={8} />
                <rect x={-156} y={-48} width={312} height={96} rx={12} fill="none" stroke={alpha(GREEN, 0.55)} strokeWidth={3} />
                <text x={0} y={26} textAnchor="middle" fontSize={76} fontWeight={800} fill={GREEN}>
                  {TEXT.lean}
                </text>
              </g>
            )}
            <Chip cx={960} y={172} w={540} h={74} size={46} opacity={s.lean.stat}>
              {TEXT.leanStat}
            </Chip>
          </g>
        )}
      </g>
    </Canvas>
  );
};
