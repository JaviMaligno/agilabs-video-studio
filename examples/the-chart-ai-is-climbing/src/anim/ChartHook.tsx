// ChartHook: scene 1. The real viral chart (public/post/tier-list-original.jpg, cut to the chart
// itself) with its credit, the marker already climbing beside it and the claim in big words.
// State in ChartHook.state.ts.
import React from 'react';
import { C, alpha } from '../brand.ts';
import { Canvas } from './Canvas.tsx';
import type { AnimProps } from './types.ts';
import { frameState, type ChartHookProps } from './ChartHook.state.ts';
import { RAIL_X, SHOT } from './chart.ts';
import { K, Marker, Pic, Pill, Rail } from './parts.tsx';

const SC = SHOT.w / SHOT.srcW;
/** The label column of the capture, in capture pixels from the chart's left edge. */
const LABELS_W = 94;

export const ChartHook: React.FC<AnimProps & ChartHookProps> = ({ t, beats, dur, vertical, ranksDelay }) => {
  const s = frameState({ ranksDelay }, t, beats, dur);
  const words = 1.04 - 0.04 * s.settle + 0.05 * s.bump;
  return (
    <Canvas vertical={vertical} design="vertical">
      <Pill x={SHOT.x} y={250} text="Binkg on X" color={alpha(C.text, 0.85)} size={28} dot={false} />
      {/* the real chart */}
      <defs>
        <clipPath id="hook-shot">
          <rect x={SHOT.x} y={SHOT.y} width={SHOT.w} height={SHOT.h} rx={22} />
        </clipPath>
      </defs>
      <g clipPath="url(#hook-shot)">
        <Pic src="post/tier-list-original.jpg" x={SHOT.x - SHOT.srcX * SC} y={SHOT.y - SHOT.srcY * SC} w={SHOT.imgW * SC} h={SHOT.imgH * SC} />
        {/* where the marker is: a tick on the label column only, never across the cells */}
        <rect x={SHOT.x} y={s.markerY - 3} width={LABELS_W * SC} height={6} fill={K.teal} opacity={0.9} />
      </g>
      <rect x={SHOT.x} y={SHOT.y} width={SHOT.w} height={SHOT.h} rx={22} fill="none" stroke={alpha(C.muted, 0.55)} strokeWidth={3} />
      {/* "ranks… by how much trouble": the whole column of labels, outlined */}
      <rect x={SHOT.x + 3} y={SHOT.y + 3} width={LABELS_W * SC - 2} height={SHOT.h - 6} rx={18} fill="none" stroke={K.amber} strokeWidth={7} opacity={s.ranks * 0.95 * s.title} />
      {/* the marker */}
      <Rail x={RAIL_X} y0={SHOT.y + 16} y1={SHOT.y + SHOT.h - 16} />
      <Marker x={RAIL_X} y={s.markerY} />
      {/* the claim */}
      <g transform={`translate(540 1254) scale(${words}) translate(-540 -1254)`} opacity={s.title}>
        <text x={540} y={1244} textAnchor="middle" fontSize={68} fontWeight={800} fill={C.text} letterSpacing="-1">
          THE AI IS CLIMBING
        </text>
        <text x={540} y={1318} textAnchor="middle" fontSize={68} fontWeight={800} fill={K.amber} letterSpacing="-1">
          THIS CHART
        </text>
      </g>
    </Canvas>
  );
};
