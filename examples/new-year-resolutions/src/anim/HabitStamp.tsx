// HabitStamp: the rubber stamp of the New Year reel. One look for the three habits: a dark plate with an
// indigo double border, "HABIT n" small and the habit large, slightly rotated, slamming down. Drawn in
// SVG units of the 1080-wide scene panel so every scene places it the same. State in HabitStamp.state.ts.
import React from 'react';
import { C } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import type { AnimProps } from './types.ts';
import { HABITS, TAG, frameState, type HabitStampProps } from './HabitStamp.state.ts';

export { frameState };
export type { HabitStampProps };

const c01 = (x: number) => (Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0);
const ease = (k: number) => 1 - (1 - c01(k)) ** 3;
export const STAMP_W = 940;
export const STAMP_H = 196;
/** Where every scene lands its stamp (centre, in the 1080 x 1230 panel) and at what angle. */
export const STAMP_AT = { x: 540, y: 326, rot: -3.5 } as const;

/** The stamp plate, centred on (x, y). `pop` 0..1 is the slam (it comes down from large), `appear` its ink. */
export const StampMark: React.FC<{ n: number; pop: number; appear: number; x?: number; y?: number; rot?: number; s?: number }> = ({ n, pop, appear, x = STAMP_AT.x, y = STAMP_AT.y, rot = STAMP_AT.rot, s = 1 }) => {
  if (appear <= 0) return null;
  const k = ease(pop);
  // A little bounce as it hits.
  const hit = pop >= 1 ? 0 : Math.sin(Math.PI * c01(pop)) * 0.04;
  const text = HABITS[Math.min(3, Math.max(1, n)) - 1];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * (1.9 - 0.9 * k + hit)})`} opacity={c01(appear)}>
      <rect x={-STAMP_W / 2} y={-STAMP_H / 2} width={STAMP_W} height={STAMP_H} rx="26" fill="rgba(10,10,15,0.94)" stroke={C.accentText} strokeWidth="10" />
      <rect x={-STAMP_W / 2 + 16} y={-STAMP_H / 2 + 16} width={STAMP_W - 32} height={STAMP_H - 32} rx="16" fill="none" stroke={C.accentText} strokeWidth="3" strokeDasharray="14 9" opacity="0.75" />
      <text x="0" y="-36" fontFamily={fontFamily} fontSize="36" fontWeight={800} fill={C.accentText} textAnchor="middle" letterSpacing="9">
        {`HABIT ${n}`}
      </text>
      <text x="0" y="46" fontFamily={fontFamily} fontSize="56" fontWeight={900} fill={C.text} textAnchor="middle" letterSpacing="1" textLength={text.length > 21 ? 850 : undefined} lengthAdjust="spacingAndGlyphs">
        {text}
      </text>
    </g>
  );
};

/** A collected stamp, small, for the corner stack: row `i` from the top-right corner of the panel. */
export const StampChip: React.FC<{ n: number; i: number }> = ({ n, i }) => {
  const w = 440;
  const h = 42;
  return (
    <g transform={`translate(${1080 - 34 - w / 2} ${100 + i * 50}) rotate(-1.5)`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="12" fill="rgba(10,10,15,0.9)" stroke={C.accentText} strokeWidth="3" />
      <text x="0" y="8" fontFamily={fontFamily} fontSize="22" fontWeight={800} fill={C.text} textAnchor="middle" letterSpacing="0.5">
        {`${n} · ${HABITS[n - 1]}`}
      </text>
    </g>
  );
};

/** The tag of the same family that says, from the first frame, that three habits are coming. */
export const HabitTag: React.FC<{ x: number; y: number; children?: React.ReactNode }> = ({ x, y, children }) => {
  const w = 600;
  const h = 84;
  return (
    <g transform={`translate(${x} ${y}) rotate(-2)`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="20" fill="rgba(10,10,15,0.94)" stroke={C.accentText} strokeWidth="6" />
      <text x="26" y="14" fontFamily={fontFamily} fontSize="40" fontWeight={900} fill={C.text} textAnchor="middle" letterSpacing="2">
        {TAG}
      </text>
      {children}
    </g>
  );
};

/** Registered on its own for the gallery and the tests: one stamp on the bare stage. */
export const HabitStamp: React.FC<AnimProps & HabitStampProps> = ({ t, beats, dur, vertical, n, at }) => {
  const s = frameState({ n, at }, t, beats, dur);
  const scale = vertical ? 1 : 1080 / 1230;
  return (
    <div style={{ position: 'absolute', left: vertical ? 0 : (1920 - 1080 * scale) / 2, top: vertical ? 200 : 0, width: 1080, height: 1230, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
      <svg viewBox="0 0 1080 1230" style={{ position: 'absolute', inset: 0, width: 1080, height: 1230 }}>
        <StampMark n={s.n} pop={s.pop} appear={s.appear} />
      </svg>
    </div>
  );
};
