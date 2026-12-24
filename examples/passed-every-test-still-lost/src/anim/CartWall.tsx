// CartWall renderer (chapter 6, script v0.4 rows 41-50). Everything is drawn from `frameState`
// (CartWall.state.ts) with the brand tokens and Inter; the notebook's handwriting is Inter italic.
// Laid out for the landscape stage (x 160-1760, y 140-830). In vertical (not rendered for the long
// video) the landscape stage is fitted into the vertical stage.
import React from 'react';
import { C, alpha } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import { tx, type Label } from '../types.ts';
import type { AnimProps } from './types.ts';
import { designOf, fitInto, stageBox } from './canvas.ts';
import {
  AI_HITS,
  BUMPS,
  CART_REST,
  MATH_SAME,
  PUCK_REST,
  RADIUS_HITS,
  SEEDS,
  ROUNDS,
  STACK,
  WALL_HITS,
  WALL_TRIES,
  frameState,
  type CartWallLabelKey,
  type CartWallProps,
} from './CartWall.state.ts';

export { frameState };
export type { CartWallProps };

const DEFAULTS: Record<CartWallLabelKey, Label> = {
  rulebook: { en: 'the rulebook', es: 'el reglamento' },
  round: { en: 'round', es: 'ronda' },
  told: { en: 'TOLD', es: 'DICHO' },
  shown: { en: 'SHOWN', es: 'MOSTRADO' },
  wallLine: { en: 'wall at x', es: 'pared en x' },
  of: { en: 'of', es: 'de' },
  lineWins: { en: 'a wall in one direction', es: 'una pared en una dirección' },
  shapeLoses: { en: 'a shape in a place', es: 'una forma en un sitio' },
  game1: { en: 'legal moves', es: 'movimientos legales' },
  game2: { en: 'what happens next', es: 'qué pasa después' },
  game3: { en: 'who won', es: 'quién ganó' },
  cart1: { en: 'push', es: 'empujar' },
  cart2: { en: 'roll', es: 'rodar' },
  cart3: { en: 'slow down', es: 'frenar' },
  smart: { en: 'smart enough?', es: '¿listo de sobra?' },
  seen: { en: 'seen enough?', es: '¿visto de sobra?' },
  maths: { en: 'maths', es: 'mates' },
  ai: { en: 'AI', es: 'IA' },
  sameBumps: { en: 'same bumps · maths', es: 'mismos golpes · mates' },
  toldCentre: { en: 'told: the centre', es: 'dicho: el centro' },
  toldCircle: { en: 'told: a circle', es: 'dicho: un círculo' },
  placedNever: { en: 'placed: never', es: 'colocado: nunca' },
};

const PAPER = C.text;
const INK = C.bg1;
const RULE = alpha(C.accent, 0.22);

type Pt = { x: number; y: number };
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

// ---------------------------------------------------------------------------------------------
// Primitives

const Check: React.FC<{ x: number; y: number; s?: number; pop: number; color?: string }> = ({ x, y, s = 1, pop, color = C.accentText }) =>
  pop > 0 ? (
    <g opacity={pop} transform={`translate(${x} ${y}) scale(${s * (1.5 - 0.5 * pop)})`}>
      <path d="M-26 2 L-8 20 L28 -22" fill="none" stroke={color} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ) : null;

const Cross: React.FC<{ x: number; y: number; s?: number; pop: number; color?: string }> = ({ x, y, s = 1, pop, color = C.muted }) =>
  pop > 0 ? (
    <g opacity={pop} transform={`translate(${x} ${y}) scale(${s * (1.5 - 0.5 * pop)})`}>
      <path d="M-22 -22 L22 22 M22 -22 L-22 22" fill="none" stroke={color} strokeWidth={11} strokeLinecap="round" />
    </g>
  ) : null;

const Crown: React.FC<{ x: number; y: number; s?: number; color?: string; opacity?: number }> = ({ x, y, s = 1, color = C.accentText, opacity = 1 }) => (
  <path
    transform={`translate(${x} ${y}) scale(${s}) translate(-18 -13)`}
    d="M0 26 L0 8 L9 16 L18 0 L27 16 L36 8 L36 26 Z"
    fill={color}
    opacity={opacity}
    strokeLinejoin="round"
  />
);

/** Notebook base size; drawn at (x, y) top-left, scaled by s. Spiral along the top edge. */
const NB = { w: 420, h: 520, lineX: 64, firstLine: 150, gap: 88 } as const;
const lineY = (i: number) => NB.firstLine + i * NB.gap;

type NotebookP = {
  x: number;
  y: number;
  s?: number;
  opacity: number;
  lines: string[];
  /** Per line 0..1: how much of it is written. */
  written: number[];
  /** Blank line (index 3): highlight 0..1, "?" 0..1, extra pulse 0..1. */
  blank: number;
  question: number;
  pulse?: number;
  /** A line written into the blank slot (the wall), 0..1, with its small rail icon. */
  fill?: { text: string; draw: number };
  /** Page turning over the binding, 0..1. */
  flip?: number;
  label: string;
  labelOpacity?: number;
};

const Page: React.FC<{ lines: string[]; written: number[]; fill?: { text: string; draw: number } }> = ({ lines, written, fill }) => (
  <g>
    <rect x={0} y={34} width={NB.w} height={NB.h - 34} rx={14} fill={PAPER} />
    {[0, 1, 2, 3, 4].map((i) => (
      <line key={i} x1={24} x2={NB.w - 24} y1={lineY(i) + 14} y2={lineY(i) + 14} stroke={RULE} strokeWidth={2} />
    ))}
    <line x1={46} x2={46} y1={60} y2={NB.h - 20} stroke={alpha(C.accent2, 0.35)} strokeWidth={2} />
    {lines.map((txt, i) => {
      const n = Math.round(txt.length * Math.min(1, Math.max(0, written[i] ?? 0)));
      return n > 0 ? (
        <text key={i} x={NB.lineX} y={lineY(i)} fontSize={34} fontStyle="italic" fontWeight={500} fill={INK} fontFamily={fontFamily}>
          {txt.slice(0, n)}
        </text>
      ) : null;
    })}
    {fill && fill.draw > 0 && (
      <g>
        <text x={NB.lineX} y={lineY(3)} fontSize={36} fontStyle="italic" fontWeight={600} fill={C.accent} fontFamily={fontFamily}>
          {fill.text.slice(0, Math.round(fill.text.length * Math.min(1, fill.draw / 0.8)))}
        </text>
        {/* the wall, drawn: a short rail with a bar across it */}
        <g opacity={Math.max(0, (fill.draw - 0.75) / 0.25)} transform={`translate(${NB.w - 110} ${lineY(3) - 12})`}>
          <line x1={0} x2={80} y1={10} y2={10} stroke={C.accent} strokeWidth={4} strokeLinecap="round" />
          <rect x={58} y={-16} width={8} height={30} rx={2} fill={C.accent} />
        </g>
      </g>
    )}
  </g>
);

const Notebook: React.FC<NotebookP> = (p) => {
  if (p.opacity <= 0) return null;
  const s = p.s ?? 1;
  const flip = p.flip ?? 0;
  const pulse = p.pulse ?? 0;
  const ly = lineY(3);
  return (
    <g opacity={p.opacity} transform={`translate(${p.x} ${p.y + (1 - p.opacity) * 24}) scale(${s})`}>
      {/* back cover and a hint of the page edges */}
      <rect x={-10} y={26} width={NB.w + 20} height={NB.h - 14} rx={18} fill={C.card} stroke={alpha(C.accent, 0.5)} strokeWidth={3} />
      <rect x={6} y={40} width={NB.w} height={NB.h - 34} rx={14} fill={alpha(C.muted, 0.6)} />
      <Page lines={p.lines} written={p.written} fill={p.fill} />
      {/* the blank line: an empty, dashed slot */}
      {p.blank > 0 && (!p.fill || p.fill.draw <= 0) && (
        <g opacity={p.blank}>
          <rect x={NB.lineX - 14} y={ly - 40} width={NB.w - NB.lineX - 20} height={60} rx={10} fill={alpha(C.accent, 0.1 + 0.18 * pulse)} />
          <line x1={NB.lineX} x2={NB.w - 90} y1={ly + 10} y2={ly + 10} stroke={C.accent} strokeWidth={4} strokeDasharray="14 12" strokeLinecap="round" />
        </g>
      )}
      {p.question > 0 && (
        <text
          x={NB.w - 56}
          y={ly + 14}
          fontSize={58 + 10 * pulse}
          fontWeight={800}
          textAnchor="middle"
          fill={C.accent}
          opacity={p.question}
          fontFamily={fontFamily}
        >
          ?
        </text>
      )}
      {/* turning page: hinged on the spiral, shrinks to the binding and flips over */}
      {flip > 0 && flip < 1 && (
        <g transform={`translate(0 34) scale(1 ${Math.cos(Math.PI * flip)}) translate(0 -34)`}>
          {flip < 0.5 ? (
            <g>
              <Page lines={p.lines} written={p.written} />
              <rect x={0} y={34} width={NB.w} height={NB.h - 34} rx={14} fill={alpha(C.bg0, 0.35 * Math.sin(Math.PI * flip))} />
            </g>
          ) : (
            <rect x={0} y={34} width={NB.w} height={NB.h - 34} rx={14} fill={alpha(C.muted, 0.9)} />
          )}
        </g>
      )}
      {/* spiral */}
      {Array.from({ length: 11 }, (_, i) => (
        <ellipse key={i} cx={30 + i * 36} cy={32} rx={9} ry={20} fill="none" stroke={C.muted} strokeWidth={5} />
      ))}
      <text
        x={NB.w / 2}
        y={NB.h + 56}
        fontSize={34}
        fontWeight={600}
        textAnchor="middle"
        fill={C.muted}
        opacity={p.labelOpacity ?? 1}
        fontFamily={fontFamily}
      >
        {p.label}
      </text>
    </g>
  );
};

/** A long game: a 5x5 board with a long winding trail, a move tape and the crown at its end. */
const CARD = { w: 240, h: 300 } as const;
const TRAIL: Pt[] = [
  [0, 4], [1, 3], [2, 4], [3, 3], [4, 4], [4, 2], [3, 1], [2, 2], [1, 1], [0, 2], [0, 0], [2, 0], [3, 2], [4, 0], [2, 1], [1, 2],
].map(([c, r]) => ({ x: c, y: r }));

const GameCard: React.FC<{ x: number; y: number; s?: number; opacity?: number; crown?: number }> = ({ x, y, s = 1, opacity = 1, crown = 1 }) => {
  if (opacity <= 0) return null;
  const cell = 38;
  const bx = 25;
  const by = 22;
  const pt = (q: Pt) => `${bx + q.x * cell + cell / 2} ${by + q.y * cell + cell / 2}`;
  return (
    <g opacity={opacity} transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={0} y={0} width={CARD.w} height={CARD.h} rx={18} fill={C.card} stroke={alpha(C.accent, 0.45)} strokeWidth={3} />
      {Array.from({ length: 25 }, (_, k) => {
        const c = k % 5;
        const r = Math.floor(k / 5);
        return <rect key={k} x={bx + c * cell} y={by + r * cell} width={cell} height={cell} fill={alpha(C.text, (c + r) % 2 ? 0.07 : 0.16)} />;
      })}
      <path d={'M' + TRAIL.map(pt).join(' L')} fill="none" stroke={alpha(C.accentText, 0.6)} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" />
      {/* two generals still standing at the cap; the side with more pieces wears the crown */}
      <circle cx={bx + 1.5 * cell} cy={by + 2.5 * cell} r={12} fill={C.text} />
      <circle cx={bx + 3.5 * cell} cy={by + 0.5 * cell} r={12} fill={C.muted} />
      <circle cx={bx + 0.5 * cell} cy={by + 3.5 * cell} r={8} fill={C.text} />
      <circle cx={bx + 2.5 * cell} cy={by + 4.5 * cell} r={8} fill={C.text} />
      <Crown x={bx + 1.5 * cell} y={by + 2.5 * cell - 26} s={0.8} opacity={crown} />
      {/* move tape: a long game */}
      {Array.from({ length: 22 }, (_, k) => (
        <rect key={k} x={22 + k * 9} y={246} width={5} height={22} rx={2} fill={alpha(C.accentText, 0.35 + 0.6 * (k / 21))} />
      ))}
      <Crown x={218} y={258} s={0.55} opacity={crown} />
    </g>
  );
};

const Stack: React.FC<{ x: number; y: number; opacity: number; n?: number }> = ({ x, y, opacity, n = STACK }) =>
  opacity > 0 ? (
    <g opacity={opacity} transform={`translate(${(1 - opacity) * 60} 0)`}>
      {Array.from({ length: n }, (_, i) => n - 1 - i).map((k) => (
        <GameCard key={k} x={x + k * 14} y={y - k * 14} />
      ))}
    </g>
  ) : null;

/** A card flying from `a` to `b` along an arc, shrinking into the page. */
const Flight: React.FC<{ a: Pt; b: Pt; p: number; back?: boolean }> = ({ a, b, p, back }) => {
  if (p <= 0 || p >= 1) return null;
  // `back`: out to the line and back to the stack (the shown rule bounces off).
  const q = back ? (p < 0.5 ? p * 2 : 2 - p * 2) : p;
  const eq = 1 - (1 - q) ** 2;
  const x = lerp(a.x, b.x, eq);
  const y = lerp(a.y, b.y, eq) - Math.sin(Math.PI * q) * 120;
  const s = lerp(0.8, 0.28, eq);
  const op = back ? 1 : Math.min(1, (1 - p) / 0.25);
  return <GameCard x={x - (CARD.w * s) / 2} y={y - (CARD.h * s) / 2} s={s} opacity={op} />;
};

const Stamp: React.FC<{ x: number; y: number; text: string; good: boolean; pop: number }> = ({ x, y, text, good, pop }) => {
  if (pop <= 0) return null;
  const color = good ? C.accentText : C.muted;
  const w = text.length * 46 + 180;
  return (
    <g opacity={pop} transform={`translate(${x} ${y}) rotate(-6) scale(${1.6 - 0.6 * pop})`}>
      <rect x={-w / 2} y={-50} width={w} height={100} rx={14} fill={alpha(C.bg0, 0.85)} stroke={color} strokeWidth={6} />
      <text x={-w / 2 + 34} y={20} fontSize={56} fontWeight={800} letterSpacing="0.06em" fill={color} fontFamily={fontFamily}>
        {text}
      </text>
      {good ? <Check x={w / 2 - 60} y={0} s={0.9} pop={1} color={color} /> : <Cross x={w / 2 - 60} y={0} s={0.9} pop={1} color={color} />}
    </g>
  );
};

const Arrow: React.FC<{ a: Pt; b: Pt; draw: number; color?: string }> = ({ a, b, draw, color = C.accent }) => {
  if (draw <= 0) return null;
  const x = lerp(a.x, b.x, draw);
  const y = lerp(a.y, b.y, draw);
  const ang = Math.atan2(b.y - a.y, b.x - a.x);
  const h = 22;
  return (
    <g stroke={color} strokeWidth={7} strokeLinecap="round" fill="none">
      <line x1={a.x} y1={a.y} x2={x} y2={y} />
      <path d={`M${x - h * Math.cos(ang - 0.5)} ${y - h * Math.sin(ang - 0.5)} L${x} ${y} L${x - h * Math.cos(ang + 0.5)} ${y - h * Math.sin(ang + 0.5)}`} />
    </g>
  );
};

/** The written spec the AI was told: a plain sheet with three handwritten lines. */
const Sheet: React.FC<{ x: number; y: number; opacity: number; lines: string[] }> = ({ x, y, opacity, lines }) =>
  opacity > 0 ? (
    <g opacity={opacity} transform={`translate(${x} ${y})`}>
      <rect x={0} y={0} width={340} height={330} rx={12} fill={alpha(PAPER, 0.92)} />
      <path d="M280 0 L340 60 L280 60 Z" fill={alpha(C.muted, 0.8)} />
      {lines.map((l, i) => (
        <text key={i} x={26} y={120 + i * 74} fontSize={28} fontStyle="italic" fontWeight={500} fill={INK} fontFamily={fontFamily}>
          {l}
        </text>
      ))}
    </g>
  ) : null;

// Rail scene geometry (landscape frame px).
const RAIL = { x0: 200, x1: 1720, y: 668 } as const;
const WALL = { x: 1460, w: 26, top: 500 } as const;
const CARTG = { w: 150, h: 70, x0: 250 } as const;
const cartX = (pos: number) => lerp(CARTG.x0, WALL.x - CARTG.w, pos);

const Rail: React.FC<{ opacity: number }> = ({ opacity }) =>
  opacity > 0 ? (
    <g opacity={opacity}>
      {Array.from({ length: 32 }, (_, i) => (
        <rect key={i} x={RAIL.x0 + 10 + i * 48} y={RAIL.y - 4} width={14} height={22} rx={3} fill={alpha(C.muted, 0.35)} />
      ))}
      <line x1={RAIL.x0} x2={RAIL.x1} y1={RAIL.y} y2={RAIL.y} stroke={C.muted} strokeWidth={8} strokeLinecap="round" />
    </g>
  ) : null;

const Wall: React.FC<{ reveal: number; opacity?: number; impact: number }> = ({ reveal, opacity = 1, impact }) =>
  opacity > 0 ? (
    <g opacity={opacity}>
      <rect
        x={WALL.x}
        y={WALL.top}
        width={WALL.w}
        height={RAIL.y - WALL.top}
        rx={6}
        fill={alpha(C.text, 0.92 * reveal)}
        stroke={alpha(C.muted, 0.35 + 0.65 * reveal)}
        strokeWidth={4}
        strokeDasharray={reveal < 1 ? '12 10' : undefined}
      />
      {impact > 0 && <rect x={WALL.x - 10} y={WALL.top - 10} width={WALL.w + 20} height={RAIL.y - WALL.top + 20} rx={10} fill="none" stroke={C.accentText} strokeWidth={6} opacity={impact} />}
    </g>
  ) : null;

const Cart: React.FC<{ pos: number; opacity?: number }> = ({ pos, opacity = 1 }) => {
  if (opacity <= 0) return null;
  const x = cartX(pos);
  const y = RAIL.y - 18 - CARTG.h;
  const spin = ((x - CARTG.x0) / 18) * (180 / Math.PI);
  return (
    <g opacity={opacity}>
      <rect x={x} y={y} width={CARTG.w} height={CARTG.h} rx={14} fill={C.accent} />
      <rect x={x + 14} y={y + 12} width={CARTG.w - 28} height={18} rx={6} fill={alpha(C.text, 0.25)} />
      {[x + 36, x + CARTG.w - 36].map((wx, i) => (
        <g key={i} transform={`translate(${wx} ${RAIL.y - 18}) rotate(${spin})`}>
          <circle r={18} fill={C.bg1} stroke={C.text} strokeWidth={5} />
          <line x1={-12} x2={12} y1={0} y2={0} stroke={C.text} strokeWidth={3} />
        </g>
      ))}
    </g>
  );
};

/** Impact burst at a contact point. */
const Burst: React.FC<{ x: number; y: number; impact: number }> = ({ x, y, impact }) =>
  impact > 0 ? (
    <g opacity={impact} stroke={C.accentText} strokeWidth={5} strokeLinecap="round">
      {[-60, -30, 0, 30, 60].map((a) => {
        const r = (a * Math.PI) / 180;
        const r0 = 18 + 30 * (1 - impact);
        const r1 = r0 + 34;
        return <line key={a} x1={x - r0 * Math.cos(r)} y1={y + r0 * Math.sin(r)} x2={x - r1 * Math.cos(r)} y2={y + r1 * Math.sin(r)} />;
      })}
    </g>
  ) : null;

/** "105 of 111": the number and one dot per try (lit = found the wall). */
const Tally: React.FC<{ hits: number; tries: number; opacity: number; of: string; ofOpacity?: number }> = ({ hits, tries, opacity, of, ofOpacity = 1 }) => {
  if (opacity <= 0) return null;
  const cols = 26;
  const gap = 25;
  const x0 = 1066;
  const y0 = 300;
  return (
    <g opacity={opacity}>
      <text x={x0 - 8} y={250} fontSize={78} fontWeight={800} fill={C.text} fontFamily={fontFamily} style={{ fontVariantNumeric: 'tabular-nums' }}>
        <tspan fill={hits > 0 ? C.accentText : C.muted}>{hits}</tspan>
        <tspan fontSize={50} fontWeight={600} fill={C.muted} fillOpacity={ofOpacity}>{` ${of} `}</tspan>
        <tspan fillOpacity={ofOpacity}>{tries}</tspan>
      </text>
      {Array.from({ length: tries }, (_, i) => {
        const cx = x0 + (i % cols) * gap;
        const cy = y0 + Math.floor(i / cols) * gap;
        return i < hits ? (
          <circle key={i} cx={cx} cy={cy} r={8.5} fill={C.accentText} />
        ) : (
          <circle key={i} cx={cx} cy={cy} r={7} fill="none" stroke={alpha(C.muted, 0.8)} strokeWidth={2.5} />
        );
      })}
    </g>
  );
};

// Circle floor geometry.
const FLOOR = [
  { x: 640, y: 540 },
  { x: 1690, y: 540 },
  { x: 1750, y: 800 },
  { x: 560, y: 800 },
];
const RING = { cx: 1390, cy: 676, rx: 170, ry: 62 } as const;
const PUCK = { x0: 700, y: 690, r: 36 } as const;
const puckX = (pos: number) => lerp(PUCK.x0, RING.cx - RING.rx - PUCK.r, pos);

const Floor: React.FC<{ opacity: number }> = ({ opacity }) =>
  opacity > 0 ? (
    <g opacity={opacity}>
      <path d={'M' + FLOOR.map((q) => `${q.x} ${q.y}`).join(' L') + ' Z'} fill={alpha(C.accent, 0.07)} stroke={alpha(C.muted, 0.45)} strokeWidth={3} />
      {[0.25, 0.5, 0.75].map((f) => (
        <line key={f} x1={lerp(FLOOR[0].x, FLOOR[3].x, f)} y1={lerp(540, 800, f)} x2={lerp(FLOOR[1].x, FLOOR[2].x, f)} y2={lerp(540, 800, f)} stroke={alpha(C.muted, 0.18)} strokeWidth={2} />
      ))}
      {[0.2, 0.4, 0.6, 0.8].map((f) => (
        <line key={f} x1={lerp(FLOOR[0].x, FLOOR[1].x, f)} y1={540} x2={lerp(FLOOR[3].x, FLOOR[2].x, f)} y2={800} stroke={alpha(C.muted, 0.18)} strokeWidth={2} />
      ))}
    </g>
  ) : null;

// ---------------------------------------------------------------------------------------------
// Top-down floor of the circle controls (fit, radius, guesses): the ring seen from above, the
// bump points on it, and a panel on the right for the scoreboard and labels.

const TOP = { cx: 640, cy: 485, R: 205, x0: 330, y0: 175, side: 620 } as const;
const PANEL = { x: 1070, w: 670 } as const;
/** Bump angles (degrees, y down): five on the arc the puck found, where they spread to, extras. */
const BUMP_AT = [152, 166, 180, 194, 208];
const BUMP_TO = [108, 144, 180, 216, 252];
const EXTRA_AT = [288, 324, 0, 36, 72];
/** Small radial offsets: measured bumps, not points drawn on the ring. */
const JITTER = [6, -7, 3, -5, 7, -4, 5, -6, 4, -3];
const onRing = (deg: number, off = 0): Pt => {
  const a = (deg * Math.PI) / 180;
  return { x: TOP.cx + (TOP.R + off) * Math.cos(a), y: TOP.cy + (TOP.R + off) * Math.sin(a) };
};
/** Bump i (0..BUMPS-1) at spread progress q. */
const bumpPt = (i: number, q: number): Pt => onRing(lerp(BUMP_AT[i], BUMP_TO[i], q), JITTER[i]);
/** Ease with a little overshoot, for the snap. */
const easeOutBack = (p: number): number => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const x = Math.min(1, Math.max(0, p));
  return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2;
};

const TopFloor: React.FC<{ opacity: number }> = ({ opacity }) =>
  opacity > 0 ? (
    <g opacity={opacity}>
      <rect x={TOP.x0} y={TOP.y0} width={TOP.side} height={TOP.side} rx={22} fill={alpha(C.accent, 0.07)} stroke={alpha(C.muted, 0.45)} strokeWidth={3} />
      {[1, 2, 3, 4, 5].map((k) => (
        <g key={k} stroke={alpha(C.muted, 0.16)} strokeWidth={2}>
          <line x1={TOP.x0 + (k * TOP.side) / 6} x2={TOP.x0 + (k * TOP.side) / 6} y1={TOP.y0 + 8} y2={TOP.y0 + TOP.side - 8} />
          <line y1={TOP.y0 + (k * TOP.side) / 6} y2={TOP.y0 + (k * TOP.side) / 6} x1={TOP.x0 + 8} x2={TOP.x0 + TOP.side - 8} />
        </g>
      ))}
    </g>
  ) : null;

/** The ring wall from above: solid (ghost = 0) or a dashed ghost of the truth (ghost = 1). */
const TopRing: React.FC<{ opacity: number; ghost?: number }> = ({ opacity, ghost = 0 }) =>
  opacity > 0 ? (
    <g opacity={opacity}>
      <circle cx={TOP.cx} cy={TOP.cy} r={TOP.R} fill={alpha(C.accent, 0.08 * (1 - ghost))} stroke={alpha(C.text, 1 - 0.6 * ghost)} strokeWidth={14 - 8 * ghost} strokeDasharray={ghost > 0.5 ? '18 14' : undefined} />
    </g>
  ) : null;

const BumpDot: React.FC<{ at: Pt; pop: number; dim?: number }> = ({ at, pop, dim = 0 }) =>
  pop > 0 ? (
    <g opacity={pop * (1 - 0.55 * dim)}>
      {pop < 1 && <circle cx={at.x} cy={at.y} r={14 + 26 * pop} fill="none" stroke={C.gold} strokeWidth={4} opacity={1 - pop} />}
      <circle cx={at.x} cy={at.y} r={12} fill={C.gold} stroke={C.bg0} strokeWidth={3} />
    </g>
  ) : null;

const Bumps: React.FC<{ pops: number[]; spread: number; extra: number[]; dim?: number }> = ({ pops, spread, extra, dim = 0 }) => (
  <g>
    {pops.map((q, i) => <BumpDot key={i} at={bumpPt(i, spread)} pop={q} dim={dim} />)}
    {extra.map((q, i) => <BumpDot key={`x${i}`} at={onRing(EXTRA_AT[i], JITTER[BUMPS + i])} pop={q} dim={dim} />)}
  </g>
);

/** A drawing compass: the maths. */
const CompassIcon: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={C.accentText} strokeWidth={6} strokeLinecap="round" fill="none">
    <path d="M0 -34 L-22 30 M0 -34 L22 30" />
    <circle cx={0} cy={-38} r={7} fill={C.accentText} />
    <path d="M-30 18 Q0 40 30 18" strokeWidth={4} strokeDasharray="6 6" />
  </g>
);

/** A chat bubble "thinking": the AI (the same chatbot family as the phone in the kitchen). */
const BubbleIcon: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-40 -26 Q-40 -34 -32 -34 L32 -34 Q40 -34 40 -26 L40 14 Q40 22 32 22 L-8 22 L-22 36 L-20 22 L-32 22 Q-40 22 -40 14 Z" fill={C.card} stroke={C.text} strokeWidth={4} strokeLinejoin="round" />
    {[-16, 0, 16].map((dx) => <circle key={dx} cx={dx} cy={-6} r={5} fill={C.accentText} />)}
  </g>
);

const LightbulbIcon: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinecap="round" strokeLinejoin="round">
    <path d="M-16 18 C-16 6 -30 0 -30 -16 C-30 -34 -16 -44 0 -44 C16 -44 30 -34 30 -16 C30 0 16 6 16 18 Z" fill={alpha(C.gold, 0.25)} stroke={C.gold} strokeWidth={5} />
    <path d="M-12 28 L12 28 M-9 38 L9 38" stroke={C.text} strokeWidth={6} />
    <path d="M-8 16 L-8 -2 Q-4 -10 0 -2 Q4 6 8 -2 L8 16" fill="none" stroke={C.gold} strokeWidth={3} />
  </g>
);

const EyeIcon: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-42 0 Q0 -40 42 0 Q0 40 -42 0 Z" fill={alpha(C.accentText, 0.15)} stroke={C.accentText} strokeWidth={5} strokeLinejoin="round" />
    <circle r={15} fill={C.accentText} />
    <circle r={6} fill={C.bg0} />
  </g>
);

/** One scoreboard row: icon, name, "n of m", a dot per seed (lit = found the circle), ✓ or ✗. */
const ScoreRow: React.FC<{ y: number; icon: React.ReactNode; name: string; hits: number; tries: number; of: string; good: boolean; mark: number }> = ({
  y,
  icon,
  name,
  hits,
  tries,
  of,
  good,
  mark,
}) => (
  <g>
    {icon}
    <text x={PANEL.x + 100} y={y + 16} fontSize={46} fontWeight={700} fill={C.text} fontFamily={fontFamily}>
      {name}
    </text>
    <text x={PANEL.x + 270} y={y + 22} fontSize={72} fontWeight={800} fill={C.text} fontFamily={fontFamily} style={{ fontVariantNumeric: 'tabular-nums' }}>
      <tspan fill={hits > 0 ? C.accentText : C.muted}>{hits}</tspan>
      <tspan fontSize={46} fontWeight={600} fill={C.muted}>{` ${of} `}</tspan>
      {SEEDS}
    </text>
    {Array.from({ length: SEEDS }, (_, i) => {
      const cx = PANEL.x + 110 + i * 25;
      const cy = y + 78;
      if (i >= tries) return <circle key={i} cx={cx} cy={cy} r={4} fill={alpha(C.muted, 0.3)} />;
      return i < hits ? <circle key={i} cx={cx} cy={cy} r={9} fill={C.accentText} /> : <circle key={i} cx={cx} cy={cy} r={7.5} fill="none" stroke={alpha(C.muted, 0.85)} strokeWidth={2.5} />;
    })}
    {good ? <Check x={PANEL.x + PANEL.w - 40} y={y} s={1.1} pop={mark} /> : <Cross x={PANEL.x + PANEL.w - 40} y={y} s={1.0} pop={mark} color={C.roseText} />}
  </g>
);

/** A wobbly closed blob round a point (the AI's guess "round the bumps"), drawn to `draw`. */
const blobPath = (c: Pt, rx: number, ry: number): string => {
  const n = 48;
  const pts = Array.from({ length: n }, (_, k) => {
    const a = (k / n) * Math.PI * 2;
    const w = 1 + 0.12 * Math.sin(3 * a + 0.6) + 0.07 * Math.cos(5 * a);
    return `${(c.x + rx * w * Math.cos(a)).toFixed(1)} ${(c.y + ry * w * Math.sin(a)).toFixed(1)}`;
  });
  return 'M' + pts.join(' L') + ' Z';
};

/** Path of an arc of the ring from `a0` through `sweep` turns (degrees, y down). */
const arcPath = (a0: number, sweep: number): string => {
  const p0 = onRing(a0);
  const p1 = onRing(a0 + 359.9 * sweep);
  const large = sweep > 0.5 ? 1 : 0;
  return `M${p0.x} ${p0.y} A${TOP.R} ${TOP.R} 0 ${large} 1 ${p1.x} ${p1.y}`;
};

const CentrePin: React.FC<{ pop: number }> = ({ pop }) =>
  pop > 0 ? (
    <g opacity={pop} transform={`translate(${TOP.cx} ${TOP.cy - (1 - pop) * 40})`}>
      <circle r={30} fill="none" stroke={C.gold} strokeWidth={4} opacity={0.6} />
      <path d="M-22 0 L22 0 M0 -22 L0 22" stroke={C.gold} strokeWidth={6} strokeLinecap="round" />
      <circle r={8} fill={C.gold} />
    </g>
  ) : null;

const Chip: React.FC<{ x: number; y: number; text: string; pop: number; color?: string; size?: number }> = ({ x, y, text, pop, color = C.text, size = 38 }) => {
  if (pop <= 0) return null;
  const w = text.length * size * 0.56 + 56;
  return (
    <g opacity={pop} transform={`translate(${x} ${y + (1 - pop) * 16})`}>
      <rect x={0} y={-size * 0.95} width={w} height={size * 1.5} rx={size * 0.75} fill={alpha(C.card, 0.95)} stroke={alpha(C.accent, 0.5)} strokeWidth={3} />
      <text x={28} y={0} fontSize={size} fontWeight={700} fill={color} fontFamily={fontFamily}>
        {text}
      </text>
    </g>
  );
};

// ---------------------------------------------------------------------------------------------

const Frame: React.FC<{ vertical: boolean; children: React.ReactNode }> = ({ vertical, children }) => {
  const { w, h } = designOf(vertical);
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: 'absolute', left: 0, top: 0, fontFamily }}>
      {vertical ? <g transform={fitInto(stageBox(false), stageBox(true)).transform}>{children}</g> : children}
    </svg>
  );
};

// Layout of the notebook scenes (bridge, examples).
const NB_BIG = { x: 400, y: 190 } as const;
const STACK_AT = { x: 1130, y: 380 } as const;
const blankPoint = (nb: { x: number; y: number }, s = 1): Pt => ({ x: nb.x + (NB.w / 2) * s, y: nb.y + lineY(3) * s - 10 });
// Small notebook of the rail scenes.
const NB_SMALL = { x: 190, y: 170, s: 0.66 } as const;

export const CartWall: React.FC<AnimProps & CartWallProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const L = (k: CartWallLabelKey) => tx((p.labels?.[k] as Label | undefined) ?? DEFAULTS[k], p.lang);
  const gameLines = [L('game1'), L('game2'), L('game3')];
  const cartLines = [L('cart1'), L('cart2'), L('cart3')];
  const stackTop: Pt = { x: STACK_AT.x + CARD.w / 2, y: STACK_AT.y + CARD.h / 2 };

  switch (s.mode) {
    case 'bridge':
    case 'examples': {
      const ex = s.mode === 'examples' ? s : null;
      const pulse = ex ? ex.stillBlank * (0.5 + 0.5 * Math.sin(p.t * 6)) : 0;
      return (
        <Frame vertical={p.vertical}>
          <Stack x={STACK_AT.x} y={STACK_AT.y} opacity={s.stack} />
          <Notebook
            x={NB_BIG.x}
            y={NB_BIG.y}
            opacity={s.notebook}
            lines={gameLines}
            written={s.lines}
            blank={s.blank}
            question={s.question}
            pulse={pulse}
            flip={ex?.flip ?? 0}
            label={L('rulebook')}
          />
          {ex && ex.feeds.map((f, i) => <Flight key={i} a={stackTop} b={blankPoint(NB_BIG)} p={f} />)}
          {ex && ex.counter > 0 && (
            <g opacity={ex.counter}>
              <text x={1130} y={250} fontSize={64} fontWeight={800} fill={C.text} fontFamily={fontFamily}>
                <tspan fill={C.muted} fontWeight={600} fontSize={44}>{`${L('round')} `}</tspan>
                {Math.max(1, ex.round)}
              </text>
              {Array.from({ length: ROUNDS }, (_, i) => (
                <circle
                  key={i}
                  cx={1440 + i * 44}
                  cy={230}
                  r={14}
                  fill={ex.pips[i] > 0 ? alpha(C.accentText, ex.pips[i]) : 'none'}
                  stroke={alpha(C.muted, 0.8)}
                  strokeWidth={3}
                />
              ))}
            </g>
          )}
        </Frame>
      );
    }
    case 'stamps': {
      const nb = { x: 750, y: 220 };
      const sheet = { x: 200, y: 360 };
      const stack = { x: 1370, y: 400 };
      const blank = blankPoint(nb);
      return (
        <Frame vertical={p.vertical}>
          <Sheet x={sheet.x} y={sheet.y} opacity={s.sheet} lines={gameLines} />
          <Arrow a={{ x: sheet.x + 360, y: sheet.y + 170 }} b={{ x: nb.x - 30, y: nb.y + 240 }} draw={s.toldArrow} />
          <Notebook
            x={nb.x}
            y={nb.y}
            opacity={s.notebook}
            lines={gameLines}
            written={s.lines}
            blank={s.blank}
            question={s.blank}
            pulse={s.bounce > 0.4 && s.bounce < 0.75 ? 1 : 0}
            label={L('rulebook')}
          />
          <Stack x={stack.x} y={stack.y} opacity={s.stack} n={3} />
          <Arrow a={{ x: stack.x - 20, y: stack.y + 150 }} b={{ x: nb.x + NB.w + 40, y: blank.y }} draw={s.shownArrow} color={C.muted} />
          {s.bounce > 0 && s.bounce < 1 && <Flight a={{ x: stack.x + CARD.w / 2, y: stack.y + CARD.h / 2 }} b={{ x: nb.x + NB.w - 40, y: blank.y }} p={s.bounce} back />}
          <Stamp x={sheet.x + 170} y={250} text={L('told')} good pop={s.told} />
          <Stamp x={stack.x + 150} y={250} text={L('shown')} good={false} pop={s.shown} />
        </Frame>
      );
    }
    case 'cart':
    case 'wall': {
      return (
        <Frame vertical={p.vertical}>
          <Notebook
            x={NB_SMALL.x}
            y={NB_SMALL.y}
            s={NB_SMALL.s}
            opacity={s.notebook}
            lines={cartLines}
            written={s.cartLines}
            blank={1}
            question={s.question}
            fill={{ text: L('wallLine'), draw: s.wallLine }}
            label={L('rulebook')}
          />
          <Rail opacity={s.scene} />
          <Wall reveal={s.wall} opacity={s.scene} impact={s.impact} />
          <Cart pos={s.pos} opacity={s.scene} />
          <Burst x={WALL.x} y={RAIL.y - 52} impact={s.impact} />
          <Tally hits={s.hits} tries={WALL_TRIES} opacity={s.counter} of={L('of')} ofOpacity={s.ofTotal} />
        </Frame>
      );
    }
    case 'circle': {
      const m = s.morph;
      return (
        <Frame vertical={p.vertical}>
          <Notebook
            x={NB_SMALL.x}
            y={NB_SMALL.y}
            s={NB_SMALL.s}
            opacity={s.notebook}
            lines={cartLines}
            written={s.cartLines}
            blank={1}
            question={s.question}
            fill={s.wallLine > 0.02 ? { text: L('wallLine'), draw: 1 } : undefined}
            label={L('rulebook')}
          />
          {s.wallLine > 0 && s.wallLine < 1 && (
            // the written wall line wipes away (paper over it)
            <rect
              x={NB_SMALL.x + (NB.lineX - 14) * NB_SMALL.s}
              y={NB_SMALL.y + (lineY(3) - 40) * NB_SMALL.s}
              width={(NB.w - NB.lineX) * NB_SMALL.s * (1 - s.wallLine)}
              height={60 * NB_SMALL.s}
              fill={PAPER}
            />
          )}
          <Rail opacity={1 - m} />
          <Floor opacity={m} />
          <Wall reveal={1} opacity={1 - m} impact={0} />
          <Cart pos={s.cartPos} opacity={1 - m} />
          <Tally hits={WALL_HITS} tries={WALL_TRIES} opacity={s.oldCounter} of={L('of')} />
          {m > 0 && (
            <g>
              <ellipse cx={RING.cx} cy={RING.cy} rx={RING.rx * m} ry={RING.ry * m} fill={alpha(C.accent, 0.08 * m)} stroke={C.text} strokeWidth={10} opacity={m} />
              <ellipse cx={RING.cx} cy={RING.cy - 18 * m} rx={RING.rx * m} ry={RING.ry * m} fill="none" stroke={alpha(C.text, 0.5)} strokeWidth={4} opacity={m} />
              {s.impact > 0 && (
                <ellipse cx={RING.cx} cy={RING.cy} rx={RING.rx + 14} ry={RING.ry + 10} fill="none" stroke={C.accentText} strokeWidth={6} opacity={s.impact} />
              )}
            </g>
          )}
          {s.puck > 0 && (
            <g opacity={s.puck}>
              <ellipse cx={puckX(s.pos)} cy={PUCK.y + 8} rx={PUCK.r} ry={PUCK.r * 0.45} fill={alpha(C.bg0, 0.8)} />
              <ellipse cx={puckX(s.pos)} cy={PUCK.y} rx={PUCK.r} ry={PUCK.r * 0.45} fill={C.accent} stroke={C.accentText} strokeWidth={3} />
            </g>
          )}
          <Burst x={RING.cx - RING.rx} y={PUCK.y} impact={s.impact} />
          <Tally hits={0} tries={s.tries} opacity={s.counter} of={L('of')} />
        </Frame>
      );
    }
    case 'ask': {
      const card = { x: 310, y: 190, w: 1300, h: 600 };
      const opt = (cx: number, pop: number, icon: React.ReactNode, text: string) =>
        pop > 0 ? (
          <g opacity={pop} transform={`translate(${cx} 590) scale(${1.25 - 0.25 * pop}) translate(${-cx} -590)`}>
            <rect x={cx - 270} y={480} width={540} height={220} rx={26} fill={alpha(C.bg1, 0.9)} stroke={alpha(C.accentText, 0.6)} strokeWidth={4} />
            {icon}
            <text x={cx - 130} y={608} fontSize={50} fontWeight={800} fill={C.text} fontFamily={fontFamily}>
              {text}
            </text>
          </g>
        ) : null;
      return (
        <Frame vertical={p.vertical}>
          <g opacity={s.card} transform={`translate(0 ${(1 - s.card) * 24})`}>
            <rect x={card.x} y={card.y} width={card.w} height={card.h} rx={30} fill={alpha(C.card, 0.96)} stroke={alpha(C.accent, 0.45)} strokeWidth={3} />
            <g opacity={s.question}>
              <circle cx={960} cy={330} r={74} fill="none" stroke={C.text} strokeWidth={10} />
              <text x={960} y={372} fontSize={120} fontWeight={800} textAnchor="middle" fill={C.accent} fontFamily={fontFamily}>
                ?
              </text>
            </g>
            {opt(640, s.smart, <LightbulbIcon x={448} y={584} s={1.15} />, L('smart'))}
            {s.smart > 0 && s.seen > 0 && (
              <text x={960} y={606} fontSize={40} fontWeight={600} textAnchor="middle" fill={C.muted} opacity={s.seen} fontFamily={fontFamily}>
                {tx({ en: 'or', es: 'o' }, p.lang)}
              </text>
            )}
            {opt(1280, s.seen, <EyeIcon x={1082} y={590} s={1.05} />, L('seen'))}
          </g>
        </Frame>
      );
    }
    case 'fit': {
      // The maths circle: a wrong first guess drawing in, then snapping onto the ring.
      const k = easeOutBack(s.snap);
      const fc = { x: lerp(TOP.cx - 60, TOP.cx, k), y: lerp(TOP.cy - 80, TOP.cy, k), r: lerp(120, TOP.R, k) };
      const circ = 2 * Math.PI * Math.max(1, fc.r);
      const of = L('of');
      return (
        <Frame vertical={p.vertical}>
          <TopFloor opacity={s.floor} />
          <TopRing opacity={s.ring} />
          {s.fitDraw > 0 && (
            <g>
              <circle
                cx={fc.x}
                cy={fc.y}
                r={fc.r}
                fill="none"
                stroke={C.accentText}
                strokeWidth={6}
                strokeDasharray={`${circ * s.fitDraw} ${circ}`}
                transform={`rotate(150 ${fc.x} ${fc.y})`}
              />
              <path d={`M${fc.x - 12} ${fc.y} L${fc.x + 12} ${fc.y} M${fc.x} ${fc.y - 12} L${fc.x} ${fc.y + 12}`} stroke={C.accentText} strokeWidth={4} strokeLinecap="round" />
            </g>
          )}
          <Bumps pops={s.bumps} spread={s.spread} extra={s.extra} />
          {s.fitDraw > 0 && <CompassIcon x={fc.x + fc.r * 0.72 + 40} y={fc.y - fc.r * 0.72 - 30} s={0.9 * Math.min(1, s.fitDraw * 2)} />}
          <Chip x={PANEL.x} y={250} text={`${L('sameBumps')} ${MATH_SAME} ${of} ${SEEDS}`} pop={s.same * (1 - s.board)} size={36} />
          <g opacity={s.board}>
            <ScoreRow y={400} icon={<CompassIcon x={PANEL.x + 40} y={400} s={0.95} />} name={L('maths')} hits={s.mathHits} tries={s.mathTries} of={of} good mark={s.tick} />
            <ScoreRow y={620} icon={<BubbleIcon x={PANEL.x + 40} y={612} s={0.85} />} name={L('ai')} hits={s.aiHits} tries={s.aiTries} of={of} good={false} mark={s.cross} />
          </g>
        </Frame>
      );
    }
    case 'radius': {
      const of = L('of');
      const A0 = -35;
      const ang = ((A0 + 360 * s.sweep) * Math.PI) / 180;
      const end = { x: TOP.cx + TOP.R * s.reach * Math.cos(ang), y: TOP.cy + TOP.R * s.reach * Math.sin(ang) };
      return (
        <Frame vertical={p.vertical}>
          <TopFloor opacity={s.floor} />
          <TopRing opacity={s.ring} />
          {s.fitCircle > 0 && <circle cx={TOP.cx} cy={TOP.cy} r={TOP.R} fill="none" stroke={C.accentText} strokeWidth={6} opacity={s.fitCircle} />}
          <Bumps pops={Array(BUMPS).fill(1)} spread={s.spread} extra={Array(EXTRA_AT.length).fill(1)} dim={s.dim} />
          {/* the AI's circle, traced by the radius as it sweeps */}
          {s.sweep > 0 && (s.sweep < 1 ? <path d={arcPath(A0, s.sweep)} fill="none" stroke={C.accentText} strokeWidth={8} strokeLinecap="round" /> : <circle cx={TOP.cx} cy={TOP.cy} r={TOP.R} fill="none" stroke={C.accentText} strokeWidth={8} />)}
          {s.reach > 0 && (
            <g>
              <line x1={TOP.cx} y1={TOP.cy} x2={end.x} y2={end.y} stroke={C.accentText} strokeWidth={6} strokeLinecap="round" />
              <circle cx={end.x} cy={end.y} r={11} fill={C.accentText} />
            </g>
          )}
          <CentrePin pop={s.pin} />
          {/* "told: the centre", with a leader from the pin */}
          {s.pinLabel > 0 && (
            <path d={`M${TOP.cx + 34} ${TOP.cy - 10} L${PANEL.x - 20} 318`} stroke={alpha(C.gold, 0.6)} strokeWidth={3} strokeDasharray="8 8" fill="none" opacity={s.pinLabel} />
          )}
          <Chip x={PANEL.x} y={330} text={L('toldCentre')} pop={s.pinLabel} color={C.gold} size={40} />
          <g opacity={s.board}>
            <ScoreRow y={400} icon={<CompassIcon x={PANEL.x + 40} y={400} s={0.95} />} name={L('maths')} hits={SEEDS} tries={SEEDS} of={of} good mark={1} />
            <ScoreRow y={620} icon={<BubbleIcon x={PANEL.x + 40} y={612} s={0.85} />} name={L('ai')} hits={AI_HITS} tries={SEEDS} of={of} good={false} mark={1} />
          </g>
          <g opacity={s.counter}>
            <ScoreRow y={500} icon={<BubbleIcon x={PANEL.x + 40} y={492} s={0.85} />} name={L('ai')} hits={s.hits} tries={SEEDS} of={of} good mark={s.tick} />
          </g>
        </Frame>
      );
    }
    case 'guesses': {
      const c = onRing(180, 4);
      const edgeX = TOP.cx - TOP.R + 14;
      const top = TOP.y0 + 6;
      const bot = TOP.y0 + TOP.side - 6;
      const edgeLen = (bot - top) * s.edge;
      const blob = blobPath({ x: c.x + 6, y: c.y }, 62, 150);
      return (
        <Frame vertical={p.vertical}>
          <TopFloor opacity={s.floor} />
          <TopRing opacity={1} ghost={s.ghost} />
          {/* what radius left behind: the told centre and the AI's exact circle */}
          {s.told > 0 && (
            <g opacity={s.told}>
              <circle cx={TOP.cx} cy={TOP.cy} r={TOP.R} fill="none" stroke={C.accentText} strokeWidth={8} />
              <CentrePin pop={1} />
            </g>
          )}
          <g opacity={s.told}>
            <ScoreRow y={500} icon={<BubbleIcon x={PANEL.x + 40} y={492} s={0.85} />} name={L('ai')} hits={RADIUS_HITS} tries={SEEDS} of={L('of')} good mark={1} />
          </g>
          {/* guess 1: a straight edge (everything past it is wall) */}
          {s.edge > 0 && (
            <g opacity={s.blob > 0 ? 1 - 0.5 * s.blob : 1}>
              <rect x={edgeX} y={top} width={(TOP.x0 + TOP.side - 6 - edgeX) * s.edge} height={bot - top} fill={alpha(C.rose, 0.14)} />
              <line x1={edgeX} x2={edgeX} y1={top} y2={top + edgeLen} stroke={C.roseText} strokeWidth={8} strokeLinecap="round" />
              <Cross x={edgeX - 44} y={top + 56} s={0.85} pop={s.edgeCross} color={C.roseText} />
            </g>
          )}
          {/* guess 2: a blob round the bump points */}
          {s.blob > 0 && (
            <g>
              <path d={blob} fill={alpha(C.rose, 0.16 * s.blob)} stroke={C.roseText} strokeWidth={7} strokeLinejoin="round" pathLength={1} strokeDasharray={`${s.blob} 1`} />
              <Cross x={c.x + 110} y={c.y + 150} s={0.85} pop={s.blobCross} color={C.roseText} />
            </g>
          )}
          <Bumps pops={Array(BUMPS).fill(1)} spread={s.spread} extra={Array(EXTRA_AT.length).fill(s.spread)} dim={s.dim} />
          <g>
            {s.label1 > 0 && (
              <g opacity={s.label1}>
                <BubbleIcon x={PANEL.x + 50} y={330} s={1} />
                <text x={PANEL.x} y={470} fontSize={64} fontWeight={800} fill={C.text} fontFamily={fontFamily}>
                  {L('toldCircle')}
                </text>
              </g>
            )}
            {s.label2 > 0 && (
              <text x={PANEL.x} y={580 + (1 - s.label2) * 16} fontSize={64} fontWeight={800} fill={C.roseText} opacity={s.label2} fontFamily={fontFamily}>
                {L('placedNever')}
              </text>
            )}
          </g>
        </Frame>
      );
    }
    case 'verdict': {
      const card = { x: 330, y: 190, w: 1260, h: 600 };
      const y1 = 345;
      const y2 = 625;
      return (
        <Frame vertical={p.vertical}>
          <g opacity={s.card} transform={`translate(0 ${(1 - s.card) * 24})`}>
            <rect x={card.x} y={card.y} width={card.w} height={card.h} rx={30} fill={alpha(C.card, 0.95)} stroke={alpha(C.accent, 0.4)} strokeWidth={3} />
            <line x1={card.x + 60} x2={card.x + card.w - 60} y1={485} y2={485} stroke={alpha(C.muted, 0.25)} strokeWidth={2} />
            {/* row 1: a wall in one direction, worked out */}
            <g opacity={s.row1}>
              <g transform={`translate(${card.x + 70} ${y1 - 10}) scale(0.9)`}>
                <line x1={0} x2={200} y1={40} y2={40} stroke={C.muted} strokeWidth={7} strokeLinecap="round" />
                <rect x={30} y={-4} width={70} height={34} rx={8} fill={C.accent} />
                <rect x={150} y={-30} width={14} height={70} rx={3} fill={C.text} />
              </g>
              <text x={card.x + 320} y={y1 + 20} fontSize={54} fontWeight={700} fill={C.text} fontFamily={fontFamily}>
                {L('lineWins')}
              </text>
              <Check x={card.x + card.w - 110} y={y1} s={1.4} pop={s.tick} />
            </g>
            {/* row 2: a shape in a place: you write it down */}
            <g opacity={s.row2}>
              {/* a ring in a place: a floor tile, the ring, its centre pinned */}
              <g transform={`translate(${card.x + 150} ${y2 + 2})`}>
                <rect x={-86} y={-86} width={172} height={172} rx={14} fill={alpha(C.accent, 0.08)} stroke={alpha(C.muted, 0.45)} strokeWidth={3} />
                <circle cx={18} cy={-10} r={50} fill="none" stroke={C.text} strokeWidth={8} />
                <path d="M8 -10 L28 -10 M18 -20 L18 0" stroke={C.gold} strokeWidth={5} strokeLinecap="round" />
              </g>
              <text x={card.x + 320} y={y2 + 20} fontSize={54} fontWeight={700} fill={C.text} fontFamily={fontFamily}>
                {L('shapeLoses')}
              </text>
              <Cross x={card.x + card.w - 110} y={y2} s={1.3} pop={s.cross} />
              {/* pencil writing the rule down in a small notebook */}
              {s.write > 0 && (
                <g transform={`translate(${card.x + card.w - 270} ${y2 - 60})`} opacity={Math.min(1, s.write * 3)}>
                  <rect x={0} y={8} width={84} height={104} rx={8} fill={PAPER} />
                  {[0, 1, 2, 3].map((i) => (
                    <ellipse key={i} cx={14 + i * 19} cy={8} rx={4} ry={9} fill="none" stroke={C.muted} strokeWidth={3} />
                  ))}
                  {[0, 1, 2].map((i) => (
                    <line
                      key={i}
                      x1={14}
                      x2={14 + 56 * Math.min(1, Math.max(0, s.write * 3 - i))}
                      y1={40 + i * 24}
                      y2={40 + i * 24}
                      stroke={INK}
                      strokeWidth={5}
                      strokeLinecap="round"
                    />
                  ))}
                  {(() => {
                    const i = Math.min(2, Math.floor(s.write * 3));
                    const px = 14 + 56 * Math.min(1, Math.max(0, s.write * 3 - i));
                    const py = 40 + i * 24;
                    return (
                      <g transform={`translate(${px} ${py}) rotate(-35)`}>
                        <rect x={-6} y={-70} width={12} height={60} rx={3} fill={C.accent2} />
                        <path d="M-6 -10 L6 -10 L0 0 Z" fill={C.text} />
                      </g>
                    );
                  })()}
                </g>
              )}
            </g>
          </g>
        </Frame>
      );
    }
  }
};

// Re-exported for usage docs and tests of the drawing's constants.
export const CART_LAYOUT = { RAIL, WALL, CARTG, CART_REST, PUCK_REST } as const;
