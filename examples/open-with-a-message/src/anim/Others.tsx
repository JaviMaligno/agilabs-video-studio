// The "not the only one" picture (lines 9-12). See Others.state.ts.
import React from 'react';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { Chip, Cross, K, Pic, Reveal, Sketch, Stamp, Tick, VFrame, cl } from './kit.tsx';
import { mix } from './kit.ts';
import { LOG_ROWS } from './Tractor.state.ts';
import { TR, TractorPicture } from './Tractor.tsx';
import { frameState, type OthersProps } from './Others.state.ts';

export { frameState };
export type { OthersProps };

const ROWS = [
  { top: 300, h: 300 },
  { top: 625, h: 300 },
  { top: 950, h: 318 },
];
const X0 = 76;
const X1 = 1004;
const R1_TRACTOR = { x: 250, y: 455, w: 330 };

const TRACTOR_DONE = { phone: 1, codex: 1, rows: Array.from({ length: LOG_ROWS }, () => 1), day: 1, tractor: 1, zoom: 1 };

/** A row frame: dashed while empty, solid once something is drawn in it. */
const Frame: React.FC<{ i: number; show: number; filled: number }> = ({ i, show, filled }) => {
  const r = ROWS[i];
  if (show <= 0.001) return null;
  return (
    <rect
      x={X0}
      y={r.top}
      width={X1 - X0}
      height={r.h}
      rx={28}
      fill={alpha(C.card, 0.55 * cl(filled))}
      stroke={alpha(C.accentText, 0.35 + 0.35 * cl(filled))}
      strokeWidth={4}
      strokeDasharray={filled > 0.5 ? undefined : '16 12'}
      opacity={cl(show)}
    />
  );
};

/** A small QR code drawn from a fixed pattern (finder squares plus pseudo-random modules). */
const Qr: React.FC<{ x: number; y: number; size: number }> = ({ x, y, size }) => {
  const n = 21;
  const c = size / n;
  const finder = (fx: number, fy: number) => (
    <g key={`${fx}-${fy}`}>
      <rect x={x + fx * c} y={y + fy * c} width={7 * c} height={7 * c} fill={K.ink} />
      <rect x={x + (fx + 1) * c} y={y + (fy + 1) * c} width={5 * c} height={5 * c} fill="#ffffff" />
      <rect x={x + (fx + 2) * c} y={y + (fy + 2) * c} width={3 * c} height={3 * c} fill={K.ink} />
    </g>
  );
  const cells: React.ReactNode[] = [];
  for (let r = 0; r < n; r++)
    for (let q = 0; q < n; q++) {
      const inFinder = (r < 8 && q < 8) || (r < 8 && q > 12) || (r > 12 && q < 8);
      if (inFinder) continue;
      if (((r * 7 + q * 13 + r * q) % 5) % 2 === 0) cells.push(<rect key={`${r}-${q}`} x={x + q * c} y={y + r * c} width={c} height={c} fill={K.ink} />);
    }
  return (
    <g>
      <rect x={x - c} y={y - c} width={size + 2 * c} height={size + 2 * c} fill="#ffffff" />
      {cells}
      {finder(0, 0)}
      {finder(14, 0)}
      {finder(0, 14)}
    </g>
  );
};

/** A white app tile popping in, holding a drawing. */
const Tile: React.FC<{ x: number; y: number; pop: number; children: React.ReactNode }> = ({ x, y, pop, children }) => {
  const p = cl(pop);
  if (p <= 0.001) return null;
  return (
    <g opacity={p} transform={`translate(${x + 100} ${y + 100}) scale(${0.6 + 0.4 * p}) translate(${-x - 100} ${-y - 100})`}>
      <rect x={x} y={y} width={200} height={200} rx={26} fill="#f8fafc" stroke={K.ink} strokeWidth={4} />
      {children}
    </g>
  );
};

export const Others: React.FC<AnimProps & OthersProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const a = s.away;
  const tractorBox = { x: mix(TR.x, R1_TRACTOR.x, a), y: mix(TR.y, R1_TRACTOR.y, a), w: mix(TR.w, R1_TRACTOR.w, a) };
  const r2 = ROWS[1];
  const r3 = ROWS[2];
  return (
    <VFrame vertical={p.vertical}>
      {ROWS.map((_, i) => (
        <Frame key={i} i={i} show={s.frames[i]} filled={i === 0 ? s.frames[0] : i === 1 ? s.screen : s.elder} />
      ))}
      {/* row 1: the farmer */}
      <Sketch id="o-house" src="draw/greenhouse.png" x={735} y={458} w={470} ar={0.5} draw={s.house} />
      <TractorPicture s={TRACTOR_DONE} away={a} tractorBox={tractorBox} />

      {/* row 2: the artist's game */}
      <Reveal id="o-screen" x={100} y={r2.top + 20} w={600} h={260} draw={s.screen}>
        <rect x={100} y={r2.top + 20} width={600} height={260} rx={18} fill="#1e3a5f" stroke={K.ink} strokeWidth={5} />
        <rect x={104} y={r2.top + 222} width={592} height={54} fill="#3f8f3a" />
        <rect x={104} y={r2.top + 222} width={592} height={10} fill="#65b85a" />
        {[150, 300, 520].map((cx, i) => (
          <circle key={i} cx={cx} cy={r2.top + 62 + (i % 2) * 18} r={4} fill="#ffffff" opacity={0.7} />
        ))}
      </Reveal>
      <Sketch id="o-oni" src="draw/oni.png" x={215} y={r2.top + 175} w={150} ar={1} draw={s.oni} />
      <Sketch id="o-kappa" src="draw/kappa.png" x={385} y={r2.top + 182} w={135} ar={1} draw={s.kappa} />
      <Sketch id="o-robot" src="draw/robot.png" x={600} y={r2.top + 178} w={140} ar={1} draw={s.robot} />
      {s.bubble > 0.001 && (
        <g opacity={cl(s.bubble)}>
          <rect x={440} y={r2.top + 34} width={210} height={56} rx={22} fill="#ffffff" stroke={K.ink} strokeWidth={3} />
          <path d={`M 590 ${r2.top + 88} L 604 ${r2.top + 108} L 612 ${r2.top + 88} Z`} fill="#ffffff" stroke={K.ink} strokeWidth={3} strokeLinejoin="round" />
          <rect x={588} y={r2.top + 84} width={26} height={6} fill="#ffffff" />
          <text x={545} y={r2.top + 72} textAnchor="middle" fontSize={27} fontWeight={700} fontStyle="italic" fill={K.ink}>
            Descartes…
          </text>
        </g>
      )}
      {s.code > 0.001 && (
        <g opacity={cl(s.code)}>
          <text x={855} y={r2.top + 112} textAnchor="middle" fontSize={78} fontWeight={900} fill={C.accentText} fontFamily="monospace">
            {'</>'}
          </text>
          <Cross x={855} y={r2.top + 88} r={58} draw={s.codeX} />
        </g>
      )}
      <Stamp x={855} y={r2.top + 222} text="solo" pop={s.solo} size={40} />

      {/* row 3: the 91-year-old's app */}
      <Sketch id="o-elder" src="draw/elder.png" x={170} y={r3.top + 160} w={180} ar={1.6} draw={s.elder} />
      <Chip x={335} y={r3.top + 48} text="91" size={36} color={K.warm} opacity={s.age} />
      <Tile x={300} y={r3.top + 92} pop={s.qr}>
        <Qr x={330} y={r3.top + 122} size={140} />
      </Tile>
      <Tile x={535} y={r3.top + 92} pop={s.badge}>
        <Pic src="draw/badge.png" x={635} y={r3.top + 192} w={180} ar={1} />
      </Tile>
      <Tile x={770} y={r3.top + 92} pop={s.car}>
        <Pic src="draw/car-oil.png" x={870} y={r3.top + 192} w={190} ar={1} />
      </Tile>

      {/* row ticks */}
      {ROWS.map((r, i) => (
        <Tick key={i} x={X1 - 34} y={r.top + 34} r={30} pop={s.ticks[i]} />
      ))}
    </VFrame>
  );
};
