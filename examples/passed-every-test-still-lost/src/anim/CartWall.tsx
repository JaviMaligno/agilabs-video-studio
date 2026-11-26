// CartWall renderer (chapter 5, rows 44-51). Everything is drawn from `frameState`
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
  CART_REST,
  PUCK_REST,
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
  lineWins: { en: 'a wall on a line', es: 'una pared en una línea' },
  shapeLoses: { en: 'a game rule, a shape', es: 'una regla de juego, una forma' },
  game1: { en: 'legal moves', es: 'movimientos legales' },
  game2: { en: 'what happens next', es: 'qué pasa después' },
  game3: { en: 'who won', es: 'quién ganó' },
  cart1: { en: 'push', es: 'empujar' },
  cart2: { en: 'roll', es: 'rodar' },
  cart3: { en: 'slow down', es: 'frenar' },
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
    case 'verdict': {
      const card = { x: 330, y: 190, w: 1260, h: 600 };
      const y1 = 345;
      const y2 = 625;
      return (
        <Frame vertical={p.vertical}>
          <g opacity={s.card} transform={`translate(0 ${(1 - s.card) * 24})`}>
            <rect x={card.x} y={card.y} width={card.w} height={card.h} rx={30} fill={alpha(C.card, 0.95)} stroke={alpha(C.accent, 0.4)} strokeWidth={3} />
            <line x1={card.x + 60} x2={card.x + card.w - 60} y1={485} y2={485} stroke={alpha(C.muted, 0.25)} strokeWidth={2} />
            {/* row 1: a wall on a line, worked out */}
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
            {/* row 2: a game rule or a shape: you write it down */}
            <g opacity={s.row2}>
              <GameCard x={card.x + 62} y={y2 - 58} s={0.38} />
              <ellipse cx={card.x + 220} cy={y2 + 8} rx={52} ry={20} fill="none" stroke={C.text} strokeWidth={7} />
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
