import React from 'react';
import { Img, staticFile } from 'remotion';
import { C } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { frameState, type LeaderboardProps } from './Leaderboard.state.ts';
import { Stage, stageOf } from './Stage.tsx';

export { frameState };

// Crop of the public leaderboard (1350x320 px): header row and rows 1-2 at these y (crop px).
const CROP = { w: 1350, h: 320, rows: [182, 258], rowH: 70 };
const COLORS = ['#2dd4bf', '#f59e0b'];
const ROBOTS = ['cast/robot-teal.png', 'cast/robot-amber.png'];
const NAMES = ['Opus', 'Sonnet'];

export const Leaderboard: React.FC<AnimProps & LeaderboardProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const box = stageOf(p.vertical);
  const w = box.w;
  const k = w / CROP.w;
  const top = 60;
  return (
    <Stage vertical={p.vertical} fill>
      <div style={{ position: 'absolute', left: 0, top, width: w, height: CROP.h * k, opacity: s.appear, borderRadius: 14, overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,0.5)' }}>
        <Img src={staticFile(p.src)} style={{ width: w, height: CROP.h * k }} />
        {CROP.rows.map((y, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 4,
              right: 4,
              top: (y - CROP.rowH / 2) * k,
              height: CROP.rowH * k,
              border: `5px solid ${COLORS[i]}`,
              borderRadius: 10,
              opacity: s.highlight,
            }}
          />
        ))}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: top + CROP.h * k + 16, textAlign: 'center', fontSize: 26, color: C.muted, opacity: s.appear }}>
        Terminal-Bench 4.0 · Claude Code, max effort
      </div>
      {ROBOTS.map((src, i) => (
        <div key={src} style={{ position: 'absolute', top: 420 + i * 40, left: i === 0 ? w * 0.08 : w * 0.56, width: i === 0 ? 300 : 230, opacity: s.robots, textAlign: 'center' }}>
          <Img src={staticFile(src)} style={{ width: i === 0 ? 300 : 230, height: i === 0 ? 300 : 230 }} />
          <div style={{ fontSize: 60, fontWeight: 800, color: COLORS[i] }}>{NAMES[i]}</div>
        </div>
      ))}
    </Stage>
  );
};
