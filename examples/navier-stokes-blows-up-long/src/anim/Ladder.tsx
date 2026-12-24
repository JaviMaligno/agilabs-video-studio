import React from 'react';
import { staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { Canvas } from './Canvas.tsx';
import { fitInto, stageBox } from './canvas.ts';
import {
  ANNOUNCEMENT,
  CASCADE_LABEL,
  CASCADE_RINGS,
  DAYS,
  FOUND_NONE,
  GAPS_NOTE,
  NAMES,
  PARAGRAPH,
  QUOTES,
  REFS_NEW,
  REFS_V1,
  RUNGS,
  SEARCH,
  V1_LABEL,
  V2_LABEL,
  WEEKS_LABEL,
  frameState,
  type LadderProps,
  type LadderState,
  ASIDE_TITLE,
  ASIDE_WHAT,
  ASIDE_WHEN,
} from './Ladder.state.ts';

export { frameState };
export type { LadderProps };

// Laid out in landscape frame pixels (1920x1080), chalk on the slate; the vertical cut fits the
// same drawing into its stage. Stage: y 140-830, x 160-1760; the band under 830 is the captions'.
const FULL = { x: 0, y: 0, w: 1920, h: 1080 };
const CHALK = '#eef1f8';
const CHALK_SOFT = '#cfd6e6';
const AMBER = '#fbbf24';
const GREEN = '#5ee69a';
const RED = '#f87171';
const INK = '#1c1a3a';
const PAPER = '#f4ecdc';
const PAPER_NEW = '#f6f5fd';
const TEAM: Record<string, string> = { madrid: AMBER, ab: GREEN, openai: C.accentText, none: C.muted };

/** Figure images (trimmed sizes) and where they stand in madrid / quotes. */
// Generic chalk figures (no likeness): the names are set in code under them.
const FIG_A = { src: 'cast/fix-madrid-a.png', w: 361, h: 850 };
const FIG_B = { src: 'cast/fix-madrid-b.png', w: 353, h: 872 };
const SCREENS = { src: 'cast/ladder-screens.png', w: 1644, h: 928 };
const TIDY = { src: 'cast/fix-tidy.png', w: 297, h: 863 };
const FIG_H = 400;
const FEET = 758;

const hash = (n: number): number => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
const rise = (a: number, px = 16) => `translate(0 ${(1 - a) * px})`;

const ChalkDefs: React.FC = () => (
  <defs>
    <filter id="ld-chalk" x="-5%" y="-20%" width="110%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="5" result="n" />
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
    <filter id="ld-glow" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="8" />
    </filter>
  </defs>
);

/** A name (or label) chip on the slate. */
const Chip: React.FC<{ cx: number; y: number; w: number; h?: number; a: number; stroke?: string; children: React.ReactNode }> = ({ cx, y, w, h = 60, a, stroke = alpha(C.accentText, 0.55), children }) =>
  a <= 0 ? null : (
    <g opacity={a} transform={rise(a, 12)}>
      <rect x={cx - w / 2} y={y} width={w} height={h} rx={h / 2} fill={alpha(C.card, 0.94)} stroke={stroke} strokeWidth={2.5} />
      {children}
    </g>
  );

/** Magnifier icon centred at (x, y). */
const Lens: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 1, color = INK }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={-4} cy={-4} r={13} fill="none" stroke={color} strokeWidth={4.5} />
    <line x1={6} y1={6} x2={17} y2={17} stroke={color} strokeWidth={5.5} strokeLinecap="round" />
  </g>
);

// ---------------------------------------------------------------- madrid + quotes

const Madrid: React.FC<{ s: LadderState; quotes: boolean }> = ({ s, quotes }) => {
  const T = s.T;
  // The pair moves left in quotes to make room for the two cards.
  const shift = quotes ? -30 : 0;
  const board = { x: 260 + shift, y: 166, w: 900, h: 380 };
  const wA = (FIG_A.w / FIG_A.h) * FIG_H;
  const wB = (FIG_B.w / FIG_B.h) * FIG_H;
  const ax = 250 + shift;
  const bx = 900 + shift;
  const nameGlow = quotes ? Math.max(s.credit, s.heroes) : 0;
  const nameStroke = alpha(AMBER, 0.55 + 0.45 * nameGlow);
  const ringR = [78, 47, 28, 17, 10];
  return (
    <g>
      {/* The blackboard in the Madrid office. */}
      {s.board > 0 && (
        <g opacity={s.board} transform={rise(s.board, 20)}>
          <rect x={board.x - 16} y={board.y - 16} width={board.w + 32} height={board.h + 32} rx={10} fill="#6b4a2b" stroke="#3b2816" strokeWidth={3} />
          <rect x={board.x} y={board.y} width={board.w} height={board.h} rx={4} fill="#1f3a33" />
          <rect x={board.x + 40} y={board.y + board.h + 6} width={board.w - 80} height={10} rx={4} fill="#8a6440" />
          <g filter="url(#ld-chalk)">
            <text x={board.x + 30} y={board.y + 52} fontSize={34} fontWeight={700} fill={alpha(CHALK, 0.85)} opacity={Math.min(1, s.sketch * 3)}>
              Madrid
            </text>
            {/* Chalk sketch: rings at smaller and smaller scales, and the equations. */}
            {ringR.map((r, k) => {
              let cx = board.x + 520;
              let cy = board.y + 250;
              for (let j = 1; j <= k; j++) {
                cx += (ringR[j - 1] - ringR[j]) * 0.6;
                cy += (ringR[j - 1] - ringR[j]) * 0.45;
              }
              const circ = 2 * Math.PI * r;
              const dk = Math.min(1, Math.max(0, s.sketch * 6 - k * 0.6));
              return <circle key={k} cx={cx} cy={cy} r={r} fill="none" stroke={CHALK} strokeWidth={3.5} strokeDasharray={circ} strokeDashoffset={(1 - dk) * circ} opacity={0.85} />;
            })}
            <text x={board.x + 180} y={board.y + 120} fontSize={34} fill={alpha(CHALK, 0.8)} opacity={Math.max(0, Math.min(1, s.sketch * 2 - 0.4))}>
              ∂ₜu + (u·∇)u = −∇p + νΔu + f
            </text>
            <text x={board.x + 180} y={board.y + 180} fontSize={34} fill={alpha(CHALK, 0.7)} opacity={Math.max(0, Math.min(1, s.sketch * 2 - 0.8))}>
              ∇·u = 0
            </text>
            <path
              d={`M ${board.x + 180} ${board.y + 300} q 40 -36 80 0 t 80 0 t 80 0`}
              fill="none"
              stroke={alpha(CHALK, 0.6)}
              strokeWidth={3}
              strokeDasharray={300}
              strokeDashoffset={(1 - Math.max(0, Math.min(1, s.sketch * 2 - 1))) * 300}
            />
          </g>
        </g>
      )}

      {/* Small figures elsewhere, staring at screens. */}
      {s.screens > 0 && (
        <g opacity={0.9 * s.screens} transform={`translate(${(1 - s.screens) * 60} 0)`}>
          <line x1={1222} y1={250} x2={1222} y2={780} stroke={alpha(CHALK, 0.28)} strokeWidth={3} strokeDasharray="10 12" />
          <ellipse cx={1500} cy={772} rx={250} ry={12} fill="#000" opacity={0.3} />
          <image href={staticFile(SCREENS.src)} x={1262} y={772 - 270} width={(SCREENS.w / SCREENS.h) * 270} height={270} />
        </g>
      )}

      {/* The two generic figures. */}
      {s.figA > 0 && (
        <g opacity={s.figA} transform={`translate(0 ${(1 - s.figA) * 30 + 2 * Math.sin(T * 1.3)})`}>
          <ellipse cx={ax + wA / 2} cy={FEET} rx={wA * 0.55} ry={10} fill="#000" opacity={0.35} />
          <image href={staticFile(FIG_A.src)} x={ax} y={FEET - FIG_H} width={wA} height={FIG_H} />
        </g>
      )}
      {s.figB > 0 && (
        <g opacity={s.figB} transform={`translate(0 ${(1 - s.figB) * 30 + 2 * Math.sin(T * 1.1 + 1.7)})`}>
          <ellipse cx={bx + wB / 2} cy={FEET} rx={wB * 0.45} ry={10} fill="#000" opacity={0.35} />
          <image href={staticFile(FIG_B.src)} x={bx} y={FEET - FIG_H} width={wB} height={FIG_H} />
        </g>
      )}
      <Chip cx={ax + wA / 2} y={FEET + 8} w={300} a={s.nameA} stroke={nameStroke}>
        <text x={ax + wA / 2} y={FEET + 50} textAnchor="middle" fontSize={34} fontWeight={800} fill={C.text}>
          {NAMES[0]}
        </text>
      </Chip>
      <Chip cx={bx + wB / 2} y={FEET + 8} w={400} a={s.nameB} stroke={nameStroke}>
        <text x={bx + wB / 2} y={FEET + 50} textAnchor="middle" fontSize={34} fontWeight={800} fill={C.text}>
          {NAMES[1]}
        </text>
      </Chip>
    </g>
  );
};

/** A tiny generic chalk bust (no likeness): head and shoulders. */
const Bust: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`} fill="none" stroke={CHALK} strokeWidth={3.5} strokeLinecap="round">
    <circle cx={0} cy={-14} r={15} />
    <path d="M -26 26 Q -24 4 0 4 Q 24 4 26 26" />
  </g>
);

const QuoteCards: React.FC<{ s: LadderState }> = ({ s }) => {
  const x = 1160;
  const w = 580;
  const [q1, q2] = QUOTES;
  return (
    <g>
      {s.card1 > 0 && (
        <g opacity={s.card1} transform={`translate(${(1 - s.card1) * 80} 0)`}>
          <rect x={x} y={172} width={w} height={300} rx={22} fill={alpha(C.card, 0.95)} stroke={alpha(AMBER, 0.6)} strokeWidth={2.5} />
          <Bust x={x + 52} y={232} />
          <text x={x + 96} y={244} fontSize={38} fontWeight={800} fill={C.text}>
            {q1.who}
          </text>
          <rect x={x + w - 190} y={210} width={160} height={44} rx={22} fill="none" stroke={alpha(C.muted, 0.8)} strokeWidth={2} />
          <text x={x + w - 110} y={240} textAnchor="middle" fontSize={26} fontWeight={600} fill={C.muted}>
            {q1.kind}
          </text>
          <text x={x + 36} fontSize={36} fontWeight={600} fontStyle="italic" fill={CHALK_SOFT}>
            <tspan x={x + 36} y={322}>
              the credit for the basic idea
            </tspan>
            <tspan x={x + 36} y={368}>
              goes to
            </tspan>
            <tspan x={x + 36} y={418} fill={AMBER} fontWeight={800} fontStyle="normal">
              Córdoba and Martínez-Zoroa
            </tspan>
          </text>
          {s.credit > 0 && <line x1={x + 36} y1={434} x2={x + 36 + 488 * s.credit} y2={434} stroke={AMBER} strokeWidth={4} strokeLinecap="round" />}
        </g>
      )}
      {s.card2 > 0 && (
        <g opacity={s.card2} transform={`translate(${(1 - s.card2) * 80} 0)`}>
          <rect x={x} y={500} width={w} height={250} rx={22} fill={alpha(C.card, 0.95)} stroke={alpha(C.accentText, 0.6)} strokeWidth={2.5} />
          <Bust x={x + 52} y={560} />
          <text x={x + 96} y={572} fontSize={38} fontWeight={800} fill={C.text}>
            {q2.who}
          </text>
          <rect x={x + w - 190} y={538} width={160} height={44} rx={22} fill="none" stroke={alpha(C.muted, 0.8)} strokeWidth={2} />
          <text x={x + w - 110} y={568} textAnchor="middle" fontSize={26} fontWeight={600} fill={C.muted}>
            {q2.kind}
          </text>
          <text x={x + w / 2} y={676} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.text}>
            “{q2.text}”
          </text>
          {s.heroes > 0 && <line x1={x + 52} y1={700} x2={x + 52 + (w - 104) * s.heroes} y2={700} stroke={C.accentText} strokeWidth={5} strokeLinecap="round" />}
        </g>
      )}
    </g>
  );
};

// ---------------------------------------------------------------- cascade

const RING0 = { x: 720, y: 470, r: 300 };
const RATIO = 0.58;
const DIR = (() => {
  const dx = 0.8;
  const dy = 0.55;
  const n = Math.hypot(dx, dy);
  return { x: dx / n, y: dy / n };
})();
const RINGS = (() => {
  const out: { x: number; y: number; r: number }[] = [RING0];
  for (let k = 1; k < CASCADE_RINGS; k++) {
    const p = out[k - 1];
    const r = p.r * RATIO;
    out.push({ x: p.x + (p.r - r) * 0.7 * DIR.x, y: p.y + (p.r - r) * 0.7 * DIR.y, r });
  }
  return out;
})();

const Cascade: React.FC<{ s: LadderState }> = ({ s }) => {
  const T = s.T;
  return (
    <g>
      {RINGS.map((ring, k) => {
        const d = s.rings[k];
        if (d <= 0) return null;
        const lit = s.lit[k];
        const circ = 2 * Math.PI * ring.r;
        const spin = T * (20 + 45 * lit) * (1 + k * 0.35) * (k % 2 ? -1 : 1);
        const col = lit > 0 ? AMBER : CHALK;
        return (
          <g key={k}>
            {lit > 0 && <circle cx={ring.x} cy={ring.y} r={ring.r} fill={alpha(AMBER, 0.1 * lit)} stroke={alpha(AMBER, 0.55 * lit)} strokeWidth={14} filter="url(#ld-glow)" />}
            <g filter="url(#ld-chalk)">
              <circle cx={ring.x} cy={ring.y} r={ring.r} fill="none" stroke={col} strokeWidth={Math.max(2.5, 5 - k * 0.4)} strokeDasharray={circ} strokeDashoffset={(1 - d) * circ} opacity={0.6 + 0.4 * Math.max(d, lit)} />
            </g>
            {/* Swirl arrows on the ring, spinning faster once lit. */}
            {d >= 1 &&
              [0, 120, 240].map((a0) => (
                <g key={a0} transform={`translate(${ring.x} ${ring.y}) rotate(${a0 + spin})`}>
                  <path
                    d={`M ${ring.r} 0 l ${-Math.max(5, ring.r * 0.09)} ${-Math.max(6, ring.r * 0.1)} M ${ring.r} 0 l ${Math.max(5, ring.r * 0.09)} ${-Math.max(6, ring.r * 0.1)}`}
                    stroke={col}
                    strokeWidth={Math.max(2, 4.5 - k * 0.4)}
                    strokeLinecap="round"
                    fill="none"
                  />
                </g>
              ))}
          </g>
        );
      })}
      {/* The pump: a pulse from each lit ring into the next, smaller one. */}
      {RINGS.slice(1).map((ring, j) => {
        const k = j + 1;
        const a = s.lit[k];
        if (a <= 0 || a >= 1) return null;
        const p = RINGS[k - 1];
        const x = lerp(p.x, ring.x, a);
        const y = lerp(p.y, ring.y, a);
        return <circle key={k} cx={x} cy={y} r={Math.max(5, ring.r * 0.12)} fill={AMBER} opacity={Math.sin(Math.PI * a)} />;
      })}
      {/* Dots trailing off past the last ring: it never stops. */}
      {s.rings[CASCADE_RINGS - 1] >= 1 &&
        [1, 2, 3].map((i) => {
          const last = RINGS[CASCADE_RINGS - 1];
          return <circle key={i} cx={last.x + DIR.x * (last.r + i * 16)} cy={last.y + DIR.y * (last.r + i * 16)} r={3.5 - i * 0.6} fill={s.lit[CASCADE_RINGS - 1] > 0 ? AMBER : CHALK} opacity={0.8} />;
        })}
      {s.label > 0 && (
        <g opacity={s.label} transform={rise(s.label, 18)} filter="url(#ld-chalk)">
          <text x={1470} y={330} textAnchor="middle" fontSize={84} fontWeight={800} fill={AMBER}>
            infinite
          </text>
          <text x={1470} y={420} textAnchor="middle" fontSize={84} fontWeight={800} fill={AMBER}>
            cascade
          </text>
          <title>{CASCADE_LABEL}</title>
        </g>
      )}
    </g>
  );
};

// ---------------------------------------------------------------- rungs

const LAD = { railL: 250, railR: 1670, x: 296, w: 1328, h: 104, y0: 690, step: 130 };
const rungY = (i: number): number => LAD.y0 - i * LAD.step;

const Rungs: React.FC<{ s: LadderState }> = ({ s }) => {
  const fy = rungY(s.focus);
  return (
    <g>
      {/* Rails. */}
      <g filter="url(#ld-chalk)" stroke={alpha(CHALK, 0.75)} strokeWidth={7} strokeLinecap="round">
        <line x1={LAD.railL} y1={rungY(4) - 20} x2={LAD.railL} y2={rungY(0) + LAD.h + 40} opacity={s.rung[0]} />
        <line x1={LAD.railR} y1={rungY(4) - 20} x2={LAD.railR} y2={rungY(0) + LAD.h + 40} opacity={s.rung[0]} />
      </g>
      {/* Focus on the newest rung. */}
      {s.focusOn > 0 && <rect x={LAD.x - 12} y={fy - 10} width={LAD.w + 24} height={LAD.h + 20} rx={20} fill="none" stroke={alpha(CHALK, 0.5 * s.focusOn)} strokeWidth={3} strokeDasharray="12 9" />}
      {RUNGS.map((r, i) => {
        const y = rungY(i);
        // The aside card covers the rungs above Alpöge's, and their ends would peek out at its
        // sides: they leave while it is up.
        const hide = i > 2 ? 1 - s.aside : 1;
        const a = s.rung[i] * hide;
        const empty = i === 4;
        const slot = (i === 2 || i === 3) ? s.gaps * (1 - s.rung[i]) * hide : 0;
        const col = TEAM[r.team];
        return (
          <g key={i}>
            {/* Dashed empty gap where rungs 3 and 4 will go. */}
            {slot > 0 && (
              <rect x={LAD.x} y={y} width={LAD.w} height={LAD.h} rx={12} fill="none" stroke={alpha(CHALK, 0.55 * slot)} strokeWidth={3} strokeDasharray="14 10" />
            )}
            {a > 0 && (
              <g opacity={a} transform={`translate(${(1 - a) * -40} 0)`}>
                <rect
                  x={LAD.x}
                  y={y}
                  width={LAD.w}
                  height={LAD.h}
                  rx={12}
                  fill={empty ? alpha(C.card, 0.25) : alpha(C.card, 0.94)}
                  stroke={empty ? alpha(C.muted, 0.8) : alpha(col, 0.75)}
                  strokeWidth={empty ? 3 : 3}
                  strokeDasharray={empty ? '14 10' : undefined}
                />
                {!empty && <rect x={LAD.x} y={y} width={14} height={LAD.h} rx={7} fill={col} />}
                <text x={LAD.x + 40} y={empty ? y + 66 : y + 48} fontSize={42} fontWeight={800} fill={empty ? C.muted : C.text}>
                  {r.what}
                </text>
                {r.how && (
                  <text x={LAD.x + 40} y={y + 88} fontSize={30} fontWeight={600} fill={CHALK_SOFT}>
                    {r.how}
                  </text>
                )}
                <text x={LAD.x + LAD.w - 36} y={y + 66} textAnchor="end" fontSize={40} fontWeight={800} fill={col} fontStyle={empty ? 'italic' : undefined}>
                  {r.who}
                </text>
              </g>
            )}
          </g>
        );
      })}
      {/* The aside on rung 3 (row 61b), drawn so it reads without the words: the rest of the
          ladder dims, Alpöge's name on rung 3 lights up, and a line ties it to a card with the
          Riemann video's own picture (the walker at the paper mountain, the robot with the
          lantern). OpenAI's rung arrives after it, at the end of the line. */}
      {s.aside > 0 && (() => {
        const r3 = rungY(2);
        const nameX = LAD.x + LAD.w - 36 - 412; // "Alpöge" starts here in "Alpöge & Buckmaster"
        const card = { x: 470, y: 112, w: 980, h: 290 };
        const img = { w: 390, h: 260 };
        return (
          <g opacity={s.aside}>
            {/* Whole-frame dim with a hole around rung 3, so only Alpöge's rung stays lit. */}
            <path
              d={`M0 0 H1920 V1080 H0 Z M${LAD.x - 10} ${r3 - 10} V${r3 + LAD.h + 10} H${LAD.x + LAD.w + 10} V${r3 - 10} Z`}
              fillRule="evenodd"
              fill={C.bg0}
              opacity={0.62}
            />
            <rect x={LAD.x - 8} y={r3 - 8} width={LAD.w + 16} height={LAD.h + 16} rx={16} fill="none" stroke={TEAM.ab} strokeWidth={4} />
            <line x1={nameX} y1={r3 + 82} x2={nameX + 128} y2={r3 + 82} stroke={TEAM.ab} strokeWidth={5} strokeLinecap="round" />
            <path d={`M${nameX + 64} ${r3 - 10} L${nameX + 64} ${card.y + card.h}`} stroke={TEAM.ab} strokeWidth={4} strokeDasharray="10 8" fill="none" />
            <rect x={card.x} y={card.y} width={card.w} height={card.h} rx={22} fill={alpha(C.card, 0.97)} stroke={alpha(TEAM.ab, 0.9)} strokeWidth={3} />
            <clipPath id="ladder-riemann-art">
              <rect x={card.x + 15} y={card.y + 15} width={img.w} height={img.h} rx={14} />
            </clipPath>
            <image href={staticFile('cast/riemann-art.jpg')} x={card.x + 15} y={card.y + 15} width={img.w} height={img.h} preserveAspectRatio="xMidYMid slice" clipPath="url(#ladder-riemann-art)" />
            <text x={card.x + img.w + 50} y={card.y + 92} fontSize={50} fontWeight={800} fill={TEAM.ab}>
              {ASIDE_TITLE}
            </text>
            <text x={card.x + img.w + 50} y={card.y + 162} fontSize={38} fontWeight={700} fill={C.text}>
              {ASIDE_WHAT}
            </text>
            <text x={card.x + img.w + 50} y={card.y + 218} fontSize={32} fontWeight={600} fill={CHALK_SOFT}>
              {ASIDE_WHEN}
            </text>
          </g>
        );
      })()}
      {/* Bracket tying rungs 1-2 to the Madrid pair, so "with Zheng" reads as theirs too. */}
      {s.rung[1] > 0 && (
        <g opacity={s.rung[1]}>
          <path d={`M 1690 ${rungY(1) + 8} h 14 V ${rungY(0) + LAD.h - 8} h -14`} fill="none" stroke={AMBER} strokeWidth={4} strokeLinecap="round" />
          <text x={1738} y={(rungY(1) + rungY(0) + LAD.h) / 2} textAnchor="middle" fontSize={30} fontWeight={800} fill={AMBER} transform={`rotate(-90 1738 ${(rungY(1) + rungY(0) + LAD.h) / 2})`} dy={10}>
            Madrid
          </text>
        </g>
      )}
      {s.gapNote > 0 && (
        <text x={LAD.x + LAD.w / 2} y={rungY(2) + LAD.h / 2 + 12} textAnchor="middle" fontSize={36} fontWeight={700} fill={AMBER} opacity={s.gapNote}>
          {GAPS_NOTE}
        </text>
      )}
    </g>
  );
};

// ---------------------------------------------------------------- slop

const SLOP_PAGE = { x: 760, y: 176, w: 520, h: 630 };
const SLOP_LINES = 15;

const Slop: React.FC<{ s: LadderState }> = ({ s }) => {
  const T = s.T;
  const P = SLOP_PAGE;
  const k = s.tidy;
  const TIDY_H = 470;
  const wT = (TIDY.w / TIDY.h) * TIDY_H;
  return (
    <g>
      {s.person > 0 && (
        <g opacity={s.person} transform={`translate(${(1 - s.person) * -40} ${2 * Math.sin(T * 1.2)})`}>
          <ellipse cx={520 + wT / 2} cy={792} rx={wT * 0.55} ry={10} fill="#000" opacity={0.35} />
          <image href={staticFile(TIDY.src)} x={520} y={792 - TIDY_H} width={wT} height={TIDY_H} />
        </g>
      )}
      {s.page > 0 && (
        <g opacity={s.page} transform={`translate(${P.x + P.w / 2} ${P.y + P.h / 2}) rotate(${lerp(-4 + 0.6 * Math.sin(T), 0, k)}) translate(${-P.x - P.w / 2} ${-P.y - P.h / 2}) ${rise(s.page, 24)}`}>
          <rect x={P.x + 6} y={P.y + 8} width={P.w} height={P.h} rx={8} fill="#000" opacity={0.3} />
          <rect x={P.x} y={P.y} width={P.w} height={P.h} rx={8} fill={lerp(0, 1, k) > 0.5 ? PAPER_NEW : PAPER} stroke={alpha(INK, 0.35)} strokeWidth={2} />
          {/* Machine author: a tiny robot head in the corner. */}
          <g transform={`translate(${P.x + 40} ${P.y + 40})`} opacity={1 - 0.7 * k}>
            <rect x={-16} y={-14} width={32} height={26} rx={7} fill={C.accent2} />
            <circle cx={-6} cy={-2} r={3.5} fill={PAPER_NEW} />
            <circle cx={6} cy={-2} r={3.5} fill={PAPER_NEW} />
            <line x1={0} y1={-14} x2={0} y2={-24} stroke={C.accent2} strokeWidth={3} />
            <circle cx={0} cy={-26} r={3.5} fill={C.accent2} />
          </g>
          {Array.from({ length: SLOP_LINES }, (_, i) => {
            const tidyY = P.y + 100 + i * 34 + (i >= 7 ? 22 : 0);
            const messY = P.y + 92 + i * 33 + (hash(i + 3) - 0.5) * 26;
            const y = lerp(messY, tidyY, k);
            const words = 3 + Math.floor(hash(i + 11) * 4);
            const end = i === 6 || i === SLOP_LINES - 1;
            const total = end ? 0.55 : 1;
            let x = P.x + 40 + lerp((hash(i + 21) - 0.3) * 60, 0, k);
            const parts: React.ReactNode[] = [];
            for (let j = 0; j < words; j++) {
              const ww = ((P.w - 80) * total) / words - 12 + lerp((hash(i * 9 + j) - 0.5) * 60, 0, k);
              const yy = y + lerp((hash(i * 13 + j) - 0.5) * 12, 0, k);
              if (x + 14 > P.x + P.w - 30) break;
              parts.push(<rect key={j} x={x} y={yy} width={Math.min(Math.max(14, ww), P.x + P.w - 30 - x)} height={9} rx={4} fill={INK} opacity={0.5} transform={`rotate(${lerp((hash(i * 5 + j) - 0.5) * 8, 0, k)} ${x} ${yy})`} />);
              x += Math.max(14, ww) + 12;
            }
            return <g key={i}>{parts}</g>;
          })}
          {/* The mess: scribbles, crossings-out and red marks that go as it is tidied. */}
          <g opacity={1 - k}>
            {Array.from({ length: 6 }, (_, j) => {
              const y = P.y + 120 + hash(j + 40) * (P.h - 180);
              const x = P.x + 50 + hash(j + 60) * (P.w - 200);
              return (
                <path
                  key={j}
                  d={`M ${x} ${y} q 30 -26 60 0 t 60 0 t 50 -6`}
                  fill="none"
                  stroke={j % 2 ? RED : INK}
                  strokeWidth={j % 2 ? 4 : 3}
                  opacity={0.7}
                />
              );
            })}
            {Array.from({ length: 4 }, (_, j) => {
              const y = P.y + 140 + hash(j + 80) * (P.h - 200);
              return <line key={j} x1={P.x + 50} y1={y} x2={P.x + P.w - 60 - hash(j) * 120} y2={y + 6} stroke={RED} strokeWidth={4} opacity={0.75} />;
            })}
            {Array.from({ length: 3 }, (_, j) => (
              <text key={j} x={P.x + P.w - 70 - j * 40} y={P.y + 200 + j * 150} fontSize={44} fontWeight={800} fill={RED} opacity={0.8} transform={`rotate(${-12 + j * 9} ${P.x + P.w - 70} ${P.y + 200 + j * 150})`}>
                ?!
              </text>
            ))}
          </g>
          {/* Clean page: a title bar once tidy. */}
          <rect x={P.x + 90} y={P.y + 30} width={(P.w - 180) * k} height={16} rx={6} fill={INK} opacity={0.75 * k} />
        </g>
      )}
      {/* "two weeks": fourteen days crossed off while the page is tidied. */}
      {s.weeks > 0 && (
        <g opacity={s.weeks} transform={rise(s.weeks, 16)}>
          <text x={1530} y={330} textAnchor="middle" fontSize={70} fontWeight={800} fill={AMBER}>
            {WEEKS_LABEL}
          </text>
          {Array.from({ length: DAYS }, (_, i) => {
            const c = i % 7;
            const r = Math.floor(i / 7);
            const x = 1360 + c * 50;
            const y = 380 + r * 56;
            const done = s.days * DAYS > i + 0.5;
            return (
              <g key={i}>
                <rect x={x} y={y} width={40} height={44} rx={6} fill={alpha(C.card, 0.9)} stroke={alpha(CHALK, 0.6)} strokeWidth={2} />
                {done && <path d={`M ${x + 8} ${y + 10} L ${x + 32} ${y + 34} M ${x + 32} ${y + 10} L ${x + 8} ${y + 34}`} stroke={AMBER} strokeWidth={4} strokeLinecap="round" />}
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
};

// ---------------------------------------------------------------- refs

const PAGE = { x: 200, y: 150, w: 720, h: 668 };
const LIST_TOP = 292;

const Refs: React.FC<{ s: LadderState }> = ({ s }) => {
  const P = PAGE;
  // v1: sixteen named lines, one size. v2: the other lines turn into grey bars and the three
  // that are theirs grow, so they read on a phone (their rows take the room the bars give up).
  const n1 = REFS_V1.length;
  const all = [...REFS_V1.map((text) => ({ text, theirs: false, added: false })), ...REFS_NEW.map((r) => ({ ...r, added: true }))];
  const rows = (() => {
    let y = LIST_TOP;
    let prev = 0;
    return all.map((r, i) => {
      const step = lerp(31, r.theirs ? 38 : 20, s.v2);
      // Each row is centred in its own band, so a tall row pushes both neighbours away.
      if (i) y += (prev + step) / 2;
      prev = step;
      return { y, step, font: lerp(25, r.theirs ? 29 : 20, s.v2), num: lerp(25, r.theirs ? 22 : 18, s.v2) };
    });
  })();
  const step = 31;
  const scanY = LIST_TOP + s.scan * n1 * step;
  const firstTheirs = rows[all.findIndex((r) => r.theirs)];
  const annScanY = 620 + s.annScan * 150;
  const count = s.v2 >= 0.5 ? 22 : 16;
  return (
    <g>
      {s.page > 0 && (
        <g opacity={s.page} transform={rise(s.page, 24)}>
          <rect x={P.x + 6} y={P.y + 8} width={P.w} height={P.h} rx={8} fill="#000" opacity={0.3} />
          <rect x={P.x} y={P.y} width={P.w} height={P.h} rx={8} fill={PAPER_NEW} stroke={alpha(INK, 0.35)} strokeWidth={2} />
          {/* Header: v1 -> v2. */}
          <text x={P.x + 36} y={P.y + 62} fontSize={42} fontWeight={800} fill={INK} opacity={1 - s.v2}>
            {V1_LABEL}
          </text>
          <text x={P.x + 36} y={P.y + 62} fontSize={42} fontWeight={800} fill={C.accent} opacity={s.v2}>
            {V2_LABEL}
          </text>
          <g transform={`translate(${P.x + P.w - 120} ${P.y + 48}) scale(${1 + 0.18 * s.diff}) translate(${-(P.x + P.w - 120)} ${-(P.y + 48)})`}>
            <rect x={P.x + P.w - 200} y={P.y + 22} width={164} height={52} rx={26} fill={s.v2 >= 0.5 ? alpha(AMBER, 0.25) : alpha(INK, 0.08)} stroke={s.v2 >= 0.5 ? AMBER : alpha(INK, 0.4)} strokeWidth={2} />
            <text x={P.x + P.w - 118} y={P.y + 58} textAnchor="middle" fontSize={30} fontWeight={800} fill={INK}>
              {count} refs
            </text>
          </g>
          <text x={P.x + 36} y={P.y + 98} fontSize={22} fontWeight={700} fill={alpha(INK, 0.55)} letterSpacing="0.08em">
            REFERENCES
          </text>
          {/* Search band sweeping the list. */}
          {s.scan > 0 && s.scan < 1 && <rect x={P.x + 20} y={scanY - step * 0.8} width={P.w - 40} height={step} rx={6} fill={alpha(C.accent, 0.22)} />}
          {all.map((r, i) => {
            const a = r.added ? Math.max(0, Math.min(1, s.newLines * REFS_NEW.length - (i - n1))) : Math.max(0, Math.min(1, s.lines * n1 - i));
            if (a <= 0) return null;
            const { y, step: st, font, num } = rows[i];
            const lit = r.theirs ? s.litRefs : 0;
            const glow = r.added ? s.diff : 0;
            // Named v1 lines fade to bars in v2; theirs keep their text.
            const named = r.text ? (r.theirs ? 1 : 1 - s.v2) : 0;
            const bar = r.theirs ? 0 : r.text ? s.v2 : 1;
            return (
              <g key={i} opacity={a} transform={`translate(${(1 - a) * 24} 0)`}>
                {(lit > 0 || glow > 0) && <rect x={P.x + 22} y={y - st * 0.8} width={P.w - 44} height={st * 0.98} rx={5} fill={alpha(AMBER, Math.max(0.35 * lit, 0.25 * glow))} />}
                <text x={P.x + 36} y={y} fontSize={num} fontWeight={700} fill={alpha(INK, 0.55)} opacity={r.theirs ? 1 : 1 - 0.75 * s.v2}>
                  [{i + 1}]
                </text>
                {named > 0 && (
                  <text x={P.x + (r.theirs ? lerp(96, 102, s.v2) : 96)} y={y} fontSize={font} fontWeight={r.theirs ? 800 : 500} fill={INK} opacity={named}>
                    {r.text}
                  </text>
                )}
                {bar > 0 && <rect x={P.x + 96} y={y - font * 0.55} width={160 + hash(i) * 260} height={font * 0.45} rx={4} fill={INK} opacity={0.28 * bar} />}
              </g>
            );
          })}
        </g>
      )}

      {/* Search for the two names in v1. */}
      {s.search > 0 && (
        <g opacity={s.search} transform={rise(s.search, 14)}>
          <rect x={1000} y={196} width={700} height={90} rx={45} fill={PAPER_NEW} stroke={C.accent} strokeWidth={3} />
          <Lens x={1052} y={241} s={1.1} />
          <text x={1094} y={254} fontSize={38} fontWeight={700} fill={INK}>
            {SEARCH}
          </text>
        </g>
      )}
      {s.found > 0 && (
        <g opacity={s.found} transform={`translate(1350 380) scale(${1.4 - 0.4 * s.found}) translate(-1350 -380)`}>
          <text x={1350} y={404} textAnchor="middle" fontSize={84} fontWeight={800} fill={RED}>
            {FOUND_NONE}
          </text>
        </g>
      )}

      {/* The paragraph that arrived with the citations. */}
      {s.para > 0 && (
        <g opacity={s.para} transform={`translate(${(1 - s.para) * -220} 0)`}>
          <path d={`M ${PAGE.x + PAGE.w} ${firstTheirs.y - 10} C 960 ${firstTheirs.y - 10} 960 330 1000 330`} fill="none" stroke={alpha(AMBER, 0.7)} strokeWidth={3} strokeDasharray="8 8" />
          <rect x={1000} y={176} width={720} height={300} rx={22} fill={alpha(C.card, 0.96)} stroke={alpha(AMBER, 0.7)} strokeWidth={2.5} />
          <rect x={1000} y={176} width={12} height={300} rx={6} fill={AMBER} />
          <text fontSize={36} fontWeight={600} fontStyle="italic" fill={C.text}>
            <tspan x={1046} y={250}>
              …those works established
            </tspan>
            <tspan x={1046} y={300}>
              the strategy of forcing a singularity
            </tspan>
            <tspan x={1046} y={350}>
              by amplification across scales…
            </tspan>
          </text>
          <text x={1046} y={428} fontSize={28} fontWeight={700} fill={AMBER}>
            v2 · new paragraph
          </text>
          <title>{PARAGRAPH}</title>
        </g>
      )}

      {/* The announcement page beside it: no names. */}
      {s.announce > 0 && (
        <g opacity={s.announce} transform={`translate(${(1 - s.announce) * 160} 0)`}>
          <rect x={1006} y={514} width={720} height={306} rx={16} fill="#000" opacity={0.3} />
          <rect x={1000} y={506} width={720} height={306} rx={16} fill={PAPER_NEW} stroke={alpha(INK, 0.35)} strokeWidth={2} />
          <rect x={1000} y={506} width={720} height={46} rx={16} fill="#d9dbe8" />
          <rect x={1000} y={536} width={720} height={16} fill="#d9dbe8" />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={1030 + i * 24} cy={529} r={7} fill={[RED, AMBER, GREEN][i]} />
          ))}
          <rect x={1120} y={517} width={420} height={24} rx={12} fill={PAPER_NEW} />
          <text x={1040} y={600} fontSize={38} fontWeight={800} fill={INK}>
            {ANNOUNCEMENT}
          </text>
          {s.annScan > 0 && s.annScan < 1 && <rect x={1030} y={annScanY - 16} width={660} height={26} rx={6} fill={alpha(C.accent, 0.22)} />}
          {Array.from({ length: 6 }, (_, i) => (
            <rect key={i} x={1040} y={626 + i * 26} width={(i % 3 === 2 ? 380 : 600) - hash(i + 7) * 80} height={10} rx={5} fill={INK} opacity={0.28} />
          ))}
          <g opacity={s.annFound}>
            <rect x={1408} y={572} width={290} height={50} rx={25} fill={alpha(RED, 0.12)} stroke={RED} strokeWidth={2.5} />
            <Lens x={1440} y={597} s={0.75} color={RED} />
            <text x={1562} y={608} textAnchor="middle" fontSize={32} fontWeight={800} fill={RED}>
              {FOUND_NONE}
            </text>
          </g>
        </g>
      )}
    </g>
  );
};

/** Chapter 7: the Madrid route, its ladder, the credit and the reference list. */
export const Ladder: React.FC<AnimProps & LadderProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const fitV = p.vertical ? fitInto(FULL, stageBox(true)).transform : undefined;
  return (
    <Canvas vertical={p.vertical}>
      <ChalkDefs />
      {!p.vertical && <image href={staticFile('bg/bg-board.jpg')} x={0} y={0} width={1920} height={1080} preserveAspectRatio="xMidYMid slice" />}
      <g transform={fitV}>
        {(p.mode === 'madrid' || p.mode === 'quotes') && <Madrid s={s} quotes={p.mode === 'quotes'} />}
        {p.mode === 'quotes' && <QuoteCards s={s} />}
        {p.mode === 'cascade' && <Cascade s={s} />}
        {p.mode === 'rungs' && <Rungs s={s} />}
        {p.mode === 'slop' && <Slop s={s} />}
        {p.mode === 'refs' && <Refs s={s} />}
      </g>
    </Canvas>
  );
};
