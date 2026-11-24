import React from 'react';
import { staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { Canvas } from './Canvas.tsx';
import { fitInto, stageBox } from './canvas.ts';
import {
  FOOTNOTE,
  HEADS,
  LEFT,
  MARKET,
  NEUTRAL,
  PAGE,
  PAIR,
  PERSONAL,
  RIGHT,
  RUMOUR,
  TITLE,
  frameState,
  type TwoAccountsProps,
} from './TwoAccounts.state.ts';

export { frameState };
export type { TwoAccountsProps };

// Landscape frame pixels (1920x1080), chalk on the slate. Stage: x 160..1760, y 140..830.
// Both columns share one geometry and one colour: the layout itself is even-handed.
const CHALK = '#eef1f8';
const CHALK_SOFT = '#cfd6e6';
const AMBER = '#fbbf24';
const PAPER = '#f6eedc';
const INK = '#2a2a3a';
const SLATE = '#1b2142';

const COL = { xs: [180, 1180], w: 560, top: 236, bottom: 770, headY: 290 };
const CARD = { y0: 330, h: 96, gap: 12, pad: 14 };
const cardY = (i: number): number => CARD.y0 + i * (CARD.h + CARD.gap);
const CARD_W = COL.w - 2 * CARD.pad;

// The rumour group, laid out large (compact = 0) around its centre, then shrunk into the gap.
const RUM = { cx: 960, cy: 576, x: 570, y: 326, w: 780, h: 500, toY: 352, toS: 0.5 };
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;

const Card: React.FC<{ x: number; y: number; w: number; lines: readonly string[]; o: number; bold?: boolean }> = ({ x, y, w, lines, o, bold }) =>
  o > 0 ? (
    <g opacity={o} transform={`translate(${(1 - o) * 18} 0)`}>
      <rect x={x} y={y} width={w} height={CARD.h} rx={14} fill={alpha(CHALK, 0.07)} stroke={alpha(CHALK, 0.5)} strokeWidth={2.5} />
      <text x={x + 26} fontSize={31} fontWeight={bold ? 800 : 600} fill={CHALK}>
        {lines.map((ln, j) => (
          <tspan key={j} x={x + 26} y={y + (lines.length === 1 ? 59 : 40 + j * 38)}>
            {ln}
          </tspan>
        ))}
      </text>
    </g>
  ) : null;

export const TwoAccounts: React.FC<AnimProps & TwoAccountsProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const T = s.T;
  const vfit = p.vertical ? fitInto(stageBox(false), stageBox(true)).transform : undefined;

  // Title: big in the middle, then up to the top of the board.
  const titleY = lerp(540, 198, s.titleUp);
  const titleSize = lerp(88, 52, s.titleUp);

  // The rumour note: pinned over the board while rows 67-68 play, then cleared (not docked: shrunk,
  // its text was unreadable) as the columns start filling.
  const rs = 1;
  const ry = RUM.cy;
  const rumourO = s.bubble * (1 - s.compact);
  // The column frames sit back under the note, so it reads as pinned on top of them.
  const under = 1 - 0.75 * rumourO;
  // The title page with the crossed-off name: large in the gap between the columns while rows
  // 70-71 play, gone when the neutral card takes the gap.
  const pageO = s.right[2] * (1 - s.neutral);

  // Market line: flat noise, then the jump.
  const chart = { x: 612, y: 512, w: 256, h: 176 };
  const pts = Array.from({ length: 14 }, (_, i) => {
    const x = chart.x + 10 + (i / 13) * (chart.w - 20);
    const base = chart.y + chart.h - 34 + 6 * Math.sin(i * 1.7);
    const up = i >= 10 ? s.jump * 118 * ((i - 9) / 4) : 0;
    return `${x.toFixed(1)},${(base - up).toFixed(1)}`;
  });

  // Bubble tail: tip swings from the market to the two figures.
  const baseX = lerp(880, 1060, s.point);
  const tipX = lerp(760, 1150, s.point);
  const tipY = lerp(500, 482, s.point);

  const frameStroke = alpha(CHALK, 0.42 + 0.4 * s.glow);
  const bob = (ph: number) => 3 * Math.sin(T * 1.8 + ph);

  return (
    <Canvas vertical={p.vertical}>
      <defs>
        <filter id="ta-chalk" x="-5%" y="-20%" width="110%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G" result="d" />
          <feComponentTransfer in="n" result="grain">
            <feFuncA type="linear" slope="1.6" intercept="-0.25" />
          </feComponentTransfer>
          <feComposite in="d" in2="grain" operator="in" result="g" />
          <feMerge>
            <feMergeNode in="g" />
            <feMergeNode in="g" />
          </feMerge>
        </filter>
      </defs>
      {!p.vertical && <image href={staticFile('bg/bg-board.jpg')} x={0} y={0} width={1920} height={1080} preserveAspectRatio="xMidYMid slice" />}
      <g transform={vfit}>
        {/* Title, then the two columns: identical frames, headers and card style. */}
        <g filter="url(#ta-chalk)">
          {s.title > 0 && (
            <g opacity={s.title}>
              <text x={960} y={titleY} textAnchor="middle" fontSize={titleSize} fontWeight={800} fill={CHALK}>
                {TITLE}
              </text>
              <line x1={960 - titleSize * 3.2} x2={960 + titleSize * 3.2} y1={titleY + titleSize * 0.32} y2={titleY + titleSize * 0.32} stroke={alpha(CHALK, 0.55)} strokeWidth={3} strokeLinecap="round" />
            </g>
          )}
          {s.heads > 0 &&
            COL.xs.map((x, k) => (
              <g key={k} opacity={s.heads}>
                <rect
                  opacity={under}
                  x={x}
                  y={COL.top}
                  width={COL.w}
                  height={COL.bottom - COL.top}
                  rx={20}
                  fill={alpha(CHALK, 0.03 + 0.04 * s.glow)}
                  stroke={frameStroke}
                  strokeWidth={3}
                  strokeDasharray="12 9"
                />
                <text x={x + COL.w / 2} y={COL.headY} textAnchor="middle" fontSize={44} fontWeight={800} fill={CHALK}>
                  {HEADS[k]}
                </text>
                <line x1={x + COL.w / 2 - 170} x2={x + COL.w / 2 + 170} y1={COL.headY + 14} y2={COL.headY + 14} stroke={alpha(CHALK, 0.5)} strokeWidth={3} strokeLinecap="round" />
              </g>
            ))}
        </g>

        {/* Left column: OpenAI's account. */}
        {LEFT.map((lines, i) => (
          <Card key={`l${i}`} x={COL.xs[0] + CARD.pad} y={cardY(i)} w={CARD_W} lines={lines} o={s.left[i]} />
        ))}

        {/* Right column: Buckmaster's account; the third card holds the title page. */}
        {RIGHT.map((lines, i) => (
          <Card key={`r${i}`} x={COL.xs[1] + CARD.pad} y={cardY(i)} w={CARD_W} lines={lines} o={s.right[i]} bold={i === 3} />
        ))}
        {pageO > 0 && (
          <g opacity={pageO}>
            <path
              d={`M 1112 520 C 1150 520 1150 ${cardY(2) + CARD.h / 2} ${COL.xs[1] + CARD.pad - 4} ${cardY(2) + CARD.h / 2}`}
              fill="none"
              stroke={alpha(CHALK, 0.6)}
              strokeWidth={3}
              strokeDasharray="8 8"
            />
            <g transform={`translate(${810 + (1 - s.right[2]) * 40} 360) rotate(-3 150 130)`}>
              <rect x={6} y={8} width={300} height={260} rx={10} fill="#000" opacity={0.3} />
              <rect x={0} y={0} width={300} height={260} rx={10} fill={PAPER} stroke={alpha(INK, 0.6)} strokeWidth={2.5} />
              <rect x={40} y={26} width={220} height={14} rx={6} fill={alpha(INK, 0.75)} />
              <rect x={70} y={52} width={160} height={10} rx={5} fill={alpha(INK, 0.45)} />
              <text x={150} y={128} textAnchor="middle" fontSize={42} fontWeight={800} fill={INK} opacity={1 - 0.3 * s.cross}>
                {PAGE.crossed}
              </text>
              <text x={150} y={188} textAnchor="middle" fontSize={42} fontWeight={800} fill={INK}>
                {PAGE.kept}
              </text>
              <rect x={80} y={222} width={140} height={8} rx={4} fill={alpha(INK, 0.3)} />
              {s.cross > 0 && <line x1={78} y1={114} x2={78 + 144 * s.cross} y2={114} stroke="#e11d48" strokeWidth={6} strokeLinecap="round" />}
            </g>
          </g>
        )}

        {/* The rumour: a pinned note over the board, later shrunk into the gap and cleared. */}
        {rumourO > 0 && (
          <g opacity={rumourO} transform={`translate(${RUM.cx} ${ry}) scale(${rs}) translate(${-RUM.cx} ${-RUM.cy})`}>
            <rect x={RUM.x} y={RUM.y} width={RUM.w} height={RUM.h} rx={24} fill={alpha(SLATE, 0.92)} stroke={alpha(CHALK, 0.35)} strokeWidth={2.5} />
            {/* Speech bubble and its tail. */}
            <g transform={`translate(0 ${bob(0)})`}>
              <path d={`M ${baseX - 24} 428 L ${tipX} ${tipY} L ${baseX + 24} 428 Z`} fill={alpha(C.card, 0.98)} stroke={alpha(AMBER, 0.85)} strokeWidth={3} strokeLinejoin="round" />
              <rect x={600} y={340} width={720} height={92} rx={46} fill={alpha(C.card, 0.98)} stroke={alpha(AMBER, 0.85)} strokeWidth={3} />
              <rect x={baseX - 22} y={424} width={44} height={8} fill={alpha(C.card, 0.98)} />
              <text x={960} y={398} textAnchor="middle" fontSize={34} fontWeight={700} fontStyle="italic" fill={CHALK}>
                {RUMOUR}
              </text>
            </g>
            {/* The small prediction-market chart. */}
            {s.chart > 0 && (
              <g opacity={s.chart}>
                <line x1={chart.x} y1={chart.y} x2={chart.x} y2={chart.y + chart.h} stroke={alpha(CHALK, 0.6)} strokeWidth={3} strokeLinecap="round" />
                <line x1={chart.x} y1={chart.y + chart.h} x2={chart.x + chart.w} y2={chart.y + chart.h} stroke={alpha(CHALK, 0.6)} strokeWidth={3} strokeLinecap="round" />
                <polyline points={pts.join(' ')} fill="none" stroke={AMBER} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - s.chart} />
                {s.jump > 0.6 && (
                  <path d="M 0 18 L 0 -14 M -11 -3 L 0 -14 L 11 -3" transform={`translate(${chart.x + chart.w + 18} ${chart.y + 40})`} fill="none" stroke={AMBER} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" opacity={(s.jump - 0.6) / 0.4} />
                )}
                <text x={chart.x + chart.w / 2} y={chart.y + chart.h + 46} textAnchor="middle" fontSize={30} fontWeight={600} fill={CHALK_SOFT}>
                  {MARKET}
                </text>
              </g>
            )}
            {/* The two generic figures the rumour was really about. */}
            {s.pair > 0 && (
              <g opacity={s.pair} transform={`translate(0 ${(1 - s.pair) * 20 + bob(1.3)})`}>
                <image href={staticFile('cast/fix-pair.png')} x={1160 - (528 / 576) * 142} y={470} width={(528 / 576) * 284} height={284} />
                <text x={1160} y={782} textAnchor="middle" fontSize={30} fontWeight={700} fill={CHALK}>
                  {PAIR}
                </text>
              </g>
            )}
            {s.personal > 0 && (
              <text x={1160} y={816} textAnchor="middle" fontSize={28} fontWeight={700} fill={AMBER} opacity={s.personal}>
                {PERSONAL}
              </text>
            )}
          </g>
        )}

        {/* Neutral card BETWEEN the columns: in neither of them. */}
        {s.neutral > 0 && (
          <g opacity={s.neutral} transform={`translate(0 ${(1 - s.neutral) * 22 - 70})`}>
            <rect x={772} y={466} width={376} height={250} rx={18} fill={alpha(C.card, 0.96)} stroke={alpha(C.accentText, 0.65)} strokeWidth={2.5} />
            <text x={960} y={510} textAnchor="middle" fontSize={28} fontWeight={800} fill={C.accentText}>
              {NEUTRAL.who}
            </text>
            <text x={960} fontSize={30} fontWeight={600} fill={CHALK} textAnchor="middle">
              {NEUTRAL.lines.map((ln, j) => (
                <tspan key={j} x={960} y={556 + j * 40}>
                  {ln}
                </tspan>
              ))}
            </text>
          </g>
        )}

        {/* Both stay, neither stamped. */}
        {s.footnote > 0 && (
          <text x={960} y={812 - (1 - s.footnote) * 10} textAnchor="middle" fontSize={30} fontWeight={600} fontStyle="italic" fill={CHALK_SOFT} opacity={s.footnote}>
            {FOOTNOTE}
          </text>
        )}
      </g>
    </Canvas>
  );
};
