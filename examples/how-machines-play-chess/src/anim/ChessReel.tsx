// ChessReel: the whole reel as one continuous picture on the kitchen table of the long video
// ("It Passed Every Test. It Still Lost."): same table, same board and pieces, same phone on the
// fruit bowl, same hand and sleeve, same calculator robot. Laid out for the vertical frame
// (1080x1920; everything inside x 72-1008, y 280-1280). See ChessReel.state.ts for the modes.
// Illustrated layers (public/kitchen, public/reel) carry the things; the board, pieces, trees,
// crosses, counters, grids and tallies are drawn here so they can move with the narration.
// What the video names that is real is shown as the real image (public/real, credits in
// CREDITS.md and on screen): Kasparov, Deep Blue, AlphaZero's Elo chart, DeepMind's paper.
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import type { AnimProps } from './types.ts';
import { clamp01, easeOutCubic } from './steps.ts';
import { POSES, frameState, type ChessReelProps, type ChessReelState, type PlacedPiece } from './ChessReel.state.ts';
import { GAMES, ILLEGAL, LEGAL, TALLY, TREE, fanTree, project, rng, sq, squarePoints, type Kind, type Side, type UV } from './chessGeo.ts';

export { frameState };
export type { ChessReelProps };

const K = C;
const W = 1080;
const H = 1920;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const pt = (p: { x: number; y: number }) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
/** Text with a dark halo so it reads on the wooden table. */
const halo = { paintOrder: 'stroke' as const, stroke: alpha(C.bg0, 0.85), strokeWidth: 8, strokeLinejoin: 'round' as const };

const TXT = {
  deepBlue: '1997 · Deep Blue',
  positions: ['200 million positions', 'a second'],
  alphaZero: '2017 · AlphaZero',
  games: 'games against itself',
  hours: '≈4 hours',
  stockfish: 'Stockfish',
  rules: ['legal moves', 'what happens next', 'who won'],
  arxiv: 'arXiv 2510.04542',
  tally: ['tic-tac-toe', '30 games'],
  big: '5–6',
};

// ---------------------------------------------------------------------------------------------
// Pieces and board (ported from the long video's KitchenChess.tsx).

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

const PieceGlyph: React.FC<{ kind: Kind; side: Side; x: number; y: number; s: number; opacity?: number; shadow?: boolean }> = ({ kind, side, x, y, s, opacity = 1, shadow = true }) => {
  const fill = side === 'w' ? K.text : K.bg1;
  const stroke = side === 'w' ? alpha(K.bg0, 0.9) : alpha(K.muted, 0.95);
  const shape = SHAPES[kind];
  return (
    <g opacity={opacity} transform={`translate(${x} ${y}) scale(${s})`}>
      {shadow && <ellipse cx={4} cy={2} rx={30} ry={9} fill={alpha(K.bg0, 0.35)} />}
      <path d={BASE} fill={fill} stroke={stroke} strokeWidth={3} strokeLinejoin="round" />
      {shape.paths.map((d, i) => (
        <path key={i} d={d} fill={fill} stroke={stroke} strokeWidth={3} strokeLinejoin="round" />
      ))}
      {shape.circles.map(([cx, cy, r], i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill={fill} stroke={stroke} strokeWidth={3} />
      ))}
      <path d="M -10 -14 L -6 -40" stroke={side === 'w' ? alpha(K.bg0, 0.12) : alpha(K.text, 0.18)} strokeWidth={4} strokeLinecap="round" />
    </g>
  );
};

const PIECE = 0.78;

// ---------------------------------------------------------------------------------------------
// Real images (public/real; sources and licences in CREDITS.md).

const REAL = {
  kasparov: { src: 'real/kasparov.jpg', name: 'Garry Kasparov', credit: ['Photo: David Monniaux', 'CC BY-SA 3.0'] },
  deepBlue: { src: 'real/deep-blue.jpg', credit: 'Photo: James the photographer, CC BY 2.0' },
  /** Fig. 1 (chess) of Silver et al. 2017, 725x419. Axes measured on the image: x = 0 at px 156, 700k steps at 674; Stockfish's line at y 134; x axis at y 312. */
  chart: { src: 'real/alphazero-chess-curve.png', w: 725, h: 419, x0: 156, x700: 674, stockY: 134, axisY: 312, credit: 'Silver et al., 2017 · arXiv 1712.01815' },
  /** First page of Lehrach et al. 2025 (arXiv 2510.04542), rendered at 2550x3300; boxes in 1275-px page units. */
  paper: {
    src: 'real/cwm-p1-01.png',
    w: 1275,
    /** Title block down to the e-mails (above "ABSTRACT"); then whole abstract lines 1-13 (text x 300-975, lines every 23 px from 561), with margin. */
    top: { x: 215, y: 140, w: 845, h: 350 },
    zoom: { x: 286, y: 557, w: 703, h: 299 },
    /** "frequent illegal moves" in the abstract (from the PDF's word boxes). */
    phrase: { x: 781, y: 626, w: 198, h: 27 },
  },
};
const CREAM = '#fbf3df';

/** The real chat (own capture, duck.ai, Nov 2026): crop 1400x864; boxes in capture pixels. */
const CHAT = {
  src: 'real/chatbot-illegal-move.png',
  w: 1400,
  h: 864,
  bg: '#131313',
  credit: 'real chat, Mistral Small 4 (duck.ai), Nov 2026',
  /** View at rest (from the "Mistral Small 4" header down) and zoomed onto the last lines. */
  rest: { x: 0, y: 190, w: 760 },
  /** Whole lines only: from the boundary above rank 3 down, with margin either side of "Your move as White: 29. Rxe4+". */
  zoom: { x: 10, y: 578, w: 430 },
  /** "Kd7" in "My move as Black: Kd7". */
  kd7: { x: 262, y: 803, w: 52, h: 34 },
  /** The ASCII board it drew (ranks 8-1 and the file letters), and its "p" on b7. */
  ascii: { x: 55, y: 418, w: 365, h: 287 },
  b7: { x: 168, y: 469 },
};
/** The real position after 29. Rxe4+ (800x800 diagram, a8 square from 30,30, squares 92.5 px). */
const TRUE_BOARD = { src: 'real/real-position.png', w: 800, b7: { x: 169, y: 169 }, sq: 92.5 };
const TXT_REAL = { think: 'what it thinks', truth: 'the real board' };
const INK = '#2a1d14';

/** A framed photo on the table: cream border, rounded corners, a soft shadow. */
const PhotoCard: React.FC<{ src: string; x: number; y: number; w: number; h: number; o: number; rot?: number; scale?: number; pos?: string; border?: number }> = ({
  src,
  x,
  y,
  w,
  h,
  o,
  rot = 0,
  scale = 1,
  pos = '50% 50%',
  border = 8,
}) =>
  o > 0 ? (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        opacity: clamp01(o),
        transform: `rotate(${rot}deg) scale(${scale})`,
        background: CREAM,
        borderRadius: 14,
        padding: border,
        boxSizing: 'border-box',
        boxShadow: '0 14px 28px rgba(0,0,0,0.45)',
      }}
    >
      <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, borderRadius: 8, display: 'block' }} />
    </div>
  ) : null;

/** Row 1: Kasparov's photo, a small polaroid next to the board (between the cross and the bowl). */
const KasparovCard: React.FC<{ k: number }> = ({ k }) => {
  if (k <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: 462,
        top: 286,
        width: 228,
        opacity: clamp01(k * 1.6),
        transform: `rotate(${3 - 3 * (1 - k)}deg) scale(${0.6 + 0.4 * k})`,
        transformOrigin: '50% 60%',
        background: CREAM,
        borderRadius: 14,
        padding: 9,
        boxSizing: 'border-box',
        boxShadow: '0 14px 28px rgba(0,0,0,0.5)',
        textAlign: 'center',
        fontFamily,
        color: INK,
      }}
    >
      <Img src={staticFile(REAL.kasparov.src)} style={{ width: '100%', height: 176, objectFit: 'cover', objectPosition: '38% 30%', borderRadius: 8, display: 'block' }} />
      <div style={{ fontSize: 25, fontWeight: 800, marginTop: 7, lineHeight: 1.1 }}>{REAL.kasparov.name}</div>
      <div style={{ fontSize: 12, fontWeight: 600, marginTop: 4, opacity: 0.75, lineHeight: 1.15 }}>
        {REAL.kasparov.credit[0]}
        <br />
        {REAL.kasparov.credit[1]}
      </div>
    </div>
  );
};

/** Row 5: the paper's Elo chart as a clipping, with the "≈4 hours" marker and Stockfish's line lit. */
const CHART_AT = { x: 131, y: 744, w: 818, pad: 14 };
const chartScale = () => (CHART_AT.w - 2 * CHART_AT.pad) / REAL.chart.w;
/** Frame pixels of a point given in chart-image pixels. */
const chartPt = (x: number, y: number) => ({ x: CHART_AT.x + CHART_AT.pad + x * chartScale(), y: CHART_AT.y + CHART_AT.pad + y * chartScale() });
/** 300k steps (≈4 hours, as the paper says), where AlphaZero's line reaches Stockfish's. */
const HOURS_X = REAL.chart.x0 + (300 / 700) * (REAL.chart.x700 - REAL.chart.x0);

const ChartCard: React.FC<{ k: number; hours: number; stockLine: number; clock: number }> = ({ k, hours, stockLine, clock }) => {
  if (k <= 0) return null;
  const c = REAL.chart;
  const iw = CHART_AT.w - 2 * CHART_AT.pad;
  const ih = c.h * chartScale();
  return (
    <div
      style={{
        position: 'absolute',
        left: CHART_AT.x,
        top: CHART_AT.y + 60 * (1 - k),
        width: CHART_AT.w,
        opacity: clamp01(k * 1.4),
        transform: `rotate(${-1.2 * k}deg)`,
        background: '#ffffff',
        borderRadius: 12,
        padding: CHART_AT.pad,
        paddingBottom: 8,
        boxSizing: 'border-box',
        boxShadow: '0 16px 32px rgba(0,0,0,0.5)',
        fontFamily,
      }}
    >
      <div style={{ position: 'relative', width: iw, height: ih }}>
        <Img src={staticFile(c.src)} style={{ width: iw, height: ih, display: 'block' }} />
        <svg width={iw} height={ih} viewBox={`0 0 ${c.w} ${c.h}`} style={{ position: 'absolute', left: 0, top: 0 }}>
          {stockLine > 0 && <line x1={c.x0 + 2} x2={c.x700} y1={c.stockY + 1} y2={c.stockY + 1} stroke="#3fae5a" strokeWidth={9} strokeLinecap="round" opacity={0.45 * stockLine * (0.75 + 0.25 * Math.sin(clock * 9))} />}
          {hours > 0 && (
            <g opacity={clamp01(hours)}>
              <line x1={HOURS_X} x2={HOURS_X} y1={c.stockY} y2={c.stockY + (c.axisY - c.stockY) * easeOutCubic(hours)} stroke={K.rose} strokeWidth={3.5} strokeDasharray="7 7" />
              <circle cx={HOURS_X} cy={c.stockY + 1} r={9 * (0.5 + 0.5 * easeOutCubic(hours))} fill={K.rose} stroke="#ffffff" strokeWidth={3} />
              <text x={HOURS_X + 14} y={c.stockY + 54} fontSize={29} fontWeight={800} fill={K.rose} style={{ fontFamily, paintOrder: 'stroke', stroke: '#ffffff', strokeWidth: 6, strokeLinejoin: 'round' }}>
                {TXT.hours}
              </text>
            </g>
          )}
        </svg>
      </div>
      <div style={{ fontSize: 19, fontWeight: 600, color: '#555', textAlign: 'right', marginTop: 4 }}>{c.credit}</div>
    </div>
  );
};

/** Row 2: the real chat on a phone screen; zoom onto its illegal "Kd7" and stamp it. */
const PHONE_AT = { x: 230, y: 330, w: 620, h: 700, bezel: 18 };
const ChatPhone: React.FC<{ k: number; zoom: number; stamp: number; clock: number }> = ({ k, zoom, stamp, clock }) => {
  if (k <= 0) return null;
  const sw = PHONE_AT.w - 2 * PHONE_AT.bezel;
  const sh = PHONE_AT.h - 2 * PHONE_AT.bezel;
  const vx = lerp(CHAT.rest.x, CHAT.zoom.x, zoom);
  const vy = lerp(CHAT.rest.y, CHAT.zoom.y, zoom);
  const sc = sw / lerp(CHAT.rest.w, CHAT.zoom.w, zoom);
  const sx = PHONE_AT.x + PHONE_AT.bezel;
  const sy = PHONE_AT.y + PHONE_AT.bezel;
  const kd = CHAT.kd7;
  const kx = sx + (kd.x + kd.w / 2 - vx) * sc;
  const ky = sy + (kd.y + kd.h / 2 - vy) * sc;
  const slide = 1 - k;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, opacity: clamp01(k * 1.5), transform: `translateY(${120 * slide}px)` }}>
      <div
        style={{
          position: 'absolute',
          left: PHONE_AT.x,
          top: PHONE_AT.y,
          width: PHONE_AT.w,
          height: PHONE_AT.h,
          borderRadius: 64,
          background: '#0b0b0d',
          border: '4px solid #3a3a40',
          boxSizing: 'border-box',
          boxShadow: '0 22px 44px rgba(0,0,0,0.55)',
        }}
      />
      <div style={{ position: 'absolute', left: sx, top: sy, width: sw, height: sh, overflow: 'hidden', borderRadius: 48, background: CHAT.bg }}>
        <Img src={staticFile(CHAT.src)} style={{ position: 'absolute', left: -vx * sc, top: -vy * sc, width: CHAT.w * sc, height: CHAT.h * sc, maxWidth: 'none' }} />
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 18, textAlign: 'center', fontFamily, fontSize: 19, fontWeight: 600, color: alpha(K.text, 0.7) }}>{CHAT.credit}</div>
      </div>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0 }}>
        {zoom > 0.6 && <rect x={kx - (kd.w / 2 + 6) * sc} y={ky + (kd.h / 2 - 2) * sc} width={(kd.w + 12) * sc * clamp01((zoom - 0.6) / 0.4)} height={6} rx={3} fill={K.rose} />}
        {/* stamped just right of "Kd7", so the move itself stays readable */}
        {stamp > 0 && <Cross x={kx + (kd.w / 2) * sc + 84} y={ky + 20} r={50 * (1.5 - 0.5 * easeOutCubic(stamp)) * (1 + 0.04 * Math.sin(clock * 8))} o={clamp01(stamp * 2)} />}
      </svg>
    </div>
  );
};

/** Row 8: the board it drew in the chat ("what it thinks") beside the real position, with a thought trail from the phone. */
const THINK_AT = { x: 76, y: 344, w: 440, pad: 16 };
const TRUTH_AT = { x: 564, y: 300, w: 440, pad: 8 };
const Compare: React.FC<{ s: ChessReelState; phone: { x: number; y: number; w: number } }> = ({ s, phone }) => {
  const r = s.real;
  if (r.think <= 0 && r.truth <= 0) return null;
  const a = CHAT.ascii;
  const ti = THINK_AT.w - 2 * THINK_AT.pad;
  const tsc = ti / a.w;
  const th = a.h * tsc + 2 * THINK_AT.pad;
  const bi = TRUTH_AT.w - 2 * TRUTH_AT.pad;
  const bsc = bi / TRUE_BOARD.w;
  const crossAt = { x: THINK_AT.x + THINK_AT.pad + (CHAT.b7.x - a.x) * tsc, y: THINK_AT.y + THINK_AT.pad + (CHAT.b7.y - a.y) * tsc };
  const ringAt = { x: TRUTH_AT.x + TRUTH_AT.pad + TRUE_BOARD.b7.x * bsc, y: TRUTH_AT.y + TRUTH_AT.pad + TRUE_BOARD.b7.y * bsc };
  const labelY = 800;
  // the trail rises from where the phone settles in row 8, not from where it is mid-move
  const ph = POSES.blurry;
  void phone;
  const trail = [
    { x: ph.phX + ph.phW * 0.3, y: ph.phY + 6, r: 11 },
    { x: ph.phX + ph.phW * 0.22, y: ph.phY - 40, r: 16 },
    { x: ph.phX + ph.phW * 0.16, y: ph.phY - 96, r: 21 },
  ];
  // a ghost bishop glides c8 -> b7 -> a6 on its drawn board, straight through the "p" on b7
  const asq = (f: number, rank: number) => ({ x: THINK_AT.x + THINK_AT.pad + (130 + f * 38.0 - a.x) * tsc, y: THINK_AT.y + THINK_AT.pad + (438 + (8 - rank) * 31 - a.y) * tsc });
  const gFrom = asq(2, 8);
  const gTo = asq(0, 6);
  const gk = clamp01(r.ghost);
  const gPos = { x: lerp(gFrom.x, gTo.x, gk), y: lerp(gFrom.y, gTo.y, gk) };
  return (
    <>
      {r.think > 0 && (
        <div
          style={{
            position: 'absolute',
            left: THINK_AT.x,
            top: THINK_AT.y + 40 * (1 - r.think),
            width: THINK_AT.w,
            height: th,
            opacity: clamp01(r.think),
            padding: THINK_AT.pad,
            boxSizing: 'border-box',
            background: CHAT.bg,
            border: `3px solid ${alpha(K.accentText, 0.7)}`,
            borderRadius: 28,
            boxShadow: '0 16px 32px rgba(0,0,0,0.5)',
            overflow: 'hidden',
          }}
        >
          <div style={{ position: 'relative', width: ti, height: a.h * tsc, overflow: 'hidden' }}>
            <Img src={staticFile(CHAT.src)} style={{ position: 'absolute', left: -a.x * tsc, top: -a.y * tsc, width: CHAT.w * tsc, height: CHAT.h * tsc, maxWidth: 'none' }} />
          </div>
        </div>
      )}
      {r.truth > 0 && (
        <div
          style={{
            position: 'absolute',
            left: TRUTH_AT.x,
            top: TRUTH_AT.y + 40 * (1 - r.truth),
            width: TRUTH_AT.w,
            height: TRUTH_AT.w,
            opacity: clamp01(r.truth),
            padding: TRUTH_AT.pad,
            boxSizing: 'border-box',
            background: CREAM,
            borderRadius: 14,
            boxShadow: '0 16px 32px rgba(0,0,0,0.5)',
          }}
        >
          <Img src={staticFile(TRUE_BOARD.src)} style={{ width: bi, height: bi, display: 'block', borderRadius: 6 }} />
        </div>
      )}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0 }}>
        {/* the thought trail: the left board is the one in its head */}
        {trail.map((c, i) => (
          <circle key={i} cx={c.x} cy={c.y} r={c.r} fill={CREAM} stroke={INK} strokeWidth={4} opacity={clamp01(r.think * 3 - i)} />
        ))}
        <Label x={THINK_AT.x + THINK_AT.w / 2} y={labelY} text={TXT_REAL.think} o={r.think} size={38} color={K.accentText} />
        <Label x={TRUTH_AT.x + TRUTH_AT.w / 2} y={labelY} text={TXT_REAL.truth} o={r.truth} size={38} />
        {r.ringB7 > 0 && (
          <circle cx={ringAt.x} cy={ringAt.y} r={TRUE_BOARD.sq * bsc * 0.62} fill="none" stroke={K.gold} strokeWidth={7} strokeDasharray={`${(2 * Math.PI * TRUE_BOARD.sq * bsc * 0.62 * r.ringB7).toFixed(1)} 999`} opacity={Math.min(r.truth, 1)} />
        )}
        {r.ringB7 > 0 && <circle cx={crossAt.x} cy={crossAt.y} r={20} fill="none" stroke={K.gold} strokeWidth={5} opacity={r.ringB7 * r.think} />}
        {gk > 0 && (
          <g opacity={r.think * clamp01(gk * 4)}>
            <line x1={gFrom.x} y1={gFrom.y} x2={gPos.x} y2={gPos.y} stroke={K.roseText} strokeWidth={5} strokeDasharray="2 10" strokeLinecap="round" />
            <g style={{ filter: `drop-shadow(0 0 8px ${K.accentText})` }}>
              <PieceGlyph kind="B" side="w" x={gPos.x} y={gPos.y + 22} s={0.62} opacity={0.9} shadow={false} />
            </g>
          </g>
        )}
        {/* below-right of its "p", on an empty square of its own drawing, so the ring stays visible */}
        {r.crossB7 > 0 && <Cross x={crossAt.x + 32} y={crossAt.y + 34} r={24 * (0.6 + 0.4 * easeOutCubic(r.crossB7))} o={r.crossB7 * r.think} />}
      </svg>
    </>
  );
};

/** Row 10: DeepMind's first page as a card, zooming from the title block onto "frequent illegal moves". */
const PAPER_AT = { x: 74, y: 292, w: 932, pad: 14, strip: 40 };
const PaperCard: React.FC<{ k: number; zoom: number; hl: number; leave: number }> = ({ k, zoom, hl, leave }) => {
  if (k <= 0) return null;
  const pp = REAL.paper;
  const vw = PAPER_AT.w - 2 * PAPER_AT.pad;
  const rx = lerp(pp.top.x, pp.zoom.x, zoom);
  const ry = lerp(pp.top.y, pp.zoom.y, zoom);
  const rw = lerp(pp.top.w, pp.zoom.w, zoom);
  const sc = vw / rw;
  const vh = lerp(pp.top.h, pp.zoom.h, zoom) * sc;
  const ph = pp.phrase;
  return (
    <div
      style={{
        position: 'absolute',
        left: PAPER_AT.x,
        top: PAPER_AT.y,
        width: PAPER_AT.w,
        // it slides in from the left and off to the right, opaque almost at once, so it never
        // ghosts over what is under it
        opacity: clamp01(k * 4) * clamp01(1 - leave * 1.6),
        transform: `translateX(${-640 * (1 - k) + 520 * easeOutCubic(leave) * leave}px) rotate(${-1 + 6 * leave}deg)`,
        background: '#ffffff',
        borderRadius: 14,
        padding: PAPER_AT.pad,
        paddingBottom: 0,
        boxSizing: 'border-box',
        boxShadow: '0 16px 32px rgba(0,0,0,0.5)',
        fontFamily,
      }}
    >
      <div style={{ position: 'relative', width: vw, height: vh, overflow: 'hidden', borderRadius: 6 }}>
        <Img src={staticFile(pp.src)} style={{ position: 'absolute', left: -rx * sc, top: -ry * sc, width: pp.w * sc, height: (pp.w * 3300 / 2550) * sc, maxWidth: 'none' }} />
        {hl > 0 && (
          <div
            style={{
              position: 'absolute',
              left: (ph.x - rx) * sc,
              top: (ph.y - ry) * sc,
              width: ph.w * sc * clamp01(hl),
              height: ph.h * sc,
              background: 'rgba(255, 212, 0, 0.5)',
              mixBlendMode: 'multiply',
              borderRadius: 4,
            }}
          />
        )}
      </div>
      <div style={{ height: PAPER_AT.strip, lineHeight: `${PAPER_AT.strip}px`, fontSize: 19, fontWeight: 600, color: '#555', textAlign: 'right' }}>{TXT.arxiv}</div>
    </div>
  );
};

const PiecesOnBoard: React.FC<{ pieces: PlacedPiece[] }> = ({ pieces }) => (
  <g>
    {[...pieces]
      .filter((p) => p.opacity > 0)
      .sort((a, b) => a.v - b.v || a.u - b.u)
      .map((p) => {
        const q = project(p.u, p.v, p.h);
        return <PieceGlyph key={p.id} kind={p.kind} side={p.side} x={q.x} y={q.y} s={q.s * PIECE} opacity={p.opacity} shadow={p.h < 4} />;
      })}
  </g>
);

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
      <polygon points={frame} fill={alpha(K.bg0, 0.4)} transform="translate(10 18)" style={{ filter: 'blur(10px)' }} />
      <polygon points={front} fill={K.bg0} />
      <polygon points={frame} fill={K.bg1} stroke={alpha(K.bg0, 0.9)} strokeWidth={4} strokeLinejoin="round" />
      <polygon points={frame} fill={alpha(K.gold, 0.12)} />
      {squares}
      <polygon points={[project(0, 0), project(8, 0), project(8, 8), project(0, 8)].map(pt).join(' ')} fill="none" stroke={alpha(K.bg0, 0.7)} strokeWidth={3} />
    </g>
  );
};

/** A line over the board plane through board points, drawn up to `draw` (0..1) of its length. */
const BoardLine: React.FC<{ pts: UV[]; draw: number; color: string; width: number; dash?: string; opacity?: number }> = ({ pts, draw, color, width, dash, opacity = 1 }) => {
  if (draw <= 0 || pts.length < 2) return null;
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
    for (let j = 1; j <= 8; j++) {
      const kk = (j / 8) * k;
      out.push(project(lerp(pts[i - 1].u, pts[i].u, kk), lerp(pts[i - 1].v, pts[i].v, kk)));
    }
    left -= seg[i - 1];
  }
  return <polyline opacity={opacity} points={out.map(pt).join(' ')} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} />;
};

/** An arc over the board from a to b (lifted in the middle), with an arrowhead, drawn to `draw`. */
const BoardArrow: React.FC<{ a: UV; b: UV; draw: number; color: string; width?: number; lift?: number }> = ({ a, b, draw, color, width = 6, lift = 30 }) => {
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
  const h = 22;
  const head = [end, { x: end.x - h * Math.cos(ang - 0.45), y: end.y - h * Math.sin(ang - 0.45) }, { x: end.x - h * Math.cos(ang + 0.45), y: end.y - h * Math.sin(ang + 0.45) }];
  return (
    <g>
      <polyline points={pts.map(pt).join(' ')} fill="none" stroke={alpha(K.bg0, 0.6)} strokeWidth={width + 6} strokeLinecap="round" />
      <polyline points={pts.map(pt).join(' ')} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" />
      {k > 0.85 && <polygon points={head.map(pt).join(' ')} fill={color} stroke={alpha(K.bg0, 0.6)} strokeWidth={2} />}
    </g>
  );
};

const SquareGlow: React.FC<{ name: string; a: number; color: string }> = ({ name, a, color }) => {
  if (a <= 0) return null;
  const c = sq(name);
  return <polygon points={squarePoints(Math.floor(c.u), Math.floor(c.v), 0.04)} fill={alpha(color, 0.55 * a)} stroke={alpha(color, a)} strokeWidth={4} />;
};

// ---------------------------------------------------------------------------------------------
// Small drawings.

const Cross: React.FC<{ x: number; y: number; r: number; o?: number }> = ({ x, y, r, o = 1 }) =>
  o > 0 ? (
    <g opacity={clamp01(o)} transform={`translate(${x} ${y})`}>
      <circle r={r} fill={K.rose} stroke={alpha(K.bg0, 0.85)} strokeWidth={Math.max(3, r * 0.08)} style={{ filter: `drop-shadow(0 0 ${r * 0.35}px ${alpha(K.rose, 0.8)})` }} />
      <path d={`M ${-r * 0.42} ${-r * 0.42} L ${r * 0.42} ${r * 0.42} M ${r * 0.42} ${-r * 0.42} L ${-r * 0.42} ${r * 0.42}`} stroke={K.text} strokeWidth={r * 0.24} strokeLinecap="round" />
    </g>
  ) : null;

const Tick: React.FC<{ x: number; y: number; r: number; o?: number }> = ({ x, y, r, o = 1 }) =>
  o > 0 ? (
    <g opacity={clamp01(o)} transform={`translate(${x} ${y})`}>
      <circle r={r} fill={K.ok} stroke={alpha(K.bg0, 0.8)} strokeWidth={3} />
      <path d={`M ${-r * 0.45} 0 L ${-r * 0.1} ${r * 0.38} L ${r * 0.5} ${-r * 0.38}`} fill="none" stroke={K.bg0} strokeWidth={r * 0.24} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ) : null;

const Label: React.FC<{ x: number; y: number; text: string; o: number; size?: number; anchor?: 'start' | 'middle' | 'end'; color?: string; weight?: number }> = ({
  x,
  y,
  text,
  o,
  size = 34,
  anchor = 'middle',
  color = K.text,
  weight = 800,
}) =>
  o > 0 ? (
    <text x={x} y={y} fontSize={size} fontWeight={weight} fill={color} textAnchor={anchor} opacity={clamp01(o)} style={{ fontFamily, ...halo }}>
      {text}
    </text>
  ) : null;

const Crown: React.FC<{ x: number; y: number; s: number; o?: number }> = ({ x, y, s, o = 1 }) =>
  o > 0 ? (
    <g opacity={clamp01(o)} transform={`translate(${x} ${y}) scale(${s})`} style={{ filter: `drop-shadow(0 0 14px ${alpha(K.gold, 0.7)})` }}>
      <path d="M -50 22 L -56 -26 L -26 0 L 0 -38 L 26 0 L 56 -26 L 50 22 Z" fill={K.gold} stroke={alpha(K.bg0, 0.85)} strokeWidth={5} strokeLinejoin="round" />
      <rect x={-50} y={20} width={100} height={16} rx={4} fill={K.gold} stroke={alpha(K.bg0, 0.85)} strokeWidth={5} />
      {[-56, 0, 56].map((cx, i) => (
        <circle key={i} cx={cx} cy={i === 1 ? -40 : -28} r={8} fill={K.gold} stroke={alpha(K.bg0, 0.85)} strokeWidth={4} />
      ))}
    </g>
  ) : null;

/** A soft warm spotlight on the table under a seat. */
const Spot: React.FC<{ cx: number; cy: number; rx: number; o: number }> = ({ cx, cy, rx, o }) =>
  o > 0 ? <ellipse cx={cx} cy={cy} rx={rx} ry={rx * 0.32} fill={alpha('#ffe7b0', 0.42 * o)} style={{ filter: 'blur(18px)' }} /> : null;

/** The sheet of rules: a cream page with faint lines, drawn at (x, y), width w, tilted. */
const SHEET_RATIO = 1.3;
const Sheet: React.FC<{ x: number; y: number; w: number; o: number; lines?: number[]; tilt?: number }> = ({ x, y, w, o, lines = [], tilt = -3 }) => {
  if (o <= 0) return null;
  const h = w * SHEET_RATIO;
  const k = w / 360;
  return (
    <g opacity={clamp01(o)} transform={`translate(${x + w / 2} ${y + h / 2}) rotate(${tilt}) translate(${-w / 2} ${-h / 2})`}>
      <rect x={8} y={12} width={w} height={h} rx={10 * k} fill={alpha(K.bg0, 0.35)} style={{ filter: 'blur(8px)' }} />
      <rect width={w} height={h} rx={10 * k} fill="#fbf3df" stroke="#2a1d14" strokeWidth={Math.max(2.5, 5 * k)} />
      <line x1={44 * k} y1={14 * k} x2={44 * k} y2={h - 14 * k} stroke={alpha('#e05a5a', 0.55)} strokeWidth={Math.max(1.5, 3 * k)} />
      {Array.from({ length: 9 }, (_, i) => (
        <line key={i} x1={20 * k} x2={w - 20 * k} y1={(70 + i * 46) * k} y2={(70 + i * 46) * k} stroke={alpha('#6b8fd6', 0.35)} strokeWidth={Math.max(1.5, 2.5 * k)} />
      ))}
      <text x={w / 2} y={52 * k} fontSize={40 * k} fontWeight={800} textAnchor="middle" fill="#2a1d14" style={{ fontFamily }}>
        rules
      </text>
      {TXT.rules.map((r, i) => {
        const a = clamp01(lines[i] ?? 0);
        if (a <= 0) return null;
        const yy = (128 + i * 120) * k;
        const clip = `inset(0 ${((1 - a) * 100).toFixed(1)}% 0 0)`;
        return (
          <g key={i}>
            <Tick x={66 * k} y={yy - 10 * k} r={22 * k} o={clamp01(a * 2 - 1)} />
            <text x={98 * k} y={yy} fontSize={26 * k} fontWeight={700} fill="#2a1d14" style={{ fontFamily, clipPath: clip }}>
              {r}
            </text>
          </g>
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------
// Phone on the fruit bowl (public/kitchen/phone-bowl.png, 900x900, screen measured in the long video).

const PHONE_IMG = { w: 900, screen: { x: 298, y: 390, w: 216, h: 425, skew: -7 } };

const BowlScreen: React.FC<{ x: number; y: number; w: number; o: number; s: ChessReelState }> = ({ x, y, w, o, s }) => {
  if (o <= 0) return null;
  const k = w / PHONE_IMG.w;
  const sc = PHONE_IMG.screen;
  const st = s.step;
  const reading = s.mode === 'read' ? clamp01(st.pour * 1.2) : 0;
  const thinking = s.mode === 'cold' || s.mode === 'illegal';
  return (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${k}) translate(${sc.x} ${sc.y}) skewX(${sc.skew})`}>
      <rect x={4} y={4} width={sc.w - 8} height={sc.h - 8} rx={22} fill={K.bg1} />
      <circle cx={34} cy={40} r={14} fill={K.accent} />
      <rect x={56} y={33} width={80} height={12} rx={6} fill={alpha(K.muted, 0.6)} />
      <rect x={70} y={78} width={128} height={34} rx={14} fill={K.accent} />
      <rect x={16} y={130} width={110} height={52} rx={18} fill={K.card} stroke={alpha(K.accentText, 0.7)} strokeWidth={2} />
      {thinking ? (
        <g>
          <path d="M 40 170 L 96 140" stroke={K.roseText} strokeWidth={7} strokeLinecap="round" />
          <path d="M 98 139 L 80 138 M 98 139 L 90 154" stroke={K.roseText} strokeWidth={7} strokeLinecap="round" />
        </g>
      ) : (
        [0, 1, 2].map((i) => <circle key={i} cx={46 + i * 25} cy={156} r={8} fill={alpha(K.text, 0.35 + 0.65 * Math.max(0, Math.sin(s.clock * 5 - i * 0.9)))} />)
      )}
      {/* reading: lines of text scrolling up the screen */}
      {reading > 0 &&
        Array.from({ length: 9 }, (_, i) => {
          const yy = 205 + ((i * 24 - s.clock * 60) % 216 + 216) % 216;
          return <rect key={i} x={20} y={yy} width={60 + ((i * 37) % 110)} height={10} rx={5} fill={alpha(K.accentText, 0.7 * reading)} />;
        })}
    </g>
  );
};

/** Screen-centre of the bowl phone, frame pixels. */
const bowlScreenAt = (x: number, y: number, w: number) => {
  const k = w / PHONE_IMG.w;
  return { x: x + (PHONE_IMG.screen.x + PHONE_IMG.screen.w / 2 - 20) * k, y: y + (PHONE_IMG.screen.y + PHONE_IMG.screen.h / 2) * k };
};

// The standalone phone (public/reel/phone.png, 600x1100, white screen at 48,28 505x1045).
const PHONE2 = { w: 600, h: 1100, screen: { x: 52, y: 32, w: 497, h: 1037 } };

const PhoneScreen2: React.FC<{ x: number; y: number; w: number; o: number; small: boolean }> = ({ x, y, w, o, small }) => {
  if (o <= 0) return null;
  const k = w / PHONE2.w;
  const sc = PHONE2.screen;
  return (
    <g opacity={o} transform={`translate(${x + sc.x * k} ${y + sc.y * k}) scale(${k})`}>
      <rect width={sc.w} height={sc.h} rx={56} fill={K.bg1} />
      <circle cx={70} cy={90} r={30} fill={K.accent} />
      <rect x={118} y={76} width={170} height={26} rx={13} fill={alpha(K.muted, 0.6)} />
      <rect x={170} y={180} width={290} height={80} rx={34} fill={K.accent} />
      <rect x={36} y={300} width={250} height={110} rx={40} fill={K.card} stroke={alpha(K.accentText, 0.7)} strokeWidth={5} />
      {small ? (
        // its own little board of noughts and crosses
        <g transform="translate(110 520)">
          {[1, 2].map((i) => (
            <g key={i} stroke={alpha(K.text, 0.8)} strokeWidth={14} strokeLinecap="round">
              <line x1={i * 92} y1={10} x2={i * 92} y2={266} />
              <line x1={10} y1={i * 92} x2={266} y2={i * 92} />
            </g>
          ))}
        </g>
      ) : (
        <g>
          <rect x={36} y={460} width={380} height={30} rx={15} fill={alpha(K.muted, 0.4)} />
          <rect x={36} y={520} width={300} height={30} rx={15} fill={alpha(K.muted, 0.4)} />
          <rect x={36} y={580} width={340} height={30} rx={15} fill={alpha(K.muted, 0.4)} />
        </g>
      )}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------
// The hand and sleeve (public/kitchen/hand-reach.png, 1000x500, fingertip at 885,290).

const HAND = { src: 'kitchen/hand-reach.png', tip: { x: 885, y: 290 }, w: 1000, h: 500 };
const HAND_AT = { tip: { x: 236, y: 1012 }, width: 560, rot: -10 };

const Hand: React.FC<{ o: number; laugh: number; clock: number }> = ({ o, laugh, clock }) => {
  if (o <= 0) return null;
  const k = HAND_AT.width / HAND.w;
  const ph = clock * Math.PI * 2 * 6.5;
  const rot = HAND_AT.rot + laugh * 3.2 * Math.sin(ph);
  const dy = laugh * 9 * Math.sin(ph + 0.6);
  const dx = laugh * 4 * Math.sin(ph * 0.5);
  return (
    <>
      <Img
        src={staticFile(HAND.src)}
        style={{
          position: 'absolute',
          left: HAND_AT.tip.x - HAND.tip.x * k + dx,
          top: HAND_AT.tip.y - HAND.tip.y * k + dy,
          width: HAND.w * k,
          height: HAND.h * k,
          opacity: o,
          transformOrigin: `${HAND.tip.x * k * 0.55}px ${HAND.tip.y * k}px`,
          transform: `rotate(${rot}deg)`,
          filter: 'drop-shadow(0 16px 16px rgba(0,0,0,0.45))',
        }}
      />
      {/* shaking with laughter: little motion strokes around the hand */}
      {laugh > 0 && (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0 }}>
          {[0, 1, 2].map((i) => {
            const a = clamp01(laugh) * (0.55 + 0.45 * Math.abs(Math.sin(ph * 0.5 + i)));
            const x0 = 150 + i * 46;
            return <path key={i} d={`M ${x0} ${905 - i * 6} q 10 -22 22 -34`} stroke={alpha(K.text, a * o)} strokeWidth={6} fill="none" strokeLinecap="round" />;
          })}
        </svg>
      )}
    </>
  );
};

// ---------------------------------------------------------------------------------------------

export const ChessReel: React.FC<AnimProps & ChessReelProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  return (
    <AbsoluteFill style={{ fontFamily }}>
      <Scene s={s} />
    </AbsoluteFill>
  );
};

const Scene: React.FC<{ s: ChessReelState }> = ({ s }) => {
  const P = s.pose;
  const st = s.step;
  const g = (k: string) => st[k] ?? 0;
  const mode = s.mode;
  const bt = (q: { x: number; y: number }) => ({ x: P.bx + q.x * P.bs, y: P.by + q.y * P.bs });

  // --- seats ------------------------------------------------------------------------------------
  const cabH = P.cabW * (1024 / 768);
  const robL = { x: P.robCx - P.robGap / 2 - P.robW / 2, y: P.robY };
  const robR = { x: P.robCx + P.robGap / 2 - P.robW / 2, y: P.robY };
  const phH = P.phW; // 900x900
  const qMark = mode === 'seats' ? g('q') : 0;

  // --- board overlays (board-local coordinates) -------------------------------------------------
  const overlays: React.ReactNode[] = [];
  if (mode === 'cold') overlays.push(<BoardLine key="slide" pts={ILLEGAL.bishop.path.map(sq)} draw={1} color={K.roseText} width={6} dash="2 13" opacity={0.95} />);
  if (mode === 'illegal' || (mode === 'seats' && s.crossN > 0)) {
    const a = sq(ILLEGAL.knight.from);
    const b = sq(ILLEGAL.knight.to);
    overlays.push(<BoardLine key="kj" pts={[a, b]} draw={mode === 'illegal' ? g('jump') : 1} color={K.roseText} width={6} dash="2 13" opacity={0.95 * (mode === 'seats' ? s.crossN : 1)} />);
  }
  if (mode === 'lookahead' || mode === 'small') {
    const d = mode === 'lookahead' ? g('tree') : 1;
    const o = mode === 'small' ? 1 - g('shrink') : 1;
    overlays.push(
      <g key="tree" opacity={o}>
        {TREE.map((e, i) => (
          <BoardArrow key={i} a={sq(e.a)} b={sq(e.b)} draw={clamp01((d - e.level * 0.5) / 0.5)} color={K.accentText} width={e.level === 0 ? 8 : 6} lift={e.level === 0 ? 40 : 26} />
        ))}
      </g>,
    );
  }
  if (mode === 'close') {
    const m = g('move');
    overlays.push(<SquareGlow key="lg" name={LEGAL.to} a={m} color={K.gold} />);
    overlays.push(<SquareGlow key="lf" name={LEGAL.from} a={m * 0.6} color={K.gold} />);
  }
  const crossAt = (name: string, h: number) => project(sq(name).u, sq(name).v, h);
  const pulse = 1 + 0.06 * Math.sin(s.clock * 8);

  // --- Deep Blue's tree -------------------------------------------------------------------------
  const fan = fanTree(4, 3);
  const treeRoot = { x: 700, y: 930 };
  const treeTop = 480;
  const treeHalf = 270;
  const treeD = mode === 'deepblue' ? g('tree') : 0;
  const treeO = mode === 'deepblue' ? 1 : 0;
  const treeDraw = mode === 'alphazero' ? 1 : treeD;

  // --- AlphaZero --------------------------------------------------------------------------------
  const az = mode === 'alphazero';
  const selfK = az ? g('self') : 0;
  const crownK = az ? easeOutCubic(g('crown')) : 0;
  const stockO = az ? g('stock') : 0;
  const crownFrom = chartPt(600, 84);
  const crownTo = { x: robL.x + P.robW / 2, y: P.robY - 10 };
  const crownPos = { x: lerp(crownFrom.x, crownTo.x, crownK), y: lerp(crownFrom.y, crownTo.y, crownK) - 40 * Math.sin(Math.PI * crownK) };
  const games = Math.floor(1300 * Math.max(0, s.clock - 1) ** 2.3 + 40 * s.clock);

  // --- reading: books and score sheets pour into the phone --------------------------------------
  const pourItems: React.ReactNode[] = [];
  if (mode === 'read') {
    const scr = bowlScreenAt(P.phX, P.phY, P.phW);
    const r = rng(11);
    const n = 9;
    for (let i = 0; i < n; i++) {
      const start = (i / n) * 0.72;
      const k = clamp01((g('pour') - start) / 0.28);
      if (k <= 0 || k >= 1) {
        r();
        r();
        continue;
      }
      const left = i % 2 === 0;
      const x0 = left ? 40 + r() * 120 : 860 + r() * 120;
      const y0 = 260 + r() * 120;
      const e = k * k;
      const x = lerp(x0, scr.x, e);
      const y = lerp(y0, scr.y, e) - 60 * Math.sin(Math.PI * k);
      const size = lerp(i % 3 === 1 ? 170 : 200, 40, e);
      const src = i % 3 === 1 ? 'reel/scoresheet.png' : 'reel/books.png';
      pourItems.push(
        <Img
          key={i}
          src={staticFile(src)}
          style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, opacity: clamp01((1 - k) * 4) * clamp01(k * 6), transform: `rotate(${(left ? -1 : 1) * 20 * (1 - k)}deg)` }}
        />,
      );
    }
  }
  // the pile they came from, at rest on the table by the bowl
  const pileO = mode === 'read' ? clamp01(g('pour') * 3) : mode === 'blurry' ? 1 - s.enter : 0;


  // --- grids -------------------------------------------------------------------------------------------
  // the board shrinks into the grids: the 3x3 grid fades in as the board fades out, Connect Four right after
  const gT = mode === 'small' ? Math.max(g('ttt'), g('shrink')) : mode === 'match' ? P.gridO : 0;
  const gC = mode === 'small' ? g('c4') : mode === 'match' ? P.gridO : 0;
  const play = mode === 'small' ? g('play') : mode === 'match' ? 1 : 0;

  // --- rules sheet lines --------------------------------------------------------------------------------
  const sheetLines = mode === 'rules' ? [g('l1'), g('l2'), g('l3')] : ['lookahead', 'small', 'match', 'tally', 'close'].includes(mode) ? [1, 1, 1] : [0, 0, 0];
  const sheetPulse = mode === 'close' ? 1 + 0.12 * Math.sin(Math.PI * g('sheet')) : 1;
  const fixSlide = mode === 'fix' ? 1 - easeOutCubic(g('sheet')) : 0;
  const calcSlide = mode === 'fix' ? 1 - easeOutCubic(g('calc')) : 0;

  return (
    <AbsoluteFill>
      <Img src={staticFile('kitchen/kitchen-table.png')} style={{ position: 'absolute', left: -300, top: 0, width: (1920 * H) / 1080, height: H }} />
      <AbsoluteFill style={{ opacity: s.sceneO }}>
      {/* spotlights and the board */}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0 }}>
        <Spot cx={P.cabX + P.cabW / 2} cy={P.cabY + cabH - 10} rx={P.cabW * 0.75} o={P.lit0 * P.cabO} />
        <Spot cx={P.robCx} cy={P.robY + P.robW * 0.95} rx={(P.robGap + P.robW) * 0.6} o={P.lit1 * P.robO} />
        <Spot cx={P.phX + P.phW / 2} cy={P.phY + phH * 0.82} rx={P.phW * 0.62} o={P.lit2 * P.phO} />
        {P.boardO > 0 && (
          <g opacity={P.boardO} transform={`translate(${P.bx} ${P.by}) scale(${P.bs})`}>
            <Board />
            {overlays}
            <PiecesOnBoard pieces={s.pieces} />
            {s.crossB > 0 && (() => {
              // hovering above the pawn so the bishop sliding through it stays visible
              const q = crossAt(ILLEGAL.bishop.through, 190);
              return <Cross x={q.x} y={q.y} r={(mode === 'cold' ? 76 : 56) * pulse} o={s.crossB} />;
            })()}
            {s.crossN > 0 && (() => {
              const q = crossAt(ILLEGAL.knight.to, 175);
              return <Cross x={q.x} y={q.y} r={58 * (0.6 + 0.4 * easeOutCubic(s.crossN)) * pulse} o={s.crossN} />;
            })()}
            {mode === 'close' && g('move') > 0.85 && (() => {
              const q = crossAt(LEGAL.to, 70);
              return <Tick x={q.x} y={q.y} r={40} o={(g('move') - 0.85) / 0.15} />;
            })()}
          </g>
        )}
      </svg>
      {/* Deep Blue: the real machine (photo card) where the drawn cabinet stood */}
      <PhotoCard src={REAL.deepBlue.src} x={P.cabX} y={P.cabY} w={P.cabW} h={cabH} o={P.cabO} rot={-1.5} pos="50% 35%" />
      {/* AlphaZero facing its mirror copy */}
      {P.robO > 0 && (
        <>
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0 }}>
            <g opacity={P.robO}>
              <rect x={robR.x - P.robW * 0.12} y={robR.y - P.robW * 0.12} width={P.robW * 1.24} height={P.robW * 1.24} rx={P.robW * 0.5} fill={alpha('#bfe3ff', 0.18)} stroke={alpha('#d9c7a3', 0.95)} strokeWidth={Math.max(4, P.robW * 0.05)} />
              <path d={`M ${robR.x + P.robW * 0.05} ${robR.y + P.robW * 0.35} l ${P.robW * 0.25} ${-P.robW * 0.25} M ${robR.x + P.robW * 0.05} ${robR.y + P.robW * 0.6} l ${P.robW * 0.45} ${-P.robW * 0.45}`} stroke={alpha('#ffffff', 0.35)} strokeWidth={Math.max(3, P.robW * 0.03)} strokeLinecap="round" />
            </g>
          </svg>
          <Img src={staticFile('reel/robot-sky.png')} style={{ position: 'absolute', left: robL.x, top: robL.y, width: P.robW, opacity: P.robO, transform: `rotate(6deg) translateY(${az ? 6 * Math.sin(s.clock * 9) * selfK : 0}px)` }} />
          <Img src={staticFile('reel/robot-sky.png')} style={{ position: 'absolute', left: robR.x, top: robR.y, width: P.robW, opacity: P.robO * 0.85, transform: `scaleX(-1) rotate(6deg) translateY(${az ? 6 * Math.sin(s.clock * 9 + 1.6) * selfK : 0}px)` }} />
        </>
      )}
      {/* the pile of books and score sheets */}
      {pileO > 0 && (
        <>
          <Img src={staticFile('reel/books.png')} style={{ position: 'absolute', left: 80, top: 520, width: 220, opacity: pileO }} />
          <Img src={staticFile('reel/scoresheet.png')} style={{ position: 'absolute', left: 820, top: 560, width: 150, opacity: pileO, transform: 'rotate(8deg)' }} />
        </>
      )}
      {/* phone on the fruit bowl */}
      {P.phO > 0 && <Img src={staticFile('kitchen/phone-bowl.png')} style={{ position: 'absolute', left: P.phX, top: P.phY, width: P.phW, opacity: P.phO }} />}
      {/* the standalone phones */}
      {P.spO > 0 && <Img src={staticFile('reel/phone.png')} style={{ position: 'absolute', left: P.spX, top: P.spY, width: P.spW, opacity: P.spO }} />}
      {P.bpO > 0 && <Img src={staticFile('reel/phone.png')} style={{ position: 'absolute', left: P.bpX, top: P.bpY, width: P.bpW, opacity: P.bpO }} />}
      {pourItems}
      {az && <ChartCard k={s.real.chart} hours={s.real.hours} stockLine={s.real.stockLine} clock={s.clock} />}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0 }}>
        <BowlScreen x={P.phX} y={P.phY} w={P.phW} o={P.phO} s={s} />
        <PhoneScreen2 x={P.spX} y={P.spY} w={P.spW} o={P.spO} small />
        <PhoneScreen2 x={P.bpX} y={P.bpY} w={P.bpW} o={P.bpO} small={false} />
        {/* "?" over the phone's seat */}
        {qMark > 0 && <Label x={P.phX + P.phW * 0.42} y={P.phY + 20 + 8 * Math.sin(s.clock * 2.4)} text="?" o={qMark} size={130} color={K.accentText} />}

        {/* row 4: Deep Blue */}
        {treeO > 0 && treeDraw > 0 && (
          <g opacity={treeO}>
            {fan.map((e, i) => {
              const a = clamp01(treeDraw * 4 - e.level);
              if (a <= 0) return null;
              const x0 = treeRoot.x + e.x0 * treeHalf;
              const y0 = treeRoot.y + e.y0 * (treeRoot.y - treeTop);
              const x1 = treeRoot.x + e.x1 * treeHalf;
              const y1 = treeRoot.y + e.y1 * (treeRoot.y - treeTop);
              return <line key={i} x1={x0} y1={y0} x2={lerp(x0, x1, a)} y2={lerp(y0, y1, a)} stroke={alpha('#7cc4ff', 0.95 - e.level * 0.12)} strokeWidth={6 - e.level * 1.2} strokeLinecap="round" />;
            })}
            {treeDraw >= 1 &&
              Array.from({ length: 70 }, (_, i) => {
                const r = rng(100 + i);
                const x = treeRoot.x + (r() * 2 - 1) * (treeHalf + 20);
                const y = treeTop - 10 - r() * 50;
                const tw = 0.3 + 0.7 * Math.abs(Math.sin(s.clock * (3 + r() * 4) + i));
                return <circle key={i} cx={x} cy={y} r={3 + r() * 3} fill={alpha('#a5d8ff', tw)} />;
              })}
          </g>
        )}
        {mode === 'deepblue' && (
          <>
            <Label x={P.cabX + P.cabW / 2} y={P.cabY + cabH + 56} text={TXT.deepBlue} o={g('label')} size={40} />
            <Label x={P.cabX + P.cabW / 2} y={P.cabY + cabH + 92} text={REAL.deepBlue.credit} o={g('label') * 0.85} size={16} weight={600} />
            <Label x={treeRoot.x} y={350} text={TXT.positions[0]} o={g('stat')} size={44} color={'#a5d8ff'} />
            <Label x={treeRoot.x} y={402} text={TXT.positions[1]} o={g('stat')} size={36} color={'#a5d8ff'} weight={700} />
            {/* the rules people wrote, handed in to the cabinet */}
            {g('rules') > 0 && g('rules') < 1 && (
              <Sheet x={lerp(330, P.cabX + P.cabW * 0.35, easeOutCubic(g('rules')))} y={lerp(120, P.cabY + cabH * 0.3, easeOutCubic(g('rules')))} w={lerp(150, 70, g('rules'))} o={clamp01((1 - g('rules')) * 5)} tilt={-10} />
            )}
          </>
        )}

        {/* row 5: AlphaZero */}
        {az && (
          <>
            <Label x={540} y={714} text={TXT.alphaZero} o={g('label') * clamp01((s.enter - 0.5) * 2)} size={40} />
            {/* the rules, a small sheet slipped to the robot */}
            {g('rules') > 0 && <Sheet x={lerp(-60, robL.x - 40, easeOutCubic(g('rules')))} y={P.robY + P.robW * 0.75} w={90} o={g('rules')} tilt={-8} />}
            {/* game counter */}
            {selfK > 0 && (
              <g opacity={selfK}>
                <rect x={330} y={278} width={420} height={78} rx={18} fill={alpha(K.bg0, 0.82)} stroke={alpha(K.accentText, 0.8)} strokeWidth={3} />
                {Array.from({ length: 8 }, (_, i) => {
                  const place = 7 - i;
                  const v = Math.floor(games / 10 ** place) % 10;
                  const blur = place < 3 && s.clock > 1.2 ? 1.6 : 0;
                  return (
                    <text key={i} x={362 + i * 50} y={335} fontSize={52} fontWeight={800} fill={K.text} textAnchor="middle" style={{ fontFamily, filter: blur ? `blur(${blur}px)` : undefined, fontVariantNumeric: 'tabular-nums' }}>
                      {games >= 10 ** place || place === 0 ? v : 0}
                    </text>
                  );
                })}
                <Label x={540} y={396} text={TXT.games} o={1} size={28} weight={700} color={K.muted} />
              </g>
            )}
            {stockO > 0 && <Crown x={crownPos.x} y={crownPos.y} s={0.7} o={stockO} />}
          </>
        )}
        

        {/* rows 9-10: the sheet and the calculator */}
        <Sheet x={P.shX - 520 * fixSlide} y={P.shY} w={P.shW * sheetPulse} o={P.shO} lines={sheetLines} tilt={-3} />
        {mode === 'rules' && (
          <>
            <path
              d={`M ${P.phX + P.phW * 0.38} ${P.phY + P.phW * 0.6} Q ${P.phX - 40} ${P.phY + P.phW * 0.95} ${P.shX + P.shW * 0.9} ${P.shY + P.shW * 0.75}`}
              fill="none"
              stroke={K.accentText}
              strokeWidth={7}
              strokeDasharray="4 16"
              strokeDashoffset={-s.clock * 50}
              strokeLinecap="round"
              opacity={g('write') * (1 - 0.6 * g('l3'))}
            />
            <Label x={P.shX + P.shW / 2} y={P.shY + P.shW * SHEET_RATIO + 52} text={TXT.arxiv} o={s.real.arxiv} size={22} weight={700} color={K.text} />
          </>
        )}

        {/* row 12: tic-tac-toe and Connect Four */}
        {gT > 0 && <TicTacToeBoard x={150} y={800} s={320} o={gT} play={play} />}
        {gC > 0 && <ConnectFour x={570} y={790} w={400} o={gC} play={play} />}

        {/* row 13: the match */}
        {(mode === 'match' || mode === 'tally') && (
          <>
            <Label x={530} y={720} text="vs" o={Math.min(P.spO, P.bpO) * (mode === 'tally' ? 1 - s.enter : 1)} size={56} color={K.muted} />
            {mode === 'match' &&
              GAMES.map((r, i) => {
                const a = clamp01(g('games') * GAMES.length - i);
                if (a <= 0) return null;
                const x = 125 + i * 75;
                const y = 1130;
                const pop = 0.6 + 0.4 * easeOutCubic(a);
                return r === 'w' ? <Tick key={i} x={x} y={y} r={28 * pop} o={a} /> : r === 'l' ? <LossChip key={i} x={x} y={y} r={28 * pop} o={a} /> : <DrawChip key={i} x={x} y={y} r={28 * pop} o={a} />;
              })}
            {mode === 'match' && <Crown x={P.spX + P.spW / 2} y={P.spY - 46 - 30 * (1 - easeOutCubic(g('crown')))} s={0.8} o={g('crown')} />}
          </>
        )}
        {mode === 'tally' && <Tallies s={s} />}
        {mode === 'tally' && <Crown x={P.spX + P.spW / 2} y={P.spY - 46} s={0.8} o={1 - s.enter} />}

      </svg>
      {/* the calculator robot */}
      {P.caO > 0 && <Img src={staticFile('kitchen/robot-calculator.png')} style={{ position: 'absolute', left: P.caX, top: P.caY + 80 * calcSlide, width: P.caW, opacity: P.caO }} />}
      {/* row 11: a bit like Deep Blue, only smaller */}
      {mode === 'lookahead' && g('cab') > 0 && (
        <>
          <PhotoCard src={REAL.deepBlue.src} x={505} y={290} w={240} h={320} o={g('cab')} scale={0.8 + 0.2 * g('cab')} rot={2} pos="50% 35%" border={6} />
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0 }}>
            <Label x={625} y={660} text="Deep Blue" o={g('cab')} size={36} />
          </svg>
        </>
      )}
      <Hand o={P.handO} laugh={s.laugh} clock={s.clock} />
      <KasparovCard k={s.real.kas} />
      <ChatPhone k={s.real.chat} zoom={s.real.chatZoom} stamp={s.real.stamp} clock={s.clock} />
      <Compare s={s} phone={{ x: P.phX, y: P.phY, w: P.phW }} />
      </AbsoluteFill>
      <PaperCard k={s.real.paper} zoom={s.real.zoom} hl={s.real.hl} leave={s.real.paperOut} />
    </AbsoluteFill>
  );
};

/** A lost game in the match row: grey with an L (the red ✕ means an illegal move in this reel). */
const LossChip: React.FC<{ x: number; y: number; r: number; o: number }> = ({ x, y, r, o }) => (
  <g opacity={clamp01(o)} transform={`translate(${x} ${y})`}>
    <circle r={r} fill={alpha(K.muted, 0.55)} stroke={alpha(K.bg0, 0.8)} strokeWidth={3} />
    <text x={0} y={r * 0.36} fontSize={r * 1.05} fontWeight={800} fill={K.bg0} textAnchor="middle" style={{ fontFamily }}>
      L
    </text>
  </g>
);

const DrawChip: React.FC<{ x: number; y: number; r: number; o: number }> = ({ x, y, r, o }) => (
  <g opacity={clamp01(o)} transform={`translate(${x} ${y})`}>
    <circle r={r} fill={alpha(K.muted, 0.9)} stroke={alpha(K.bg0, 0.8)} strokeWidth={3} />
    <line x1={-r * 0.45} x2={r * 0.45} y1={0} y2={0} stroke={K.bg0} strokeWidth={r * 0.24} strokeLinecap="round" />
  </g>
);

/** Row 12: a tic-tac-toe grid, marks played in turn. */
const TicTacToeBoard: React.FC<{ x: number; y: number; s: number; o: number; play: number }> = ({ x, y, s, o, play }) => {
  const c = s / 3;
  const order: [number, 'X' | 'O'][] = [
    [4, 'X'],
    [0, 'O'],
    [2, 'X'],
    [6, 'O'],
    [3, 'X'],
    [5, 'O'],
  ];
  const n = clamp01(play) * order.length;
  return (
    <g opacity={clamp01(o)} transform={`translate(${x} ${y})`}>
      <rect x={-14} y={-14} width={s + 28} height={s + 28} rx={20} fill={alpha(K.bg1, 0.88)} stroke={alpha(K.bg0, 0.9)} strokeWidth={5} />
      {[1, 2].map((i) => (
        <g key={i} stroke={alpha(K.text, 0.85)} strokeWidth={9} strokeLinecap="round">
          <line x1={i * c} y1={14} x2={i * c} y2={s - 14} />
          <line x1={14} y1={i * c} x2={s - 14} y2={i * c} />
        </g>
      ))}
      {order.map(([cell, m], i) => {
        const a = clamp01(n - i);
        if (a <= 0) return null;
        const cx = ((cell % 3) + 0.5) * c;
        const cy = (Math.floor(cell / 3) + 0.5) * c;
        if (m === 'X')
          return <path key={i} opacity={a} d={`M ${cx - c * 0.26} ${cy - c * 0.26} L ${cx + c * 0.26} ${cy + c * 0.26} M ${cx + c * 0.26} ${cy - c * 0.26} L ${cx - c * 0.26} ${cy + c * 0.26}`} stroke={K.accentText} strokeWidth={13} strokeLinecap="round" />;
        return <circle key={i} opacity={a} cx={cx} cy={cy} r={c * 0.28} fill="none" stroke={K.gold} strokeWidth={12} />;
      })}
    </g>
  );
};

/** Row 12: a Connect Four rack, discs dropping in. */
const ConnectFour: React.FC<{ x: number; y: number; w: number; o: number; play: number }> = ({ x, y, w, o, play }) => {
  const cols = 7;
  const rows = 6;
  const c = w / cols;
  const h = c * rows;
  const drops: [number, number, 'r' | 'y'][] = [
    [3, 5, 'r'],
    [3, 4, 'y'],
    [2, 5, 'r'],
    [4, 5, 'y'],
    [1, 5, 'r'],
    [2, 4, 'y'],
    [4, 4, 'r'],
  ];
  const n = clamp01(play) * drops.length;
  return (
    <g opacity={clamp01(o)} transform={`translate(${x} ${y})`}>
      {drops.map(([col, row, colr], i) => {
        const a = clamp01(n - i);
        if (a <= 0) return null;
        const yy = lerp(-c, (row + 0.5) * c, easeOutCubic(a));
        return <circle key={i} cx={(col + 0.5) * c} cy={yy} r={c * 0.38} fill={colr === 'r' ? K.rose : K.gold} stroke={alpha(K.bg0, 0.8)} strokeWidth={3} />;
      })}
      <path
        fillRule="evenodd"
        d={`M -12 -12 H ${w + 12} V ${h + 12} H -12 Z ${Array.from({ length: cols * rows }, (_, i) => {
          const cx = ((i % cols) + 0.5) * c;
          const cy = (Math.floor(i / cols) + 0.5) * c;
          const r = c * 0.38;
          return `M ${cx - r} ${cy} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0 Z`;
        }).join(' ')}`}
        fill="#2f56c9"
        stroke={alpha(K.bg0, 0.9)}
        strokeWidth={5}
      />
      <rect x={-24} y={h + 8} width={24} height={40} rx={6} fill="#2f56c9" stroke={alpha(K.bg0, 0.9)} strokeWidth={4} />
      <rect x={w} y={h + 8} width={24} height={40} rx={6} fill="#2f56c9" stroke={alpha(K.bg0, 0.9)} strokeWidth={4} />
    </g>
  );
};

/** Row 14: illegal moves in tic-tac-toe, 30 games: the small phone's box stays empty, the big one's fills. */
const Tallies: React.FC<{ s: ChessReelState }> = ({ s }) => {
  const st = s.step;
  const box = (x: number, o: number) => (
    <rect x={x} y={950} width={400} height={240} rx={26} fill={alpha(K.bg0, 0.72)} stroke={alpha(K.muted, 0.6)} strokeWidth={4} opacity={clamp01(o)} />
  );
  const slots = (x0: number, filled: number, o: number) =>
    Array.from({ length: TALLY.big }, (_, i) => {
      const cx = x0 + 70 + (i % 3) * 130;
      const cy = 1020 + Math.floor(i / 3) * 100;
      const a = clamp01(filled - i);
      // the sixth ✕ is lighter: one run had 6, the other 5
      const light = i >= TALLY.bigOther;
      return (
        <g key={i} opacity={clamp01(o)}>
          <circle cx={cx} cy={cy} r={36} fill="none" stroke={alpha(K.muted, 0.55)} strokeWidth={4} strokeDasharray="8 8" />
          {a > 0 && <Cross x={cx} y={cy} r={36 * (0.6 + 0.4 * easeOutCubic(a))} o={a * (light ? 0.5 : 1)} />}
        </g>
      );
    });
  const sm = clamp01(st.small ?? 0);
  const bg = clamp01(st.big ?? 0);
  const num = clamp01(st.num ?? 0);
  return (
    <g>
      {/* left of the big phone (x 620-940 from y 340), so the second line clears it */}
      <Label x={380} y={300} text={TXT.tally[0]} o={st.label ?? 0} size={44} />
      <Label x={380} y={356} text={TXT.tally[1]} o={num} size={40} />
      {box(70, sm)}
      {slots(70, 0, sm)}
      {box(610, bg > 0 ? 1 : 0)}
      {slots(610, bg * TALLY.big, bg > 0 ? 1 : 0)}
      <Label x={270} y={1262} text={String(TALLY.small)} o={sm} size={60} color={K.ok} />
      <Label x={810} y={1262} text={TXT.big} o={clamp01((bg - 0.6) / 0.3)} size={60} color={K.roseText} />
    </g>
  );
};
