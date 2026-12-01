// CacheStack: the re-sent prompt and its bill. State in CacheStack.state.ts.
// Drawn in one SVG over the vertical stage (960 x 1090 units); the booklets are
// generated drawings (public/draw/).
import React from 'react';
import { staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import { Stage, stageOf } from './Stage.tsx';
import type { AnimProps } from './types.ts';
import { BLOCKS, frameState, type CacheFrame, type CacheStackProps } from './CacheStack.state.ts';

const W = 960;
const H = 1090;
const GREEN = '#4ade80';
const RED = '#f87171';
const AMBER = '#fbbf24';

// Booklet drawings: where the drawn booklet sits inside its square PNG (alpha bbox, fractions).
// Measured from the generated files (see the build notes in script.md).
const BOOK = {
  thin: { src: 'draw/booklet-thin.png', top: 0.196, bottom: 0.804 },
  thick: { src: 'draw/booklet-thick.png', top: 0.148, bottom: 0.851 },
};

// Chat column geometry.
const COL = { x: 70, w: 560, top: 40 };
const INSTR_H = 230;
const BUB_H = 118;
const GAP = 26;
const blockY = (i: number) => (i === 0 ? COL.top : COL.top + INSTR_H + GAP + (i - 1) * (BUB_H + GAP));
const blockH = (i: number) => (i === 0 ? INSTR_H : BUB_H);
const COL_BOTTOM = blockY(BLOCKS - 1) + BUB_H;

const Stamp: React.FC<{ x: number; y: number; p: number; size?: number; label?: string; color?: string; rot?: number; w?: number; font?: number; drop?: number }> = ({
  x,
  y,
  p,
  size = 1,
  label = 'ALREADY READ',
  color = GREEN,
  rot = -8,
  w = 330,
  font = 31,
  drop = 0,
}) => {
  if (p <= 0.001) return null;
  const e = 1 - (1 - p) ** 2;
  const s = size * (1 + (drop > 0 ? 0.35 : 0.8) * (1 - e));
  const dy = -drop * (1 - e);
  const h = font * 2.05;
  return (
    <g transform={`translate(${x} ${y + dy}) rotate(${rot}) scale(${s})`} opacity={Math.min(1, p * 2.5)}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={12} fill={alpha(C.bg0, 0.55)} stroke={color} strokeWidth={6} />
      <text x={0} y={font * 0.36} textAnchor="middle" fontSize={font} fontWeight={800} fill={color} letterSpacing={1}>
        {label}
      </text>
    </g>
  );
};

const Eye: React.FC<{ x: number; y: number; on: number }> = ({ x, y, on }) =>
  on <= 0.01 ? null : (
    <g transform={`translate(${x} ${y})`} opacity={on}>
      <ellipse cx={0} cy={0} rx={34} ry={20} fill={C.text} stroke={C.bg0} strokeWidth={5} />
      <circle cx={6} cy={2} r={11} fill={C.accent} />
      <circle cx={8} cy={0} r={4} fill={C.bg0} />
    </g>
  );

const Tag: React.FC<{ x: number; y: number; text: string; color: string; p: number; strike?: number; small?: string; rot?: number }> = ({ x, y, text, color, p, strike = 0, small, rot = 0 }) => {
  if (p <= 0.001) return null;
  const s = 0.7 + 0.3 * p;
  return (
    <g transform={`translate(${x} ${y}) rotate(${-6 + rot}) scale(${s})`} opacity={Math.min(1, p * 1.5)}>
      <path d="M -110 -50 L 80 -50 L 120 0 L 80 50 L -110 50 Z" fill={C.card} stroke={color} strokeWidth={7} strokeLinejoin="round" />
      <circle cx={84} cy={0} r={11} fill={C.bg0} stroke={color} strokeWidth={4} />
      <text x={-12} y={22} textAnchor="middle" fontSize={64} fontWeight={800} fill={color}>
        {text}
      </text>
      {strike > 0 && <line x1={-95} y1={0} x2={-95 + 175 * strike} y2={0} stroke={RED} strokeWidth={9} strokeLinecap="round" />}
      {small && (
        <text x={-12} y={94} textAnchor="middle" fontSize={28} fontWeight={600} fill={C.muted}>
          {small}
        </text>
      )}
    </g>
  );
};

/** The coin jar: the bill, filling as coins drop in. No figures on it. */
const Jar: React.FC<{ x: number; y: number; fill: number; rate: number; t: number; chip: number }> = ({ x, y, fill, rate, t, chip }) => {
  const w = 200;
  const h = 330;
  const lvl = h * 0.9 * fill;
  const coins = rate > 0.5 ? 3 : 1;
  const period = rate > 0.5 ? 0.45 : 1.6;
  return (
    <g transform={`translate(${x} ${y})`}>
      <text x={w / 2} y={-70} textAnchor="middle" fontSize={40} fontWeight={800} fill={C.text}>
        the bill
      </text>
      {Array.from({ length: coins }).map((_, i) => {
        const ph = (((t + (i * period) / coins) % period) + period) % period / period;
        const cy = -40 + ph * (h - lvl + 30);
        return <circle key={i} cx={w / 2 + (i - 1) * 34} cy={cy} r={20} fill={AMBER} stroke={C.bg0} strokeWidth={4} opacity={ph < 0.95 ? 1 : 0} />;
      })}
      <rect x={6} y={h - lvl} width={w - 12} height={lvl} rx={14} fill={alpha(AMBER, 0.85)} />
      {Array.from({ length: 6 }).map((_, i) => (
        <line key={i} x1={20} x2={w - 20} y1={h - 10 - i * (lvl / 6)} y2={h - 10 - i * (lvl / 6)} stroke={alpha('#b45309', 0.7)} strokeWidth={3} opacity={lvl > 20 ? 1 : 0} />
      ))}
      <rect x={0} y={0} width={w} height={h} rx={26} fill="none" stroke={C.text} strokeWidth={7} />
      <rect x={-8} y={-16} width={w + 16} height={26} rx={10} fill={C.muted} stroke={C.bg0} strokeWidth={4} />
      {chip > 0.01 && (
        <g opacity={chip} transform={`translate(${w / 2 - 90} ${h + 70}) scale(${0.8 + 0.2 * chip})`}>
          <rect x={-205} y={-36} width={410} height={72} rx={18} fill={alpha(AMBER, 0.18)} stroke={AMBER} strokeWidth={4} />
          <text x={0} y={12} textAnchor="middle" fontSize={32} fontWeight={700} fill={C.text}>
            every word, every time
          </text>
        </g>
      )}
    </g>
  );
};

const Lines: React.FC<{ x: number; y: number; w: number; n: number; color: string }> = ({ x, y, w, n, color }) => (
  <>
    {Array.from({ length: n }).map((_, i) => (
      <rect key={i} x={x} y={y + i * 26} width={w * (i === n - 1 ? 0.6 : 1)} height={12} rx={6} fill={color} />
    ))}
  </>
);

const Chat: React.FC<{ f: CacheFrame }> = ({ f }) => {
  const nb = f.bubbles;
  return (
    <g>
      {Array.from({ length: BLOCKS }).map((_, i) => {
        if (i > 0 && nb < i - 0.999) return null;
        const pop = i === 0 ? 1 : Math.min(1, Math.max(0, nb - (i - 1)));
        const user = i % 2 === 1;
        const bx = i === 0 ? COL.x : user ? COL.x + 140 : COL.x;
        const bw = i === 0 ? COL.w : COL.w - 140;
        const y = blockY(i);
        const h = blockH(i);
        const changed = i === f.changedIdx ? f.changed : 0;
        const fill = i === 0 ? '#334155' : user ? alpha(C.accent, 0.35) : C.card;
        const stroke = changed > 0 ? AMBER : i === 0 ? '#64748b' : user ? C.accentText : alpha(C.muted, 0.6);
        return (
          <g key={i} opacity={pop} transform={`translate(0 ${(1 - pop) * 30})`}>
            <rect x={bx} y={y} width={bw} height={h} rx={22} fill={fill} stroke={stroke} strokeWidth={changed > 0 ? 7 : 4} />
            {i === 0 ? (
              <>
                <text x={bx + 30} y={y + 58} fontSize={38} fontWeight={800} fill={C.text}>
                  instructions
                </text>
                <Lines x={bx + 30} y={y + 92} w={bw - 60} n={5} color={alpha(C.muted, 0.45)} />
              </>
            ) : (
              <>
                <Lines x={bx + 28} y={y + 34} w={bw - 56} n={3} color={alpha(C.text, 0.35)} />
                {changed > 0 && <rect x={bx + 28 + (bw - 56) * 0.35} y={y + 56} width={(bw - 56) * 0.3} height={16} rx={8} fill={AMBER} opacity={changed} />}
              </>
            )}
            <Stamp x={bx + bw - 150} y={i === 0 ? y + h * 0.66 : y + h / 2} p={f.stamps[i] ?? 0} size={0.85} rot={i === 0 ? -4 : -8} drop={f.changedIdx < 0 ? 70 : 0} />
          </g>
        );
      })}
      {f.sweepOn > 0.01 && (
        <g>
          <rect x={COL.x - 10} y={COL.top + f.sweepY * (Math.max(blockY(Math.ceil(nb)), blockY(0)) + blockH(Math.ceil(nb)) - COL.top) - 6} width={COL.w + 20} height={12} rx={6} fill={alpha(C.accentText, 0.55 * f.sweepOn)} />
          <Eye x={COL.x - 40} y={COL.top + f.sweepY * (Math.max(blockY(Math.ceil(nb)), blockY(0)) + blockH(Math.ceil(nb)) - COL.top)} on={f.sweepOn} />
        </g>
      )}
    </g>
  );
};

const MinLine: React.FC<{ y: number; x1: number; x2: number; p: number; labelX: number; labelY: number; anchor?: 'start' | 'end' }> = ({ y, x1, x2, p, labelX, labelY, anchor = 'start' }) =>
  p <= 0.01 ? null : (
    <g opacity={p}>
      <line x1={x1} x2={x2} y1={y} y2={y} stroke={C.text} strokeWidth={5} strokeDasharray="18 14" />
      <text x={labelX} y={labelY} textAnchor={anchor} fontSize={36} fontWeight={800} fill={C.text}>
        minimum ≈ 3,000 words
      </text>
    </g>
  );

/** A drawn booklet placed so its drawn bottom sits on `bottom` and its drawn height is `h`. */
const Booklet: React.FC<{ kind: 'thin' | 'thick'; cx: number; bottom: number; h: number; opacity?: number }> = ({ kind, cx, bottom, h, opacity = 1 }) => {
  const b = BOOK[kind];
  const size = h / (b.bottom - b.top);
  const y = bottom - b.bottom * size;
  return <image href={staticFile(b.src)} x={cx - size / 2} y={y} width={size} height={size} opacity={opacity} />;
};

const THIN_H = 220;
const THICK_H = 460;
const BOOK_BOTTOM = 1000;
const MIN_Y = BOOK_BOTTOM - 340 + 0; // between the thin top (780) and the thick top (540)

export const CacheStack: React.FC<AnimProps & CacheStackProps> = ({ t, beats, dur, vertical, mode, marksAt }) => {
  const f = frameState({ mode, marksAt }, t, beats, dur);
  const st = stageOf(vertical);
  const scale = Math.min(st.w / W, st.h / H);
  const chatModes = mode === 'chat' || mode === 'stamp' || mode === 'break';
  const bookModes = mode === 'short' || mode === 'grow' || mode === 'payoff';
  const bookH = THIN_H + (THICK_H - THIN_H) * f.thick;
  return (
    <Stage vertical={vertical} fill>
      <svg
        width={W * scale}
        height={H * scale}
        viewBox={`0 0 ${W} ${H}`}
        style={{ position: 'absolute', left: (st.w - W * scale) / 2, top: (st.h - H * scale) / 2, overflow: 'visible', fontFamily }}
      >
        {mode === 'hook' && (
          <g>
            {(() => {
              const h = 430 + (600 - 430) * f.thick;
              const top = 960 - h;
              const tagY = top - 120;
              const text = f.tagSwap > 0.5 ? '$64' : f.panic > 0.3 ? '$???' : '$109';
              return (
                <>
                  {(() => {
                    // swap drawings in ~3 frames mid-growth: no double exposure
                    const o = Math.min(1, Math.max(0, (f.thick - 0.45) / 0.1));
                    return (
                      <>
                        {o < 1 && <Booklet kind="thin" cx={480} bottom={960} h={h} opacity={1 - o} />}
                        {o > 0 && <Booklet kind="thick" cx={480} bottom={960} h={h} opacity={o} />}
                      </>
                    );
                  })()}
                  {f.slip > 0 && f.slip < 1 && (
                    <rect
                      x={860 - 300 * f.slip}
                      y={top - 60 + 200 * f.slip}
                      width={130}
                      height={170}
                      rx={8}
                      fill="#f1f5f9"
                      stroke={C.bg0}
                      strokeWidth={4}
                      opacity={Math.min(1, (1 - f.slip) * 3)}
                      transform={`rotate(${20 - 30 * f.slip} ${925 - 300 * f.slip} ${top + 25 + 200 * f.slip})`}
                    />
                  )}
                  {f.times > 0.01 && (
                    <text x={790} y={tagY + 40} textAnchor="middle" fontSize={96} fontWeight={900} fill={C.accentText} opacity={f.times} transform={`rotate(-8 790 ${tagY})`}>
                      ×3.5
                    </text>
                  )}
                  <g transform={`translate(480 ${tagY}) scale(${1 + 0.3 * f.panic}) translate(-480 ${-tagY})`}>
                    <Tag x={480} y={tagY} text={text} color={f.tagSwap > 0.5 ? GREEN : RED} p={f.tagThin} rot={f.swing} />
                  </g>
                  {f.tagSwap > 0.01 && (
                    <path d={`M 230 ${tagY - 70} L 230 ${tagY + 70} M 195 ${tagY + 35} L 230 ${tagY + 70} L 265 ${tagY + 35}`} stroke={GREEN} strokeWidth={12} strokeLinecap="round" fill="none" opacity={f.tagSwap} />
                  )}
                  {f.caching > 0.01 && (
                    <g opacity={f.caching} transform={`translate(480 ${tagY - 140}) scale(${0.8 + 0.2 * f.caching})`}>
                      <rect x={-210} y={-44} width={420} height={88} rx={24} fill={alpha(GREEN, 0.16)} stroke={GREEN} strokeWidth={5} />
                      <text x={0} y={14} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.text}>
                        prompt caching
                      </text>
                    </g>
                  )}
                </>
              );
            })()}
          </g>
        )}

        {chatModes && (
          <g>
            <Chat f={f} />
            {f.caching > 0.01 && (
              <g opacity={f.caching} transform={`translate(800 150) scale(${0.8 + 0.2 * f.caching})`}>
                <rect x={-150} y={-50} width={300} height={100} rx={24} fill={alpha(GREEN, 0.16)} stroke={GREEN} strokeWidth={5} />
                <text x={0} y={-6} textAnchor="middle" fontSize={36} fontWeight={800} fill={C.text}>prompt</text>
                <text x={0} y={34} textAnchor="middle" fontSize={36} fontWeight={800} fill={C.text}>caching</text>
              </g>
            )}
            {f.jarOn > 0.01 && (
              <g opacity={f.jarOn} transform={`translate(0 ${(1 - f.jarOn) * 60})`}>
                <Jar x={700} y={480} fill={f.jar} rate={f.coinRate} t={t} chip={f.payChip} />
              </g>
            )}
          </g>
        )}

        {mode === 'minimum' && (
          <g>
            <MinLine y={440} x1={60} x2={900} p={f.minLabel} labelX={60} labelY={418} />
            <rect x={110} y={500} width={300} height={500} rx={22} fill="#334155" stroke="#64748b" strokeWidth={5} />
            <Lines x={140} y={540} w={240} n={14} color={alpha(C.muted, 0.45)} />
            <text x={260} y={1050} textAnchor="middle" fontSize={34} fontWeight={700} fill={C.muted}>
              a few lines short
            </text>
            <rect x={550} y={380} width={300} height={620} rx={22} fill="#334155" stroke="#64748b" strokeWidth={5} />
            <Lines x={580} y={420} w={240} n={19} color={alpha(C.muted, 0.45)} />
            <text x={700} y={1050} textAnchor="middle" fontSize={34} fontWeight={700} fill={C.muted}>
              a few lines over
            </text>
            {f.bounce > 0 && f.bounce < 1 && (
              <Stamp x={260 - 120 * f.bounce} y={760 - 300 * Math.sin(Math.PI * f.bounce)} p={1} rot={-8 - 50 * f.bounce} />
            )}
            {f.bounce >= 0.5 && (
              <text x={260} y={300} textAnchor="middle" fontSize={120} fontWeight={900} fill={RED} opacity={Math.min(1, (f.bounce - 0.5) * 4)}>
                ✗
              </text>
            )}
            <Stamp x={700} y={690} p={f.land} />
            {f.land > 0.5 && (
              <text x={700} y={300} textAnchor="middle" fontSize={120} fontWeight={900} fill={GREEN} opacity={Math.min(1, (f.land - 0.5) * 4)}>
                ✓
              </text>
            )}
          </g>
        )}

        {mode === 'agent' && (
          <g opacity={f.agentOn} transform={`translate(480 560) scale(${1 + 0.05 * f.push}) translate(-480 -560)`}>
            <g transform="translate(325 720) scale(1.4) translate(-330 -820)">
              <Booklet kind="thin" cx={330} bottom={820} h={THIN_H * 1.7} />
              {f.sweepOn > 0.01 && (
                <g>
                  <rect x={150} y={820 - THIN_H * 1.7 + f.sweepY * THIN_H * 1.7 - 6} width={360} height={12} rx={6} fill={alpha(C.accentText, 0.55 * f.sweepOn)} />
                  <Eye x={150} y={820 - THIN_H * 1.7 + f.sweepY * THIN_H * 1.7} on={f.sweepOn} />
                </g>
              )}
            </g>
            <g transform="translate(605 230)">
              <rect x={0} y={0} width={330} height={250} rx={18} fill="#fef9c3" stroke={C.bg0} strokeWidth={6} transform="rotate(3)" />
              <text x={30} y={56} fontSize={34} fontWeight={800} fill="#334155">
                notes
              </text>
              <Lines x={30} y={90} w={260} n={4} color="#94a3b8" />
              <line x1={30} x2={30 + 260 * Math.min(1, f.pen * 1.6)} y1={122} y2={122} stroke={RED} strokeWidth={7} strokeLinecap="round" />
            </g>
            <text x={480} y={990} textAnchor="middle" fontSize={76} fontWeight={800} fill={C.text}>
              step {f.step}
              <tspan opacity={f.ofFifty}> of 50</tspan>
            </text>
          </g>
        )}

        {bookModes && (
          <g>
            <MinLine y={MIN_Y} x1={30} x2={940} p={f.minLabel} labelX={940} labelY={MIN_Y + 56} anchor="end" />
            {f.thick < 1 && <Booklet kind="thin" cx={260} bottom={BOOK_BOTTOM} h={bookH} opacity={1 - f.thick} />}
            {f.thick > 0 && <Booklet kind="thick" cx={260} bottom={BOOK_BOTTOM} h={bookH} opacity={f.thick} />}
            {mode === 'short' && f.bookBounce > 0 && f.bookBounce < 1 && (
              <Stamp
                x={260 - (f.bookBounce < 0.5 ? 0 : 180 * (f.bookBounce - 0.5) * 2)}
                y={f.bookBounce < 0.5 ? 120 + (MIN_Y - 50 - 120) * (f.bookBounce * 2) ** 2 : MIN_Y - 50 - 330 * Math.sin(Math.PI * (f.bookBounce - 0.5))}
                p={1}
                rot={f.bookBounce < 0.5 ? -8 : -8 - 70 * (f.bookBounce - 0.5)}
              />
            )}
            {mode === 'short' && f.bookBounce > 0.45 && f.bookBounce < 0.9 && (
              <text x={260} y={MIN_Y + 30} textAnchor="middle" fontSize={110} fontWeight={900} fill={RED}>
                ✗
              </text>
            )}
            {mode === 'grow' &&
              Array.from({ length: 5 }).map((_, i) => {
                const p = Math.min(1, Math.max(0, f.pages * 5 - i));
                if (p <= 0 || p >= 1) return null;
                return <rect key={i} x={260 - 90} y={BOOK_BOTTOM - bookH * 0.7 - (1 - p) * 420} width={180} height={230} rx={8} fill="#f1f5f9" stroke={C.bg0} strokeWidth={4} opacity={Math.min(1, (1 - p) * 4)} />;
              })}
            {mode === 'payoff' && <Stamp x={250} y={BOOK_BOTTOM - THICK_H * 0.3} p={f.bookStamp} size={1.15} />}
            {mode === 'short' && <Tag x={560} y={140} text="$109" color={RED} p={f.tagThin} />}
            {mode === 'payoff' && (
              <g>
                <Tag x={780} y={70} text="$109" color={RED} p={f.tagThin} strike={f.strike} />
                <Tag x={780} y={215} text="$64" color={GREEN} p={f.tagThick} small="per 1,000 jobs" />
                <Stamp x={780} y={420} p={f.pct} label="−41 %" color={GREEN} size={1.0} rot={-10} w={250} font={60} />
                {f.score > 0.01 && (
                  <g opacity={f.score} transform={`translate(780 595)`}>
                    <rect x={-170} y={-40} width={340} height={80} rx={18} fill={C.card} stroke={alpha(C.muted, 0.6)} strokeWidth={4} />
                    <text x={0} y={13} textAnchor="middle" fontSize={34} fontWeight={700} fill={C.text}>
                      score 1.00 → 1.00
                    </text>
                  </g>
                )}
              </g>
            )}
            {mode === 'short' && <Jar x={730} y={240} fill={f.jar} rate={f.coinRate} t={t} chip={0} />}
          </g>
        )}
      </svg>
    </Stage>
  );
};
