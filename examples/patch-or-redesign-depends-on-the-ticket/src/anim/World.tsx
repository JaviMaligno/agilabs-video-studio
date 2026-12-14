// World: people patch too (scene 2). State in World.state.ts.
import React from 'react';
import { staticFile } from 'remotion';
import { alpha } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import { Stage, stageOf } from './Stage.tsx';
import type { AnimProps } from './types.ts';
import { LEAKS, frameState, type WorldFrame, type WorldProps } from './World.state.ts';
import { H, INK, PAPER, Tape, W } from './napkin.tsx';

/** Drawings for this scene (Codex, cast style, transparent; trimmed to their content). */
const ART = {
  roof: { src: 'draw/roof-leaky.png', w: 911, h: 156 },
  roofFixed: { src: 'draw/roof-fixed.png', w: 911, h: 156 },
  bucket: { src: 'draw/bucket.png', w: 433, h: 623 },
  drop: { src: 'draw/drop.png', w: 306, h: 416 },
  blueprint: { src: 'draw/blueprint.png', w: 1321, h: 833 },
} as const;
/** Where the leaks are along the ceiling (fractions of its width) and how low the cracks sit. */
export const LEAK_X = [0.174, 0.389, 0.603, 0.818];
const CRACK_Y = 0.766;

const ROOF_W = W;
const ROOF_H = (ART.roof.h * ROOF_W) / ART.roof.w;
const ROOF_Y = 40;
const FLOOR = 620;
const BUCKET_W = 175;
const BUCKET_H = (ART.bucket.h * BUCKET_W) / ART.bucket.w;
const DROP_W = 30;
const DROP_H = (ART.drop.h * DROP_W) / ART.drop.w;
const SHEET = { x: 210, y: 650, w: 540 };
const ROW_H = 56;
const BASE_ROWS = [0.78, 0.6, 0.7];
/** The blueprint lands in the room the buckets and the sheet leave, clear of the captions. */
const BP_Y = 500;

/** A rule sheet: lines of rules as grey strokes (no words), taped exception rows growing under them. */
const RuleSheet: React.FC<{ f: WorldFrame }> = ({ f }) => {
  const { x, w } = SHEET;
  const y = SHEET.y + (1 - f.sheet) * 420;
  const rows = [...BASE_ROWS.map((k) => ({ k, p: 1, tape: false })), ...f.taped.map((p, i) => ({ k: [0.66, 0.5, 0.72][i % 3], p, tape: true }))];
  let yy = y + 34;
  const drawn = rows.map((r, i) => {
    if (r.p <= 0.001) return null;
    const grow = Math.min(1, r.p * 2);
    const ry = yy;
    yy += ROW_H * grow;
    const q = Math.max(0, Math.min(1, (r.p - 0.4) / 0.4));
    const tapeP = r.tape ? Math.max(0, Math.min(1, (r.p - 0.5) / 0.5)) : 0;
    const barW = (w - 70) * r.k;
    return (
      <g key={i} opacity={q}>
        {r.tape && <Tape cx={x + 35 + barW / 2} cy={ry + ROW_H / 2} w={barW + 40} h={ROW_H * 0.84} rot={i % 2 ? 1.5 : -1.8} p={tapeP} />}
        <rect x={x + 35} y={ry + ROW_H / 2 - 7} width={barW} height={14} rx={7} fill={alpha(INK, 0.55)} />
      </g>
    );
  });
  const h = yy - y + 24;
  const out = f.away;
  return (
    <g opacity={f.sheet * (1 - out)} transform={`translate(${-out * 340} ${out * 60}) rotate(${-10 * out} ${x + w / 2} ${y + h / 2})`}>
      <path d={`M ${x + 8} ${y} L ${x + w - 4} ${y + 6} L ${x + w} ${y + h - 6} L ${x + 4} ${y + h} Z`} fill={PAPER} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {drawn}
    </g>
  );
};

const Scene: React.FC<{ f: WorldFrame }> = ({ f }) => {
  const s = 1 + 0.03 * f.push;
  const roofBottom = ROOF_Y + ROOF_H * CRACK_Y;
  const bpW = 680;
  const bpH = (ART.blueprint.h * bpW) / ART.blueprint.w;
  return (
    <g transform={`translate(${W / 2} ${H / 2}) scale(${s}) translate(${-W / 2} ${-H / 2})`}>
      {/* the ceiling: leaking, then mended */}
      <image href={staticFile(ART.roof.src)} x={0} y={ROOF_Y} width={ROOF_W} height={ROOF_H} opacity={1 - f.fix} />
      {f.fix > 0.001 && <image href={staticFile(ART.roofFixed.src)} x={0} y={ROOF_Y} width={ROOF_W} height={ROOF_H} opacity={f.fix} />}
      {Array.from({ length: LEAKS }, (_, i) => {
        const cx = LEAK_X[i] * W;
        const b = f.bucket[i];
        const out = f.away;
        // the drop lands on the water in the bucket (about half way down the drawing)
        const water = FLOOR - BUCKET_H * 0.5;
        const dy = roofBottom + (water - roofBottom) * f.fall[i] ** 2;
        return (
          <g key={i}>
            {f.drip[i] > 0.01 && (
              <image href={staticFile(ART.drop.src)} x={cx - DROP_W / 2} y={dy - DROP_H / 2} width={DROP_W} height={DROP_H} opacity={f.drip[i] * Math.min(1, 4 * (1 - f.fall[i]) + 0.2)} />
            )}
            {b > 0.001 && (
              <image
                href={staticFile(ART.bucket.src)}
                x={cx - BUCKET_W / 2}
                y={FLOOR - BUCKET_H - (1 - b) * 90 + out * 80}
                width={BUCKET_W}
                height={BUCKET_H}
                opacity={Math.min(1, b * 2) * (1 - out)}
              />
            )}
          </g>
        );
      })}
      <RuleSheet f={f} />
      {f.blueprint > 0.001 && (
        <image
          href={staticFile(ART.blueprint.src)}
          x={W / 2 - bpW / 2}
          y={BP_Y - (1 - f.blueprint) * 60}
          width={bpW}
          height={bpH}
          opacity={f.blueprint}
          transform={`rotate(${-2 * f.blueprint} ${W / 2} ${BP_Y + bpH / 2})`}
        />
      )}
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

