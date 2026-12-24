import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, GRADIENT, alpha } from '../brand.ts';
import { tx } from '../types.ts';
import type { AnimProps } from './types.ts';
import { frameState, type LegoVsPhotoProps } from './LegoVsPhoto.state.ts';
import { Stage, stageOf } from './Stage.tsx';

export { frameState };
export type { LegoVsPhotoProps };

const BLOCK_COLORS = [C.accent, '#0ea5e9', '#22c55e', '#f59e0b', C.accent2];

/** Top: a page built from pieces snapping in. Bottom: the generated page dropping in as one picture. */
export const LegoVsPhoto: React.FC<AnimProps & LegoVsPhotoProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const box = stageOf(p.vertical);
  const half = (box.h - 40) / 2;
  const n = Math.max(1, p.blocks.length);
  const gap = 12;
  const blockH = (half - 70 - gap * (n - 1)) / n;
  const photoW = box.w;
  const photoH = Math.min(half - 60, (photoW * 1080) / 1716);
  const caption = (text: string, o: number) => (
    <div style={{ fontSize: 44, fontWeight: 700, color: C.text, opacity: o, height: 56 }}>{text}</div>
  );
  return (
    <Stage vertical={p.vertical} fill>
      <div style={{ position: 'absolute', top: 0, left: 0, width: box.w, height: half }}>
        {caption(tx(p.builtLabel, p.lang), s.builtAppear)}
        {p.blocks.map((b, i) => {
          const a = s.blocks[i]?.appear ?? 0;
          const w = i === n - 1 ? box.w * 0.42 : box.w * (i === 0 ? 1 : 0.86 - 0.1 * (i % 2));
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                top: 70 + i * (blockH + gap) - 80 * (1 - a),
                left: 0,
                width: w,
                height: blockH,
                borderRadius: 14,
                background: BLOCK_COLORS[i % BLOCK_COLORS.length],
                boxShadow: `inset 0 -8px 0 ${alpha('#000000', 0.18)}`,
                opacity: a,
                display: 'flex',
                alignItems: 'center',
                paddingLeft: 26,
                fontSize: 38,
                fontWeight: 700,
                color: C.text,
              }}
            >
              {tx(b, p.lang)}
              {[0, 1, 2].map((k) => (
                <div key={k} style={{ position: 'absolute', top: -10, left: 30 + k * 60, width: 34, height: 12, borderRadius: 4, background: BLOCK_COLORS[i % BLOCK_COLORS.length], filter: 'brightness(1.15)' }} />
              ))}
            </div>
          );
        })}
      </div>
      <div style={{ position: 'absolute', top: half + 40, left: 0, width: box.w, height: half }}>
        {caption(tx(p.drawnLabel, p.lang), s.drawnAppear)}
        <div
          style={{
            position: 'absolute',
            top: 60,
            left: 0,
            width: photoW,
            height: photoH,
            borderRadius: 18,
            border: `4px dashed ${alpha(C.muted, 0.6)}`,
            opacity: s.drawnAppear * (1 - s.drop),
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 120,
            fontWeight: 800,
            color: alpha(C.muted, 0.5),
          }}
        >
          ?
        </div>
        <div
          style={{
            position: 'absolute',
            top: 60 - 260 * (1 - s.drop),
            left: 0,
            width: photoW,
            height: photoH,
            borderRadius: 18,
            overflow: 'hidden',
            opacity: s.drop,
            boxShadow: `0 0 0 3px ${alpha(C.accent, 0.7)}, 0 18px 40px rgba(0,0,0,0.5)`,
          }}
        >
          <Img src={staticFile(p.photo)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
        {s.cursor.appear > 0 ? (
          <svg
            width={70}
            height={90}
            viewBox="0 0 28 36"
            style={{
              position: 'absolute',
              left: photoW * (0.9 - 0.35 * s.cursor.glide),
              top: 60 + photoH * (0.95 - 0.4 * s.cursor.glide),
              opacity: s.cursor.appear,
              transform: `scale(${1 - 0.18 * s.cursor.press})`,
              transformOrigin: 'top left',
              filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.5))',
            }}
          >
            <path d="M2 2 L2 28 L9 21 L14 33 L19 31 L14 19 L24 19 Z" fill="#ffffff" stroke="#111111" strokeWidth={2} strokeLinejoin="round" />
          </svg>
        ) : null}
        <div style={{ position: 'absolute', top: 60 + photoH + 10, left: 0, width: 160, height: 8, borderRadius: 4, background: GRADIENT, opacity: s.drop }} />
      </div>
    </Stage>
  );
};
