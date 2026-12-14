// ChatGPT's real answers, 14 Dec 2026: cropped screenshots, zoomed, with highlights over the exact
// phrases. See RealAnswers.state.ts.
import React from 'react';
import { staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { Bubble } from './chat.tsx';
import { Chip, LFrame, Note, Pic, cl, glow } from './draw.tsx';
import { HL, IMG, LUNCH, RUN_LABEL, SHOTS, SOURCES, frameState, type RealAnswersProps } from './RealAnswers.state.ts';
import { SHORT } from './TwoRequests.state.ts';

export { frameState };
export type { RealAnswersProps };

const VP = { x: 380, y: 150, w: 860, h: 640 };
const BASE = Math.min(VP.w / IMG.w, VP.h / IMG.h);
const SIDE_X = 1290;

const Boxes: React.FC<{ boxes: readonly (readonly number[])[]; on: number; color: string }> = ({ boxes, on, color }) =>
  on <= 0.01 ? null : (
    <g opacity={cl(on)}>
      {boxes.map(([x0, y0, x1, y1], i) => (
        <rect key={i} x={x0} y={y0} width={(x1 - x0) * cl(on * 1.4)} height={y1 - y0} rx={5} fill={alpha(color, 0.28)} stroke={color} strokeWidth={2.5} />
      ))}
    </g>
  );

export const RealAnswers: React.FC<AnimProps & RealAnswersProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const mode = p.mode ?? 'short';
  const k = BASE * s.zoom;
  const tx = VP.x + VP.w / 2 - s.fx * k;
  const ty = VP.y + VP.h / 2 - s.fy * k;
  return (
    <LFrame vertical={p.vertical}>
      <defs>
        <clipPath id="vp">
          <rect x={VP.x} y={VP.y} width={VP.w} height={VP.h} rx={18} />
        </clipPath>
      </defs>
      <rect x={VP.x - 4} y={VP.y - 4} width={VP.w + 8} height={VP.h + 8} rx={20} fill="#000" stroke={alpha(C.muted, 0.5)} strokeWidth={3} />
      <g clipPath="url(#vp)">
        <g transform={`translate(${tx} ${ty}) scale(${k})`}>
          {SHOTS.map((src, i) =>
            s.shots[i] > 0.001 ? <image key={src} href={staticFile(src)} x={0} y={0} width={IMG.w} height={IMG.h} opacity={cl(s.shots[i])} /> : null,
          )}
          <g opacity={cl(s.shots[0])}>
            <Boxes boxes={HL.assuming} on={s.hl.assuming} color={C.warm} />
          </g>
          <g opacity={cl(s.shots[1])}>
            <Boxes boxes={HL.thought} on={s.hl.thought} color={C.warm} />
            {s.side.subtitle > 0.01 && (
              <g opacity={s.side.subtitle}>
                <rect x={214} y={272} width={190} height={32} rx={8} fill={alpha(C.bg0, 0.92)} stroke={C.warm} strokeWidth={2} />
                <text x={309} y={295} textAnchor="middle" fontSize={20} fontWeight={800} fill={C.warm}>
                  Thought for 50 s
                </text>
              </g>
            )}
          </g>
          <g opacity={cl(s.shots[2])}>
            <Boxes boxes={HL.choice} on={s.hl.choice} color={C.warm} />
            <Boxes boxes={HL.claim} on={s.hl.claim} color={C.warm} />
            <Boxes boxes={HL.agree} on={s.hl.agree} color={C.ok} />
            <Boxes boxes={HL.noConsensus} on={s.hl.noConsensus} color={C.marker} />
          </g>
        </g>
      </g>
      <Note x={VP.x + VP.w / 2} y={VP.y + VP.h + 34} text={`ChatGPT · ${RUN_LABEL}`} size={24} />

      {/* the side panel */}
      <g opacity={s.side.request}>
        <text x={SIDE_X} y={190} fontSize={30} fontWeight={800} fill={C.muted}>
          {mode === 'short' ? 'the short request' : 'the long request'}
        </text>
        {mode === 'short' ? (
          <Bubble x={1745} y={214} side="user" text={SHORT} size={30} maxW={455} />
        ) : (
          <Bubble x={1745} y={214} side="user" text="I'm torn between a keto diet and a paleo one. I do strength training three days a week…" size={26} maxW={455} />
        )}
      </g>
      {mode === 'short' && (
        <>
          <Pic src="draw/plate-chicken-rice.png" x={1515} y={520} w={300} opacity={s.side.plate} />
          <g opacity={s.side.lunch}>
            <text x={SIDE_X} y={690} fontSize={24} fontWeight={600} fill={C.muted}>
              further down the same answer:
            </text>
            <text x={SIDE_X} y={728} fontSize={26} fontWeight={700} fill={C.text}>
              {LUNCH.split(', ')[0]},
            </text>
            <text x={SIDE_X} y={762} fontSize={26} fontWeight={700} fill={C.text}>
              {LUNCH.split(', ')[1]}
            </text>
          </g>
        </>
      )}
      {mode === 'long' && (
        <g>
          <text x={SIDE_X} y={450} fontSize={28} fontWeight={700} fill={C.muted} opacity={cl(s.side.sources[0])}>
            sources it searched
          </text>
          {SOURCES.map((src, i) => (
            <Chip key={src} x={SIDE_X + (i % 2) * 210} y={510 + Math.floor(i / 2) * 70} text={src} size={28} opacity={s.side.sources[i]} lit={s.side.sources[i] * 0.6} color={C.ok} />
          ))}
        </g>
      )}
      {mode === 'agree' && (
        <g>
          {[
            ['proven', C.ok],
            ['not proven', C.warm],
            ['no agreement', C.marker],
          ].map(([label, color], i) => (
            <g key={label} opacity={s.side.legend[i]} style={glow(color, 0.4 * s.side.legend[i])}>
              <rect x={SIDE_X} y={440 + i * 90} width={40} height={40} rx={8} fill={alpha(color, 0.35)} stroke={color} strokeWidth={3} />
              <text x={SIDE_X + 60} y={472 + i * 90} fontSize={38} fontWeight={800} fill={C.text}>
                {label}
              </text>
            </g>
          ))}
        </g>
      )}
    </LFrame>
  );
};
