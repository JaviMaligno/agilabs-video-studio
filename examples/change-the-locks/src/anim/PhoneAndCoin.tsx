// PhoneAndCoin: scene 8. State in PhoneAndCoin.state.ts.
import React from 'react';
import { C, alpha } from '../brand.ts';
import { Canvas } from './Canvas.tsx';
import type { AnimProps } from './types.ts';
import { frameState, type PhoneAndCoinProps } from './PhoneAndCoin.state.ts';
import { Chip, Coin, Cross, K, Padlock, Tick } from './parts.tsx';

const PH = { x: 110, y: 262, w: 330, h: 560 };
const LENS = { x: 720, y: 520, r: 190 };
const COIN = { x: 720, y: 1040, r: 168 };
const KEY = { x: 290, y: 1010 };

export const PhoneAndCoin: React.FC<AnimProps & PhoneAndCoinProps> = ({ t, beats, dur, vertical, swapDelay, crossDelay, keyDelay }) => {
  const s = frameState({ swapDelay, crossDelay, keyDelay }, t, beats, dur);
  const steel = s.swap >= 0.5;
  const flip = Math.max(0.02, Math.abs(1 - 2 * s.swap));
  const bar = { x: PH.x + 34, y: PH.y + 74, w: PH.w - 68, h: 62 };
  return (
    <Canvas vertical={vertical} design="vertical">
      {/* the phone */}
      <g transform={`translate(0 ${(1 - s.appear) * 60})`} opacity={Math.min(1, s.appear * 2)}>
        <rect x={PH.x} y={PH.y} width={PH.w} height={PH.h} rx={46} fill="#1c2238" stroke={K.steelHi} strokeWidth={6} />
        <rect x={PH.x + 16} y={PH.y + 16} width={PH.w - 32} height={PH.h - 32} rx={32} fill="#0d1120" />
        <rect x={PH.x + PH.w / 2 - 44} y={PH.y + 30} width={88} height={16} rx={8} fill="#1c2238" />
        {/* browser bar with its padlock */}
        <rect x={bar.x} y={bar.y} width={bar.w} height={bar.h} rx={31} fill="#232a45" stroke={alpha(C.accentText, 0.8)} strokeWidth={3} />
        <Padlock x={bar.x + 36} y={bar.y + 36} s={0.19} kind={steel ? 'steel' : 'brass'} />
        <rect x={bar.x + 66} y={bar.y + 23} width={bar.w - 96} height={16} rx={8} fill={alpha(C.muted, 0.55)} />
        {/* a page: blocks, no words */}
        <rect x={bar.x} y={bar.y + 92} width={bar.w} height={130} rx={16} fill="#1a2036" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={bar.x} y={bar.y + 250 + i * 40} width={bar.w * [1, 0.86, 0.94, 0.6][i]} height={18} rx={9} fill={alpha(C.muted, 0.35)} />
        ))}
      </g>
      {/* the padlock, magnified */}
      <g opacity={s.lens} transform={`translate(${LENS.x} ${LENS.y}) scale(${0.7 + 0.3 * s.lens}) translate(${-LENS.x} ${-LENS.y})`}>
        <path d={`M ${bar.x + 60} ${bar.y + 12} L ${LENS.x - 96} ${LENS.y - 166} M ${bar.x + 60} ${bar.y + 54} L ${LENS.x - 150} ${LENS.y + 118}`} stroke={alpha(C.accentText, 0.7)} strokeWidth={4} strokeDasharray="10 10" />
        <circle cx={LENS.x} cy={LENS.y} r={LENS.r} fill="#141a2e" stroke={C.accentText} strokeWidth={7} />
        <Padlock x={LENS.x} y={LENS.y + 34} s={1.12} kind={steel ? 'steel' : 'brass'} flipX={flip} />
      </g>
      <Tick x={LENS.x + 140} y={LENS.y + 140} s={(0.6 + 0.6 * s.tick)} opacity={Math.min(1, s.tick * 2)} />
      {/* the coin keeps the old one */}
      <g transform={`translate(0 ${(1 - s.coin) * 70})`} opacity={Math.min(1, s.coin * 2)}>
        <ellipse cx={COIN.x} cy={COIN.y + COIN.r + 10} rx={150} ry={16} fill="#000" opacity={0.35} />
        <Coin x={COIN.x} y={COIN.y} s={COIN.r / 100} />
        <Padlock x={COIN.x} y={COIN.y + 30} s={0.9} kind="brass" />
      </g>
      <Cross x={COIN.x + 136} y={COIN.y - 124} s={0.5 + 0.6 * s.cross} opacity={Math.min(1, s.cross * 2)} />
      <Chip x={COIN.x} y={COIN.y + COIN.r + 62} text="Bitcoin" size={44} tone="amber" opacity={s.coin} scale={0.8 + 0.2 * s.coin} />
      {/* the owner's key */}
      <g transform={`translate(${KEY.x - (1 - s.key) * 120} ${KEY.y}) rotate(-24)`} opacity={Math.min(1, s.key * 2)}>
        <circle cx={-96} cy={0} r={58} fill={K.gold} stroke={K.ink} strokeWidth={6} />
        <circle cx={-110} cy={0} r={20} fill="#0d1120" stroke={K.ink} strokeWidth={5} />
        <path d="M -40 -16 H 150 V 16 H 126 V 52 H 100 V 16 H 80 V 40 H 56 V 16 H -40 Z" fill={K.gold} stroke={K.ink} strokeWidth={6} strokeLinejoin="round" />
        <path d="M -30 -6 H 138" stroke={K.goldHi} strokeWidth={5} strokeLinecap="round" />
      </g>
      <Chip x={KEY.x} y={KEY.y + 170} text="owner only" size={48} tone="amber" opacity={s.label} scale={0.8 + 0.2 * s.label} />
    </Canvas>
  );
};
