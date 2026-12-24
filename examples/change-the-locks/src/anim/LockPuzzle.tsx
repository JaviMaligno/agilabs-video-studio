// LockPuzzle: scene 3. A big brass padlock whose body is the puzzle. State in LockPuzzle.state.ts.
import React from 'react';
import { C } from '../brand.ts';
import { Canvas } from './Canvas.tsx';
import type { AnimProps } from './types.ts';
import { EASY, HARD, RESULT, frameState, type LockPuzzleProps } from './LockPuzzle.state.ts';
import { K, lerp } from './parts.tsx';

const ROW1 = 800;
const ROW2 = 1040;
/** The three slots of the puzzle: two factors and their product; `at` = characters typed to fill it. */
const SLOTS = [
  { x: 251, w: 150, at: 1 },
  { x: 482, w: 150, at: 6 },
  { x: 768, w: 270, at: 99 },
];

export const LockPuzzle: React.FC<AnimProps & LockPuzzleProps> = ({ t, beats, dur, vertical, typeDelay, flipDelay }) => {
  const s = frameState({ typeDelay, flipDelay }, t, beats, dur);
  // starts as the padlock of the scene before (IntactLock: body centre 380,800, 460 wide) and grows
  const k = lerp(460 / 880, 1, s.grow);
  const bx = lerp(380, 540, s.grow);
  const by = lerp(800, 925, s.grow);
  const hard = HARD.split(' ');
  return (
    <Canvas vertical={vertical} design="vertical">
      <g transform={`translate(${bx} ${by}) scale(${k}) translate(-540 -925)`}>
        {/* shackle */}
        <path d="M 350 600 V 472 A 190 190 0 0 1 730 472 V 600" fill="none" stroke={K.ink} strokeWidth={84} />
        <path d="M 350 600 V 472 A 190 190 0 0 1 730 472 V 600" fill="none" stroke="#c9ccd4" strokeWidth={64} />
        <path d="M 330 460 A 212 212 0 0 1 470 270" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.7} />
        {/* body */}
        <rect x={100} y={580} width={880} height={690} rx={60} fill={K.brass} stroke={K.ink} strokeWidth={10} />
        <rect x={130} y={600} width={820} height={34} rx={17} fill={K.brassHi} opacity={0.75} />
        <circle cx={150} cy={1220} r={12} fill={K.brassLo} />
        <circle cx={930} cy={1220} r={12} fill={K.brassLo} />
        {/* the puzzle inside */}
        <rect x={150} y={660} width={780} height={540} rx={36} fill={K.ink} opacity={0.3 + 0.64 * s.screen} />
      </g>
      {/* row 1: the puzzle's empty slots, then the easy way, typed fast */}
      {SLOTS.map((sl, i) => (
        <rect key={i} x={sl.x - sl.w / 2} y={ROW1 - 62} width={sl.w} height={124} rx={18} fill="none" stroke={C.muted} strokeWidth={4} strokeDasharray="12 10" opacity={0.55 * s.screen * (1 - (i < 2 ? (s.typed >= sl.at ? 1 : 0) : s.result))} />
      ))}
      {[
        { x: 367, text: '×', on: s.typed >= 4 },
        { x: 596, text: '=', on: s.result > 0 },
      ].map((op) => (
        <text key={op.text} x={op.x} y={ROW1} textAnchor="middle" dominantBaseline="central" fontSize={92} fontWeight={800} fill={op.on ? K.teal : C.muted} opacity={(op.on ? 1 : 0.55) * s.screen}>
          {op.text}
        </text>
      ))}
      <text x={SLOTS[0].x} y={ROW1} textAnchor="middle" dominantBaseline="central" fontSize={92} fontWeight={800} fill={K.teal} style={{ fontVariantNumeric: 'tabular-nums' }}>
        {EASY.slice(0, Math.min(2, s.typed))}
      </text>
      <text x={SLOTS[1].x} y={ROW1} textAnchor="middle" dominantBaseline="central" fontSize={92} fontWeight={800} fill={K.teal} style={{ fontVariantNumeric: 'tabular-nums' }}>
        {EASY.slice(5, Math.max(5, s.typed))}
      </text>
      <g transform={`translate(${SLOTS[2].x} ${ROW1}) scale(${0.6 + 0.4 * s.result})`} opacity={s.result}>
        <text x={0} y={0} textAnchor="middle" dominantBaseline="central" fontSize={92} fontWeight={800} fill={K.teal} style={{ fontVariantNumeric: 'tabular-nums' }}>
          {RESULT.slice(2)}
        </text>
      </g>
      <g opacity={s.result} transform={`translate(540 ${ROW1 + 92})`}>
        <path d="M -78 -2 L -62 16 L -34 -18" fill="none" stroke={K.teal} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        <text x={-14} y={0} dominantBaseline="central" fontSize={46} fontWeight={700} fill={K.tealHi}>
          easy
        </text>
      </g>
      {/* row 2: the way back, stuck */}
      <g transform={`translate(540 ${ROW2}) scale(1 ${Math.max(0.001, s.flip)})`} opacity={Math.min(1, s.flip * 1.6)}>
        <text x={-250} y={0} textAnchor="middle" dominantBaseline="central" fontSize={92} fontWeight={800} fill={K.amber} style={{ fontVariantNumeric: 'tabular-nums' }}>
          {hard[0]}
        </text>
        <text x={-75} y={0} textAnchor="middle" dominantBaseline="central" fontSize={92} fontWeight={800} fill={K.amber}>
          =
        </text>
        <g transform={`translate(60 0) rotate(${s.wobble})`}>
          <text x={0} y={0} textAnchor="middle" dominantBaseline="central" fontSize={110} fontWeight={800} fill={K.amberHi}>
            ?
          </text>
        </g>
        <text x={185} y={0} textAnchor="middle" dominantBaseline="central" fontSize={92} fontWeight={800} fill={K.amber}>
          ×
        </text>
        <g transform={`translate(310 0) rotate(${-s.wobble})`}>
          <text x={0} y={0} textAnchor="middle" dominantBaseline="central" fontSize={110} fontWeight={800} fill={K.amberHi}>
            ?
          </text>
        </g>
      </g>
      <g opacity={s.stuck} transform={`translate(540 ${ROW2 + 96})`}>
        <g transform={`translate(-70 0) rotate(${s.spin})`}>
          <path d="M 0 -20 A 20 20 0 1 1 -20 0" fill="none" stroke={K.amber} strokeWidth={8} strokeLinecap="round" />
        </g>
        <text x={-30} y={0} dominantBaseline="central" fontSize={46} fontWeight={700} fill={K.amberHi}>
          hard
        </text>
      </g>
      {/* a divider between the two directions */}
      <line x1={220} y1={(ROW1 + ROW2) / 2 + 30} x2={860} y2={(ROW1 + ROW2) / 2 + 30} stroke={C.muted} strokeWidth={3} strokeDasharray="6 12" opacity={0.4 * s.flip} />
    </Canvas>
  );
};
