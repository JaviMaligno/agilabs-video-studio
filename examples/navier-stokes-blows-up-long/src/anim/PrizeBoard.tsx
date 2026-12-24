import React from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { Canvas } from './Canvas.tsx';
import { fitInto, stageBox } from './canvas.ts';
import { BOXES, CANDIDATES, LEAN, frameState, type PrizeBoardProps, type PrizeCandidate } from './PrizeBoard.state.ts';

export { frameState };
export type { PrizeBoardProps };

// Landscape frame pixels (1920x1080), chalk on the slate. Stage: x 160..1760, y 140..830.
const CHALK = '#eef1f8';
const GREEN = '#5ee69a';
const AMBER = '#fbbf24';
const NOTE = '#b49cff';

/** The glass case at scale 1, drawn about its top centre. */
const CASE = { w: 300, h: 520 };
const MEDAL = { w: 486 * 0.47, h: 851 * 0.47 };
/** Case placements: centre (glass), left (rules), above the pedestals (four), tiny (all). */
const AT = {
  centre: { x: 960, y: 176, s: 1 },
  left: { x: 450, y: 196, s: 1 },
  top: { x: 960, y: 148, s: 0.36 },
  tiny: { x: 960, y: 156, s: 0.17 },
};

const ROW = { y: [318, 486, 654], box: 96, boxX: 860, labelX: 1010 };
const TICK = 'M -24 2 L -7 21 L 27 -22';
const TICK_LEN = 80;

const SLOTS = [360, 740, 1180, 1560];
const PED = { top: 566, bottom: 812, w: 330 };
/**
 * Figures standing on the pedestals: asset, drawn width and height. The people are generic chalk
 * figures (no likeness), small enough to leave the medal case a clear slot between pedestals 2-3.
 */
const FIG_H = 250;
const FIGURES: ({ src: string; w: number; h: number } | null)[] = [
  { src: 'cast/prize-robot.png', w: (600 / 800) * 290, h: 290 },
  { src: 'cast/fix-madrid-pair.png', w: (754 / 872) * FIG_H, h: FIG_H },
  { src: 'cast/fix-pair.png', w: (528 / 576) * FIG_H, h: FIG_H },
  null, // the ghost vortex, drawn in code
];

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;

/** SVG <image> does not hold the render: wait until every PNG of the scene has decoded. */
const ASSETS = ['bg/bg-board.jpg', 'cast/prize-medal.png', ...FIGURES.flatMap((f) => (f ? [f.src] : []))];
const useAssetsReady = () => {
  const [handle] = React.useState(() => delayRender('PrizeBoard images'));
  React.useEffect(() => {
    let left = ASSETS.length;
    const done = () => {
      left -= 1;
      if (left === 0) continueRender(handle);
    };
    for (const src of ASSETS) {
      const img = new Image();
      img.onload = done;
      img.onerror = done;
      img.src = staticFile(src);
    }
  }, [handle]);
};

const MedalCase: React.FC<{ x: number; y: number; s: number; lock: number; T: number; o: number }> = ({ x, y, s, lock, T, o }) => {
  const glint = (T * 0.22) % 1;
  return (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${s}) translate(${-CASE.w / 2} 0)`}>
      <defs>
        <clipPath id="pb-case">
          <rect x={0} y={0} width={CASE.w} height={CASE.h} rx={16} />
        </clipPath>
      </defs>
      <ellipse cx={CASE.w / 2} cy={CASE.h + 50} rx={CASE.w * 0.75} ry={16} fill="#000" opacity={0.35} />
      <rect x={-34} y={CASE.h - 4} width={CASE.w + 68} height={48} rx={10} fill={alpha(C.accent, 0.38)} stroke={alpha(C.accentText, 0.65)} strokeWidth={2.5} />
      <rect x={0} y={0} width={CASE.w} height={CASE.h} rx={16} fill={alpha(C.card, 0.85)} />
      <image href={staticFile('cast/prize-medal.png')} x={(CASE.w - MEDAL.w) / 2} y={40 + 6 * Math.sin(T * 1.3)} width={MEDAL.w} height={MEDAL.h} />
      <rect x={0} y={0} width={CASE.w} height={CASE.h} rx={16} fill={alpha('#ffffff', 0.07)} stroke={alpha('#ffffff', 0.55)} strokeWidth={3} />
      <g clipPath="url(#pb-case)">
        <polygon
          points={`${-200 + glint * 700},0 ${-140 + glint * 700},0 ${-340 + glint * 700},${CASE.h} ${-400 + glint * 700},${CASE.h}`}
          fill={alpha('#ffffff', 0.16)}
        />
      </g>
      {/* Padlock on the case front: the shackle drops shut. */}
      <g transform={`translate(${CASE.w / 2} ${CASE.h - 70})`}>
        <path d="M -16 0 V -16 A 16 16 0 0 1 16 -16 V 0" transform={`translate(0 ${-12 * (1 - lock)})`} fill="none" stroke={AMBER} strokeWidth={7} strokeLinecap="round" />
        <rect x={-26} y={-2} width={52} height={40} rx={7} fill={AMBER} stroke="#92400e" strokeWidth={2.5} />
        <circle cx={0} cy={15} r={5} fill="#78350f" />
      </g>
    </g>
  );
};

/** Dashed ghost of the vortex: a spiral drawn in muted dashes, a "?" inside. */
const Ghost: React.FC<{ cx: number; cy: number; o: number; T: number }> = ({ cx, cy, o, T }) => {
  const turns = 2.6;
  const pts: string[] = [];
  for (let i = 0; i <= 120; i++) {
    const k = i / 120;
    const a = k * turns * 2 * Math.PI + T * 0.35;
    const r = 18 + k * 118;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + 0.55 * r * Math.sin(a)).toFixed(1)}`);
  }
  return (
    <g opacity={o}>
      <ellipse cx={cx} cy={cy} rx={150} ry={92} fill={alpha(C.accent, 0.06)} stroke={alpha(C.muted, 0.55)} strokeWidth={3} strokeDasharray="10 12" />
      <polyline points={pts.join(' ')} fill="none" stroke={alpha(C.muted, 0.8)} strokeWidth={3.5} strokeDasharray="9 11" strokeLinecap="round" />
      <text x={cx} y={cy + 52} textAnchor="middle" fontSize={150} fontWeight={800} fill={AMBER}>
        ?
      </text>
    </g>
  );
};

const Pedestal: React.FC<{ i: number; c: PrizeCandidate; rise: number; fill: number; light: number; dim: number; T: number }> = ({ i, c, rise, fill, light, dim, T }) => {
  if (rise <= 0) return null;
  const x = SLOTS[i];
  const lift = (1 - rise) * 260;
  const fig = FIGURES[i];
  const o = 1 - 0.5 * dim;
  const lines = [...c.name.map((t) => ({ t, note: false })), ...c.note.map((t) => ({ t, note: true }))];
  const lineH = 42;
  const top0 = PED.top + (PED.bottom - PED.top - lines.length * lineH) / 2 + 30;
  return (
    <g transform={`translate(0 ${lift})`} opacity={Math.min(1, rise * 1.4)}>
      {/* Spotlight from above. */}
      {light > 0 && (
        <g opacity={light}>
          <polygon points={`${x - 40},140 ${x + 40},140 ${x + PED.w / 2 + 10},${PED.top} ${x - PED.w / 2 - 10},${PED.top}`} fill={alpha('#fff7d6', 0.11)} />
          <ellipse cx={x} cy={PED.top} rx={PED.w / 2 + 6} ry={18} fill={alpha('#fff7d6', 0.28)} />
        </g>
      )}
      <g opacity={o}>
        {/* The pedestal: a top slab and a face carrying the name. */}
        <rect x={x - PED.w / 2 + 6} y={PED.top + 8} width={PED.w} height={PED.bottom - PED.top} rx={8} fill="#000" opacity={0.3} />
        <rect x={x - PED.w / 2 - 12} y={PED.top - 4} width={PED.w + 24} height={22} rx={6} fill={alpha(C.accent, 0.45 + 0.35 * light)} stroke={alpha(C.accentText, 0.8)} strokeWidth={2} />
        <rect x={x - PED.w / 2} y={PED.top + 18} width={PED.w} height={PED.bottom - PED.top - 18} rx={6} fill={alpha(C.card, 0.92)} stroke={alpha(CHALK, 0.35 + 0.45 * light)} strokeWidth={2.5} strokeDasharray={i === 3 ? '12 10' : undefined} />
        {lines.map((ln, k) => (
          <text
            key={k}
            x={x}
            y={top0 + k * lineH}
            textAnchor="middle"
            fontSize={ln.note ? 33 : 36}
            fontWeight={ln.note ? 600 : 800}
            fill={ln.note ? NOTE : C.text}
            opacity={ln.note ? fill : Math.max(0.0, fill)}
          >
            {ln.t}
          </text>
        ))}
        {/* The figure, dropping onto the pedestal. */}
        {fill > 0 &&
          (fig ? (
            <g opacity={Math.min(1, fill * 1.5)} transform={`translate(${x} ${PED.top - (1 - fill) * 60}) scale(${0.85 + 0.15 * fill})`}>
              <g transform={`translate(0 ${-3 * Math.abs(Math.sin(T * 1.5 + i))})`}>
                <image href={staticFile(fig.src)} x={-fig.w / 2} y={-fig.h} width={fig.w} height={fig.h} />
              </g>
            </g>
          ) : (
            <Ghost cx={x} cy={PED.top - 150 - (1 - fill) * 40} o={fill} T={T} />
          ))}
      </g>
    </g>
  );
};

export const PrizeBoard: React.FC<AnimProps & PrizeBoardProps> = (p) => {
  useAssetsReady();
  const s = frameState(p, p.t, p.beats, p.dur);
  const T = s.T;
  const vfit = p.vertical ? fitInto(stageBox(false), stageBox(true)).transform : undefined;
  const boxes = p.boxes ?? BOXES;
  const cands = p.candidates ?? CANDIDATES;

  // Case placement: centre → left (rules), centre → top (four), top → tiny (all).
  const ax = lerp(lerp(AT.centre.x, AT.left.x, s.toLeft), AT.top.x, s.toTop);
  const ay = lerp(lerp(AT.centre.y, AT.left.y, s.toLeft), AT.top.y, s.toTop);
  const as = lerp(AT.centre.s, AT.top.s, s.toTop);
  const cx = lerp(ax, AT.tiny.x, s.shrink);
  const cy = lerp(ay, AT.tiny.y, s.shrink) + (1 - s.caseIn) * 60;
  const cs = lerp(as, AT.tiny.s, s.shrink);
  const leanX = ROW.boxX + ROW.box / 2 + (1 - s.badge) * 520;
  const leanY = ROW.y[0] - 128 + 6 * Math.sin(T * 2.2);

  return (
    <Canvas vertical={p.vertical}>
      <defs>
        <filter id="pb-chalk" x="-5%" y="-20%" width="110%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="5" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" xChannelSelector="R" yChannelSelector="G" result="d" />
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
        {/* rules: three chalk boxes; the Lean badge ticks the first, the third stays empty. */}
        <g filter="url(#pb-chalk)">
          {boxes.slice(0, 3).map((label, i) => {
            const d = s.draw[i];
            if (d <= 0) return null;
            const y = ROW.y[i];
            const pulse = i === 2 ? s.pulse : 0;
            const ticked = i === 0 ? s.tick : 0;
            const stroke = ticked > 0 ? GREEN : pulse > 0.02 ? AMBER : CHALK;
            return (
              <g key={label}>
                <rect
                  x={ROW.boxX}
                  y={y - ROW.box / 2}
                  width={ROW.box}
                  height={ROW.box}
                  rx={8}
                  fill={ticked > 0 ? alpha(GREEN, 0.14 * ticked) : pulse > 0 ? alpha(AMBER, 0.14 * pulse) : 'none'}
                  stroke={stroke}
                  strokeWidth={5 + 3 * pulse}
                  strokeDasharray={4 * ROW.box}
                  strokeDashoffset={(1 - d) * 4 * ROW.box}
                />
                {ticked > 0 && (
                  <path
                    d={TICK}
                    transform={`translate(${ROW.boxX + ROW.box / 2} ${y})`}
                    fill="none"
                    stroke={GREEN}
                    strokeWidth={10}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray={TICK_LEN}
                    strokeDashoffset={(1 - ticked) * TICK_LEN}
                  />
                )}
                <text x={ROW.labelX + (1 - s.label[i]) * -16} y={y + 24} fontSize={72} fontWeight={700} fill={pulse > 0.02 ? '#fde7b0' : CHALK} opacity={0.18 * d + 0.82 * s.label[i] * d}>
                  {label}
                </text>
              </g>
            );
          })}
        </g>
        {s.badge > 0 && (
          <g opacity={Math.min(1, s.badge * 1.5)} transform={`translate(${leanX} ${leanY})`}>
            <line x1={0} y1={44} x2={0} y2={70} stroke={alpha(GREEN, 0.7)} strokeWidth={4} strokeDasharray="6 6" />
            <rect x={-118} y={-40} width={236} height={84} rx={42} fill={alpha('#0f2a1d', 0.92)} stroke={GREEN} strokeWidth={4} />
            <text x={0} y={18} textAnchor="middle" fontSize={50} fontWeight={800} fill={GREEN}>
              {LEAN}
            </text>
          </g>
        )}

        {/* four / all: the four pedestals. */}
        {cands.slice(0, 4).map((c, i) => (
          <Pedestal key={i} i={i} c={c} rise={s.rise} fill={s.fill[i]} light={s.light[i]} dim={s.dim[i]} T={T} />
        ))}

        {/* The prize medal behind glass, over everything else. */}
        <MedalCase x={cx} y={cy} s={cs} lock={s.lock} T={T} o={s.caseIn} />
      </g>
    </Canvas>
  );
};
