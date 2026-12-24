// DrawsByLevel: rows 22-24, the share of games between people that end in a draw, by player level.
// See DrawsByLevel.state.ts for the modes and steps. Landscape layout (1920x1080); in a vertical
// frame the landscape picture is fitted into the stage. The rulebook is the kitchen notebook
// (public/kitchen/notebook.png); bars, the inset board, the ✕ and the glow are drawn here.
import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import { STAGE } from '../layout.ts';
import type { AnimProps } from './types.ts';
import { clamp01 } from './steps.ts';
import { BARS, STRONG, WEAK, frameState, type DrawsByLevelProps, type DrawsByLevelState } from './DrawsByLevel.state.ts';

export { frameState };
export type { DrawsByLevelProps };

const TXT = {
  en: {
    title: 'games that end in a draw',
    axis: 'player level',
    weak: 'beginners',
    strong: 'strong players',
    beginners: ['beginners:', 'few draws'],
    top: ['2600-rated players:', '~60% draws'],
    half: 'half of all games',
    blunder: 'blunder',
    lines: ['legal moves', 'what happens next', 'who won'],
    noWinner: ['game ends with', 'no winner → …'],
    rulebook: 'the rulebook',
  },
  es: {
    title: 'partidas que acaban en tablas',
    axis: 'nivel de los jugadores',
    weak: 'principiantes',
    strong: 'jugadores fuertes',
    beginners: ['principiantes:', 'pocas tablas'],
    top: ['jugadores de 2600:', '~60 % tablas'],
    half: 'la mitad de las partidas',
    blunder: 'error grave',
    lines: ['jugadas legales', 'qué pasa después', 'quién ganó'],
    noWinner: ['la partida acaba', 'sin ganador → …'],
    rulebook: 'el reglamento',
  },
} as const;

// --- plot geometry (frame pixels) -----------------------------------------------------------------
const X0 = 190;
const X1 = 1190;
// The axis labels end above the caption band (y >= ~856 in landscape).
const AXIS_Y = 730;
/** Pixels per share of games (1.0 = every game a draw). */
const H = 560;
const SLOT = (X1 - X0) / BARS.length;
const BAR_W = 112;
const barX = (i: number) => X0 + SLOT * (i + 0.5);
const barTop = (share: number) => AXIS_Y - share * H;

// --- inset board (row 22), on the right where the rulebook comes in later --------------------------
const IN = { x: 1360, y: 250, size: 400 };
const SQ = IN.size / 8;
const sqC = (c: number, r: number) => ({ x: IN.x + (c + 0.5) * SQ, y: IN.y + (r + 0.5) * SQ });
type Piece = { c: number; r: number; light: boolean; queen?: boolean; knight?: boolean };
const PIECES: Piece[] = [
  { c: 4, r: 7, light: true },
  { c: 3, r: 7, light: true, queen: true },
  { c: 4, r: 6, light: true },
  { c: 5, r: 6, light: true },
  { c: 6, r: 7, light: true },
  { c: 4, r: 0, light: false },
  { c: 4, r: 1, light: false },
  { c: 3, r: 1, light: false },
  { c: 1, r: 0, light: false, knight: true },
];
/** The quick game: pawn up, knight out, queen out to a square the knight covers (the blunder). */
const MOVES: { from: [number, number]; to: [number, number] }[] = [
  { from: [4, 6], to: [4, 4] },
  { from: [1, 0], to: [2, 2] },
  { from: [3, 7], to: [3, 4] },
];

// --- the rulebook (public/kitchen/notebook.png, 800x600) --------------------------------------------
const NOTE = { x: 1250, y: 330, w: 640 };
const NK = NOTE.w / 800;
/** Left-page baselines (notebook pixels) of the three lines already written (row 15). */
const LEFT_LINES = [
  { x: 112, y: 186 },
  { x: 112, y: 232 },
  { x: 112, y: 278 },
];
/** Right-page baselines of the "no winner" line. */
const RIGHT_LINES = [
  { x: 448, y: 208 },
  { x: 448, y: 254 },
];
const TILT = -2.2;

const Written: React.FC<{ text: string; x: number; y: number; draw: number; size: number; color: string; id: string }> = ({ text, x, y, draw, size, color, id }) => {
  if (draw <= 0) return null;
  const w = text.length * size * 0.6;
  return (
    <g>
      <clipPath id={id}>
        <rect x={x - 4} y={y - size * 1.2} width={(w + 12) * clamp01(draw)} height={size * 1.6} />
      </clipPath>
      <text x={x} y={y} fontSize={size} fontStyle="italic" fontWeight={600} fill={color} clipPath={`url(#${id})`} style={{ fontFamily }}>
        {text}
      </text>
    </g>
  );
};

const Inset: React.FC<{ s: DrawsByLevelState; lang: 'en' | 'es' }> = ({ s, lang }) => {
  const { show, moves, blunder, collapse } = s.inset;
  if (show <= 0) return null;
  const tx = TXT[lang];
  // where each piece stands now
  const at = PIECES.map((p) => {
    let pos = sqC(p.c, p.r);
    MOVES.forEach((m, i) => {
      if (m.from[0] === p.c && m.from[1] === p.r) {
        const a = sqC(...m.from);
        const b = sqC(...m.to);
        pos = { x: a.x + (b.x - a.x) * moves[i], y: a.y + (b.y - a.y) * moves[i] };
      }
    });
    return pos;
  });
  const cx = IN.x + IN.size / 2;
  const cy = IN.y + IN.size / 2;
  // the collapse: the game is over, the board sinks back and dims
  const k = 1 - 0.12 * collapse;
  const q = sqC(...MOVES[2].to);
  const n = sqC(...MOVES[1].to);
  const nOk = moves[1] >= 1;
  return (
    <g opacity={show * (1 - 0.5 * collapse)} transform={`translate(${cx} ${cy}) rotate(${-4 * collapse}) scale(${k}) translate(${-cx} ${-cy})`}>
      <rect x={IN.x - 14} y={IN.y - 14} width={IN.size + 28} height={IN.size + 28} rx={12} fill={alpha(C.gold, 0.16)} stroke={alpha(C.gold, 0.4)} strokeWidth={3} />
      {Array.from({ length: 64 }, (_, i) => {
        const c = i % 8;
        const r = Math.floor(i / 8);
        return <rect key={i} x={IN.x + c * SQ} y={IN.y + r * SQ} width={SQ} height={SQ} fill={(c + r) % 2 === 0 ? alpha(C.gold, 0.26) : C.card} />;
      })}
      {/* move trails */}
      {MOVES.map((m, i) => {
        if (moves[i] <= 0) return null;
        const a = sqC(...m.from);
        const b = sqC(...m.to);
        return (
          <line
            key={i}
            x1={a.x}
            y1={a.y}
            x2={a.x + (b.x - a.x) * moves[i]}
            y2={a.y + (b.y - a.y) * moves[i]}
            stroke={alpha(C.accentText, 0.55)}
            strokeWidth={8}
            strokeLinecap="round"
          />
        );
      })}
      {PIECES.map((p, i) => (
        <g key={i} transform={`translate(${at[i].x} ${at[i].y})`}>
          <circle r={SQ * (p.queen ? 0.36 : 0.3)} fill={p.light ? alpha(C.text, 0.9) : C.bg0} stroke={p.light ? alpha(C.muted, 0.8) : alpha(C.muted, 0.7)} strokeWidth={3} />
          {p.queen && <path d={`M ${-SQ * 0.18} ${SQ * 0.06} l ${SQ * 0.04} ${-SQ * 0.2} l ${SQ * 0.08} ${SQ * 0.1} l ${SQ * 0.06} ${-SQ * 0.14} l ${SQ * 0.06} ${SQ * 0.14} l ${SQ * 0.08} ${-SQ * 0.1} l ${SQ * 0.04} ${SQ * 0.2} Z`} fill={C.gold} stroke={alpha(C.bg0, 0.6)} strokeWidth={2} />}
          {p.knight && <path d={`M ${-SQ * 0.12} ${SQ * 0.16} L ${-SQ * 0.1} ${-SQ * 0.04} L ${SQ * 0.02} ${-SQ * 0.18} L ${SQ * 0.14} ${-SQ * 0.06} L ${SQ * 0.04} ${-SQ * 0.02} L ${SQ * 0.12} ${SQ * 0.16} Z`} fill="none" stroke={alpha(C.muted, 0.9)} strokeWidth={3} strokeLinejoin="round" />}
          {!p.queen && !p.knight && <circle r={SQ * 0.13} fill="none" stroke={p.light ? alpha(C.bg0, 0.35) : alpha(C.muted, 0.45)} strokeWidth={3} />}
        </g>
      ))}
      {/* the blunder: the queen stands where the knight takes it */}
      {blunder > 0 && nOk && (
        <g opacity={blunder}>
          <line x1={n.x} y1={n.y} x2={n.x + (q.x - n.x) * blunder} y2={n.y + (q.y - n.y) * blunder} stroke={C.roseText} strokeWidth={6} strokeDasharray="12 10" strokeLinecap="round" />
          <g transform={`translate(${q.x} ${q.y}) scale(${0.6 + 0.4 * blunder})`} stroke={alpha(C.rose, 0.9)} strokeWidth={8} strokeLinecap="round">
            <line x1={-SQ * 0.58} y1={-SQ * 0.58} x2={-SQ * 0.4} y2={-SQ * 0.4} />
            <line x1={SQ * 0.4} y1={SQ * 0.4} x2={SQ * 0.58} y2={SQ * 0.58} />
            <line x1={SQ * 0.58} y1={-SQ * 0.58} x2={SQ * 0.4} y2={-SQ * 0.4} />
            <line x1={-SQ * 0.4} y1={SQ * 0.4} x2={-SQ * 0.58} y2={SQ * 0.58} />
            <circle r={SQ * 0.46} fill="none" strokeWidth={6} />
            <line x1={-SQ * 0.3} y1={-SQ * 0.3} x2={SQ * 0.3} y2={SQ * 0.3} strokeWidth={6} />
            <line x1={SQ * 0.3} y1={-SQ * 0.3} x2={-SQ * 0.3} y2={SQ * 0.3} strokeWidth={6} />
          </g>
          <text x={cx} y={IN.y + IN.size + 70} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.roseText}>
            {tx.blunder}
          </text>
        </g>
      )}
    </g>
  );
};

const Notebook: React.FC<{ s: DrawsByLevelState; lang: 'en' | 'es' }> = ({ s, lang }) => {
  const r = s.rule;
  if (r.notebook <= 0) return null;
  const tx = TXT[lang];
  const slide = (1 - r.notebook) * 120;
  const lineW = Math.max(...tx.noWinner.map((l) => l.length)) * 30 * 0.6;
  return (
    <g opacity={r.notebook} transform={`translate(${NOTE.x + slide} ${NOTE.y}) scale(${NK})`}>
      <g transform={`rotate(${TILT} 112 186)`}>
        {tx.lines.map((l, i) => (
          <Written key={i} id={`dbl-l${i}`} text={l} x={LEFT_LINES[i].x} y={LEFT_LINES[i].y} draw={1} size={24} color={alpha(C.bg1, 0.55)} />
        ))}
      </g>
      <g transform={`rotate(${TILT} 448 208)`}>
        {/* the gold marker that lights the line */}
        {r.light > 0 && (
          <rect x={RIGHT_LINES[0].x - 12} y={RIGHT_LINES[0].y - 36} width={(lineW + 24) * r.light} height={RIGHT_LINES[1].y - RIGHT_LINES[0].y + 50} rx={8} fill={alpha(C.gold, 0.55)} />
        )}
        {tx.noWinner.map((l, i) => (
          <Written key={i} id={`dbl-r${i}`} text={l} x={RIGHT_LINES[i].x} y={RIGHT_LINES[i].y} draw={clamp01(r.write * 2 - i)} size={30} color={C.bg1} />
        ))}
      </g>
    </g>
  );
};

/** The glow box over the strong-players end. */
const GLOW = { x0: barX(STRONG[0]) - SLOT / 2 + 6, x1: barX(STRONG[1]) + SLOT / 2 - 6, y: barTop(BARS[4].share) - 16 };

const Plot: React.FC<{ s: DrawsByLevelState; lang: 'en' | 'es' }> = ({ s, lang }) => {
  const tx = TXT[lang];
  const r = s.rule;
  const dimmed = (i: number) => ((WEAK as readonly number[]).includes(i) ? 1 - 0.6 * r.dim : 1);
  // the glow over the strong-players end, joined to the rulebook line
  const { x0: gx0, x1: gx1, y: gy } = GLOW;
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, fontFamily }}>
      <text x={X0 - 20} y={120} textAnchor="start" fontSize={54} fontWeight={800} fill={C.text} opacity={s.frame}>
        {tx.title}
      </text>
      {/* glow behind the strong bars (row 24) */}
      {r.light > 0 && (
        <rect x={gx0} y={gy + (AXIS_Y - gy) * (1 - r.light)} width={gx1 - gx0} height={(AXIS_Y - gy) * r.light} rx={18} fill={alpha(C.gold, 0.13)} stroke={alpha(C.gold, 0.75)} strokeWidth={4} />
      )}
      {/* half of all games */}
      {s.half > 0 && (
        <g opacity={s.half}>
          <line x1={X0} y1={barTop(0.5)} x2={X0 + (X1 - X0) * s.half} y2={barTop(0.5)} stroke={alpha(C.muted, 0.7)} strokeWidth={3} strokeDasharray="14 12" />
          <text x={X0 + 8} y={barTop(0.5) - 16} fontSize={30} fontWeight={600} fill={C.muted}>
            {tx.half}
          </text>
        </g>
      )}
      {/* bars */}
      {s.bars.map((b, i) => {
        if (b.grow <= 0) return null;
        const h = b.share * H * b.grow;
        const top = i === 4;
        const fill = top ? C.accent : i === 0 ? alpha(C.accentText, 0.55) : alpha(C.accentText, 0.35 + 0.08 * i);
        return (
          <g key={b.id} opacity={dimmed(i)}>
            <rect x={barX(i) - BAR_W / 2} y={AXIS_Y - h} width={BAR_W} height={h} rx={10} fill={fill} stroke={top ? C.accentText : 'none'} strokeWidth={3} />
          </g>
        );
      })}
      {/* bar labels: only the top one has a number */}
      <g opacity={s.label.beginners * dimmed(0)}>
        <text x={barX(0)} y={barTop(BARS[0].share) - 70} textAnchor="middle" fontSize={40} fontWeight={700} fill={C.text}>
          {tx.beginners[0]}
        </text>
        <text x={barX(0)} y={barTop(BARS[0].share) - 22} textAnchor="middle" fontSize={40} fontWeight={800} fill={C.accentText}>
          {tx.beginners[1]}
        </text>
      </g>
      <g opacity={s.label.top}>
        <text x={barX(4) + BAR_W / 2} y={barTop(BARS[4].share) - 74} textAnchor="end" fontSize={40} fontWeight={700} fill={C.text}>
          {tx.top[0]}
        </text>
        <text x={barX(4) + BAR_W / 2} y={barTop(BARS[4].share) - 22} textAnchor="end" fontSize={48} fontWeight={800} fill={C.accentText} style={{ fontVariantNumeric: 'tabular-nums' }}>
          {tx.top[1]}
        </text>
      </g>
      {/* axis: player level, weakest to strongest */}
      <g opacity={s.frame}>
        <line x1={X0 - 20} y1={AXIS_Y} x2={X0 - 20 + (X1 - X0 + 50) * s.frame} y2={AXIS_Y} stroke={alpha(C.text, 0.7)} strokeWidth={4} />
        <path d={`M ${X1 + 30} ${AXIS_Y - 12} L ${X1 + 48} ${AXIS_Y} L ${X1 + 30} ${AXIS_Y + 12}`} fill="none" stroke={alpha(C.text, 0.7)} strokeWidth={4} strokeLinejoin="round" opacity={s.frame >= 0.99 ? 1 : 0} />
        <text x={X0} y={AXIS_Y + 50} fontSize={32} fontWeight={600} fill={C.muted}>
          {tx.weak}
        </text>
        <text x={X1} y={AXIS_Y + 50} textAnchor="end" fontSize={32} fontWeight={600} fill={C.muted}>
          {tx.strong}
        </text>
        {/* on the same row as the two ends, well clear of the caption box below */}
        <text x={(X0 + X1) / 2} y={AXIS_Y + 50} textAnchor="middle" fontSize={34} fontWeight={700} fill={C.text}>
          {tx.axis} →
        </text>
      </g>
      <Inset s={s} lang={lang} />
    </svg>
  );
};

/** The notebook image and its ink, above the plot. */
const Rulebook: React.FC<{ s: DrawsByLevelState; lang: 'en' | 'es' }> = ({ s, lang }) => {
  const r = s.rule;
  if (r.notebook <= 0) return null;
  const slide = (1 - r.notebook) * 120;
  // from the top of the gold marker, up over the notebook, down to the glow's top-right corner
  const link = { x0: NOTE.x + (RIGHT_LINES[0].x + 130) * NK, y0: NOTE.y + (RIGHT_LINES[0].y - 44) * NK, x1: GLOW.x1 - 30, y1: GLOW.y };
  return (
    <>
      <Img src={staticFile('kitchen/notebook.png')} style={{ position: 'absolute', left: NOTE.x + slide, top: NOTE.y, width: NOTE.w, opacity: r.notebook }} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, fontFamily }}>
        <Notebook s={s} lang={lang} />
        {/* the link from the lit line to the strong end */}
        {r.link > 0 && (
          <path
            d={`M ${link.x0} ${link.y0} C ${link.x0 - 40} ${link.y0 - 190}, ${link.x1 + 60} ${link.y1 - 190}, ${link.x1} ${link.y1}`}
            fill="none"
            stroke={C.gold}
            strokeWidth={6}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={`${r.link} 1`}
          />
        )}
        <text x={NOTE.x + slide + NOTE.w / 2} y={NOTE.y + 600 * NK + 10} textAnchor="middle" fontSize={34} fontWeight={700} fill={C.accentText} opacity={r.notebook}>
          {TXT[lang].rulebook}
        </text>
      </svg>
    </>
  );
};

const Picture: React.FC<{ s: DrawsByLevelState; lang: 'en' | 'es' }> = ({ s, lang }) => (
  <>
    <Plot s={s} lang={lang} />
    <Rulebook s={s} lang={lang} />
  </>
);

/** Rows 22-24: draws rise with player level; the "no winner" rule lights only the strong end. */
export const DrawsByLevel: React.FC<AnimProps & DrawsByLevelProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const lang = p.lang === 'es' ? 'es' : 'en';
  if (!p.vertical) return <Picture s={s} lang={lang} />;
  const st = STAGE.vertical;
  const k = st.w / 1920;
  return (
    <div style={{ position: 'absolute', left: st.side, top: st.top + (st.h - 1080 * k) / 2, width: 1920, height: 1080, transform: `scale(${k})`, transformOrigin: '0 0' }}>
      <Picture s={s} lang={lang} />
    </div>
  );
};
