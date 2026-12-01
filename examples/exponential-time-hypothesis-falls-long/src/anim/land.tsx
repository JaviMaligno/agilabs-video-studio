// Landscape-first drawing box for this video's bespoke scenes. Every scene is laid out once on a
// 1600x690 board (the landscape stage); the vertical cut is a stopgap that scales the board down
// into its stage (the long video renders landscape only).
import React from 'react';
import { Stage, stageOf } from './Stage.tsx';

export const LW = 1600;
export const LH = 690;

export const LandStage: React.FC<{ vertical: boolean; children: React.ReactNode; opacity?: number }> = ({ vertical, children, opacity = 1 }) => {
  const s = stageOf(vertical);
  const k = Math.min(s.w / LW, s.h / LH);
  return (
    <Stage vertical={vertical} fill>
      <div
        style={{
          position: 'absolute',
          left: (s.w - LW * k) / 2,
          top: (s.h - LH * k) / 2,
          width: LW,
          height: LH,
          transform: `scale(${k})`,
          transformOrigin: '0 0',
          opacity,
        }}
      >
        {children}
      </div>
    </Stage>
  );
};

/** A rounded label pill, used for the short on-stage captions of the bespoke scenes. */
export const Pill: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div
    style={{
      position: 'absolute',
      padding: '12px 28px',
      borderRadius: 20,
      background: 'rgba(10,10,15,0.82)',
      border: '2px solid rgba(129,140,248,0.5)',
      fontSize: 40,
      fontWeight: 700,
      whiteSpace: 'nowrap',
      ...style,
    }}
  >
    {children}
  </div>
);
