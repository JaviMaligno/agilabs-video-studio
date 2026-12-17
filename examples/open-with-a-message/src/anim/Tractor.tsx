// The work-log picture (line 8). See Tractor.state.ts. `TractorPicture` is also drawn by Others,
// whose first frame continues this picture.
import React from 'react';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { Chip, K, Phone, Reveal, Sketch, Stamp, VFrame, cl } from './kit.tsx';
import { frameState, LOG_ROWS, type TractorProps, type TractorState } from './Tractor.state.ts';

export { frameState };
export type { TractorProps };

export const TR = { x: 600, y: 995, w: 700, ar: 0.8 };
export const BIG = { x: 330, y: 290, w: 400, h: 420 };
const HAND = { x: TR.x - TR.w / 2 + 565 * (TR.w / 1280), y: TR.y - (TR.w * TR.ar) / 2 + 240 * (TR.w / 1280) };
const DOTS = ['#60a5fa', '#f472b6', '#34d399', '#fbbf24', '#a78bfa'];

/** The log screen inside the big phone. */
const LogScreen: React.FC<{ rows: number[] }> = ({ rows }) => {
  const sx = BIG.x + 14;
  const sy = BIG.y + 14;
  const sw = BIG.w - 28;
  return (
    <g>
      <rect x={sx} y={sy} width={sw} height={74} fill={K.chatGreen} />
      <text x={sx + 26} y={sy + 50} fontSize={30} fontWeight={800} fill="#ffffff">
        Work log
      </text>
      {rows.map((p, i) => {
        const y = sy + 96 + i * 58;
        return (
          <g key={i} opacity={cl(p)} transform={`translate(${(1 - cl(p)) * 30} 0)`}>
            <rect x={sx + 16} y={y} width={sw - 32} height={48} rx={12} fill="#ffffff" stroke="#d1d5db" strokeWidth={2} />
            <rect x={sx + 30} y={y + 12} width={24} height={24} rx={5} fill={K.ok} />
            <path d={`M ${sx + 35} ${y + 24} L ${sx + 41} ${y + 30} L ${sx + 50} ${y + 17}`} fill="none" stroke="#ffffff" strokeWidth={4} strokeLinecap="round" />
            <rect x={sx + 68} y={y + 14} width={sw * (0.42 - 0.05 * (i % 3))} height={9} rx={4} fill="#9ca3af" />
            <rect x={sx + 68} y={y + 29} width={sw * (0.26 + 0.04 * (i % 2))} height={7} rx={3} fill="#d1d5db" />
            <circle cx={sx + sw - 44} cy={y + 24} r={13} fill={DOTS[i % DOTS.length]} />
          </g>
        );
      })}
    </g>
  );
};

/** The whole picture at state `s`; `fade` dims the phone, chip and stamp (Others moves them away). */
export const TractorPicture: React.FC<{ s: TractorState; away?: number; tractorBox?: { x: number; y: number; w: number } }> = ({ s, away = 0, tractorBox = TR }) => {
  const a = cl(away);
  const shift = a * 260;
  return (
    <g>
      {s.zoom > 0.001 && a < 0.999 && (
        <path
          d={`M ${HAND.x} ${HAND.y} L ${BIG.x + 40} ${BIG.y + BIG.h - 10} L ${BIG.x + BIG.w - 40} ${BIG.y + BIG.h - 10} Z`}
          fill={alpha(C.accentText, 0.16 * s.zoom * (1 - a))}
          stroke={alpha(C.accentText, 0.5 * s.zoom * (1 - a))}
          strokeWidth={3}
          strokeDasharray="10 8"
        />
      )}
      <Sketch id="tractor" src="draw/tractor.png" x={tractorBox.x} y={tractorBox.y} w={tractorBox.w} ar={TR.ar} draw={s.tractor} />
      <g opacity={1 - a} transform={`translate(${shift} 0)`}>
        <Reveal id="bigphone" x={BIG.x} y={BIG.y} w={BIG.w} h={BIG.h} draw={s.phone}>
          <Phone id="log" {...BIG}>
            <LogScreen rows={s.rows} />
          </Phone>
        </Reveal>
        <Chip x={190} y={380} text="Codex" size={34} opacity={s.codex} />
        <Stamp x={880} y={470} text="1 day" pop={s.day} size={46} />
      </g>
    </g>
  );
};

export const Tractor: React.FC<AnimProps & TractorProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  return (
    <VFrame vertical={p.vertical}>
      <TractorPicture s={s} />
    </VFrame>
  );
};

export { LOG_ROWS };
