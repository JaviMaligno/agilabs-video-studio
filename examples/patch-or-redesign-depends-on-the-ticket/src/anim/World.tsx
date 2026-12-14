// World: people patch too (scene 2). State in World.state.ts.
import React from 'react';
import { staticFile } from 'remotion';
import { fontFamily } from '../theme.ts';
import { Stage, stageOf } from './Stage.tsx';
import type { AnimProps } from './types.ts';
import { LEAKS, frameState, type WorldFrame, type WorldProps } from './World.state.ts';
import { H, W, YELLOW } from './napkin.tsx';

/** Drawings for this scene (Codex, cast style, transparent; both ceilings trimmed to one frame). */
const ART = {
  roof: { src: 'draw/roof-leaky.png', w: 911, h: 156 },
  roofFixed: { src: 'draw/roof-fixed.png', w: 911, h: 156 },
  bucket: { src: 'draw/bucket.png', w: 433, h: 623 },
  drop: { src: 'draw/drop.png', w: 306, h: 416 },
} as const;
/** Where the cracks are along the ceiling (fractions of its width) and how low they sit. */
export const LEAK_X = [0.174, 0.389, 0.603, 0.818];
const CRACK_Y = 0.766;

const ROOF_Y = 200;
const ROOF_W = W;
const ROOF_H = (ART.roof.h * ROOF_W) / ART.roof.w;
const FLOOR = 840;
const BUCKET_W = 185;
const BUCKET_H = (ART.bucket.h * BUCKET_W) / ART.bucket.w;
const DROP_W = 34;
const DROP_H = (ART.drop.h * DROP_W) / ART.drop.w;

const Scene: React.FC<{ f: WorldFrame }> = ({ f }) => {
  const s = 1 + 0.03 * f.push;
  const roofBottom = ROOF_Y + ROOF_H * CRACK_Y;
  return (
    <g transform={`translate(${W / 2} ${H / 2}) scale(${s}) translate(${-W / 2} ${-H / 2})`}>
      <image href={staticFile(ART.roof.src)} x={0} y={ROOF_Y} width={ROOF_W} height={ROOF_H} />
      {/* the fix nobody made: a faint ghost of the mended ceiling over the leaking one */}
      {f.ghost > 0.001 && <image href={staticFile(ART.roofFixed.src)} x={0} y={ROOF_Y} width={ROOF_W} height={ROOF_H} opacity={f.ghost} />}
      {/* the cracks light up: the cause, still there above the buckets */}
      {f.cracks > 0.001 &&
        LEAK_X.map((k, i) => (
          <circle key={i} cx={k * W} cy={roofBottom - 14} r={30 + 8 * f.cracks} fill="none" stroke={YELLOW} strokeWidth={6} opacity={f.cracks} />
        ))}
      {Array.from({ length: LEAKS }, (_, i) => {
        const cx = LEAK_X[i] * W;
        const b = f.bucket[i];
        // the drop lands on the water in the bucket (about half way down the drawing)
        const water = FLOOR - BUCKET_H * 0.5;
        const dy = roofBottom + (water - roofBottom) * f.fall[i] ** 2;
        return (
          <g key={i}>
            {f.drip[i] > 0.01 && (
              <image href={staticFile(ART.drop.src)} x={cx - DROP_W / 2} y={dy - DROP_H / 2} width={DROP_W} height={DROP_H} opacity={f.drip[i] * Math.min(1, 4 * (1 - f.fall[i]) + 0.2)} />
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
