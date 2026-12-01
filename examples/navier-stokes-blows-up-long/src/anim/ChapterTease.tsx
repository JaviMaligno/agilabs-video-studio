import React from 'react';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { Canvas } from './Canvas.tsx';
import { fitInto, stageBox } from './canvas.ts';
import { TEASE_LINES, frameState, type ChapterTeaseProps } from './ChapterTease.state.ts';
import { skaterArms } from './VortexCore.state.ts';

export { frameState, TEASE_LINES };
export type { ChapterTeaseProps };

// Row 6, landscape frame pixels (1920x1080; stage x 160-1760, y 140-830). Dark stage, brand
// colours: three stops on a line, the swarm, the skater, threads breaking into dots (blurred).
const LINE_Y = 490;
const STOPS = [430, 960, 1490];
const R = 215;

const hash = (n: number): number => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Stop 1: the swarm, violet dots milling round. */
const Swarm: React.FC<{ T: number }> = ({ T }) => (
  <g>
    {Array.from({ length: 70 }, (_, i) => {
      const r0 = 30 + 115 * Math.sqrt(hash(i));
      const a = hash(i + 50) * Math.PI * 2 + T * (0.5 + 0.4 * hash(i + 9)) * (i % 2 ? 1 : -1) * 0.6;
      const wob = 8 * Math.sin(T * 2 + i);
      const x = (r0 + wob) * Math.cos(a);
      const y = (r0 + wob) * Math.sin(a);
      return <circle key={i} cx={x} cy={y} r={5 + 3 * hash(i + 3)} fill={i % 3 ? C.accent2 : C.accentText} opacity={0.65 + 0.35 * hash(i + 7)} />;
    })}
  </g>
);

/**
 * Stop 2: the same line skater as the vortex scenes, smaller. The arms keep their length
 * (`skaterArms`: elbows bend, nothing shrinks); the spin shows in the marks on the ice ring.
 */
const Skater: React.FC<{ T: number }> = ({ T }) => {
  const span = 0.5 + 0.5 * Math.cos(T * 1.4);
  // Turn faster with the arms in (∝ 1 / reach²); integrated in closed form is not needed for a
  // looping tease, so the marks use the same law on a short window.
  const spin = T * (1.3 / (0.3 + 0.7 * span) ** 2) * 0.6;
  const K = 0.72;
  const stroke = { stroke: C.text, strokeWidth: 7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  return (
    <g transform="translate(0 -20)">
      <ellipse cx={0} cy={118} rx={92} ry={16} stroke={alpha(C.muted, 0.4)} strokeWidth={3} fill="none" />
      {[0, 1, 2].map((i) => {
        const a = spin + (i * 2 * Math.PI) / 3;
        return (
          <path
            key={i}
            d={`M${92 * Math.cos(a)} ${118 + 16 * Math.sin(a)} A92 16 0 0 1 ${92 * Math.cos(a + 0.9)} ${118 + 16 * Math.sin(a + 0.9)}`}
            stroke={C.accentText}
            strokeWidth={4}
            fill="none"
            strokeLinecap="round"
          />
        );
      })}
      <circle cx={0} cy={-108} r={22} {...stroke} />
      <line x1={0} y1={-84} x2={0} y2={10} {...stroke} />
      {skaterArms(span).map((a, i) => (
        <polyline key={i} points={[a.shoulder, a.elbow, a.hand].map(([x, y]) => `${x * K},${-62 + y * K}`).join(' ')} {...stroke} stroke={C.accentText} />
      ))}
      <polyline points={`-30,114 0,10 6,114`} {...stroke} />
      <line x1={-52} y1={116} x2={-10} y2={116} {...stroke} strokeWidth={5} />
    </g>
  );
};

/** Stop 3: vortex threads whose ends break into bouncing dots. */
const Break: React.FC<{ T: number }> = ({ T }) => (
  <g>
    {[0, 1, 2, 3, 4].map((k) => {
      const y0 = -80 + k * 40;
      const pts = Array.from({ length: 21 }, (_, i) => {
        const x = -140 + i * 7;
        return `${i ? 'L' : 'M'} ${x} ${(y0 + 10 * Math.sin(x * 0.04 + T * 1.5 + k)).toFixed(1)}`;
      }).join(' ');
      return (
        <g key={k}>
          <path d={pts} stroke={k % 2 ? C.accent2 : C.accent} strokeWidth={6} fill="none" strokeLinecap="round" />
          {Array.from({ length: 7 }, (_, j) => {
            const ph = T * (1.2 + hash(k * 9 + j)) + hash(k * 13 + j) * 6;
            const x = 10 + j * 19 + 6 * Math.sin(ph * 1.7);
            const y = y0 + 16 * Math.sin(ph);
            return <circle key={j} cx={x} cy={y} r={4.5} fill={C.text} opacity={0.85 - j * 0.07} />;
          })}
        </g>
      );
    })}
  </g>
);

export const ChapterTease: React.FC<AnimProps & ChapterTeaseProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const vfit = p.vertical ? fitInto(stageBox(false), stageBox(true)).transform : undefined;
  const x0 = STOPS[0];
  const x1 = STOPS[2];
  const mx = x0 + (x1 - x0) * s.marker;
  return (
    <Canvas vertical={p.vertical}>
      <defs>
        <filter id="ct-blur" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation={4} />
        </filter>
        <radialGradient id="ct-glow">
          <stop offset="0%" stopColor={C.accent} stopOpacity={0.35} />
          <stop offset="100%" stopColor={C.accent} stopOpacity={0} />
        </radialGradient>
      </defs>
      <g transform={vfit}>
        {/* The line from the first stop to beyond the last. */}
        <line x1={220} y1={LINE_Y} x2={220 + (1700 - 220) * s.line} y2={LINE_Y} stroke={alpha(C.muted, 0.55)} strokeWidth={5} strokeLinecap="round" strokeDasharray="2 14" />
        <line x1={x0} y1={LINE_Y} x2={x0 + (mx - x0)} y2={LINE_Y} stroke={C.accentText} strokeWidth={6} strokeLinecap="round" opacity={s.markerOn} />
        {s.markerOn > 0 && <circle cx={mx} cy={LINE_Y} r={14} fill={C.text} opacity={s.markerOn} />}
        {STOPS.map((x, i) => {
          const on = s.stops[i];
          const content = 0.12 + 0.88 * on;
          return (
            <g key={i} transform={`translate(${x} ${LINE_Y}) scale(${0.86 + 0.14 * on})`}>
              <circle r={R + 70} fill="url(#ct-glow)" opacity={on} />
              <circle r={R} fill={C.bg1} stroke={on > 0 ? C.accentText : alpha(C.muted, 0.4)} strokeOpacity={0.35 + 0.65 * on} strokeWidth={4 + 3 * on} />
              <clipPath id={`ct-clip-${i}`}>
                <circle r={R - 8} />
              </clipPath>
              <g clipPath={`url(#ct-clip-${i})`} opacity={content}>
                <g transform="scale(1.22)">
                {i === 0 && <Swarm T={s.T} />}
                {i === 1 && <Skater T={s.T} />}
                {i === 2 && (
                  <g filter="url(#ct-blur)">
                    <Break T={s.T} />
                  </g>
                )}
              </g>
                </g>
            </g>
          );
        })}
      </g>
    </Canvas>
  );
};
