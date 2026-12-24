// TierChart: scenes 2–9 of the script, one scene. The chart redrawn: six rows in the original's
// colours and labels, a drawing per row, the marks in two colours with their dates, the marker on
// its rail. Three close-ups go over it (the new padlock, the old one with the machine, the years).
// State in TierChart.state.ts.
import React from 'react';
import { C, alpha } from '../brand.ts';
import { Canvas } from './Canvas.tsx';
import type { AnimProps } from './types.ts';
import { frameState, type TierChartProps } from './TierChart.state.ts';
import { CHART, CHART_BOTTOM, LEGEND, MARKS, RAIL_X, ROWS, SHOT, TOP_TAG, rowTop, rowY } from './chart.ts';
import { Bank, Bubble, Chip, K, Marker, Notch, Padlock, Pill, QuantumSketch, Rail, lerp } from './parts.tsx';

const ICON_X = CHART.x + CHART.labelW + 68;
const TEXT_X = CHART.x + CHART.labelW + 142;
const GREY = '#aab4c8';
const VIOLET = '#a78bfa';
const LIGHT = '#eef1f8';
const colorOf = (kind: 'solved' | 'attacked') => (kind === 'solved' ? K.teal : K.amber);
const LEGEND_Y = CHART_BOTTOM + 42;
/** The padlocks of rows 4 and 5, and where they go in their close-ups. */
const STEEL = { x: ICON_X, y: rowY(4) + 16, s: 0.46 };
const STEEL_BIG = { x: 540, y: 620, s: 1.9 };
const BRASS = { x: ICON_X, y: rowY(5) + 16, s: 0.46 };
const BRASS_BIG = { x: 300, y: 680, s: 1.6 };
const MACHINE = { x: 790, y: 430, s: 0.85 };
const PANEL = { x: 76, y: 960, w: 928, h: 350 };
const TRACK = { x0: 130, x1: 950, y: 1178, flag: 0.38 };
const DOORS = [560, 740, 920];

const pop = (p: number) => 0.7 + 0.3 * p;

/**
 * The racing counter as a power of ten: 10^1 at the start, 10^80 (about 2^266, the atoms in the
 * observable universe) as it crosses the flag at TRACK.flag, 10^3130 (about 2^10400, the article's
 * size for running the attack) at the end. The exponent grows as exp(ln(3130) * count^P), with P
 * chosen so count = TRACK.flag gives exactly 80.
 */
export const END_EXP = 3130;
export const FLAG_EXP = 80;
const P = Math.log(Math.log(FLAG_EXP) / Math.log(END_EXP)) / Math.log(0.38);
export const exponentOf = (count: number): number => Math.max(1, Math.round(Math.exp(Math.log(END_EXP) * Math.pow(Math.max(0, count), P))));

export const TierChart: React.FC<AnimProps & TierChartProps> = ({ t, beats, dur, vertical }) => {
  const s = frameState({}, t, beats, dur);
  const veil = Math.max(s.zoom7, s.zoom8, s.years);
  const steel = { x: lerp(STEEL.x, STEEL_BIG.x, s.zoom7), y: lerp(STEEL.y, STEEL_BIG.y, s.zoom7), s: lerp(STEEL.s, STEEL_BIG.s, s.zoom7) };
  const brass = { x: lerp(BRASS.x, BRASS_BIG.x, s.zoom8), y: lerp(BRASS.y, BRASS_BIG.y, s.zoom8), s: lerp(BRASS.s, BRASS_BIG.s, s.zoom8) };
  // the hand-over from the real capture: same top, bottom and row heights, then its own size
  const sy = lerp(SHOT.h / (6 * CHART.rowH), 1, s.grow);
  const top = lerp(SHOT.y, CHART.y, s.grow);
  const fy = (y: number) => top + (y - CHART.y) * sy;
  const runX = lerp(TRACK.x0, TRACK.x1, s.count);
  const flagX = lerp(TRACK.x0, TRACK.x1, TRACK.flag);
  return (
    <Canvas vertical={vertical} design="vertical">
      <g transform={`translate(0 ${top}) scale(1 ${sy}) translate(0 ${-CHART.y})`}>
      {/* the chart */}
      <rect x={CHART.x} y={CHART.y} width={CHART.w} height={6 * CHART.rowH} rx={20} fill="#12162a" stroke={alpha(C.muted, 0.45)} strokeWidth={3} />
      <defs>
        <clipPath id="tier-chart">
          <rect x={CHART.x} y={CHART.y} width={CHART.w} height={6 * CHART.rowH} rx={20} />
        </clipPath>
      </defs>
      <g clipPath="url(#tier-chart)">
        {ROWS.map((row, r) => {
          // a row that is not being told keeps its colour, darker, and its label turns light
          const dim = Math.min(1, Math.max(0, (0.72 - s.glow[r]) / 0.18));
          return (
            <g key={r}>
              <rect x={CHART.x} y={rowTop(r)} width={CHART.labelW} height={CHART.rowH} fill={row.color} />
              <rect x={CHART.x} y={rowTop(r)} width={CHART.labelW} height={CHART.rowH} fill="#0a0c18" opacity={(1 - s.glow[r]) * 0.74} />
              {row.label.map((l, i) => (
                <g key={i}>
                  {[K.ink, LIGHT].map((fill, k) => (
                    <text key={k} x={CHART.x + CHART.labelW / 2} y={rowY(r) + (i - (row.label.length - 1) / 2) * 37} textAnchor="middle" dominantBaseline="central" fontSize={30} fontWeight={800} fill={fill} opacity={k === 0 ? 1 - dim : dim}>
                      {l}
                    </text>
                  ))}
                </g>
              ))}
              <line x1={CHART.x} y1={rowTop(r)} x2={CHART.x + CHART.w} y2={rowTop(r)} stroke="#05070f" strokeWidth={3} />
            </g>
          );
        })}
      </g>
      {/* row 0: a video */}
      <g transform={`translate(${ICON_X} ${rowY(0)}) scale(${1.2 * pop(s.icon[0]) * (1 + 0.18 * s.play)})`} opacity={s.icon[0]}>
        <rect x={-48} y={-34} width={96} height={68} rx={14} fill="#1f2640" stroke={K.steelHi} strokeWidth={5} />
        <path d="M -13 -18 L 19 0 L -13 18 Z" fill={K.steelHi} />
      </g>
      {ROWS[0].desc.map((l, i) => (
        <text key={i} x={TEXT_X} y={rowY(0) + (i - 0.5) * 44} dominantBaseline="central" fontSize={35} fontWeight={700} fill={C.text} opacity={s.desc[0]}>
          {l}
        </text>
      ))}
      {/* row 1: the prize */}
      <g transform={`translate(${ICON_X} ${rowY(1)}) scale(${1.25 * pop(s.icon[1])})`} opacity={s.icon[1]}>
        <path d="M -26 -52 L -6 -8 M 26 -52 L 6 -8" stroke="#7fbfff" strokeWidth={16} strokeLinecap="butt" />
        <circle cx={0} cy={14} r={36} fill={K.gold} stroke={K.ink} strokeWidth={5} />
        <circle cx={0} cy={14} r={26} fill="none" stroke={K.goldLo} strokeWidth={4} />
        <text x={0} y={16} textAnchor="middle" dominantBaseline="central" fontSize={36} fontWeight={800} fill={K.goldLo}>
          $
        </text>
      </g>
      {/* row 2: the textbook; its torn page falls inside the cell and is gone */}
      <g transform={`translate(${ICON_X} ${rowY(2)}) scale(${1.25 * pop(s.icon[2])})`} opacity={s.icon[2]}>
        <path d="M -50 -34 Q -24 -44 0 -32 Q 24 -44 50 -34 V 34 Q 24 24 0 36 Q -24 24 -50 34 Z" fill={K.paper} stroke={K.ink} strokeWidth={5} strokeLinejoin="round" />
        <path d="M 0 -32 V 36" stroke={K.ink} strokeWidth={4} />
        <path d="M -40 -18 q 16 -6 30 0 M -40 -2 q 16 -6 30 0 M -40 14 q 16 -6 30 0" fill="none" stroke="#8b93a8" strokeWidth={4} strokeLinecap="round" />
        {/* the right-hand page: torn out, a ragged stub stays */}
        <path d="M 4 -30 l 8 6 l -5 9 l 7 8 l -6 10 l 7 9 l -6 9 l 5 8 L 4 34 Z" fill="#c9c2ae" opacity={Math.min(1, s.torn * 3)} />
        <g transform={`translate(${-6 * s.torn} ${20 * s.torn * s.torn}) rotate(${-14 * s.torn} 28 0)`} opacity={1 - s.torn}>
          <path d="M 10 -30 Q 28 -40 46 -32 V 30 Q 28 22 10 32 Z" fill={K.paper} stroke={s.torn > 0.02 ? K.ink : 'none'} strokeWidth={3} />
          <path d="M 16 -16 q 12 -6 24 0 M 16 0 q 12 -6 24 0 M 16 16 q 12 -6 24 0" fill="none" stroke="#8b93a8" strokeWidth={4} strokeLinecap="round" />
        </g>
      </g>
      <text x={TEXT_X} y={rowY(2) - 36} dominantBaseline="central" fontSize={34} fontWeight={700} fill={C.text} opacity={s.desc[2]}>
        {ROWS[2].desc[0]}
      </text>
      {/* row 3: a lock nobody uses yet: another make (round, violet), clamped on a test bench */}
      <g transform={`translate(${ICON_X} ${rowY(3)})`} opacity={s.icon[3]}>
        <g transform={`scale(${pop(s.icon[3])})`}>
          <path d="M -22 -22 V -40 A 22 22 0 0 1 22 -40 V -22" fill="none" stroke={K.ink} strokeWidth={20} />
          <path d="M -22 -22 V -40 A 22 22 0 0 1 22 -40 V -22" fill="none" stroke="#d9dce6" strokeWidth={11} />
          <circle cx={0} cy={10} r={40} fill={VIOLET} stroke={K.ink} strokeWidth={5} />
          <circle cx={0} cy={10} r={27} fill="none" stroke="#6d4fd6" strokeWidth={4} />
          <rect x={-5} y={-4} width={10} height={28} rx={5} fill={K.ink} />
        </g>
        <g opacity={s.bench}>
          {/* the bench and the two jaws of its clamp */}
          <path d="M -66 54 H 66" stroke={GREY} strokeWidth={8} strokeLinecap="round" />
          <path d="M -52 54 v 16 M 52 54 v 16" stroke={GREY} strokeWidth={7} strokeLinecap="round" />
          <path d="M -64 -4 H -46 V 26 H -64 Z M 46 -4 H 64 V 26 H 46 Z" fill={GREY} stroke={K.ink} strokeWidth={4} strokeLinejoin="round" />
          <path d="M -64 11 H -76 M 64 11 H 76" stroke={GREY} strokeWidth={7} strokeLinecap="round" />
        </g>
        <g opacity={s.dent} transform="translate(22 -8)">
          <path d="M -8 -9 L 1 0 L -6 9 M 4 -11 L 12 0 L 6 11" fill="none" stroke={K.ink} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M -8 -9 L 1 0 L -6 9 M 4 -11 L 12 0 L 6 11" fill="none" stroke={K.amber} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>
      <text x={TEXT_X} y={rowY(3) - 36} dominantBaseline="central" fontSize={34} fontWeight={700} fill={C.text} opacity={s.desc[3]}>
        {ROWS[3].desc[0]}
      </text>
      {/* row 4: the new lock (its close-up is drawn over the veil) */}
      {s.zoom7 < 0.001 && <Padlock x={STEEL.x} y={STEEL.y} s={STEEL.s * pop(s.icon[4])} kind="steel" dots={s.dots} opacity={s.icon[4]} />}
      <text x={TEXT_X} y={rowY(4) - 36} dominantBaseline="central" fontSize={34} fontWeight={700} fill={C.text} opacity={s.desc[4]}>
        {ROWS[4].desc[0]}
      </text>
      {/* row 5: the old lock; a bank, a chat and the two real names */}
      {s.zoom8 < 0.001 && <Padlock x={BRASS.x} y={BRASS.y} s={BRASS.s * pop(s.icon[5])} kind="brass" opacity={s.icon[5]} />}
      <Bank x={TEXT_X + 36} y={rowY(5) - 6} s={0.36 * pop(s.extras)} opacity={s.extras} />
      <Bubble x={TEXT_X + 118} y={rowY(5) - 36} s={0.7 * pop(s.extras)} opacity={s.extras} />
      <text x={TEXT_X + 172} y={rowY(5) - 36} dominantBaseline="central" fontSize={31} fontWeight={700} fill={C.text} opacity={s.desc[5]}>
        {ROWS[5].desc[0]}
      </text>
      <Pill x={TEXT_X} y={rowY(5) + 38} text={TOP_TAG} color={GREY} size={30} dot={false} opacity={s.tag} scale={pop(s.tag)} />
      {/* the marks: the solved ones carry a tick (the two of the prize row get it when it is said) */}
      {MARKS.map((m, i) => {
        const y = m.row === 1 ? rowY(1) + (i === 0 ? -37 : 37) : rowY(m.row) + 36;
        const tick = m.kind !== 'solved' ? 0 : m.row === 1 ? s.checked : 1;
        return <Pill key={i} x={TEXT_X} y={y} text={m.text} color={colorOf(m.kind)} size={31} opacity={s.marks[i]} scale={pop(s.marks[i]) * (1 + 0.24 * s.pulse[i])} tick={tick} />;
      })}
      {/* what is not being told is dimmed; the row being told gets a frame */}
      {ROWS.map((_, r) => (
        <g key={r}>
          <rect x={CHART.x + CHART.labelW} y={rowTop(r)} width={CHART.w - CHART.labelW} height={CHART.rowH} fill="#070912" opacity={(1 - s.glow[r]) * 0.8} />
          <rect x={CHART.x + 3} y={rowTop(r) + 3} width={CHART.w - 6} height={CHART.rowH - 6} rx={14} fill="none" stroke="#ffffff" strokeWidth={5} opacity={Math.max(0, (s.glow[r] - 0.93) / 0.07) * 0.9} />
        </g>
      ))}
      </g>
      {/* legend, and the count of script scene 9 on the same line */}
      {([['solved', 176, s.legend[0]], ['attacked', 336, s.legend[1]]] as const).map(([kind, x, p]) => (
        <g key={kind} opacity={p}>
          <circle cx={x} cy={LEGEND_Y} r={9} fill={colorOf(kind)} />
          <text x={x + 20} y={LEGEND_Y + 1} dominantBaseline="central" fontSize={30} fontWeight={700} fill={colorOf(kind)}>
            {LEGEND[kind]}
          </text>
        </g>
      ))}
      <Chip x={872} y={LEGEND_Y} text="5 in 5 months" size={31} tone="amber" opacity={s.five} scale={pop(s.five)} />
      {/* the marker: one element for the whole scene */}
      <Rail x={RAIL_X} y0={fy(CHART.y) + 16} y1={fy(CHART_BOTTOM) - 16} />
      <Marker x={RAIL_X} y={fy(s.markerY)} />
      {/* the close-ups */}
      {/* an opaque veil in the background's colour: nothing of the chart reads behind a close-up */}
      <defs>
        <linearGradient id="tier-veil" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.bg0} stopOpacity={0} />
          <stop offset="0.03" stopColor={C.bg0} stopOpacity={1} />
          <stop offset="0.988" stopColor={C.bg0} stopOpacity={1} />
          <stop offset="1" stopColor={C.bg0} stopOpacity={0} />
        </linearGradient>
      </defs>
      {veil > 0.001 && <rect x={0} y={200} width={1080} height={1140} fill="url(#tier-veil)" opacity={veil} />}
      {s.zoom7 > 0.001 && (
        <>
          <Padlock x={steel.x} y={steel.y} s={steel.s} kind="steel" />
          <Notch x={steel.x} y={steel.y} s={steel.s} draw={s.notch} />
          <g opacity={s.panel}>
            <rect x={PANEL.x} y={PANEL.y} width={PANEL.w} height={PANEL.h} rx={30} fill={C.card} stroke={K.amber} strokeWidth={5} />
            <text x={540} y={PANEL.y + 54} textAnchor="middle" dominantBaseline="central" fontSize={38} fontWeight={700} fill={C.muted}>
              steps to run it
            </text>
            <text x={540} y={PANEL.y + 128} textAnchor="middle" dominantBaseline="central" fontSize={50} fontWeight={800} fill={K.amberHi} style={{ fontVariantNumeric: 'tabular-nums' }}>
              10<tspan dy={-26} fontSize={34}>{exponentOf(s.count)}</tspan>
              <tspan dy={26}>{s.count >= 0.999 ? ' …' : ''}</tspan>
            </text>
            <line x1={TRACK.x0} y1={TRACK.y} x2={TRACK.x1} y2={TRACK.y} stroke={alpha(C.muted, 0.4)} strokeWidth={10} strokeLinecap="round" />
            <line x1={TRACK.x0} y1={TRACK.y} x2={runX} y2={TRACK.y} stroke={K.amber} strokeWidth={10} strokeLinecap="round" />
            <line x1={flagX} y1={TRACK.y - 30} x2={flagX} y2={TRACK.y + 30} stroke={s.passed > 0.5 ? K.amberHi : C.text} strokeWidth={6 + 3 * s.passed} strokeLinecap="round" />
            <circle cx={runX} cy={TRACK.y} r={16} fill={K.amber} stroke={C.text} strokeWidth={4} />
            <text x={flagX} y={TRACK.y + 72} textAnchor="middle" dominantBaseline="central" fontSize={36} fontWeight={800} fill={C.text}>
              10<tspan dy={-16} fontSize={24}>80</tspan><tspan dy={16}> atoms in the universe</tspan>
            </text>
          </g>
        </>
      )}
      {s.zoom8 > 0.001 && (
        <>
          <Padlock x={brass.x} y={brass.y} s={brass.s} kind="brass" />
          <g opacity={s.zoom8}>
            <QuantumSketch id="tier-machine" x={MACHINE.x} y={MACHINE.y} s={MACHINE.s} draw={s.machine} />
          </g>
          <g opacity={s.zoom8 * s.chips8}>
            <Pill x={BRASS_BIG.x - 168} y={BRASS_BIG.y + 236} text={TOP_TAG} color={GREY} size={38} dot={false} />
            <Chip x={MACHINE.x} y={BRASS_BIG.y + 236} text="not built yet" size={42} tone="accent" opacity={s.notBuilt} scale={pop(s.notBuilt)} />
          </g>
        </>
      )}
      {s.years > 0.001 && (
        <g opacity={s.years}>
          {/* a calendar shedding pages */}
          <g transform="translate(250 690) scale(2.1)">
            <rect x={-62} y={-66} width={124} height={132} rx={14} fill={K.paper} stroke={K.ink} strokeWidth={5} />
            <path d="M -62 -52 A 14 14 0 0 1 -48 -66 H 48 A 14 14 0 0 1 62 -52 V -30 H -62 Z" fill={K.redDeep} stroke={K.ink} strokeWidth={5} />
            <path d="M -30 -78 v 22 M 30 -78 v 22" stroke={K.steelHi} strokeWidth={8} strokeLinecap="round" />
            {[0, 1, 2].map((i) => (
              <rect key={i} x={-40} y={-10 + i * 22} width={[80, 62, 72][i]} height={10} rx={5} fill="#b6ad98" />
            ))}
            {(() => {
              const p = s.flips % 1;
              return <rect x={-58 + 30 * p} y={-28 + 70 * p * p} width={116} height={90} rx={6} fill="#ffffff" stroke="#b6ad98" strokeWidth={3} opacity={(1 - p) * 0.95} transform={`rotate(${20 * p} 0 0)`} />;
            })()}
          </g>
          {/* doors getting their new padlock, slowly */}
          {DOORS.map((x, i) => {
            const p = s.swaps[i] ?? 0;
            return (
              <g key={i}>
                <rect x={x - 74} y={540} width={148} height={300} rx={10} fill={['#3d4f7a', '#5a4580', '#2f6468'][i]} stroke={K.ink} strokeWidth={6} />
                <rect x={x - 52} y={564} width={104} height={96} rx={8} fill="none" stroke={alpha('#ffffff', 0.22)} strokeWidth={4} />
                <Padlock x={x + 14 * p} y={746 + 80 * p * p} s={0.44} kind="brass" rot={30 * p} opacity={1 - Math.min(1, p * 1.6)} />
                <Padlock x={x} y={746} s={0.44} kind="steel" opacity={Math.min(1, Math.max(0, p * 2 - 0.6))} />
              </g>
            );
          })}
        </g>
      )}
    </Canvas>
  );
};
