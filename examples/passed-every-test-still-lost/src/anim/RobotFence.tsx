import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import type { AnimProps } from './types.ts';
import { fitInto, stageBox } from './canvas.ts';
import { P } from './RobotFence.palette.ts';
import {
  frameState,
  METER_MAX,
  MOVES,
  QUESTION,
  RING,
  ROBOT_R,
  SAME_LABEL,
  SCALE_LABELS,
  START,
  VERDICT_LABEL,
  type RobotFenceProps,
  type World,
} from './RobotFence.state.ts';

export { frameState };
export type { RobotFenceProps };

/** Sprites (copied from being-wrong-can-be-free/public/cast). */
export const ROBOT_FENCE_ASSETS = { truth: 'robot-fence/robot-sky.png', rulebook: 'robot-fence/robot-rose.png' } as const;

// Landscape layout (frame pixels). The map on the left, the panel (steps, meter, verdict) on the right.
const MAP = { left: 160, top: 140, w: 930, h: 690 } as const;
const PANEL = { left: 1130, right: 1750 } as const;
/** Map box left edge when the map is centred on the landscape stage (x 160-1760). */
const CENTRED_LEFT = 960 - MAP.w / 2;
const PANEL_CX = (PANEL.left + PANEL.right) / 2;
const BAR = { x: 1160, y: 372, w: 560, h: 16 } as const;
const tickX = (v: number) => BAR.x + (v / METER_MAX) * BAR.w;

/** Gap ring path (world units, centred on the prize): annulus minus a wedge of `gap` radians at `angle`. */
export function annulusPath(ri: number, ro: number, angle: number, gap: number): string {
  const f = (v: number) => +v.toFixed(4);
  if (!(gap > 1e-4)) {
    return `M ${ro} 0 A ${ro} ${ro} 0 1 1 ${-ro} 0 A ${ro} ${ro} 0 1 1 ${ro} 0 Z M ${ri} 0 A ${ri} ${ri} 0 1 1 ${-ri} 0 A ${ri} ${ri} 0 1 1 ${ri} 0 Z`;
  }
  const a0 = angle + gap / 2;
  const a1 = angle + 2 * Math.PI - gap / 2;
  const Pt = (r: number, a: number) => `${f(r * Math.cos(a))} ${f(r * Math.sin(a))}`;
  return `M ${Pt(ro, a0)} A ${ro} ${ro} 0 1 1 ${Pt(ro, a1)} L ${Pt(ri, a1)} A ${ri} ${ri} 0 1 0 ${Pt(ri, a0)} Z`;
}

/** Five-point star path centred on (0, 0). */
const starPath = (R: number, r = R * 0.45): string => {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r : R;
    pts.push(`${(rr * Math.cos(a)).toFixed(3)},${(rr * Math.sin(a)).toFixed(3)}`);
  }
  return `M ${pts.join(' L ')} Z`;
};

/** Map geometry: world units → frame pixels. */
const geometry = (w: World) => {
  const v = w.view;
  const vw = v.x1 - v.x0;
  const vh = v.y1 - v.y0;
  const s = Math.min(MAP.w / vw, MAP.h / vh);
  // Centred on the stage (intro) or on the left with the panel beside it.
  const shift = w.centre * (CENTRED_LEFT - MAP.left);
  const ox = MAP.left + shift + (MAP.w - vw * s) / 2;
  const oy = MAP.top + (MAP.h - vh * s) / 2;
  return { s, px: 1 / s, X: (x: number) => ox + (x - v.x0) * s, Y: (y: number) => oy + (y - v.y0) * s, ox, oy, vw, vh };
};

/** The top-down plane: path glow, fence, prize, the rulebook's overlays, trails and contacts. */
const MapLayer: React.FC<{ w: World }> = ({ w }) => {
  const g = geometry(w);
  const v = w.view;
  const px = g.px;
  const band = annulusPath(RING.inner, RING.outer, w.ring.angle, w.ring.gap);
  const hole = Math.round(255 * w.glow.hole);
  const big = { x: v.x0 - 40, y: v.y0 - 40, w: g.vw + 80, h: g.vh + 80 };
  const mid = (RING.inner + RING.outer) / 2;
  const routeEnd = START.x + (-0.95 - START.x) * w.promised.draw;
  return (
    <g transform={`translate(${g.ox} ${g.oy}) scale(${g.s}) translate(${-v.x0} ${-v.y0})`}>
      <defs>
        <radialGradient id="rf-glow" gradientUnits="userSpaceOnUse" cx={START.x} cy={START.y} r={Math.max(0.01, w.glow.radius)}>
          <stop offset="0" stopColor={P.gold} stopOpacity={0.34} />
          <stop offset="0.5" stopColor={P.gold} stopOpacity={0.14} />
          <stop offset="1" stopColor={P.gold} stopOpacity={0} />
        </radialGradient>
        <mask id="rf-reach" maskUnits="userSpaceOnUse" x={big.x} y={big.y} width={big.w} height={big.h}>
          <rect x={big.x} y={big.y} width={big.w} height={big.h} fill="white" />
          <path d={band} fill="black" fillRule="evenodd" />
          <circle cx={0} cy={0} r={RING.inner} fill={`rgb(${hole},${hole},${hole})`} />
        </mask>
        <pattern id="rf-hatch" patternUnits="userSpaceOnUse" width={0.55} height={0.55} patternTransform="rotate(45)">
          <line x1={0} y1={0} x2={0} y2={0.55} stroke={alpha(P.rose, 0.6)} strokeWidth={0.12} />
        </pattern>
        <clipPath id="rf-view">
          <rect x={v.x0} y={v.y0} width={g.vw} height={g.vh} rx={24 * px} />
        </clipPath>
      </defs>
      <g clipPath="url(#rf-view)">
        {/* The plane: a card with a faint floor grid. */}
        <rect x={v.x0} y={v.y0} width={g.vw} height={g.vh} fill={alpha(C.card, 0.55)} />
        {Array.from({ length: Math.ceil(g.vw / 2) + 2 }, (_, i) => {
          const x = Math.floor(v.x0 / 2) * 2 + i * 2;
          return <line key={`gx${i}`} x1={x} y1={v.y0} x2={x} y2={v.y1} stroke={alpha(C.muted, 0.08)} strokeWidth={px * 2} />;
        })}
        {Array.from({ length: Math.ceil(g.vh / 2) + 2 }, (_, i) => {
          const y = Math.floor(v.y0 / 2) * 2 + i * 2;
          return <line key={`gy${i}`} x1={v.x0} y1={y} x2={v.x1} y2={y} stroke={alpha(C.muted, 0.08)} strokeWidth={px * 2} />;
        })}

        {/* The path: warm light wherever the robot can really get to. */}
        <rect x={big.x} y={big.y} width={big.w} height={big.h} fill="url(#rf-glow)" mask="url(#rf-reach)" opacity={w.glow.opacity} />

        {/* The real fence, drawn round the prize in the intro, then with its gap. */}
        {w.ring.draw < 1 ? (
          w.ring.draw > 0 && (
            <circle
              cx={0}
              cy={0}
              r={mid}
              fill="none"
              stroke={alpha(P.rose, 0.85)}
              strokeWidth={RING.outer - RING.inner}
              pathLength={1}
              strokeDasharray={`${w.ring.draw} 1`}
              transform="rotate(180)"
            />
          )
        ) : (
          <path d={band} fill={alpha(P.rose, 0.85)} fillRule="evenodd" stroke={P.roseText} strokeWidth={px * 3} />
        )}

        {/* The rulebook's mistake (free): the whole fenced area filled in. */}
        {w.disc.opacity > 0 && (
          <g opacity={w.disc.opacity}>
            <circle cx={0} cy={0} r={RING.outer} fill={alpha(P.rose, 0.3)} />
            <circle cx={0} cy={0} r={RING.outer} fill="url(#rf-hatch)" />
            <circle cx={0} cy={0} r={RING.outer + px * 4} fill="none" stroke={P.roseText} strokeWidth={px * 5} strokeDasharray={`${px * 22} ${px * 12}`} />
          </g>
        )}

        {/* The prize. */}
        {w.star.pop > 0 && (
          <g transform={`scale(${0.6 + 0.4 * w.star.pop})`} opacity={w.star.pop}>
            <circle cx={0} cy={0} r={0.95} fill={alpha(P.gold, 0.2)} />
            <path d={starPath(0.62)} fill={P.gold} />
          </g>
        )}

        {/* The rulebook's promised route: straight in, as if there were no fence. */}
        {w.promised.draw > 0 && (
          <g>
            <line x1={START.x} y1={0} x2={routeEnd} y2={0} stroke={C.accentText} strokeWidth={px * 6} strokeDasharray={`${px * 20} ${px * 14}`} strokeLinecap="round" />
            {w.promised.draw > 0.97 && <path d={`M ${-0.95} 0 L ${-1.4} ${-0.32} L ${-1.4} ${0.32} Z`} fill={C.accentText} />}
          </g>
        )}

        {/* Trails. */}
        {w.robots.map((r, i) =>
          r.trail > 0 && r.x > r.trailX ? (
            <line
              key={`tr${i}`}
              x1={r.trailX}
              y1={r.y}
              x2={r.x}
              y2={r.y}
              stroke={alpha(r.kind === 'truth' ? C.text : P.roseText, 0.45 * r.trail * r.opacity)}
              strokeWidth={px * 8}
              strokeLinecap="round"
            />
          ) : null,
        )}

        {/* Contacts: the robot meets the fence. */}
        {w.sparks.map((sp, i) => {
          const len = 0.25 + 0.6 * sp.pop;
          return (
            <g key={`sp${i}`} opacity={1 - sp.pop}>
              <circle cx={sp.x} cy={sp.y} r={0.3 * (1 + sp.pop)} fill={alpha(P.gold, 0.55)} />
              {Array.from({ length: 8 }, (_, k) => {
                const a = (k * Math.PI) / 4 + 0.3;
                return (
                  <line key={k} x1={sp.x + Math.cos(a) * 0.2} y1={sp.y + Math.sin(a) * 0.2} x2={sp.x + Math.cos(a) * len} y2={sp.y + Math.sin(a) * len} stroke={P.gold} strokeWidth={0.09} strokeLinecap="round" />
                );
              })}
            </g>
          );
        })}
      </g>
      <rect x={v.x0} y={v.y0} width={g.vw} height={g.vh} rx={24 * px} fill="none" stroke={alpha(C.muted, 0.25)} strokeWidth={px * 2} />
    </g>
  );
};

/** What the rulebook believes (blind onwards): an open plane and a straight way to the prize. */
const Bubble: React.FC<{ opacity: number; w: World }> = ({ opacity, w }) => {
  if (!(opacity > 0)) return null;
  const g = geometry(w);
  const bx = 196;
  const by = 158;
  const bw = 250;
  const bh = 150;
  const cy = by + bh / 2;
  const rx = g.X(START.x);
  const ry = g.Y(START.y) - 60;
  return (
    <g opacity={opacity}>
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={lerpN(bx + 70, rx, (i + 1) / 4)} cy={lerpN(by + bh, ry, (i + 1) / 4)} r={10 - i * 2.5} fill={alpha(C.card, 0.96)} stroke={alpha(P.roseText, 0.7)} strokeWidth={2} />
      ))}
      <rect x={bx} y={by} width={bw} height={bh} rx={40} fill={alpha(C.card, 0.96)} stroke={alpha(P.roseText, 0.7)} strokeWidth={3} />
      {/* Inside: a plane with no fence, a dot, a straight arrow to the prize. */}
      <circle cx={bx + 44} cy={cy} r={11} fill={P.roseText} />
      <line x1={bx + 62} y1={cy} x2={bx + bw - 78} y2={cy} stroke={C.accentText} strokeWidth={5} strokeDasharray="14 9" strokeLinecap="round" />
      <path d={`M ${bx + bw - 64} ${cy} L ${bx + bw - 80} ${cy - 11} L ${bx + bw - 80} ${cy + 11} Z`} fill={C.accentText} />
      <g transform={`translate(${bx + bw - 40} ${cy})`}>
        <circle r={22} fill={alpha(P.gold, 0.2)} />
        <path d={starPath(15)} fill={P.gold} />
      </g>
    </g>
  );
};

const lerpN = (a: number, b: number, p: number) => a + (b - a) * p;

/** free: the two robots' moves side by side, cell by cell, and the verdict under them. */
const Steps: React.FC<{ s: ReturnType<typeof frameState>['panel']['steps'] }> = ({ s }) => {
  if (!(s.opacity > 0)) return null;
  const cell = 70;
  const gap = 12;
  const x0 = 1232;
  const rows = [
    { y: 300, tone: C.text },
    { y: 392, tone: P.roseText },
  ];
  return (
    <g opacity={s.opacity}>
      {rows.map((row, r) => (
        <g key={r}>
          {Array.from({ length: MOVES + 1 }, (_, i) => {
            const lit = s.cells[i] ?? 0;
            const x = x0 + i * (cell + gap);
            const stop = i === MOVES;
            const cx = x + cell / 2;
            const cy = row.y + cell / 2;
            return (
              <g key={i}>
                <rect x={x} y={row.y} width={cell} height={cell} rx={14} fill={alpha(stop ? P.rose : C.accent, 0.08 + 0.22 * lit)} stroke={alpha(stop ? P.roseText : C.accentText, 0.25 + 0.6 * lit)} strokeWidth={3} />
                <g opacity={0.15 + 0.85 * lit}>
                  {stop ? (
                    <>
                      <line x1={cx - 20} y1={cy} x2={cx + 2} y2={cy} stroke={row.tone} strokeWidth={6} strokeLinecap="round" />
                      <line x1={cx + 12} y1={cy - 20} x2={cx + 12} y2={cy + 20} stroke={P.roseText} strokeWidth={8} strokeLinecap="round" />
                    </>
                  ) : (
                    <>
                      <line x1={cx - 20} y1={cy} x2={cx + 12} y2={cy} stroke={row.tone} strokeWidth={6} strokeLinecap="round" />
                      <path d={`M ${cx + 22} ${cy} L ${cx + 8} ${cy - 12} L ${cx + 8} ${cy + 12} Z`} fill={row.tone} />
                    </>
                  )}
                </g>
              </g>
            );
          })}
        </g>
      ))}
      <text x={PANEL_CX} y={540} textAnchor="middle" fontFamily={fontFamily} fontWeight={800} fontSize={46} fill={C.text} opacity={s.label}>
        {SAME_LABEL}
      </text>
    </g>
  );
};

/** The cost meter: the value as the article writes it, the bar, the needle allowed past 1.0. */
const Meter: React.FC<{ m: ReturnType<typeof frameState>['panel']['meter'] }> = ({ m }) => {
  if (!(m.opacity > 0)) return null;
  const color = m.tone === 'rose' ? P.roseText : m.tone === 'indigo' ? C.accentText : C.text;
  const nx = BAR.x + m.needle * BAR.w;
  const fill = m.tone === 'rose' ? P.rose : C.accent;
  return (
    <g opacity={m.opacity} transform={`translate(0 ${(m.drop - 1) * 40})`}>
      <text x={PANEL_CX} y={196} textAnchor="middle" fontFamily={fontFamily} fontWeight={600} fontSize={36} fill={C.muted} letterSpacing={1}>
        cost
      </text>
      <text x={PANEL_CX} y={316} textAnchor="middle" fontFamily={fontFamily} fontWeight={800} fontSize={124} fill={color} style={{ fontVariantNumeric: 'tabular-nums' }}>
        {m.text}
      </text>
      <rect x={BAR.x} y={BAR.y} width={BAR.w} height={BAR.h} rx={BAR.h / 2} fill={alpha(C.muted, 0.22)} />
      <rect x={BAR.x} y={BAR.y} width={Math.max(BAR.h, nx - BAR.x)} height={BAR.h} rx={BAR.h / 2} fill={fill} />
      {[0, 1].map((v) => (
        <rect key={v} x={tickX(v) - 2} y={BAR.y - 12} width={4} height={BAR.h + 24} rx={2} fill={alpha(C.text, 0.75)} />
      ))}
      <circle cx={nx} cy={BAR.y + BAR.h / 2} r={15} fill={C.text} />
      {/* Scale legend, one line per tick, each with a leader from its tick. */}
      <line x1={tickX(0)} y1={BAR.y + BAR.h + 12} x2={tickX(0)} y2={BAR.y + 50} stroke={alpha(C.muted, 0.6)} strokeWidth={2} />
      <text x={tickX(0) - 2} y={BAR.y + 80} fontFamily={fontFamily} fontWeight={600} fontSize={30} fill={C.muted}>
        {SCALE_LABELS.zero}
      </text>
      <line x1={tickX(1)} y1={BAR.y + BAR.h + 12} x2={tickX(1)} y2={BAR.y + 96} stroke={alpha(C.muted, 0.6)} strokeWidth={2} />
      <text x={tickX(1) + 2} y={BAR.y + 126} textAnchor="end" fontFamily={fontFamily} fontWeight={600} fontSize={30} fill={C.muted}>
        {SCALE_LABELS.one}
      </text>
    </g>
  );
};

/** "same rulebook, same mistake" pill under the meter. */
const Verdict: React.FC<{ v: ReturnType<typeof frameState>['panel']['verdict'] }> = ({ v }) => {
  if (!(v.opacity > 0)) return null;
  const w = 610;
  const h = 76;
  const glow = 0.55 + 0.45 * v.flash;
  return (
    <g opacity={v.opacity} transform={`translate(${PANEL_CX} ${640}) scale(${1 + 0.06 * v.flash})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={alpha(C.card, 0.96)} stroke={alpha(P.roseText, glow)} strokeWidth={3 + 2 * v.flash} />
      <text x={0} y={12} textAnchor="middle" fontFamily={fontFamily} fontWeight={800} fontSize={35} fill={C.text}>
        {VERDICT_LABEL}
      </text>
    </g>
  );
};

/** Robot sprites (the sprite is the body) with their name labels: truth above, the rulebook below. */
const Sprites: React.FC<{ w: World }> = ({ w }) => {
  const g = geometry(w);
  const size = ROBOT_R * 2 * g.s * 1.3;
  return (
    <>
      {w.robots.map((r, i) => {
        if (!(r.opacity > 0)) return null;
        const cx = g.X(r.x);
        const cy = g.Y(r.y);
        const truth = r.kind === 'truth';
        const outside = Math.hypot(r.x, r.y) > RING.outer;
        // Outside the ring the label ends a clear gap before the ring's outer edge at the label's
        // height (it never touches the fence), and at the latest at the sprite's right edge.
        const top = truth ? cy - size / 2 - 50 : cy + size / 2 + 4;
        let right = cx + size / 2;
        if (outside) {
          for (const yy of [top + 4, top + 22, top + 40]) {
            const wy = (yy - g.Y(0)) / g.s;
            if (Math.abs(wy) < RING.outer) right = Math.min(right, g.X(-Math.sqrt(RING.outer ** 2 - wy ** 2)) - 22);
          }
        }
        return (
          <React.Fragment key={i}>
            <Img
              src={staticFile(truth ? ROBOT_FENCE_ASSETS.truth : ROBOT_FENCE_ASSETS.rulebook)}
              style={{ position: 'absolute', left: cx - size / 2, top: cy - size / 2, width: size, height: size, objectFit: 'contain', opacity: r.opacity, filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.5))' }}
            />
            {r.label > 0 && (
              <div
                style={{
                  position: 'absolute',
                  // Outside the ring (at the fence, on its left) the label ends at the sprite's
                  // right edge, so it stays off the ring; inside, it stays centred under the sprite.
                  left: outside ? right - 320 : cx - 160,
                  width: 320,
                  top,
                  textAlign: outside ? 'right' : 'center',
                  fontFamily,
                  fontWeight: 700,
                  fontSize: 32,
                  color: truth ? C.text : P.roseText,
                  opacity: r.label * r.opacity,
                  whiteSpace: 'nowrap',
                  textShadow: `0 2px 8px ${alpha(C.bg0, 0.9)}`,
                }}
              >
                {truth ? 'the truth' : 'the rulebook'}
              </div>
            )}
          </React.Fragment>
        );
      })}
    </>
  );
};

/** The two-line card: the wrong question struck, the right one under it. */
const QuestionCard: React.FC<{ c: ReturnType<typeof frameState>['card'] }> = ({ c }) => {
  if (!(c.opacity > 0)) return null;
  const [head, tail] = splitTail(QUESTION.right, 'actually goes?');
  return (
    <div
      style={{
        position: 'absolute',
        left: 310,
        width: 1300,
        top: 250,
        height: 470,
        borderRadius: 36,
        background: alpha(C.card, 0.97),
        border: `3px solid ${alpha(C.accentText, 0.5)}`,
        boxShadow: `0 24px 70px ${alpha(C.bg0, 0.75)}`,
        opacity: c.opacity,
        transform: `translateY(${(1 - c.opacity) * 30}px)`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 40,
        fontFamily,
        boxSizing: 'border-box',
        padding: '0 70px',
      }}
    >
      <div style={{ position: 'relative', fontSize: 62, fontWeight: 700, color: c.strike > 0.5 ? C.muted : C.text, opacity: c.first * (1 - 0.35 * c.strike), whiteSpace: 'nowrap' }}>
        {QUESTION.wrong}
        <div style={{ position: 'absolute', left: -12, top: '54%', height: 8, borderRadius: 4, width: `calc(${c.strike * 100}% + ${24 * c.strike}px)`, background: P.rose }} />
      </div>
      <div
        style={{
          fontSize: 72,
          fontWeight: 800,
          color: C.text,
          textAlign: 'center',
          lineHeight: 1.12,
          letterSpacing: '-0.01em',
          opacity: c.second,
          transform: `translateY(${(1 - c.second) * 24}px)`,
        }}
      >
        {head}
        <span style={{ color: P.gold }}>{tail}</span>
      </div>
    </div>
  );
};

/** Split `text` so that its ending `tail` can be coloured; falls back to no tail. */
const splitTail = (text: string, tail: string): [string, string] => (text.endsWith(tail) ? [text.slice(0, text.length - tail.length), tail] : [text, '']);

/**
 * Chapter 4's robot test (rows 38-43): a robot on a plane, a ring fence round a prize, the
 * rulebook's mistakes on top and a cost meter beside it. Drawn for landscape; in vertical the
 * landscape stage is fitted into the vertical stage (not rendered for the long video).
 */
export const RobotFence: React.FC<AnimProps & RobotFenceProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const src = stageBox(false);
  const fitV = fitInto(src, stageBox(true));
  const outer: React.CSSProperties = p.vertical
    ? { position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${fitV.x - src.x * fitV.scale}px, ${fitV.y - src.y * fitV.scale}px) scale(${fitV.scale})` }
    : { position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 };
  return (
    <div style={outer}>
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - 0.82 * s.card.dim }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, fontFamily }}>
          <MapLayer w={s.world} />
          <Bubble opacity={s.world.bubble.opacity} w={s.world} />
          <Steps s={s.panel.steps} />
          <Meter m={s.panel.meter} />
          <Verdict v={s.panel.verdict} />
        </svg>
        <Sprites w={s.world} />
        {/* Who each row of the step panel is: the same two robots. */}
        {s.panel.steps.opacity > 0 &&
          [
            { src: ROBOT_FENCE_ASSETS.truth, top: 296 },
            { src: ROBOT_FENCE_ASSETS.rulebook, top: 388 },
          ].map((r) => (
            <Img key={r.src} src={staticFile(r.src)} style={{ position: 'absolute', left: 1142, top: r.top, width: 78, height: 78, objectFit: 'contain', opacity: s.panel.steps.opacity }} />
          ))}
      </div>
      <QuestionCard c={s.card} />
    </div>
  );
};
