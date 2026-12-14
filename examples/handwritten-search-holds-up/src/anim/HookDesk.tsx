import React from 'react';
import { staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { Canvas } from './Canvas.tsx';
import { frameState, type HookDeskProps } from './HookDesk.state.ts';

export { frameState };
export type { HookDeskProps };

// Same four tab colours as the folders in the cabinet drawing.
const TAB = ['#2dd4bf', '#f59e0b', C.accent2, '#f472b6'];
const RED = '#e11d48';
const GOLD = '#fbbf24';

/** Vertical layout (1080x1920); landscape reuses it through Canvas design="vertical". */
const CAB = { x: -90, y: 470, s: 760 };
const BOT = { x: 430, y: 560, s: 640 };
const STAMP = { x: 899, y: 935 };

const Paper: React.FC<{ x: number; y: number; rot: number; opacity: number; tab: string }> = ({ x, y, rot, opacity, tab }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={opacity}>
    <rect x={-30} y={-46} width={26} height={12} rx={4} fill={tab} stroke={C.bg0} strokeWidth={2} />
    <rect x={-30} y={-38} width={60} height={78} rx={7} fill="#eef2f7" stroke={C.bg0} strokeWidth={3} />
    <rect x={-30} y={-38} width={60} height={9} rx={4} fill={tab} />
    {[-14, -2, 10, 22].map((ly, k) => (
      <rect key={k} x={-20} y={ly} width={k === 3 ? 24 : 40} height={4} rx={2} fill={alpha('#475569', 0.55)} />
    ))}
  </g>
);

export const HookDesk: React.FC<AnimProps & HookDeskProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const stampScale = 2.4 - 1.4 * s.stamp;
  const jolt = s.ring > 0 && s.ring < 1 ? Math.sin(Math.PI * s.ring) * 10 : 0;
  return (
    <Canvas vertical={p.vertical} design="vertical">
      <image href={staticFile('hook/file-drawer.png')} x={CAB.x} y={CAB.y} width={CAB.s} height={CAB.s} />
      <g transform={`translate(0 ${s.bob * 6 - jolt})`}>
        <image href={staticFile('hook/robot-aced.png')} x={BOT.x} y={BOT.y} width={BOT.s} height={BOT.s} />
        {s.stamp > 0 && (
          <g transform={`translate(${STAMP.x} ${STAMP.y}) rotate(-14) scale(${stampScale})`} opacity={s.stamp}>
            <rect x={-100} y={-68} width={200} height={136} rx={18} fill={alpha(RED, 0.08)} stroke={RED} strokeWidth={9} />
            <text x={0} y={40} textAnchor="middle" fontSize={118} fontWeight={900} fill={RED}>
              A+
            </text>
          </g>
        )}
        {s.ring > 0 && s.ring < 1 && (
          <circle cx={STAMP.x} cy={STAMP.y} r={110 + 130 * s.ring} fill="none" stroke={RED} strokeWidth={6} opacity={(1 - s.ring) * 0.6} />
        )}
      </g>
      {s.question > 0 && (
        <g transform={`translate(560 ${520 + s.bob * 8}) scale(${0.4 + 0.6 * s.question}) rotate(${-10 + 10 * s.question})`} opacity={s.question}>
          <text x={0} y={60} textAnchor="middle" fontSize={190} fontWeight={900} fill={GOLD} stroke={C.bg0} strokeWidth={10} paintOrder="stroke">
            ?
          </text>
        </g>
      )}
      {s.cards.map((c, i) => (
        <Paper key={i} x={c.x} y={c.y} rot={c.rot} opacity={c.opacity} tab={TAB[c.topic]} />
      ))}
    </Canvas>
  );
};
