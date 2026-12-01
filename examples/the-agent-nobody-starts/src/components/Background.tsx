import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, alpha } from '../brand.ts';

// Christmas cut: soft snowfall behind everything. Deterministic per flake (no Math.random),
// so every render and every chunk draws the same snow.
const FLAKES = Array.from({ length: 40 }, (_, i) => {
  const h = (k: number) => {
    const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
    return v - Math.floor(v);
  };
  return { x: h(1), y0: h(2), r: 4 + h(3) * 6, speed: 0.025 + h(4) * 0.04, sway: 10 + h(5) * 25, ph: h(6) * 6.28, a: 0.45 + h(7) * 0.35 };
});

// No flakes in the caption band (they show through the translucent boxes and read as dust),
// and only faint ones in the central column where quotes, labels and numbers sit.
const SNOW_MASK_V = 'linear-gradient(180deg, #000 0%, #000 64%, transparent 68%, transparent 82%, #000 86%, #000 100%)';
const SNOW_MASK_H = 'linear-gradient(90deg, #000 0%, #000 12%, rgba(0,0,0,0.22) 24%, rgba(0,0,0,0.22) 76%, #000 88%, #000 100%)';

const Snow: React.FC<{ s: number; width: number; height: number }> = ({ s, width, height }) => (
  <AbsoluteFill style={{ maskImage: SNOW_MASK_V, WebkitMaskImage: SNOW_MASK_V }}>
  <AbsoluteFill style={{ maskImage: SNOW_MASK_H, WebkitMaskImage: SNOW_MASK_H, filter: 'blur(1.5px)' }}>
    {FLAKES.map((f, i) => {
      const y = ((f.y0 + s * f.speed) % 1.05) * height * 1.0 - 20;
      const x = f.x * width + f.sway * Math.sin(s * 0.8 + f.ph);
      return (
        <div
          key={i}
          style={{ position: 'absolute', left: x, top: y, width: f.r * 2, height: f.r * 2, borderRadius: '50%', background: `rgba(255,255,255,${f.a})` }}
        />
      );
    })}
  </AbsoluteFill>
  </AbsoluteFill>
);

/** Dark site background with a soft accent glow that drifts slowly. */
export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const s = frame / fps;
  const x = 50 + 8 * Math.sin(s / 6);
  const y = 30 + 6 * Math.cos(s / 7);
  const r = Math.max(width, height) * 0.6;
  return (
    <AbsoluteFill style={{ background: C.bg0 }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(${r}px circle at ${x}% ${y}%, ${alpha(C.accent, 0.16)}, ${alpha(C.accent2, 0.06)} 45%, transparent 70%)`,
        }}
      />
      <AbsoluteFill style={{ background: `linear-gradient(180deg, transparent 55%, ${alpha(C.bg1, 0.85)})` }} />
      <Snow s={s} width={width} height={height} />
    </AbsoluteFill>
  );
};
