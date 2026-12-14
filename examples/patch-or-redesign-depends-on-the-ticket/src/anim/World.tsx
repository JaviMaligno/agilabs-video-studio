// World: people patch too, then the question (scene 2). State in World.state.ts.
import React from 'react';
import { staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import { Stage, stageOf } from './Stage.tsx';
import type { AnimProps } from './types.ts';
import { LEAKS, frameState, type WorldFrame, type WorldProps } from './World.state.ts';
import { H, W, YELLOW } from './napkin.tsx';

/** Drawings for this scene (Codex, cast style, transparent; both ceilings trimmed to one frame). */
const ART = {
  roof: { src: 'draw/ceiling-leaky.png', w: 1089, h: 586 },
  roofFixed: { src: 'draw/ceiling-fixed.png', w: 1089, h: 586 },
  bucket: { src: 'draw/bucket.png', w: 433, h: 623 },
  drop: { src: 'draw/drop.png', w: 306, h: 416 },
} as const;
/** Where the cracks are in the ceiling drawing (fractions of its width) and how low they sit. */
export const LEAK_X = [0.226, 0.398, 0.577, 0.77];
const CRACK_Y = 0.8;

const ROOF_Y = 40;
const ROOF_W = W;
const ROOF_H = (ART.roof.h * ROOF_W) / ART.roof.w;
/** The floor line the buckets stand on, near the bottom of the stage. */
const FLOOR = 1040;
const BUCKET_W = 160;
/** The bucket's back rim, from its top (fraction of the drawing): a drop vanishes there. */
const RIM = 0.3;
const BUCKET_H = (ART.bucket.h * BUCKET_W) / ART.bucket.w;
const DROP_W = 34;
const DROP_H = (ART.drop.h * DROP_W) / ART.drop.w;
/** The "?" sits midway between the two middle drop lanes. */
const Q_X = ((LEAK_X[1] + LEAK_X[2]) / 2) * W;

const Scene: React.FC<{ f: WorldFrame }> = ({ f }) => {
  const s = 1 + 0.03 * f.push;
  const roofBottom = ROOF_Y + ROOF_H * CRACK_Y;
  return (
    <g transform={`translate(${W / 2} ${H / 2}) scale(${s}) translate(${-W / 2} ${-H / 2})`}>
      <image href={staticFile(ART.roof.src)} x={0} y={ROOF_Y} width={ROOF_W} height={ROOF_H} />
      <line x1={40} x2={W - 40} y1={FLOOR} y2={FLOOR} stroke={alpha('#94a3b8', 0.45)} strokeWidth={5} strokeLinecap="round" />
      {/* the fix nobody made: a faint ghost of the mended ceiling over the leaking one */}
      {f.ghost > 0.001 && <image href={staticFile(ART.roofFixed.src)} x={0} y={ROOF_Y} width={ROOF_W} height={ROOF_H} opacity={f.ghost} />}
      {/* the cracks light up: the cause, still there above the buckets */}
      {f.cracks > 0.001 &&
        LEAK_X.map((k, i) => (
          <circle key={i} cx={k * W} cy={roofBottom - 16} r={44 + 8 * f.cracks} fill="none" stroke={YELLOW} strokeWidth={6} opacity={f.cracks} />
        ))}
      {/* the question: a big "?" in the gap between the ceiling and the buckets, centred between the
          two middle drop lanes so no drop ever touches it */}
      {f.ask > 0.001 && (
        <text
          x={Q_X}
          y={780}
          textAnchor="middle"
          fontSize={200}
          fontWeight={900}
          fill={C.accentText}
          opacity={f.ask}
          transform={`translate(${Q_X} 700) scale(${(0.6 + 0.4 * f.ask) * (1 + 0.06 * f.askPulse)}) translate(${-Q_X} -700)`}
        >
          ?
        </text>
      )}
      {Array.from({ length: LEAKS }, (_, i) => {
        const cx = LEAK_X[i] * W;
        const b = f.bucket[i];
        // a drop vanishes at once at its bucket's rim (no fade: a faded drop reads as a dark speck),
        // or on the floor while there is no bucket yet
        const land = b > 0.99 ? FLOOR - BUCKET_H * (1 - RIM) : FLOOR - 6;
        const dy = roofBottom + (land - roofBottom) * f.fall[i] ** 2;
        return (
          <g key={i}>
            {f.drip[i] > 0.01 && (
              <image href={staticFile(ART.drop.src)} x={cx - DROP_W / 2} y={dy - DROP_H / 2} width={DROP_W} height={DROP_H} opacity={f.fall[i] < 0.97 ? f.drip[i] : 0} />
            )}
            {b > 0.001 && (
              <image href={staticFile(ART.bucket.src)} x={cx - BUCKET_W / 2} y={FLOOR - BUCKET_H - (1 - b) * 90} width={BUCKET_W} height={BUCKET_H} opacity={Math.min(1, b * 2)} />
            )}
          </g>
        );
      })}
    </g>
  );
};

export const World: React.FC<AnimProps & WorldProps> = ({ t, beats, dur, vertical, marksAt }) => {
  const f = frameState({ marksAt }, t, beats, dur);
  const st = stageOf(vertical);
  const scale = Math.min(st.w / W, st.h / H);
  return (
    <Stage vertical={vertical} fill>
      <svg
        width={W * scale}
        height={H * scale}
        viewBox={`0 0 ${W} ${H}`}
        style={{ position: 'absolute', left: (st.w - W * scale) / 2, top: (st.h - H * scale) / 2, overflow: 'visible', fontFamily }}
      >
        <Scene f={f} />
      </svg>
    </Stage>
  );
};
