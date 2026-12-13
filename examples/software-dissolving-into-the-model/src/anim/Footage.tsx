import React from 'react';
import { Freeze, OffthreadVideo, staticFile, useVideoConfig } from 'remotion';
import { C, GRADIENT, alpha } from '../brand.ts';
import { tx } from '../types.ts';
import type { AnimProps } from './types.ts';
import { crop, frameState, type FootageProps } from './Footage.state.ts';
import { Stage, stageOf } from './Stage.tsx';

export { frameState };
export type { FootageProps };

/**
 * Real footage (a product demo) shown frame-exact inside the stage: the state picks the video
 * second and the camera (centre + zoom); rings, a lifting outline, a tag and a verdict line are
 * drawn on top in source coordinates.
 */
export const Footage: React.FC<AnimProps & FootageProps> = (p) => {
  const { fps } = useVideoConfig();
  const s = frameState(p, p.t, p.beats, p.dur);
  const box = stageOf(p.vertical);
  const c = crop(s, p.srcW, p.srcH, box.w, box.h);
  // Source pixel -> stage pixel.
  const X = (x: number) => (x - c.x) * c.scale;
  const Y = (y: number) => (y - c.y) * c.scale;
  const S = (d: number) => d * c.scale;
  const frame = Math.max(0, Math.round(s.v * fps));
  return (
    <Stage vertical={p.vertical} fill>
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: 28, background: '#f6efe4', boxShadow: `0 0 0 2px ${alpha(C.accent, 0.5)}` }}>
        <div style={{ position: 'absolute', left: -c.x * c.scale, top: -c.y * c.scale, width: p.srcW * c.scale, height: p.srcH * c.scale }}>
          <Freeze frame={frame}>
            <OffthreadVideo src={staticFile(p.src)} muted style={{ width: '100%', height: '100%' }} />
          </Freeze>
        </div>
        {s.rings.map((r, i) =>
          r.appear > 0 ? (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: X(r.x) - 14,
                top: Y(r.y) - 14,
                width: S(r.w) + 28,
                height: S(r.h) + 28,
                borderRadius: 999,
                border: `7px solid ${C.accent}`,
                boxShadow: `0 0 24px ${alpha(C.accent2, 0.8)}`,
                opacity: r.appear,
                transform: `scale(${1.25 - 0.25 * r.appear})`,
              }}
            />
          ) : null,
        )}
        {s.lift && s.lift.opacity > 0 ? (
          <div
            style={{
              position: 'absolute',
              left: X(s.lift.x) - 220 * s.lift.rise,
              top: Y(s.lift.y) + 6 * s.lift.rise,
              width: S(s.lift.w),
              height: S(s.lift.h),
              borderRadius: 10,
              border: `5px dashed ${C.accent}`,
              background: alpha(C.accent, 0.08),
              opacity: s.lift.opacity,
              transform: `rotate(${-4 * s.lift.rise}deg)`,
            }}
          />
        ) : null}
        {p.tag && s.tag && s.tag.appear > 0 ? (
          <div
            style={{
              position: 'absolute',
              left: X(s.tag.x),
              top: Y(s.tag.y),
              transform: `translate(-50%, -50%) scale(${0.6 + 0.4 * s.tag.appear}) rotate(-6deg)`,
              opacity: s.tag.appear,
              padding: '10px 26px',
              borderRadius: 18,
              background: GRADIENT,
              color: C.text,
              fontSize: 64,
              whiteSpace: 'nowrap',
              fontWeight: 800,
              boxShadow: '0 8px 30px rgba(0,0,0,0.35)',
            }}
          >
            {tx(p.tag.text, p.lang)}
          </div>
        ) : null}
        {p.quote && s.quote && s.quote.appear > 0 ? (
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              padding: '160px 40px 56px',
              background: `linear-gradient(to top, ${alpha(C.bg0, 0.97)} 72%, ${alpha(C.bg0, 0)})`,
              opacity: s.quote.appear,
              textAlign: 'center',
              fontSize: 92,
              fontWeight: 800,
              letterSpacing: '-0.02em',
              color: C.text,
              transform: `translateY(${30 * (1 - s.quote.appear)}px)`,
            }}
          >
            {tx(p.quote.text, p.lang)}
          </div>
        ) : null}
      </div>
      {p.chip ? (
        <div
          style={{
            position: 'absolute',
            bottom: 18,
            ...(p.chipRight ? { right: 18 } : { left: 18 }),
            padding: '8px 20px',
            borderRadius: 999,
            background: alpha(C.bg0, 0.78),
            color: C.text,
            fontSize: 30,
            fontWeight: 600,
          }}
        >
          {tx(p.chipLater && s.chipSwap ? p.chipLater.text : p.chip, p.lang)}
        </div>
      ) : null}
    </Stage>
  );
};
