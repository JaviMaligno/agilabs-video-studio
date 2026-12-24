// NewsOpen: scene 1. The real post (public/post/openai-joint-statement.jpg) is on screen from
// frame 0 with the headline words over it and the price card under them. State in NewsOpen.state.ts.
import React from 'react';
import { C, alpha } from '../brand.ts';
import { Canvas } from './Canvas.tsx';
import type { AnimProps } from './types.ts';
import { FALL_LEN, PRICE_LABEL, TICK, frameState, priceAt, type NewsOpenProps } from './NewsOpen.state.ts';
import { Chip, K, Pic } from './parts.tsx';

// The capture is 593 x 708; shown 800 wide.
const POST = { x: 140, y: 246, w: 800, h: 955 };
const SC = POST.w / 593;
/** The post is cut just under its text (the picture below it is not shown). */
const CROP_H = 456;
/** The capture's UI line ("show translation", in the capturing browser's language), in capture pixels. */
const UI_LINE = { x0: 8, x1: 160, y0: 70, y1: 91 };
/** Lines of the post that carry the eight names, in capture pixels: [x0, x1, y0, y1]. */
const NAME_LINES: [number, number, number, number][] = [
  [186, 574, 93, 115],
  [11, 259, 117, 139],
];

// The live chart: the dot stays at TIP_X and the line scrolls left under it.
const CHART = { x0: 112, tipX: 572, hi: 1114, lo: 1242, base: 1298, speed: 56 };

/** The price line up to chart time `tick`, as points in frame pixels (oldest first). */
const chartLine = (tick: number, fallAt: number): [number, number][] => {
  const from = tick - (CHART.tipX - CHART.x0) / CHART.speed - TICK;
  const us: number[] = [];
  for (let k = Math.ceil(from / TICK); k * TICK < tick; k++) us.push(k * TICK);
  // the plunge is drawn finely, so its curve is not cut into ticks
  for (let u = fallAt; u <= fallAt + FALL_LEN + 1e-6; u += 0.05) if (u > from && u < tick) us.push(u);
  us.push(tick);
  us.sort((p, q) => p - q);
  return us.map((u) => [CHART.tipX - (tick - u) * CHART.speed, CHART.lo - (CHART.lo - CHART.hi) * priceAt(u, fallAt)]);
};

export const NewsOpen: React.FC<AnimProps & NewsOpenProps> = ({ t, beats, dur, vertical, highlightDelay, dropDelay, pulseDelay }) => {
  const s = frameState({ highlightDelay, dropDelay, pulseDelay }, t, beats, dur);
  const cx = POST.x + POST.w / 2;
  // the slow push is anchored to the post's bottom edge, so it never closes in on the headline
  const cy = POST.y + CROP_H;
  const line = chartLine(s.now, s.fallAt);
  const tip = line[line.length - 1];
  const headScale = 1.03 - 0.03 * s.settle;
  return (
    <Canvas vertical={vertical} design="vertical">
      {/* the post */}
      <g transform={`translate(${cx} ${cy}) scale(${s.zoom}) translate(${-cx} ${-cy})`}>
        <defs>
          <clipPath id="news-post">
            <rect x={POST.x} y={POST.y} width={POST.w} height={CROP_H} rx={26} />
          </clipPath>
        </defs>
        <g clipPath="url(#news-post)">
          <Pic src="post/openai-joint-statement.jpg" x={POST.x} y={POST.y} w={POST.w} h={POST.h} />
          <rect x={POST.x + UI_LINE.x0 * SC} y={POST.y + UI_LINE.y0 * SC} width={(UI_LINE.x1 - UI_LINE.x0) * SC} height={(UI_LINE.y1 - UI_LINE.y0) * SC} fill="#000" />
        </g>
        <rect x={POST.x} y={POST.y} width={POST.w} height={CROP_H} rx={26} fill="none" stroke={alpha(C.muted, 0.55)} strokeWidth={3} />
        {NAME_LINES.map(([x0, x1, y0, y1], i) => {
          const p = Math.min(1, Math.max(0, s.highlight * 2 - i));
          return <rect key={i} x={POST.x + x0 * SC} y={POST.y + y0 * SC} width={(x1 - x0) * SC * p} height={(y1 - y0) * SC} rx={6} fill={K.amber} opacity={0.34} />;
        })}
      </g>
      {/* the claim, in big words */}
      <g transform={`translate(540 876) scale(${headScale}) translate(-540 -876)`}>
        <rect x={76} y={718} width={928} height={316} rx={30} fill="#08080f" stroke={K.amber} strokeWidth={5} />
        <text x={540} y={808} textAnchor="middle" fontSize={80} fontWeight={800} fill={K.amber} letterSpacing="-1">
          8 TECH GIANTS:
        </text>
        <text x={540} y={902} textAnchor="middle" fontSize={76} fontWeight={800} fill={C.text} letterSpacing="-1">
          UPGRADE THE
        </text>
        <text x={540} y={994} textAnchor="middle" fontSize={76} fontWeight={800} fill={C.text} letterSpacing="-1">
          INTERNET’S LOCKS
        </text>
      </g>
      {/* the price */}
      <rect x={76} y={1054} width={928} height={264} rx={30} fill={C.card} stroke={K.red} strokeWidth={5} />
      <line x1={110} y1={CHART.base} x2={620} y2={CHART.base} stroke={alpha(C.muted, 0.35)} strokeWidth={3} />
      <defs>
        <clipPath id="news-chart">
          <rect x={CHART.x0} y={1062} width={CHART.tipX - CHART.x0 + 60} height={CHART.base - 1062} />
        </clipPath>
      </defs>
      <g clipPath="url(#news-chart)">
        <polygon points={`${line.map((p) => p.join(',')).join(' ')} ${tip[0]},${CHART.base} ${line[0][0]},${CHART.base}`} fill={K.red} opacity={0.16} />
        <polyline points={line.map((p) => p.join(',')).join(' ')} fill="none" stroke={K.red} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      </g>
      {/* the live dot */}
      <circle cx={tip[0]} cy={tip[1]} r={14 + 24 * s.ring} fill="none" stroke={K.red} strokeWidth={4} opacity={0.7 * (1 - s.ring)} />
      <circle cx={tip[0]} cy={tip[1]} r={13 + 5 * s.bump} fill={K.red} stroke={C.text} strokeWidth={4} />
      {/* the figure the article gives, once the price is down */}
      <Chip x={CHART.tipX - 201} y={CHART.lo - 8} text={PRICE_LABEL} size={36} tone="bad" opacity={s.price} scale={0.85 + 0.15 * s.price} />
      <text x={810} y={1140} textAnchor="middle" fontSize={54} fontWeight={800} fill={C.text} letterSpacing="2">
        BITCOIN
      </text>
      <g transform={`translate(810 1232) scale(${1 + 0.07 * s.bump})`}>
        <text x={0} y={0} textAnchor="middle" dominantBaseline="central" fontSize={124} fontWeight={800} fill={K.red} letterSpacing="-3">
          −10%
        </text>
      </g>
    </Canvas>
  );
};
