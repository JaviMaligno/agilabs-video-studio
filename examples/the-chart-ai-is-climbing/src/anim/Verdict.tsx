// Verdict: scene 10. Two padlocks side by side from frame 0: steel with one scratch, brass tagged
// "1994". The real post (public/post/openai-joint-statement.jpg, cut under its text) passes by
// small above them, then "STOP WAITING". State in Verdict.state.ts.
import React from 'react';
import { C, alpha } from '../brand.ts';
import { Canvas } from './Canvas.tsx';
import type { AnimProps } from './types.ts';
import { frameState, type VerdictProps } from './Verdict.state.ts';
import { Chip, K, Padlock, Pic, Pill, Notch } from './parts.tsx';

// The capture is 593 x 708; shown 560 wide.
const POST = { x: 260, y: 246, w: 560, h: (560 * 708) / 593 };
const SC = POST.w / 593;
/** The post is cut just under its text (the picture below it is not shown). */
const CROP_H = 338 * SC;
/** The capture's UI line ("show translation", in the capturing browser's language), in capture pixels. */
const UI_LINE = { x0: 8, x1: 160, y0: 70, y1: 91 };
/** Lines of the post that carry the eight names, in capture pixels: [x0, x1, y0, y1]. */
const NAME_LINES: [number, number, number, number][] = [
  [186, 574, 93, 115],
  [11, 259, 117, 139],
];
const STEEL = { x: 290, y: 900, s: 1.45 };
const BRASS = { x: 790, y: 900, s: 1.45 };

const pop = (p: number) => 0.7 + 0.3 * p;

export const Verdict: React.FC<AnimProps & VerdictProps> = ({ t, beats, dur, vertical, postDelay, postHold }) => {
  const s = frameState({ postDelay, postHold }, t, beats, dur);
  const cx = POST.x + POST.w / 2;
  const cy = POST.y + CROP_H / 2;
  const settle = 0.94 + 0.06 * s.settle;
  return (
    <Canvas vertical={vertical} design="vertical">
      {/* the post, passing by, with its credit */}
      {s.post > 0.001 && (
        <g transform={`translate(${cx} ${cy}) scale(${0.9 + 0.1 * s.post}) translate(${-cx} ${-cy})`} opacity={s.post}>
          <Pill x={POST.x} y={POST.y + CROP_H + 42} text="OpenAI on X" color={alpha(C.text, 0.85)} size={28} dot={false} />
          <defs>
            <clipPath id="verdict-post">
              <rect x={POST.x} y={POST.y} width={POST.w} height={CROP_H} rx={20} />
            </clipPath>
          </defs>
          <g clipPath="url(#verdict-post)">
            <Pic src="post/openai-joint-statement.jpg" x={POST.x} y={POST.y} w={POST.w} h={POST.h} />
            <rect x={POST.x + UI_LINE.x0 * SC} y={POST.y + UI_LINE.y0 * SC} width={(UI_LINE.x1 - UI_LINE.x0) * SC} height={(UI_LINE.y1 - UI_LINE.y0) * SC} fill="#000" />
          </g>
          <rect x={POST.x} y={POST.y} width={POST.w} height={CROP_H} rx={20} fill="none" stroke={alpha(C.muted, 0.55)} strokeWidth={3} />
          {NAME_LINES.map(([x0, x1, y0, y1], i) => {
            const p = Math.min(1, Math.max(0, s.highlight * 2 - i));
            return <rect key={i} x={POST.x + x0 * SC} y={POST.y + y0 * SC} width={(x1 - x0) * SC * p} height={(y1 - y0) * SC} rx={5} fill={K.amber} opacity={0.34} />;
          })}
        </g>
      )}
      {/* what they said */}
      <g transform={`translate(540 410) scale(${pop(s.stop)})`} opacity={s.stop}>
        <text x={0} y={0} textAnchor="middle" dominantBaseline="central" fontSize={96} fontWeight={800} fill={K.amber} letterSpacing="-1">
          STOP WAITING
        </text>
      </g>
      {/* the new lock, one scratch */}
      <Padlock x={STEEL.x} y={STEEL.y} s={STEEL.s * settle * (1 + 0.08 * s.move)} kind="steel" glow={s.tick} />
      <Notch x={STEEL.x} y={STEEL.y} s={STEEL.s * settle * (1 + 0.08 * s.move)} />
      <Chip x={STEEL.x} y={1146} text="one scratch, on paper" size={34} tone="amber" opacity={s.scratchLabel} scale={pop(s.scratchLabel)} />
      {/* the old lock, a way in */}
      <Padlock x={BRASS.x} y={BRASS.y} s={BRASS.s * settle} kind="brass" danger={s.wayIn} />
      <Pill x={BRASS.x + 98} y={BRASS.y - 214} text="1994" color="#aab4c8" size={38} dot={false} />
      <Chip x={BRASS.x} y={1146} text="a known way in" size={34} tone="bad" opacity={s.wayIn} scale={pop(s.wayIn)} />
    </Canvas>
  );
};
