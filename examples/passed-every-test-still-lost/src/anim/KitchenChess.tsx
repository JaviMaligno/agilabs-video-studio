// KitchenChess: the kitchen-table chess frame. See KitchenChess.state.ts for the modes and steps
// and kitchenChess.ts for the board geometry. Laid out for the landscape frame (1920x1080, the
// long format); in a vertical frame the landscape picture is fitted into the stage (not rendered
// for this video). Illustrated layers (public/kitchen/) carry the place; the board, the pieces,
// the glow, the arrows, the ghost boards, ticks and stamps are drawn here so they can move.
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import { STAGE } from '../layout.ts';
import type { AnimProps } from './types.ts';
import { clamp01, easeOutCubic } from './steps.ts';
import { frameState, TICKS, type KitchenChessProps, type KitchenState, type PlacedPiece } from './KitchenChess.state.ts';
import {
  BOARD,
  CORNER,
  CORNER_GLOW,
  DECISIVE,
  DECISIVE_PATH,
  GHOST_GAME,
  GHOST_HEIGHT,
  ILLEGAL,
  IMAGINE,
  IMAGINED,
  LONG_LINE,
  MISMATCHED,
  NEXT_MOVE,
  LOSE_PATH,
  LOSE_ROSE,
  POS_START,
  SCRIBBLE,
  SERIES,
  WALL_HITS,
  ghostDots,
  project,
  sq,
  squarePoints,
  type Kind,
  type Side,
  type UV,
} from './kitchenChess.ts';

export { frameState };
export type { KitchenChessProps };

// Colours: brand tokens plus the series colours of the world-models videos (rose = a rulebook
// mistake, gold = the path's warm glow, ok = a passing test).
const K = { ...C, ...SERIES };

const TXT = {
  en: {
    rulebook: 'the rulebook',
    calculator: 'the calculator',
    worldModel: '= world model',
    lines: ['legal moves', 'what happens next', 'who won'],
    line4: ['moves run out:', 'more pieces wins'],
    passed: 'TEST PASSED',
    passed100: 'TEST PASSED · 100%',
    real: 'real rules',
    realRules: 'the real rules',
    title: ['It Passed Every Test.', 'It Still Lost.'],
    paper: 'DeepMind · Code World Models (2025)',
    scoreLeft: 'the rulebook + the calculator',
    scoreRight: 'the AI on its own',
    recipe: ['Test where it will be used', 'Write the rule down', 'Ask if anything goes there'],
    illegal: 'illegal',
    worldModelTag: 'world model',
  },
  es: {
    rulebook: 'el reglamento',
    calculator: 'la calculadora',
    worldModel: '= modelo del mundo',
    lines: ['jugadas legales', 'qué pasa después', 'quién ganó'],
    line4: ['sin jugadas:', 'gana quien tenga más'],
    passed: 'TEST SUPERADO',
    passed100: 'TEST SUPERADO · 100%',
    real: 'reglas reales',
    realRules: 'las reglas reales',
    title: ['Pasó todas las pruebas.', 'Y aun así perdió.'],
    paper: 'DeepMind · Code World Models (2025)',
    scoreLeft: 'el reglamento + la calculadora',
    scoreRight: 'la IA sola',
    recipe: ['Prueba donde se va a usar', 'Escribe la regla', 'Pregunta si algo llega ahí'],
    illegal: 'ilegal',
    worldModelTag: 'modelo del mundo',
  },
} as const;

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const pt = (p: { x: number; y: number }) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
/** Text with a dark halo so it reads on the wooden table. */
const halo = { paintOrder: 'stroke' as const, stroke: alpha(C.bg0, 0.85), strokeWidth: 7, strokeLinejoin: 'round' as const };

// ---------------------------------------------------------------------------------------------
// Pieces: upright silhouettes standing on the tilted board, drawn base at (0, 0), up is -y.

const BASE = 'M -26 0 L 26 0 L 22 -12 L -22 -12 Z';
const SHAPES: Record<Kind, { paths: string[]; circles: [number, number, number][] }> = {
  P: { paths: ['M -14 -12 L 14 -12 L 8 -36 L -8 -36 Z'], circles: [[0, -46, 14]] },
  R: {
    paths: ['M -16 -12 L 16 -12 L 14 -52 L -14 -52 Z', 'M -20 -52 L 20 -52 L 20 -70 L 12 -70 L 12 -62 L 4 -62 L 4 -70 L -4 -70 L -4 -62 L -12 -62 L -12 -70 L -20 -70 Z'],
    circles: [],
  },
  B: { paths: ['M -14 -12 L 14 -12 L 6 -48 L -6 -48 Z', 'M 0 -84 C 16 -70 16 -54 0 -48 C -16 -54 -16 -70 0 -84 Z'], circles: [[0, -88, 5]] },
  N: { paths: ['M -18 -12 L 18 -12 L 16 -40 Q 20 -72 -2 -80 L -8 -90 L -12 -76 Q -28 -66 -26 -52 L -10 -50 Q -16 -34 -18 -12 Z'], circles: [] },
  Q: { paths: ['M -16 -12 L 16 -12 L 8 -56 L -8 -56 Z', 'M -18 -56 L 18 -56 L 24 -82 L 12 -66 L 0 -88 L -12 -66 L -24 -82 Z'], circles: [[0, -92, 5]] },
  K: {
    paths: [
      'M -16 -12 L 16 -12 L 8 -58 L -8 -58 Z',
      'M -16 -58 L 16 -58 L 12 -72 L -12 -72 Z',
      'M -3 -72 L 3 -72 L 3 -82 L 10 -82 L 10 -88 L 3 -88 L 3 -96 L -3 -96 L -3 -88 L -10 -88 L -10 -82 L -3 -82 Z',
    ],
    circles: [],
  },
};

const PieceGlyph: React.FC<{ kind: Kind; side: Side; x: number; y: number; s: number; tip?: number; opacity?: number; shadow?: boolean }> = ({
  kind,
  side,
  x,
  y,
  s,
  tip = 0,
  opacity = 1,
  shadow = true,
}) => {
  const fill = side === 'w' ? K.text : K.bg1;
  const stroke = side === 'w' ? alpha(K.bg0, 0.9) : alpha(K.muted, 0.95);
  const shape = SHAPES[kind];
  // a tipping piece rotates about the right edge of its base and slides a little
  const rot = 82 * tip;
  return (
    <g opacity={opacity} transform={`translate(${x} ${y}) scale(${s})`}>
      {shadow && <ellipse cx={8 * tip + 4} cy={2} rx={30 + 40 * tip} ry={9} fill={alpha(K.bg0, 0.35)} />}
      <g transform={`translate(${24 * tip} 0) rotate(${rot} 22 0)`}>
        <path d={BASE} fill={fill} stroke={stroke} strokeWidth={3} strokeLinejoin="round" />
        {shape.paths.map((d, i) => (
          <path key={i} d={d} fill={fill} stroke={stroke} strokeWidth={3} strokeLinejoin="round" />
        ))}
        {shape.circles.map(([cx, cy, r], i) => (
          <circle key={i} cx={cx} cy={cy} r={r} fill={fill} stroke={stroke} strokeWidth={3} />
        ))}
        {/* a soft highlight down the left side */}
        <path d="M -10 -14 L -6 -40" stroke={side === 'w' ? alpha(K.bg0, 0.12) : alpha(K.text, 0.18)} strokeWidth={4} strokeLinecap="round" />
      </g>
    </g>
  );
};

/** Size of a piece relative to the board's local scale. */
const PIECE = 0.78;

/** The pieces from the state: real ones in depth order, then the ghosts (imagined moves) above them. */
const PiecesOnBoard: React.FC<{ pieces: PlacedPiece[]; tipId?: string; tip?: number }> = ({ pieces, tipId, tip = 0 }) => {
  const order = (a: PlacedPiece, b: PlacedPiece) => Number(a.ghost) - Number(b.ghost) || a.v - b.v || a.u - b.u;
  return (
    <g>
      {[...pieces]
        .filter((p) => p.opacity > 0)
        .sort(order)
        .map((p) => {
          const q = project(p.u, p.v, p.h);
          const glyph = <PieceGlyph key={p.id} kind={p.kind} side={p.side} x={q.x} y={q.y} s={q.s * PIECE} opacity={p.opacity} tip={p.id === tipId ? tip : 0} shadow={!p.ghost && p.h < 4} />;
          if (!p.ghost) return glyph;
          // a ghost: a faint accent halo so it reads as imagined, not as a piece in the air
          return (
            <g key={p.id} style={{ filter: `drop-shadow(0 0 10px ${K.accentText})` }}>
              {glyph}
            </g>
          );
        })}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------
// The board on the table.

const Board: React.FC = () => {
  const rim = 0.32;
  const frame = [
    [-rim, -rim],
    [8 + rim, -rim],
    [8 + rim, 8 + rim],
    [-rim, 8 + rim],
  ]
    .map(([u, v]) => pt(project(u, v)))
    .join(' ');
  const front = [project(-rim, 8 + rim), project(8 + rim, 8 + rim), project(8 + rim, 8 + rim, -16), project(-rim, 8 + rim, -16)].map(pt).join(' ');
  const squares: React.ReactNode[] = [];
  for (let r = 0; r < 8; r++)
    for (let f = 0; f < 8; f++) {
      const light = (r + f) % 2 === 0;
      squares.push(<polygon key={`${f}-${r}`} points={squarePoints(f, r)} fill={light ? alpha(K.text, 0.86) : alpha(K.bg1, 0.92)} />);
      squares.push(<polygon key={`w${f}-${r}`} points={squarePoints(f, r)} fill={alpha(K.gold, light ? 0.22 : 0.2)} />);
    }
  return (
    <g>
      {/* contact shadow on the table */}
      <polygon points={frame} fill={alpha(K.bg0, 0.4)} transform="translate(10 18)" style={{ filter: 'blur(10px)' }} />
      <polygon points={front} fill={K.bg0} />
      <polygon points={frame} fill={K.bg1} stroke={alpha(K.bg0, 0.9)} strokeWidth={4} strokeLinejoin="round" />
      <polygon points={frame} fill={alpha(K.gold, 0.12)} />
      {squares}
      <polygon points={[project(0, 0), project(8, 0), project(8, 8), project(0, 8)].map(pt).join(' ')} fill="none" stroke={alpha(K.bg0, 0.7)} strokeWidth={3} />
    </g>
  );
};

/** Warm glow over squares (the path), each lit by `amount(i)`. */
const SquareGlow: React.FC<{ squares: string[]; amount: (i: number) => number; color?: string; strength?: number }> = ({ squares, amount, color = K.gold, strength = 0.5 }) => (
  <g>
    {squares.map((name, i) => {
      const a = clamp01(amount(i));
      if (a <= 0) return null;
      const c = sq(name);
      const f = Math.floor(c.u);
      const r = Math.floor(c.v);
      return (
        <g key={name + i}>
          <polygon points={squarePoints(f, r)} fill={alpha(color, strength * a)} style={{ filter: 'blur(6px)' }} />
          <polygon points={squarePoints(f, r, 0.06)} fill={alpha(color, strength * 0.7 * a)} />
        </g>
      );
    })}
  </g>
);

/** A line over the board plane through board points, drawn up to `draw` (0..1) of its length. */
const BoardLine: React.FC<{ pts: UV[]; draw: number; color: string; width: number; glow?: boolean; dash?: string; opacity?: number }> = ({
  pts,
  draw,
  color,
  width,
  glow,
  dash,
  opacity = 1,
}) => {
  if (draw <= 0 || pts.length < 2) return null;
  // dense samples (projected), cut at `draw` of the board-plane length
  const seg: number[] = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i].u - pts[i - 1].u, pts[i].v - pts[i - 1].v);
    seg.push(d);
    total += d;
  }
  let left = clamp01(draw) * total;
  const out: { x: number; y: number }[] = [project(pts[0].u, pts[0].v)];
  for (let i = 1; i < pts.length && left > 0; i++) {
    const k = Math.min(1, left / seg[i - 1]);
    const n = 8;
    for (let j = 1; j <= n; j++) {
      const kk = (j / n) * k;
      out.push(project(lerp(pts[i - 1].u, pts[i].u, kk), lerp(pts[i - 1].v, pts[i].v, kk)));
    }
    left -= seg[i - 1];
  }
  const d = out.map(pt).join(' ');
  return (
    <g opacity={opacity}>
      {glow && <polyline points={d} fill="none" stroke={alpha(color, 0.55)} strokeWidth={width * 3} strokeLinecap="round" strokeLinejoin="round" style={{ filter: 'blur(9px)' }} />}
      <polyline points={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} />
    </g>
  );
};

/** An arc over the board from a to b (lifted in the middle), with an arrowhead, drawn to `draw`. */
const BoardArrow: React.FC<{ a: UV; b: UV; draw: number; color: string; width?: number; lift?: number; opacity?: number }> = ({
  a,
  b,
  draw,
  color,
  width = 5,
  lift = 26,
  opacity = 1,
}) => {
  const k = clamp01(draw);
  if (k <= 0) return null;
  const n = 18;
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i <= n; i++) {
    const s = (i / n) * k;
    pts.push(project(lerp(a.u, b.u, s), lerp(a.v, b.v, s), lift * 4 * s * (1 - s)));
  }
  const end = pts[pts.length - 1];
  const prev = pts[pts.length - 2];
  const ang = Math.atan2(end.y - prev.y, end.x - prev.x);
  const h = 16;
  const head = [
    end,
    { x: end.x - h * Math.cos(ang - 0.45), y: end.y - h * Math.sin(ang - 0.45) },
    { x: end.x - h * Math.cos(ang + 0.45), y: end.y - h * Math.sin(ang + 0.45) },
  ];
  return (
    <g opacity={opacity}>
      <polyline points={pts.map(pt).join(' ')} fill="none" stroke={alpha(K.bg0, 0.55)} strokeWidth={width + 5} strokeLinecap="round" />
      <polyline points={pts.map(pt).join(' ')} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" />
      {k > 0.85 && <polygon points={head.map(pt).join(' ')} fill={color} stroke={alpha(K.bg0, 0.55)} strokeWidth={2} />}
    </g>
  );
};

/** The calculator's look-ahead: branching arrows from the knight on f3, two levels deep. */
const TREE: { a: string; b: string; level: number }[] = [
  { a: 'f3', b: 'e5', level: 0 },
  { a: 'f3', b: 'g5', level: 0 },
  { a: 'f3', b: 'h4', level: 0 },
  { a: 'e5', b: 'f7', level: 1 },
  { a: 'e5', b: 'd7', level: 1 },
  { a: 'g5', b: 'h7', level: 1 },
  { a: 'g5', b: 'e6', level: 1 },
  { a: 'h4', b: 'g6', level: 1 },
];
const Tree: React.FC<{ draw: number; opacity?: number }> = ({ draw, opacity = 1 }) => (
  <g opacity={opacity}>
    {TREE.map((e, i) => (
      <BoardArrow key={i} a={sq(e.a)} b={sq(e.b)} draw={clamp01((draw - e.level * 0.5) / 0.5)} color={K.accentText} width={e.level === 0 ? 6 : 4} lift={e.level === 0 ? 34 : 22} />
    ))}
  </g>
);

/** The walled-off corner: rose shade and a low wall along its open sides. */
const Corner: React.FC<{ shade: number; wall: number; board?: boolean }> = ({ shade, wall }) => {
  if (shade <= 0 && wall <= 0) return null;
  const area = [project(CORNER.u0, CORNER.v0), project(CORNER.u1, CORNER.v0), project(CORNER.u1, CORNER.v1), project(CORNER.u0, CORNER.v1)].map(pt).join(' ');
  const h = 22 * wall;
  const run: UV[] = [
    { u: CORNER.u0, v: CORNER.v0 },
    { u: CORNER.u0, v: CORNER.v1 },
    { u: CORNER.u1, v: CORNER.v1 },
  ];
  const faces: React.ReactNode[] = [];
  for (let i = 1; i < run.length; i++) {
    const a = run[i - 1];
    const b = run[i];
    const q = [project(a.u, a.v), project(b.u, b.v), project(b.u, b.v, h), project(a.u, a.v, h)].map(pt).join(' ');
    faces.push(<polygon key={i} points={q} fill={alpha(K.muted, 0.95)} stroke={alpha(K.bg0, 0.9)} strokeWidth={2.5} strokeLinejoin="round" />);
    // brick seams
    for (let s = 1; s < 6; s++) {
      const k = s / 6;
      const lo = project(lerp(a.u, b.u, k), lerp(a.v, b.v, k));
      const hi = project(lerp(a.u, b.u, k), lerp(a.v, b.v, k), h);
      faces.push(<line key={`${i}-${s}`} x1={lo.x} y1={lo.y} x2={hi.x} y2={hi.y} stroke={alpha(K.bg0, 0.45)} strokeWidth={2} />);
    }
  }
  return (
    <g>
      <polygon points={area} fill={alpha(K.rose, 0.42 * shade)} />
      <polygon points={area} fill="none" stroke={alpha(K.roseText, 0.8 * shade)} strokeWidth={3} strokeDasharray="10 8" />
      {wall > 0 && faces}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------
// The phone on the fruit bowl (public/kitchen/phone-bowl.png, 900x900; white screen measured).

const PHONE_IMG = { w: 900, h: 900, screen: { x: 298, y: 390, w: 216, h: 425, skew: -7 } };
type Placed = { x: number; y: number; w: number; o: number };
const PHONE_AT = { rest: { x: 1150, y: 100, w: 480 }, push: { x: 1060, y: -60, w: 820 }, side: { x: 1420, y: 20, w: 400 } };

const PhoneScreen: React.FC<{ at: Placed; s: KitchenState }> = ({ at, s }) => {
  if (at.o <= 0) return null;
  const k = at.w / PHONE_IMG.w;
  const sc = PHONE_IMG.screen;
  const fuzz = s.step.fuzz ?? 0;
  const dots = [0, 1, 2].map((i) => 0.35 + 0.65 * Math.max(0, Math.sin(s.clock * 5 - i * 0.9)));
  const thinking = s.mode === 'hook' || (s.mode === 'fuzzy' && fuzz < 1);
  return (
    <g opacity={at.o} transform={`translate(${at.x} ${at.y}) scale(${k}) translate(${sc.x} ${sc.y}) skewX(${sc.skew})`}>
      <rect x={4} y={4} width={sc.w - 8} height={sc.h - 8} rx={22} fill={K.bg1} />
      {/* chat header */}
      <circle cx={34} cy={40} r={14} fill={K.accent} />
      <rect x={56} y={33} width={80} height={12} rx={6} fill={alpha(K.muted, 0.6)} />
      {/* the person's message */}
      <rect x={70} y={78} width={128} height={34} rx={14} fill={K.accent} />
      {/* the chatbot's bubble */}
      {fuzz <= 0 && (
        <g>
          <rect x={16} y={130} width={110} height={52} rx={18} fill={K.card} stroke={alpha(K.accentText, 0.7)} strokeWidth={2} />
          {thinking && dots.map((o, i) => <circle key={i} cx={46 + i * 25} cy={156} r={8} fill={alpha(K.text, o)} />)}
          {/* the chatbot answers with a move: a little diagonal arrow */}
          {!thinking && s.cold.speak > 0 && (
            <g opacity={s.cold.speak}>
              <path d="M 40 170 L 96 140" stroke={K.accentText} strokeWidth={7} strokeLinecap="round" />
              <path d="M 98 139 L 80 138 M 98 139 L 90 154" stroke={K.accentText} strokeWidth={7} strokeLinecap="round" />
            </g>
          )}
        </g>
      )}
      {fuzz > 0 && <FuzzyBoard x={14} y={128} size={186} fuzz={fuzz} clock={s.clock} />}
    </g>
  );
};

/** The chatbot's picture of the board: blurred, half-drawn, pieces drifting and doubling. */
const FuzzyBoard: React.FC<{ x: number; y: number; size: number; fuzz: number; clock: number }> = ({ x, y, size, fuzz, clock }) => {
  const n = 5;
  const c = size / n;
  const cells: React.ReactNode[] = [];
  for (let r = 0; r < n; r++)
    for (let f = 0; f < n; f++) {
      // some squares never got drawn
      if ((r * 7 + f * 3) % 5 === 0) continue;
      const light = (r + f) % 2 === 0;
      cells.push(<rect key={`${f}-${r}`} x={f * c} y={r * c} width={c} height={c} fill={light ? alpha(K.text, 0.5) : alpha(K.muted, 0.25)} />);
    }
  const pieces = [
    { f: 1, r: 0, w: false },
    { f: 3, r: 1, w: false },
    { f: 2, r: 3, w: true },
    { f: 4, r: 4, w: true },
    { f: 0, r: 3, w: true },
  ];
  return (
    <g transform={`translate(${x} ${y})`} opacity={fuzz}>
      <rect x={-6} y={-6} width={size + 12} height={size + 12} rx={16} fill={K.card} stroke={alpha(K.accentText, 0.7)} strokeWidth={2} />
      <g style={{ filter: `blur(${(1.8 * fuzz).toFixed(2)}px)` }}>
        {cells}
        {pieces.map((p, i) => {
          const dx = Math.sin(clock * 1.3 + i * 1.7) * c * 0.45;
          const dy = Math.cos(clock * 1.1 + i * 2.3) * c * 0.35;
          const cx = (p.f + 0.5) * c + dx;
          const cy = (p.r + 0.5) * c + dy;
          return (
            <g key={i}>
              {/* the same piece remembered twice, in two places */}
              <circle cx={cx + c * 0.9} cy={cy - c * 0.5} r={c * 0.28} fill={p.w ? alpha(K.text, 0.35) : alpha(K.bg0, 0.35)} />
              <circle cx={cx} cy={cy} r={c * 0.3} fill={p.w ? K.text : K.bg0} stroke={alpha(K.muted, 0.9)} strokeWidth={2} />
            </g>
          );
        })}
      </g>
    </g>
  );
};

/** Rows 3-4: the chat bubble holding the board the chatbot imagines (below the phone moved aside). */
const BUBBLE = { x: 1110, y: 372, w: 420, h: 452, board: 340, pad: 40, head: 54 };

const ImaginedBubble: React.FC<{ s: KitchenState; phone: Placed; lang: 'en' | 'es' }> = ({ s, phone, lang }) => {
  const o = s.cold.bubble;
  if (o <= 0) return null;
  const b = BUBBLE;
  const c = b.board / 8;
  const bx = b.x + b.pad;
  const by = b.y + b.head;
  const k = phone.w / PHONE_IMG.w;
  // the tail points at the phone's screen
  const tip = { x: phone.x + (PHONE_IMG.screen.x + 30) * k, y: phone.y + (PHONE_IMG.screen.y + PHONE_IMG.screen.h * 0.55) * k };
  const cells: React.ReactNode[] = [];
  for (let r = 0; r < 8; r++)
    for (let f = 0; f < 8; f++) {
      // the real board's palette: cream and olive under the same warm wash
      const light = (r + f) % 2 === 0;
      cells.push(<rect key={`${f}-${r}`} x={bx + f * c} y={by + r * c} width={c} height={c} fill={light ? alpha(K.text, 0.86) : alpha(K.bg1, 0.92)} />);
      cells.push(<rect key={`w${f}-${r}`} x={bx + f * c} y={by + r * c} width={c} height={c} fill={alpha(K.gold, light ? 0.22 : 0.2)} />);
    }
  const glow = s.cold.overlay;
  const pulse = 0.75 + 0.25 * Math.sin(s.clock * 5);
  const pcs = [...s.cold.imagined].filter((q) => q.opacity > 0).sort((a, q) => a.v - q.v || a.u - q.u);
  const lift = 18 * (1 - easeOutCubic(o));
  return (
    <g opacity={clamp01(o * 1.4)} transform={`translate(0 ${lift})`}>
      <path d={`M ${b.x + b.w - 70} ${b.y + 4} L ${tip.x} ${tip.y} L ${b.x + b.w - 4} ${b.y + 70} Z`} fill={K.card} stroke={alpha(K.accentText, 0.7)} strokeWidth={3} strokeLinejoin="round" />
      <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={28} fill={K.card} stroke={alpha(K.accentText, 0.7)} strokeWidth={3} />
      {/* hides the tail's seam */}
      <path d={`M ${b.x + b.w - 66} ${b.y + 6} L ${b.x + b.w - 6} ${b.y + 66}`} stroke={K.card} strokeWidth={6} />
      {/* the chat avatar dot, like the phone's header */}
      <circle cx={b.x + 34} cy={b.y + 28} r={11} fill={K.accent} />
      <rect x={b.x + 54} y={b.y + 22} width={70} height={12} rx={6} fill={alpha(K.muted, 0.6)} />
      <rect x={bx - 4} y={by - 4} width={b.board + 8} height={b.board + 8} rx={6} fill="none" stroke={alpha(K.bg0, 0.9)} strokeWidth={4} />
      {cells}
      {glow > 0 &&
        MISMATCHED.map((name) => {
          const q = sq(name);
          return <rect key={name} x={bx + Math.floor(q.u) * c} y={by + Math.floor(q.v) * c} width={c} height={c} fill={alpha(K.rose, 0.55 * glow * pulse)} />;
        })}
      {pcs.map((q) => (
        <PieceGlyph key={q.id} kind={q.kind} side={q.side} x={bx + q.u * c} y={by + (q.v + 0.4) * c} s={c / 96} shadow={false} opacity={q.opacity} />
      ))}
      <Label x={b.x + b.w / 2} y={by + b.board + 44} text={TXT[lang].worldModelTag} o={s.cold.label} size={34} color={K.accentText} />
    </g>
  );
};

// ---------------------------------------------------------------------------------------------
// The rulebook (public/kitchen/notebook.png, 800x600; ruled lines measured on the left page).

const NOTE_IMG = { w: 800, h: 600, bottom: 555 };
const NOTE_AT = { off: { x: 1960, y: 520, w: 380 }, small: { x: 1215, y: 515, w: 380 }, big: { x: 1035, y: 235, w: 720 } };
/** Baselines (notebook pixels) of the three written lines on the left page, and of line 4 (right page). */
const NOTE_LINES = [
  { x: 112, y: 186 },
  { x: 112, y: 232 },
  { x: 112, y: 278 },
];
const NOTE_LINE4 = [
  { x: 448, y: 162 },
  { x: 448, y: 208 },
];
const NOTE_FONT = 24;
const NOTE_TILT = -2.2;

const Pencil: React.FC<{ x: number; y: number; s?: number; rot?: number; opacity?: number }> = ({ x, y, s = 1, rot = -35, opacity = 1 }) => (
  <g opacity={opacity} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {/* tip at (0, 0), body up and to the right */}
    <path d="M 0 0 L 16 -7 L 16 7 Z" fill={alpha(K.text, 0.92)} stroke={alpha(K.bg0, 0.8)} strokeWidth={2} strokeLinejoin="round" />
    <rect x={16} y={-7} width={70} height={14} fill={K.gold} stroke={alpha(K.bg0, 0.8)} strokeWidth={2} />
    <rect x={86} y={-7} width={14} height={14} rx={3} fill={K.roseText} stroke={alpha(K.bg0, 0.8)} strokeWidth={2} />
    <circle cx={2} cy={0} r={3} fill={K.bg0} />
  </g>
);

/** Handwritten line revealed left to right; returns the pen position. */
const Written: React.FC<{ text: string; x: number; y: number; draw: number; size: number; color?: string; strike?: number }> = ({
  text,
  x,
  y,
  draw,
  size,
  color = K.bg1,
  strike = 0,
}) => {
  if (draw <= 0) return null;
  const w = text.length * size * 0.6;
  const id = `w-${text.replace(/[^a-z]/gi, '')}-${x}-${y}`;
  return (
    <g>
      <clipPath id={id}>
        <rect x={x - 4} y={y - size * 1.2} width={(w + 12) * clamp01(draw)} height={size * 1.6} />
      </clipPath>
      <text x={x} y={y} fontSize={size} fontStyle="italic" fontWeight={600} fill={color} clipPath={`url(#${id})`} style={{ fontFamily }}>
        {text}
      </text>
      {strike > 0 && <line x1={x - 6} y1={y - size * 0.32} x2={x - 6 + (w + 14) * clamp01(strike)} y2={y - size * 0.36} stroke={K.rose} strokeWidth={4} strokeLinecap="round" />}
    </g>
  );
};

const NotebookInk: React.FC<{ at: Placed; lines: number[]; line4: number; strike: number; lang: 'en' | 'es'; pen: boolean }> = ({ at, lines, line4, strike, lang, pen }) => {
  if (at.o <= 0) return null;
  const k = at.w / NOTE_IMG.w;
  const tx = TXT[lang];
  // where the pen is: the end of the line being written
  let penAt: { x: number; y: number } | null = null;
  lines.forEach((d, i) => {
    if (d > 0 && d < 1) penAt = { x: NOTE_LINES[i].x + tx.lines[i].length * NOTE_FONT * 0.58 * d, y: NOTE_LINES[i].y };
  });
  if (line4 > 0 && line4 < 1) {
    const row = line4 < 0.5 ? 0 : 1;
    const d = row === 0 ? line4 * 2 : line4 * 2 - 1;
    penAt = { x: NOTE_LINE4[row].x + 34 * (row === 0 ? 1 : 0) + tx.line4[row].length * NOTE_FONT * 0.58 * d, y: NOTE_LINE4[row].y };
  }
  return (
    <g opacity={at.o} transform={`translate(${at.x} ${at.y}) scale(${k})`}>
      <g transform={`rotate(${NOTE_TILT} 112 186)`}>
        {lines.map((d, i) => (
          <Written key={i} text={tx.lines[i]} x={NOTE_LINES[i].x} y={NOTE_LINES[i].y} draw={d} size={NOTE_FONT} />
        ))}
      </g>
      {line4 > 0 && (
        <g transform={`rotate(${NOTE_TILT} 448 162)`}>
          {/* a crown: the long-game rule */}
          <path
            d={`M ${NOTE_LINE4[0].x} ${NOTE_LINE4[0].y} l 4 -20 l 8 10 l 7 -14 l 7 14 l 8 -10 l 4 20 Z`}
            fill={alpha(K.gold, clamp01(line4 * 4))}
            stroke={alpha(K.bg1, clamp01(line4 * 4))}
            strokeWidth={2}
          />
          <Written text={tx.line4[0]} x={NOTE_LINE4[0].x + 46} y={NOTE_LINE4[0].y} draw={clamp01(line4 * 2)} size={NOTE_FONT} strike={strike} />
          <Written text={tx.line4[1]} x={NOTE_LINE4[1].x} y={NOTE_LINE4[1].y} draw={clamp01(line4 * 2 - 1)} size={NOTE_FONT} strike={clamp01(strike * 1.3 - 0.3)} />
        </g>
      )}
      {pen && penAt && <Pencil x={(penAt as { x: number }).x} y={(penAt as { y: number }).y} s={1.1} />}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------
// The calculator (public/kitchen/robot-calculator.png, the cast's graphite robot).

const ROBOT_AT = { x: 150, y: 500, size: 250 };

// ---------------------------------------------------------------------------------------------
// The test: ghost boards that flicker through quick random games.

const GhostBoard: React.FC<{ x: number; y: number; size: number; board: number; total: number; o: number; tint: string; tick: boolean }> = ({
  x,
  y,
  size,
  board,
  total,
  o,
  tint,
  tick,
}) => {
  const n = 6;
  const c = size / n;
  const game = Math.floor(total / GHOST_GAME);
  const dots = ghostDots(board % 3, game, total % GHOST_GAME);
  const cells: React.ReactNode[] = [];
  for (let r = 0; r < n; r++) for (let f = 0; f < n; f++) if ((r + f) % 2 === 1) cells.push(<rect key={`${f}-${r}`} x={f * c} y={r * c} width={c} height={c} fill={alpha(tint, 0.2)} />);
  return (
    <g opacity={o} transform={`translate(${x} ${y})`}>
      {/* the stack under it */}
      <rect x={14} y={-12} width={size} height={size} rx={8} fill={alpha(K.bg1, 0.35)} stroke={alpha(tint, 0.3)} strokeWidth={2} />
      <rect x={7} y={-6} width={size} height={size} rx={8} fill={alpha(K.bg1, 0.45)} stroke={alpha(tint, 0.4)} strokeWidth={2} />
      <rect x={0} y={0} width={size} height={size} rx={8} fill={alpha(K.bg1, 0.62)} stroke={alpha(tint, 0.8)} strokeWidth={3} />
      {cells}
      {dots.map((d, i) => (
        <circle key={i} cx={(d.c + 0.5) * c} cy={(d.r + 0.5) * c} r={c * 0.3} fill={d.side === 'w' ? alpha(K.text, 0.9) : alpha(K.bg0, 0.85)} stroke={alpha(tint, 0.9)} strokeWidth={2} />
      ))}
      {tick && <Tick x={size - 8} y={size - 8} r={20} />}
    </g>
  );
};

const Tick: React.FC<{ x: number; y: number; r: number; o?: number; rot?: number }> = ({ x, y, r, o = 1, rot = 0 }) => (
  <g opacity={o} transform={`translate(${x} ${y}) rotate(${rot})`}>
    <circle r={r} fill={K.ok} stroke={alpha(K.bg0, 0.8)} strokeWidth={3} />
    <path d={`M ${-r * 0.45} 0 L ${-r * 0.1} ${r * 0.38} L ${r * 0.5} ${-r * 0.38}`} fill="none" stroke={K.bg0} strokeWidth={r * 0.22} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

const Cross: React.FC<{ x: number; y: number; r: number; o?: number }> = ({ x, y, r, o = 1 }) => (
  <g opacity={o} transform={`translate(${x} ${y})`}>
    <circle r={r} fill={K.rose} stroke={alpha(K.bg0, 0.8)} strokeWidth={3} />
    <path d={`M ${-r * 0.4} ${-r * 0.4} L ${r * 0.4} ${r * 0.4} M ${r * 0.4} ${-r * 0.4} L ${-r * 0.4} ${r * 0.4}`} stroke={K.text} strokeWidth={r * 0.22} strokeLinecap="round" />
  </g>
);

const Stamp: React.FC<{ x: number; y: number; pop: number; text: string; tilt: number }> = ({ x, y, pop, text, tilt }) => {
  if (pop <= 0) return null;
  const sc = 1.7 - 0.7 * pop;
  const fs = 46;
  const w = text.length * fs * 0.62 + 160;
  return (
    <g opacity={clamp01(pop * 1.5)} transform={`translate(${x} ${y}) rotate(-7) scale(${sc})`}>
      <rect x={-w / 2} y={-62} width={w} height={124} rx={18} fill={alpha(K.bg0, 0.78)} stroke={K.ok} strokeWidth={8} />
      <rect x={-w / 2 + 12} y={-50} width={w - 24} height={100} rx={12} fill="none" stroke={alpha(K.ok, 0.5)} strokeWidth={3} />
      <Tick x={-w / 2 + 70} y={0} r={34} rot={tilt} />
      <text x={-w / 2 + 122} y={17} fontSize={fs} fontWeight={800} fill={K.ok} style={{ fontFamily, letterSpacing: 2 }}>
        {text}
      </text>
    </g>
  );
};

// ---------------------------------------------------------------------------------------------
// Shelf games, scoreboard and recipe icons.

const TicTacToe: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => {
  const c = s / 3;
  const marks = ['X', 'O', 'X', '', 'X', 'O', 'O', '', 'X'];
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={s} height={s} rx={14} fill={alpha(K.bg1, 0.85)} stroke={alpha(K.muted, 0.7)} strokeWidth={3} />
      {[1, 2].map((i) => (
        <g key={i} stroke={alpha(K.text, 0.8)} strokeWidth={6} strokeLinecap="round">
          <line x1={i * c} y1={16} x2={i * c} y2={s - 16} />
          <line x1={16} y1={i * c} x2={s - 16} y2={i * c} />
        </g>
      ))}
      {marks.map((m, i) => {
        const cx = (i % 3 + 0.5) * c;
        const cy = (Math.floor(i / 3) + 0.5) * c;
        if (m === 'X')
          return <path key={i} d={`M ${cx - c * 0.25} ${cy - c * 0.25} L ${cx + c * 0.25} ${cy + c * 0.25} M ${cx + c * 0.25} ${cy - c * 0.25} L ${cx - c * 0.25} ${cy + c * 0.25}`} stroke={K.accentText} strokeWidth={9} strokeLinecap="round" />;
        if (m === 'O') return <circle key={i} cx={cx} cy={cy} r={c * 0.27} fill="none" stroke={K.gold} strokeWidth={8} />;
        return null;
      })}
    </g>
  );
};

const MiniChess: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => {
  const n = 5;
  const c = s / n;
  const cells: React.ReactNode[] = [];
  for (let r = 0; r < n; r++) for (let f = 0; f < n; f++) cells.push(<rect key={`${f}-${r}`} x={f * c} y={r * c} width={c} height={c} fill={(r + f) % 2 === 0 ? alpha(K.text, 0.82) : alpha(K.bg1, 0.9)} />);
  const pcs: { f: number; r: number; k: Kind; side: Side }[] = [
    { f: 2, r: 0, k: 'K', side: 'b' },
    { f: 1, r: 1, k: 'P', side: 'b' },
    { f: 3, r: 0, k: 'N', side: 'b' },
    { f: 2, r: 4, k: 'K', side: 'w' },
    { f: 3, r: 3, k: 'P', side: 'w' },
    { f: 1, r: 4, k: 'N', side: 'w' },
  ];
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-8} y={-8} width={s + 16} height={s + 16} rx={12} fill={K.bg1} stroke={alpha(K.muted, 0.7)} strokeWidth={3} />
      {cells}
      {pcs.map((p, i) => (
        <PieceGlyph key={i} kind={p.k} side={p.side} x={(p.f + 0.5) * c} y={(p.r + 0.88) * c} s={c / 105} shadow={false} />
      ))}
    </g>
  );
};

/** A small triangular board with stones on its points (a third small game, unnamed). */
const TriBoard: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => {
  const rows = 5;
  const h = (s * Math.sqrt(3)) / 2;
  const P = (r: number, i: number) => ({ x: s / 2 + (i - r / 2) * (s / rows), y: 20 + (r * (h - 20)) / rows });
  const lines: React.ReactNode[] = [];
  const pts: React.ReactNode[] = [];
  for (let r = 0; r <= rows; r++)
    for (let i = 0; i <= r; i++) {
      const p = P(r, i);
      if (r < rows) {
        const a = P(r + 1, i);
        const b = P(r + 1, i + 1);
        lines.push(<line key={`a${r}-${i}`} x1={p.x} y1={p.y} x2={a.x} y2={a.y} />, <line key={`b${r}-${i}`} x1={p.x} y1={p.y} x2={b.x} y2={b.y} />);
      }
      if (i < r) {
        const n = P(r, i + 1);
        lines.push(<line key={`c${r}-${i}`} x1={p.x} y1={p.y} x2={n.x} y2={n.y} />);
      }
      const stone = (r * 5 + i * 3) % 7;
      pts.push(<circle key={`p${r}-${i}`} cx={p.x} cy={p.y} r={stone === 1 ? 13 : stone === 4 ? 13 : 5} fill={stone === 1 ? K.text : stone === 4 ? K.accent : alpha(K.muted, 0.8)} stroke={alpha(K.bg0, 0.7)} strokeWidth={2} />);
    }
  return (
    <g transform={`translate(${x} ${y + (s - h) / 2})`}>
      <polygon points={`${s / 2},-10 ${s + 18},${h + 12} ${-18},${h + 12}`} fill={alpha(K.bg1, 0.85)} stroke={alpha(K.muted, 0.7)} strokeWidth={3} strokeLinejoin="round" />
      <g stroke={alpha(K.text, 0.55)} strokeWidth={3}>
        {lines}
      </g>
      {pts}
    </g>
  );
};

const Label: React.FC<{ x: number; y: number; text: string; o: number; size?: number; anchor?: 'start' | 'middle' | 'end'; color?: string }> = ({
  x,
  y,
  text,
  o,
  size = 30,
  anchor = 'middle',
  color = K.text,
}) =>
  o > 0 ? (
    <text x={x} y={y} fontSize={size} fontWeight={700} fill={color} textAnchor={anchor} opacity={o} style={{ fontFamily, ...halo }}>
      {text}
    </text>
  ) : null;

// ---------------------------------------------------------------------------------------------
// The hand (public/kitchen/hand-reach.png, hand-pinch.png: 1000x500, sleeve at the left edge).

const HAND = {
  reach: { src: 'kitchen/hand-reach.png', tip: { x: 885, y: 290 }, root: { x: 0, y: 240 } },
  pinch: { src: 'kitchen/hand-pinch.png', tip: { x: 900, y: 322 }, root: { x: 0, y: 225 } },
  w: 1000,
  h: 500,
};
/** Where the arm comes from (off the bottom-left of the frame). */
const ARM_FROM = { x: -110, y: 760 };

/** CSS placement of a hand image so its fingertip lands on `p`, the arm pointing from ARM_FROM toward `aim`. */
const handPlacement = (img: typeof HAND.reach, aim: { x: number; y: number }, p: { x: number; y: number }) => {
  const want = Math.atan2(aim.y - ARM_FROM.y, aim.x - ARM_FROM.x);
  const own = Math.atan2(img.tip.y - img.root.y, img.tip.x - img.root.x);
  const k = Math.hypot(aim.x - ARM_FROM.x, aim.y - ARM_FROM.y) / Math.hypot(img.tip.x - img.root.x, img.tip.y - img.root.y);
  return {
    style: {
      position: 'absolute' as const,
      left: p.x - img.tip.x * k,
      top: p.y - img.tip.y * k,
      width: HAND.w * k,
      height: HAND.h * k,
      transformOrigin: `${img.tip.x * k}px ${img.tip.y * k}px`,
      transform: `rotate(${want - own}rad)`,
      filter: 'drop-shadow(0 18px 18px rgba(0,0,0,0.45))',
    },
    dir: { x: Math.cos(want), y: Math.sin(want) },
    k,
  };
};

// ---------------------------------------------------------------------------------------------

const NOTE_MODES_BIG = new Set(['rulebook', 'struck', 'question']);

export const KitchenChess: React.FC<AnimProps & KitchenChessProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const lang: 'en' | 'es' = p.lang === 'es' ? 'es' : 'en';
  const scene = <KitchenScene s={s} p={p} lang={lang} />;
  if (!p.vertical) return <AbsoluteFill style={{ fontFamily }}>{scene}</AbsoluteFill>;
  // Vertical (not rendered for the long video): the landscape picture fitted into the stage.
  const st = STAGE.vertical;
  const k = st.w / 1920;
  return (
    <AbsoluteFill style={{ fontFamily }}>
      <div style={{ position: 'absolute', left: st.side, top: st.top + (st.h - 1080 * k) / 2, width: 1920, height: 1080, transform: `scale(${k})`, transformOrigin: '0 0', overflow: 'hidden', borderRadius: 24 }}>
        {scene}
      </div>
    </AbsoluteFill>
  );
};

const KitchenScene: React.FC<{ s: KitchenState; p: KitchenChessProps; lang: 'en' | 'es' }> = ({ s, p, lang }) => {
  const tx = TXT[lang];
  const st = s.step;
  const g = (k: string) => st[k] ?? 0;
  const mode = s.mode;

  // --- board contents -------------------------------------------------------------------------
  const placedCount = Math.floor(s.hand.placed * POS_START.length);
  const tipKing = mode === 'lose' ? g('tip') : mode === 'title' ? 1 : 0;

  // --- phone, notebook, robot -------------------------------------------------------------------
  const big = NOTE_MODES_BIG.has(mode);
  const phonePush = mode === 'fuzzy' ? g('push') : 0;
  // calculator after rulebook: the phone comes back as the notebook shrinks (s.shrink is 1 otherwise)
  const phoneHidden = big ? (mode === 'rulebook' ? g('notebook') : 1) : mode === 'corner' ? g('twins') : mode === 'calculator' ? 1 - s.shrink : 0;
  const side = s.cold.phoneSide;
  const phone: Placed = {
    x: lerp(lerp(PHONE_AT.rest.x, PHONE_AT.push.x, phonePush), PHONE_AT.side.x, side),
    y: lerp(lerp(PHONE_AT.rest.y, PHONE_AT.push.y, phonePush), PHONE_AT.side.y, side),
    w: lerp(lerp(PHONE_AT.rest.w, PHONE_AT.push.w, phonePush), PHONE_AT.side.w, side),
    o: (1 - phoneHidden) * (mode === 'test' || mode === 'passed' ? 0 : mode === 'paths' ? 0.6 : 1),
  };

  const noteShown: Record<string, number> = {
    handoff: g('notebook'),
    rulebook: 1,
    struck: 1,
    calculator: 1,
    split: 1,
    // the notebook and the robot go into the winner's card: the table copies leave
    scoreboard: 1 - g('cards'),
    question: 1,
    shelf: 1,
    paths: 0.6,
  };
  let note: Placed = { ...NOTE_AT.small, o: noteShown[mode] ?? 0 };
  if (mode === 'handoff') note = { x: lerp(NOTE_AT.off.x, NOTE_AT.small.x, g('notebook')), y: NOTE_AT.small.y, w: NOTE_AT.small.w, o: 1 };
  if (mode === 'rulebook') {
    const k = g('notebook');
    note = { x: lerp(NOTE_AT.small.x, NOTE_AT.big.x, k), y: lerp(NOTE_AT.small.y, NOTE_AT.big.y, k), w: lerp(NOTE_AT.small.w, NOTE_AT.big.w, k), o: clamp01(0.3 + k) };
  }
  if (mode === 'struck' || mode === 'question') note = { ...NOTE_AT.big, o: 1 };
  if (mode === 'calculator' && s.shrink < 1) {
    const k = s.shrink;
    note = { x: lerp(NOTE_AT.big.x, NOTE_AT.small.x, k), y: lerp(NOTE_AT.big.y, NOTE_AT.small.y, k), w: lerp(NOTE_AT.big.w, NOTE_AT.small.w, k), o: 1 };
  }
  // test after handoff: the rulebook leaves the table as the ghost boards come in
  const noteOut = mode === 'test' && !!p.noteOut;
  if (noteOut) note = { x: lerp(NOTE_AT.small.x, NOTE_AT.off.x, s.ghosts.appear), y: NOTE_AT.small.y, w: NOTE_AT.small.w, o: 1 - s.ghosts.appear };
  const lines =
    mode === 'rulebook'
      ? [g('line1'), g('line2'), g('line3')]
      : ['handoff', 'lose', 'title', 'paper', 'hook', 'fuzzy', 'illegal', 'drift', 'named', 'next', 'imagine'].includes(mode) || noteOut
        ? [0, 0, 0]
        : [1, 1, 1];
  const line4 = mode === 'struck' ? s.lin.line4 ?? 0 : 0;
  const strike = mode === 'struck' ? g('strike') : 0;

  const robotShown: Record<string, number> = {
    handoff: g('robot'),
    lose: 1,
    title: 1,
    calculator: g('robot'),
    split: 1,
    scoreboard: 1 - g('cards'),
    question: 1,
    test: 1,
    passed: 1,
    shelf: 1,
    paths: 1,
    corner: 1,
  };
  const robotO = robotShown[mode] ?? 0;
  const robotSlide = mode === 'handoff' || mode === 'calculator' ? 1 - robotO : 0;
  const treeDraw = mode === 'handoff' || mode === 'calculator' ? g('arrows') : mode === 'split' || mode === 'scoreboard' ? 1 : mode === 'question' ? 1 : 0;
  const treeO = mode === 'question' ? 1 - 0.75 * g('pause') : mode === 'split' ? 0.4 + 0.6 * g('right') : mode === 'scoreboard' ? 1 - g('cards') : 1;

  // --- spotlight for split: the AI side, then the calculator side ---------------------------------
  const splitDim = mode === 'split' ? 0.5 * g('left') : 0;

  // --- hand ---------------------------------------------------------------------------------------
  let handEl: React.ReactNode = null;
  let carried: React.ReactNode = null;
  if (mode === 'hook' && s.hand.opacity > 0) {
    const q = sq('d6');
    const top = project(q.u, q.v, 62);
    const img = s.hand.grip ? HAND.pinch : HAND.reach;
    const pl0 = handPlacement(img, top, top);
    const back = 760 * (1 - s.hand.reach) + 520 * s.hand.lift;
    const at = { x: top.x - pl0.dir.x * back, y: top.y - pl0.dir.y * back - 60 * s.hand.lift };
    const pl = handPlacement(img, top, at);
    handEl = <Img src={staticFile(img.src)} style={{ ...pl.style, opacity: s.hand.opacity }} />;
    if (s.hand.carry) {
      const base = project(q.u, q.v);
      const sc = base.s * PIECE;
      carried = <PieceGlyph kind="Q" side="b" x={at.x} y={at.y + 80 * sc} s={sc} shadow={false} opacity={s.hand.opacity} />;
    }
  }
  if (mode === 'imagine' && s.hand.opacity > 0) {
    // the hand comes in and hovers over the piece it is thinking of moving, not touching it yet
    const q = sq(IMAGINE.mine.from);
    const top = project(q.u, q.v, 100 + 8 * Math.sin(s.clock * 2.2));
    const pl0 = handPlacement(HAND.reach, top, top);
    const back = 760 * (1 - s.hand.reach);
    const pl = handPlacement(HAND.reach, top, { x: top.x - pl0.dir.x * back, y: top.y - pl0.dir.y * back });
    handEl = <Img src={staticFile(HAND.reach.src)} style={{ ...pl.style, opacity: s.hand.opacity }} />;
  }
  if (mode === 'recipe-kitchen' && s.hand.opacity > 0) {
    const i = Math.min(POS_START.length - 1, placedCount);
    const target = sq(POS_START[i].sq);
    const prev = sq(POS_START[Math.max(0, i - 1)].sq);
    const frac = s.hand.placed * POS_START.length - placedCount;
    const u = lerp(prev.u, target.u, clamp01(frac * 1.6));
    const v = lerp(prev.v, target.v, clamp01(frac * 1.6));
    const top = project(u, v, 70);
    const aim = project(4, 4, 70);
    const pl = handPlacement(HAND.pinch, aim, top);
    handEl = <Img src={staticFile(HAND.pinch.src)} style={{ ...pl.style, opacity: s.hand.opacity }} />;
    if (s.hand.carry) {
      const pc = POS_START[i];
      const sc = project(u, v).s * PIECE;
      carried = <PieceGlyph kind={pc.kind} side={pc.side} x={top.x} y={top.y + 80 * sc} s={sc} shadow={false} opacity={s.hand.opacity} />;
    }
  }

  // --- glows and lines on the board ----------------------------------------------------------------
  const boardOverlays: React.ReactNode[] = [];
  if (mode === 'lose' || mode === 'title') {
    const k = mode === 'title' ? 1 : g('glow');
    boardOverlays.push(<SquareGlow key="lg" squares={LOSE_PATH} amount={(i) => k * LOSE_PATH.length - i} />);
    boardOverlays.push(<BoardLine key="ll" pts={LOSE_PATH.map(sq)} draw={k} color={K.gold} width={7} glow />);
    const r = mode === 'title' ? 1 : g('rose');
    const c = sq(LOSE_ROSE);
    const pulse = 0.75 + 0.25 * Math.sin(s.clock * 6);
    boardOverlays.push(<polygon key="lr" points={squarePoints(Math.floor(c.u), Math.floor(c.v))} fill={alpha(K.rose, 0.9 * r * pulse)} stroke={alpha(K.roseText, r)} strokeWidth={5} style={{ filter: `drop-shadow(0 0 ${12 * r}px ${K.rose})` }} />);
  }
  if (s.cold.slide > 0) {
    // the bishop's slide through its own pawn, dashed in rose
    const k = s.cold.slide;
    boardOverlays.push(<BoardLine key="ib" pts={ILLEGAL.bishop.path.map(sq)} draw={k} color={K.roseText} width={5} dash="2 11" opacity={0.9} />);
  }
  if (s.cold.overlay > 0) {
    // the imagined board laid on the real one: mismatched squares glow, imagined pieces as ghosts
    const o = s.cold.overlay;
    const pulse = 0.75 + 0.25 * Math.sin(s.clock * 5);
    boardOverlays.push(<SquareGlow key="mm" squares={MISMATCHED} amount={() => o * pulse} color={K.rose} strength={0.75} />);
    IMAGINED.forEach((m) => {
      const q = sq(m.to);
      const at = project(q.u, q.v);
      boardOverlays.push(
        <g key={`im${m.id}`} style={{ filter: `drop-shadow(0 0 8px ${K.accentText})` }}>
          <PieceGlyph kind={m.kind} side={m.side} x={at.x} y={at.y} s={at.s * PIECE} opacity={0.5 * o} shadow={false} />
        </g>,
      );
    });
  }
  if (s.cold.arrow.draw > 0 && s.cold.arrow.opacity > 0) {
    const a = sq(NEXT_MOVE.from);
    const b = sq(NEXT_MOVE.to);
    boardOverlays.push(<BoardArrow key="na" a={a} b={b} draw={s.cold.arrow.draw} color={K.accentText} width={7} lift={40} opacity={s.cold.arrow.opacity} />);
  }
  if (s.cold.land > 0) boardOverlays.push(<SquareGlow key="nl" squares={[NEXT_MOVE.to]} amount={() => s.cold.land} strength={0.6} />);
  if (mode === 'imagine') {
    // the imagined moves' tracks, dashed, at ghost height above the board
    const track = (m: { from: string; to: string }, k: number, key: string) => {
      if (k <= 0) return;
      const a = sq(m.from);
      const b = sq(m.to);
      const pts: { x: number; y: number }[] = [];
      for (let i = 0; i <= 16; i++) {
        const f = (i / 16) * k;
        pts.push(project(lerp(a.u, b.u, f), lerp(a.v, b.v, f), GHOST_HEIGHT + 50 * Math.sin(Math.PI * f)));
      }
      boardOverlays.push(<polyline key={key} points={pts.map(pt).join(' ')} fill="none" stroke={alpha(K.accentText, 0.7)} strokeWidth={4} strokeDasharray="3 10" strokeLinecap="round" />);
    };
    track(IMAGINE.mine, clamp01(((s.lin.mine ?? 0) - 0.25) / 0.75) * (1 - clamp01(((s.lin.reply ?? 0) - 0.75) / 0.25)), 'tm');
    track(IMAGINE.reply, clamp01(((s.lin.reply ?? 0) - 0.25) / 0.75), 'tr');
  }
  if (mode === 'paths') {
    boardOverlays.push(<BoardLine key="sc" pts={SCRIBBLE} draw={g('scribble')} color={K.text} width={7} dash="2 12" glow />);
    const lineDraw = g('line');
    boardOverlays.push(<SquareGlow key="pg" squares={LONG_LINE} amount={(i) => lineDraw * LONG_LINE.length - i} strength={0.42} />);
    boardOverlays.push(<BoardLine key="pl" pts={LONG_LINE.map(sq)} draw={lineDraw} color={K.gold} width={8} glow />);
  }
  if (mode === 'corner') {
    boardOverlays.push(<Corner key="cw" shade={g('wall')} wall={g('wall')} />);
    const b = s.lin.bounce ?? 0;
    WALL_HITS.forEach((h, i) => {
      const k = clamp01(b * WALL_HITS.length - i);
      if (k <= 0) return;
      const going = clamp01(k / 0.6);
      const back = clamp01((k - 0.6) / 0.4);
      boardOverlays.push(<BoardLine key={`wh${i}`} pts={[h.from, h.to]} draw={going} color={alpha(K.text, 0.85)} width={4} dash="3 9" opacity={1 - 0.55 * back} />);
      if (going >= 1) {
        const at = project(h.to.u, h.to.v, 12);
        boardOverlays.push(
          <g key={`bk${i}`} opacity={1 - back}>
            {[0, 1, 2, 3, 4].map((j) => {
              const a = (j / 5) * Math.PI * 2;
              return <line key={j} x1={at.x + Math.cos(a) * 10} y1={at.y + Math.sin(a) * 10} x2={at.x + Math.cos(a) * 22} y2={at.y + Math.sin(a) * 22} stroke={K.text} strokeWidth={3} strokeLinecap="round" />;
            })}
          </g>,
        );
      }
    });
    const gl = g('glow');
    boardOverlays.push(<SquareGlow key="cg" squares={CORNER_GLOW} amount={(i) => gl * CORNER_GLOW.length - i} strength={0.42} />);
    boardOverlays.push(<BoardLine key="cl" pts={CORNER_GLOW.map(sq)} draw={gl} color={K.gold} width={7} glow />);
  }
  if (mode === 'recipe-kitchen') {
    const gl = g('glow');
    boardOverlays.push(<BoardLine key="dl" pts={DECISIVE_PATH.map(sq)} draw={gl} color={K.gold} width={6} glow opacity={0.8} />);
    const pulse = 0.8 + 0.2 * Math.sin(s.clock * 4);
    boardOverlays.push(<SquareGlow key="dg" squares={DECISIVE} amount={() => gl * pulse} strength={0.7} />);
  }

  // --- ghost boards -------------------------------------------------------------------------------
  let ghostsEl: React.ReactNode = null;
  if ((mode === 'test' || mode === 'passed') && s.ghosts.appear > 0) {
    const total = s.ghosts.game * GHOST_GAME + s.ghosts.move;
    const o = s.ghosts.appear;
    const items: React.ReactNode[] = [];
    if (p.pairs) {
      items.push(<Label key="h1" x={1255} y={182} text={tx.real} o={o} size={26} color={K.muted} />);
      items.push(<Label key="h2" x={1505} y={182} text={tx.rulebook} o={o} size={26} color={K.accentText} />);
      for (let r = 0; r < 3; r++) {
        const tot = Math.max(0, total - 2 * r);
        const done = tot >= GHOST_GAME;
        const y = 210 + r * 150;
        items.push(<GhostBoard key={`a${r}`} x={1190} y={y} size={124} board={r} total={tot} o={o} tint={K.muted} tick={false} />);
        items.push(<GhostBoard key={`b${r}`} x={1440} y={y} size={124} board={r} total={tot} o={o} tint={K.accentText} tick={false} />);
        items.push(<Label key={`eq${r}`} x={1380} y={y + 78} text="=" o={o} size={44} color={K.text} />);
        if (done) items.push(<Tick key={`t${r}`} x={1640} y={y + 62} r={24} />);
      }
    } else {
      for (let i = 0; i < 6; i++) {
        const tot = Math.max(0, total - 2 * i);
        const c = i % 3;
        const r = Math.floor(i / 3);
        items.push(<GhostBoard key={i} x={1150 + c * 195} y={190 + r * 200} size={150} board={i} total={tot} o={o} tint={K.accentText} tick={tot >= GHOST_GAME} />);
      }
    }
    // the ticks pile up underneath
    const pile: React.ReactNode[] = [];
    for (let i = 0; i < Math.min(TICKS, s.ghosts.ticks); i++) pile.push(<Tick key={i} x={1170 + (i % 12) * 46} y={p.pairs ? 690 + Math.floor(i / 12) * 46 : 640 + Math.floor(i / 12) * 46} r={17} />);
    ghostsEl = (
      <g>
        {items}
        {pile}
      </g>
    );
  }
  const stampText = mode === 'passed' ? (p.percent ? tx.passed100 : tx.passed) : (p.stamp ?? 'passed100') === 'passed' ? tx.passed : tx.passed100;

  // --- cards (title, paper, shelf, scoreboard, recipe) ---------------------------------------------
  const cards: React.ReactNode[] = [];
  const cardImgs: React.ReactNode[] = [];
  if (mode === 'title') {
    const k = g('title');
    cards.push(
      <g key="title" opacity={k} transform={`translate(960 ${470 - 20 * (1 - k)})`}>
        <text textAnchor="middle" fontSize={96} fontWeight={800} fill={K.text} style={{ fontFamily, ...halo }}>
          {tx.title[0]}
        </text>
        <text y={120} textAnchor="middle" fontSize={96} fontWeight={800} fill={K.roseText} style={{ fontFamily, ...halo }}>
          {tx.title[1]}
        </text>
      </g>,
    );
  }
  if (mode === 'paper') {
    const k = g('chip');
    const w = 900;
    cards.push(
      <g key="chip" opacity={k} transform={`translate(160 ${105 + 20 * (1 - k)})`}>
        <rect width={w} height={110} rx={55} fill={K.card} stroke={K.accentText} strokeWidth={4} />
        <rect x={34} y={30} width={40} height={50} rx={6} fill="none" stroke={K.accentText} strokeWidth={4} />
        <path d="M 44 44 H 64 M 44 56 H 64 M 44 68 H 58" stroke={K.accentText} strokeWidth={3} />
        <text x={100} y={70} fontSize={40} fontWeight={700} fill={K.text} style={{ fontFamily }}>
          {tx.paper}
        </text>
      </g>,
    );
  }
  if (mode === 'shelf') {
    cards.push(
      <g key="shelf">
        <rect x={380} y={650} width={1240} height={26} rx={6} fill={alpha(K.gold, 0.5)} stroke={alpha(K.bg0, 0.9)} strokeWidth={3} />
        <rect x={380} y={676} width={1240} height={14} fill={alpha(K.bg0, 0.6)} />
      </g>,
    );
    const games = [
      (x: number) => <TicTacToe x={x} y={330} s={300} />,
      (x: number) => <MiniChess x={x + 10} y={340} s={280} />,
      (x: number) => <TriBoard x={x} y={330} s={300} />,
    ];
    games.forEach((draw, i) => {
      const k = g(`game${i + 1}`);
      const x = 400 + i * 430;
      cards.push(
        <g key={`g${i}`} opacity={k} transform={`translate(0 ${-30 * (1 - k)})`}>
          {draw(x)}
        </g>,
      );
      const tk = clamp01(g('ticks') * 3 - i);
      if (tk > 0) cards.push(<Tick key={`t${i}`} x={x + 300} y={315} r={34 * (0.6 + 0.4 * tk)} o={tk} />);
    });
  }
  if (mode === 'scoreboard') {
    const k = g('cards');
    const play = g('play');
    const win = g('win');
    const card = (x: number, winner: boolean) => (
      <rect x={x} y={230} width={500} height={330} rx={26} fill={K.card} stroke={winner ? alpha(K.ok, 0.4 + 0.6 * win) : alpha(K.muted, 0.6 - 0.3 * win)} strokeWidth={winner ? 4 + 4 * win : 3} />
    );
    cards.push(
      <g key="score" opacity={k}>
        {card(340, true)}
        {card(1000, false)}
        {/* the balance between them tips to the left as the games are played */}
        <rect x={560} y={610} width={660} height={22} rx={11} fill={alpha(K.muted, 0.3)} />
        <rect x={890 - 300 * play} y={610} width={300 * play} height={22} rx={11} fill={K.ok} />
        <rect x={890} y={610} width={60 * play} height={22} rx={11} fill={K.roseText} />
        <circle cx={890 - 300 * play + 4} cy={621} r={18} fill={K.text} stroke={K.bg0} strokeWidth={3} />
        <Label x={590} y={520} text={tx.scoreLeft} o={1} size={28} />
        <Label x={1250} y={520} text={tx.scoreRight} o={1} size={28} />
        {win > 0 && (
          <g opacity={win} transform={`translate(590 ${215 - 20 * win}) scale(${0.8 + 0.2 * win})`}>
            <path d="M -60 30 L -70 -30 L -30 0 L 0 -45 L 30 0 L 70 -30 L 60 30 Z" fill={K.gold} stroke={K.bg0} strokeWidth={4} strokeLinejoin="round" />
          </g>
        )}
      </g>,
    );
    cardImgs.push(
      <Img key="sn" src={staticFile('kitchen/notebook.png')} style={{ position: 'absolute', left: 365, top: 270, width: 250, opacity: k }} />,
      <Img key="sr" src={staticFile('kitchen/robot-calculator.png')} style={{ position: 'absolute', left: 615, top: 250, width: 200, opacity: k }} />,
      <Img key="sp" src={staticFile('kitchen/phone-bowl.png')} style={{ position: 'absolute', left: 1140, top: 240, width: 230, opacity: k * (1 - 0.45 * win) }} />,
    );
  }
  if (mode === 'recipe' || (mode === 'recipe-kitchen' && p.clear)) {
    const k = mode === 'recipe' ? g('card') : 1 - g('clear');
    const item = (i: number) => (mode === 'recipe' ? g(`item${i + 1}`) : k);
    cards.push(<rect key="rc" x={330} y={180} width={1260} height={560} rx={30} fill={K.card} stroke={alpha(K.accentText, 0.6)} strokeWidth={3} opacity={k} />);
    tx.recipe.forEach((text, i) => {
      const a = item(i);
      const y = 230 + i * 175;
      cards.push(
        <g key={`ri${i}`} opacity={a} transform={`translate(${-24 * (1 - a)} 0)`}>
          <RecipeIcon i={i} x={400} y={y} />
          <text x={620} y={y + 82} fontSize={52} fontWeight={700} fill={K.text} style={{ fontFamily }}>
            {text}
          </text>
        </g>,
      );
    });
  }

  const robotPencil = robotO > 0 && mode !== 'scoreboard' && mode !== 'shelf' && mode !== 'recipe' && mode !== 'title';
  const pencilBob = mode === 'question' ? -26 * g('pause') : Math.sin(s.clock * 6) * (treeDraw > 0 && treeDraw < 1 ? 6 : 1.5);

  return (
    <AbsoluteFill>
      <Img src={staticFile('kitchen/kitchen-table.png')} style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }} />
      {/* the board and everything drawn on it */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
        <Board />
        {boardOverlays}
        <PiecesOnBoard pieces={s.pieces} tipId="bK" tip={tipKing} />
        {treeDraw > 0 && <Tree draw={treeDraw} opacity={treeO * robotO} />}
      </svg>
      {/* illustrated props */}
      {phone.o > 0 && <Img src={staticFile('kitchen/phone-bowl.png')} style={{ position: 'absolute', left: phone.x, top: phone.y, width: phone.w, opacity: phone.o }} />}
      {note.o > 0 && <Img src={staticFile('kitchen/notebook.png')} style={{ position: 'absolute', left: note.x, top: note.y, width: note.w, opacity: note.o }} />}
      {robotO > 0 && (
        <Img
          src={staticFile('kitchen/robot-calculator.png')}
          style={{ position: 'absolute', left: ROBOT_AT.x - 260 * robotSlide, top: ROBOT_AT.y, width: ROBOT_AT.size, opacity: robotO }}
        />
      )}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
        <PhoneScreen at={phone} s={s} />
        <ImaginedBubble s={s} phone={phone} lang={lang} />
        {(s.cold.crosses[0] > 0 || s.cold.crosses[1] > 0) && <IllegalMarks s={s} lang={lang} />}
        <NotebookInk at={note} lines={lines} line4={line4} strike={strike} lang={lang} pen={mode === 'rulebook' || mode === 'struck'} />
        {robotPencil && <Pencil x={ROBOT_AT.x + 262 - 260 * robotSlide} y={ROBOT_AT.y + 205 + pencilBob} s={0.9} rot={-150} opacity={robotO} />}
        {/* fixed names under the rulebook and the calculator */}
        {(['handoff', 'calculator', 'split', 'question'].includes(mode) || noteOut) && (
          <>
            {note.o > 0 && !big && (
              <Label
                x={note.x + note.w / 2}
                y={note.y + NOTE_IMG.bottom * (note.w / NOTE_IMG.w) + lerp(44, 32, s.shrink)}
                size={lerp(34, 30, s.shrink)}
                text={tx.rulebook}
                o={mode === 'handoff' ? g('notebook') : noteOut ? note.o : 1}
                color={K.accentText}
              />
            )}
            {robotO > 0 && <Label x={ROBOT_AT.x + ROBOT_AT.size / 2 - 260 * robotSlide} y={ROBOT_AT.y + ROBOT_AT.size + 52} text={tx.calculator} o={noteOut ? robotO * (1 - s.ghosts.appear) : robotO} color={K.accentText} />}
          </>
        )}
        {mode === 'rulebook' && (
          <>
            {/* without the "world model" label (label: false) the name sits centred, as `calculator` picks it up */}
            <Label
              x={note.x + note.w / 2}
              y={NOTE_AT.big.y + NOTE_IMG.bottom * (NOTE_AT.big.w / NOTE_IMG.w) + 44}
              text={tx.rulebook}
              o={g('notebook')}
              size={34}
              color={K.accentText}
              anchor={p.label === false ? 'middle' : 'end'}
            />
            <Label x={note.x + note.w / 2 + 16} y={NOTE_AT.big.y + NOTE_IMG.bottom * (NOTE_AT.big.w / NOTE_IMG.w) + 44} text={tx.worldModel} o={st.label ?? 0} size={34} anchor="start" />
          </>
        )}
        {mode === 'split' && (
          <g>
            {/* the AI (phone) writes into the rulebook */}
            <path
              d={`M ${PHONE_AT.rest.x + 160} ${PHONE_AT.rest.y + 360} Q ${PHONE_AT.rest.x + 120} ${NOTE_AT.small.y + 40} ${NOTE_AT.small.x + 170} ${NOTE_AT.small.y + 120}`}
              fill="none"
              stroke={K.accentText}
              strokeWidth={6}
              strokeDasharray="4 14"
              strokeDashoffset={-s.clock * 40}
              strokeLinecap="round"
              opacity={g('left')}
            />
          </g>
        )}
        {mode === 'question' && (
          <text
            x={1400}
            y={262 + Math.sin(s.clock * 2.4) * 10}
            fontSize={170}
            fontWeight={800}
            textAnchor="middle"
            fill={K.accentText}
            opacity={g('mark')}
            style={{ fontFamily, ...halo, strokeWidth: 10 }}
          >
            ?
          </text>
        )}
        {mode === 'paths' && g('scribble') > 0 && <Die at={project(SCRIBBLE[0].u - 0.9, SCRIBBLE[0].v + 0.3)} o={g('scribble')} />}
        {mode === 'paths' && g('cross') > 0 && (() => {
          const e = SCRIBBLE[SCRIBBLE.length - 1];
          const q = project(e.u, e.v, 16);
          return <Cross x={q.x} y={q.y} r={22 * (0.6 + 0.4 * g('cross'))} o={g('cross')} />;
        })()}
        {mode === 'corner' && <Twins o={g('twins')} lang={lang} />}
        {splitDim > 0 && <SplitDim amount={splitDim} right={g('right')} />}
        {s.dim > 0 && <rect width={1920} height={1080} fill={alpha(K.bg0, s.dim)} />}
        {ghostsEl}
        {(mode === 'test' || mode === 'passed') && <Stamp x={1420} y={420} pop={s.stamp.pop} text={stampText} tilt={s.stamp.tilt} />}
        {cards}
      </svg>
      {cardImgs}
      {s.sheet.card > 0 && (
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
          <SheetCard s={s} lang={lang} />
        </svg>
      )}
      {/* the hand on top, the piece it carries under its fingers */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
        {carried}
      </svg>
      {handEl}
    </AbsoluteFill>
  );
};

/**
 * Row 2: a red ✕ over the pawn the bishop went through and over the knight back from the dead, the
 * word "illegal" beside each, placed on empty squares so it covers no piece: above the first ✕
 * (b8 and c8 are empty once the bishop has moved), below right of the second (g6, h6 are empty).
 */
const IllegalMarks: React.FC<{ s: KitchenState; lang: 'en' | 'es' }> = ({ s, lang }) => {
  const marks: { at: string; h: number; o: number; label: number; dx: number; dy: number; anchor: 'start' | 'middle' }[] = [
    { at: ILLEGAL.bishop.through, h: 42, o: s.cold.crosses[0], label: s.cold.labels[0], dx: 14, dy: -42, anchor: 'middle' },
    { at: ILLEGAL.knight.sq, h: 46, o: s.cold.crosses[1], label: s.cold.labels[1], dx: 34, dy: 60, anchor: 'start' },
  ];
  return (
    <g>
      {marks.map((m, i) => {
        if (m.o <= 0) return null;
        const q = sq(m.at);
        const p = project(q.u, q.v, m.h);
        // the ✕ pops in, and pops once more when its word arrives
        const pop = (0.6 + 0.4 * easeOutCubic(m.o)) * (1 + 0.28 * Math.sin(Math.PI * clamp01(m.label)) * (m.label < 1 ? 1 : 0));
        return (
          <g key={i} opacity={clamp01(m.o * 1.5)}>
            <Cross x={p.x} y={p.y} r={26 * pop} />
            {m.label > 0 && <Label x={p.x + m.dx} y={p.y + m.dy} text={TXT[lang].illegal} o={clamp01(m.label * 1.5)} size={32} anchor={m.anchor} color={K.roseText} />}
          </g>
        );
      })}
    </g>
  );
};

/**
 * Row 60: the spreadsheet tip as a card over the right of the table. The formula bar first; then
 * the person's real data (blank cell, "n/a", a thousands comma, a pound sign), which breaks the
 * formula (#VALUE!, ✗); then the three tidy rows the AI made up, where it works (✓).
 */
const SheetCard: React.FC<{ s: KitchenState; lang: 'en' | 'es' }> = ({ s, lang }) => {
  const es = lang === 'es';
  const o = s.sheet.card;
  const x0 = 1120;
  const y0 = 150;
  const w = 730;
  const h = 660;
  const colW = 310;
  const rowH = 56;
  const real = ['12.50', 'n/a', '1,200 ', '', '£40'];
  const tidy = ['10', '20', '30'];
  const cell = (x: number, y: number, text: string, k: number, key: string, tone: 'plain' | 'bad' | 'good' = 'plain') => (
    <g key={key} opacity={k}>
      <rect x={x} y={y} width={colW} height={rowH - 8} rx={6} fill={tone === 'bad' ? alpha(K.rose, 0.22) : tone === 'good' ? alpha(K.ok, 0.18) : alpha(K.text, 0.06)} stroke={tone === 'bad' ? K.roseText : tone === 'good' ? K.ok : alpha(K.muted, 0.45)} strokeWidth={2} />
      <text x={x + colW - 18} y={y + rowH / 2 + 6} textAnchor="end" fontSize={30} fontWeight={tone === 'plain' ? 500 : 800} fill={tone === 'bad' ? K.roseText : tone === 'good' ? K.ok : K.text} style={{ fontFamily }}>
        {text}
      </text>
    </g>
  );
  const lx = x0 + 30;
  const rx = x0 + 30 + colW + 50;
  const top = y0 + 190;
  const resultY = top + 5 * rowH + 18;
  const r = s.sheet.real;
  const t = s.sheet.tidy;
  return (
    <g opacity={o} transform={`translate(0 ${24 * (1 - o)})`}>
      <rect x={x0} y={y0} width={w} height={h} rx={22} fill={alpha(K.bg1, 0.96)} stroke={alpha(K.muted, 0.6)} strokeWidth={3} />
      {/* the formula bar */}
      <rect x={x0 + 30} y={y0 + 30} width={w - 60} height={66} rx={10} fill={alpha(K.bg0, 0.8)} stroke={alpha(K.accentText, 0.7)} strokeWidth={2} />
      <text x={x0 + 56} y={y0 + 74} fontSize={30} fontWeight={700} fontStyle="italic" fill={K.muted} style={{ fontFamily }}>
        fx
      </text>
      <text x={x0 + 110} y={y0 + 75} fontSize={34} fontWeight={700} fill={K.text} style={{ fontFamily }}>
        {es ? '=SUMA(B2:B6)' : '=SUM(B2:B6)'}
      </text>
      {/* the person's real data */}
      <g opacity={r}>
        <text x={lx} y={top - 26} fontSize={30} fontWeight={800} fill={K.text} style={{ fontFamily }}>
          {es ? 'tus datos reales' : 'your real data'}
        </text>
        {real.map((v, i) => cell(lx, top + i * rowH, v, clamp01(r * 6 - i * 0.6), `r${i}`))}
        {cell(lx, resultY, '#VALUE!', clamp01(r * 3 - 1.6), 'rres', 'bad')}
        <Cross x={lx - 2} y={resultY + (rowH - 8) / 2} r={22} o={clamp01(r * 3 - 2)} />
      </g>
      {/* the three tidy rows it made up */}
      <g opacity={t}>
        <text x={rx} y={top - 26} fontSize={30} fontWeight={800} fill={K.muted} style={{ fontFamily }}>
          {es ? 'sus 3 filas limpias' : 'its 3 tidy rows'}
        </text>
        {tidy.map((v, i) => cell(rx, top + i * rowH, v, clamp01(t * 5 - i * 0.6), `t${i}`))}
        {cell(rx, resultY, '60', clamp01(t * 3 - 1.6), 'tres', 'good')}
        <Tick x={rx - 2} y={resultY + (rowH - 8) / 2} r={22} o={clamp01(t * 3 - 2)} />
      </g>
    </g>
  );
};

/** Spotlight for `split`: everything darkens except the AI side, then the calculator side opens too. */
const SplitDim: React.FC<{ amount: number; right: number }> = ({ amount, right }) => (
  <g>
    <defs>
      <mask id="kc-split">
        <rect width={1920} height={1080} fill="white" />
        <ellipse cx={1390} cy={470} rx={340} ry={400} fill="black" style={{ filter: 'blur(40px)' }} />
        <ellipse cx={620} cy={530} rx={570} ry={370} fill="black" opacity={right} style={{ filter: 'blur(40px)' }} />
      </mask>
    </defs>
    <rect width={1920} height={1080} fill={alpha(K.bg0, amount)} mask="url(#kc-split)" />
  </g>
);

const Die: React.FC<{ at: { x: number; y: number }; o: number }> = ({ at, o }) => (
  <g opacity={o} transform={`translate(${at.x} ${at.y}) rotate(-12)`}>
    <rect x={-28} y={-28} width={56} height={56} rx={12} fill={K.text} stroke={K.bg0} strokeWidth={3} />
    {[
      [-12, -12],
      [12, 12],
      [0, 0],
      [12, -12],
      [-12, 12],
    ].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r={5} fill={K.bg0} />
    ))}
  </g>
);

/** Corner mode: the rulebook and the real rules side by side, the same moves on both. */
const Twins: React.FC<{ o: number; lang: 'en' | 'es' }> = ({ o, lang }) => {
  if (o <= 0) return null;
  const tx = TXT[lang];
  const size = 250;
  const board = (x: number, y: number, wrong: boolean) => {
    const c = size / 8;
    const cells: React.ReactNode[] = [];
    for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) cells.push(<rect key={`${f}-${r}`} x={f * c} y={r * c} width={c} height={c} fill={(r + f) % 2 === 0 ? alpha(K.text, 0.8) : alpha(K.bg1, 0.92)} />);
    const at = (name: string) => {
      const q = sq(name);
      return `${q.u * c},${q.v * c}`;
    };
    return (
      <g transform={`translate(${x} ${y})`}>
        <rect x={-8} y={-8} width={size + 16} height={size + 16} rx={10} fill={K.bg1} stroke={wrong ? K.accentText : alpha(K.muted, 0.8)} strokeWidth={4} />
        {cells}
        <rect x={CORNER.u0 * c} y={CORNER.v0 * c} width={(CORNER.u1 - CORNER.u0) * c} height={(CORNER.v1 - CORNER.v0) * c} fill={wrong ? alpha(K.rose, 0.55) : 'none'} />
        <path d={`M ${CORNER.u0 * c} 0 V ${CORNER.v1 * c} H ${size}`} fill="none" stroke={K.muted} strokeWidth={6} />
        <polyline points={CORNER_GLOW.map(at).join(' ')} fill="none" stroke={K.gold} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    );
  };
  return (
    <g opacity={o}>
      <Label x={1240} y={285} text={tx.rulebook} o={1} size={28} color={K.accentText} />
      <Label x={1560} y={285} text={tx.realRules} o={1} size={28} color={K.muted} />
      {board(1115, 315, true)}
      {board(1435, 315, false)}
      <Label x={1400} y={460} text="=" o={1} size={60} />
      <Tick x={1400} y={640} r={30} />
    </g>
  );
};

const RecipeIcon: React.FC<{ i: number; x: number; y: number }> = ({ i, x, y }) => {
  const s = 130;
  const c = s / 4;
  const grid = (
    <g>
      <rect width={s} height={s} rx={10} fill={K.bg1} stroke={alpha(K.muted, 0.7)} strokeWidth={3} />
      {[0, 1, 2, 3].flatMap((r) => [0, 1, 2, 3].map((f) => ((r + f) % 2 === 0 ? <rect key={`${f}-${r}`} x={f * c} y={r * c} width={c} height={c} fill={alpha(K.text, 0.7)} /> : null)))}
    </g>
  );
  if (i === 0)
    return (
      <g transform={`translate(${x} ${y})`}>
        {grid}
        <polyline points={`${c * 0.5},${s - c * 0.5} ${c * 1.5},${c * 2.5} ${c * 1.5},${c * 1.5} ${c * 2.5},${c * 1.5} ${c * 3.5},${c * 0.5}`} fill="none" stroke={K.gold} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    );
  if (i === 1)
    return (
      <g transform={`translate(${x} ${y})`}>
        <rect x={0} y={6} width={s} height={s - 12} rx={8} fill={alpha(K.text, 0.92)} stroke={K.accent2} strokeWidth={6} />
        {[0, 1, 2].map((j) => (
          <line key={j} x1={16} y1={38 + j * 30} x2={s - 16} y2={38 + j * 30} stroke={alpha(K.accentText, 0.5)} strokeWidth={2} />
        ))}
        <path d="M 18 66 q 14 -14 28 0 t 28 0 t 28 0" fill="none" stroke={K.bg1} strokeWidth={5} strokeLinecap="round" />
        <Pencil x={98} y={70} s={0.55} />
      </g>
    );
  return (
    <g transform={`translate(${x} ${y})`}>
      {grid}
      <rect x={c * 2} y={0} width={c * 2} height={c * 2} fill={alpha(K.rose, 0.6)} />
      <path d={`M ${c * 2} 0 V ${c * 2} H ${s}`} fill="none" stroke={K.muted} strokeWidth={7} />
      <text x={c * 3} y={c * 1.45} fontSize={44} fontWeight={800} textAnchor="middle" fill={K.text} style={{ fontFamily }}>
        ?
      </text>
    </g>
  );
};
