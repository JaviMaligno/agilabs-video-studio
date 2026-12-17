// "The same pull behind every answer" (rows 8-9): the 7 shrinks into its chat; a second question
// gets "The usual answer", whose popularity meter climbs; then "most common ≠ best supported" over
// two cards, the usual one and the checked one, each labelled on its word, and the friend with
// the magnifier.
// Icons are drawn here (no platform logos). See EveryAnswer.state.ts.
import React from 'react';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { Canvas } from './Canvas.tsx';
import { Bubble, bubbleSize } from './chat.tsx';
import { Chip, Mark, Pic, cl, glow } from './draw.tsx';
import { lerp } from './usual.ts';
import {
  CHECKED,
  CHECKED_LIKES,
  LIKES,
  LINE_A,
  LINE_B,
  NE,
  NEXT_Q,
  QUESTION,
  REPOSTS,
  RESULTS,
  SEVEN,
  STUDIES,
  USUAL,
  YOU,
  commas,
  frameState,
  kCount,
  type EveryAnswerProps,
} from './EveryAnswer.state.ts';

export { frameState };
export type { EveryAnswerProps };

const SEVEN_SIZE = 60;
const SMALL = { x: 76, y: 410 };
const BIG = { cx: 540, cy: 760, k: 2.8 };
/** Card size: as wide as two side by side allow on the stage, tall enough for ~1.4x content. */
const CARD = { w: 440, h: 500 };
const CARD_AT = { answer: { x: 315, y: 770 }, left: { x: 60, y: 380 }, right: { x: 580, y: 380 } };
const LABEL_Y = 340;

/** Icons in a 24-unit box, drawn at (x, y) top-left with size s. */
const Icon: React.FC<{ x: number; y: number; s: number; color: string; kind: 'heart' | 'repost' | 'search' | 'doc' }> = ({ x, y, s, color, kind }) => {
  const k = s / 24;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      {kind === 'heart' && (
        <path
          d="M12 21.3 10.6 20C5.4 15.4 2 12.3 2 8.5 2 5.4 4.4 3 7.5 3c1.7 0 3.4.8 4.5 2.1C13.1 3.8 14.8 3 16.5 3 19.6 3 22 5.4 22 8.5c0 3.8-3.4 6.9-8.6 11.5L12 21.3z"
          fill={color}
        />
      )}
      {kind === 'repost' && (
        <g fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 11V8.5A2.5 2.5 0 0 1 6.5 6H19" />
          <path d="M16 3l3 3-3 3" />
          <path d="M20 13v2.5a2.5 2.5 0 0 1-2.5 2.5H5" />
          <path d="M8 21l-3-3 3-3" />
        </g>
      )}
      {kind === 'search' && (
        <g fill="none" stroke={color} strokeWidth={2.6} strokeLinecap="round">
          <circle cx={10} cy={10} r={6.5} />
          <path d="M15 15l6 6" />
        </g>
      )}
      {kind === 'doc' && (
        <g>
          <path d="M5 2h10l5 5v15H5z" fill={alpha(C.text, 0.92)} />
          <path d="M15 2v5h5" fill={alpha(C.muted, 0.6)} />
          {[10, 13.5, 17].map((yy) => (
            <rect key={yy} x={7.5} y={yy} width={yy === 17 ? 6 : 10} height={1.6} rx={0.8} fill={alpha(C.bg0, 0.45)} />
          ))}
        </g>
      )}
    </g>
  );
};

/** The usual answer: headline and its popularity meter. */
const UsualCard: React.FC<{ x: number; y: number; opacity: number; lit: number; likes: number; reposts: number; results: number }> = ({
  x,
  y,
  opacity,
  lit,
  likes,
  reposts,
  results,
}) => {
  if (opacity <= 0.001) return null;
  return (
    <g opacity={cl(opacity)} transform={`translate(${x} ${y})`}>
      <g style={glow(C.warm, 0.8 * cl(lit))}>
        <rect x={0} y={0} width={CARD.w} height={CARD.h} rx={28} fill={C.card} stroke={alpha(C.warm, 0.35 + 0.55 * cl(lit))} strokeWidth={4} />
      </g>
      <text x={CARD.w / 2} y={74} textAnchor="middle" fontSize={46} fontWeight={800} fill={C.text}>
        {USUAL}
      </text>
      <line x1={30} x2={CARD.w - 30} y1={110} y2={110} stroke={alpha(C.muted, 0.3)} strokeWidth={2} />
      <Icon x={40} y={140} s={72} color={C.marker} kind="heart" />
      <text x={130} y={202} fontSize={72} fontWeight={900} fill={C.text}>
        {kCount(LIKES * likes)}
      </text>
      <Icon x={40} y={240} s={72} color={C.ok} kind="repost" />
      <text x={130} y={302} fontSize={72} fontWeight={900} fill={C.text}>
        {kCount(REPOSTS * reposts)}
      </text>
      <Icon x={40} y={352} s={44} color={C.muted} kind="search" />
      <text x={96} y={388} fontSize={30} fontWeight={700} fill={C.muted}>
        About {commas(RESULTS * results)}
      </text>
      <text x={96} y={428} fontSize={30} fontWeight={700} fill={C.muted}>
        results
      </text>
    </g>
  );
};

/** The checked answer: few likes, three studies, a checked badge. */
const CheckedCard: React.FC<{ x: number; y: number; pop: number; lit: number }> = ({ x, y, pop, lit }) => {
  if (pop <= 0.001) return null;
  return (
    <g opacity={cl(pop)} transform={`translate(${x} ${y + (1 - cl(pop)) * 30})`}>
      <g style={glow(C.ok, 0.9 * cl(lit))}>
        <rect x={0} y={0} width={CARD.w} height={CARD.h} rx={28} fill={C.card} stroke={alpha(C.ok, 0.35 + 0.65 * cl(lit))} strokeWidth={4 + 2 * cl(lit)} />
      </g>
      <text x={CARD.w / 2} y={74} textAnchor="middle" fontSize={40} fontWeight={800} fill={C.text}>
        {CHECKED}
      </text>
      <line x1={30} x2={CARD.w - 30} y1={110} y2={110} stroke={alpha(C.muted, 0.3)} strokeWidth={2} />
      <Icon x={40} y={146} s={60} color={alpha(C.marker, 0.6)} kind="heart" />
      <text x={118} y={198} fontSize={56} fontWeight={800} fill={C.muted}>
        {CHECKED_LIKES}
      </text>
      {Array.from({ length: STUDIES }, (_, i) => (
        <Icon key={i} x={30 + i * 44} y={240} s={64} color={C.text} kind="doc" />
      ))}
      <text x={196} y={294} fontSize={46} fontWeight={800} fill={C.text}>
        {STUDIES} studies
      </text>
      <Mark x={72} y={382} r={36} kind="tick" pop={1} />
      <text x={126} y={400} fontSize={52} fontWeight={800} fill={C.ok}>
        checked
      </text>
    </g>
  );
};

export const EveryAnswer: React.FC<AnimProps & EveryAnswerProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const b = bubbleSize(SEVEN, SEVEN_SIZE, 300);
  // the 7 bubble: big in the middle → small under the question
  const sh = s.seven.shrink;
  const sx = lerp(BIG.cx - (b.w * BIG.k) / 2, SMALL.x, sh);
  const sy = lerp(BIG.cy - (b.h * BIG.k) / 2, SMALL.y, sh);
  const sk = lerp(BIG.k, 1, sh) * (0.7 + 0.3 * s.seven.pop);
  const cx = lerp(CARD_AT.answer.x, CARD_AT.left.x, s.card.move);
  const cy = lerp(CARD_AT.answer.y, CARD_AT.left.y, s.card.move);
  return (
    <Canvas vertical={p.vertical} design="vertical">
      <g opacity={cl(s.top)}>
        <Bubble x={1004} y={262} side="user" text={QUESTION} size={38} maxW={700} opacity={s.question} />
        {s.seven.pop > 0.001 && (
          <g transform={`translate(${sx} ${sy}) scale(${sk})`} opacity={cl(s.seven.pop)}>
            <Bubble x={0} y={0} side="ai" text={SEVEN} size={SEVEN_SIZE} maxW={300} lit={1 - sh * 0.5} />
          </g>
        )}
      </g>

      {/* the second question: any question at all */}
      <Bubble x={1004} y={600} side="user" text={NEXT_Q} size={42} maxW={700} opacity={s.q2} />

      {/* the same pull: from the 7 to the usual answer */}
      <g opacity={cl(s.arrow.opacity) * (s.arrow.draw > 0 ? 1 : 0)}>
        <path d="M 150 540 C 160 650, 240 730, 318 768" fill="none" stroke={C.warm} strokeWidth={7} pathLength={1} style={{ strokeDasharray: `${s.arrow.draw} 1` }} />
        <path d="M 290 762 L 320 770 L 308 741" fill="none" stroke={C.warm} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={s.arrow.draw > 0.95 ? 1 : 0} />
      </g>

      <UsualCard x={cx} y={cy} opacity={s.card.opacity} lit={s.card.lit} likes={s.meter.likes} reposts={s.meter.reposts} results={s.meter.results} />
      <CheckedCard x={CARD_AT.right.x} y={CARD_AT.right.y} pop={s.right.pop} lit={s.right.lit} />

      {/* each card's label on its word, "≠" between the cards */}
      <text x={CARD_AT.left.x + CARD.w / 2} y={LABEL_Y} textAnchor="middle" fontSize={56} fontWeight={900} fill={C.text} opacity={cl(s.big.a)}>
        {LINE_A}
      </text>
      <text x={CARD_AT.right.x + CARD.w / 2} y={LABEL_Y} textAnchor="middle" fontSize={54} fontWeight={900} fill={C.ok} opacity={cl(s.big.b)} style={glow(C.ok, 0.6 * s.big.b)}>
        {LINE_B}
      </text>
      <text x={540} y={CARD_AT.left.y + CARD.h / 2 + 34} textAnchor="middle" fontSize={84} fontWeight={900} fill={C.warm} opacity={cl(s.big.b)}>
        {NE}
      </text>

      {/* the friend's cut-out ends at the waist: its bottom edge fades out instead of a hard cut */}
      <defs>
        <linearGradient id="friendFadeGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.5" stopColor="#fff" />
          <stop offset="0.9" stopColor="#000" />
          <stop offset="1" stopColor="#000" />
        </linearGradient>
        <mask id="friendFade" maskUnits="userSpaceOnUse" x={690} y={950} width={340} height={320}>
          <rect x={690} y={950} width={340} height={320} fill="url(#friendFadeGrad)" />
        </mask>
      </defs>
      <g transform={`translate(${(1 - s.friend) * 120} 0)`}>
        <g mask="url(#friendFade)">
          <Pic src="draw/friend-magnifier.png" x={860} y={1110} w={310} opacity={s.friend} />
        </g>
      </g>
      <Chip x={560} y={1160} text={YOU} size={36} anchor="middle" color={C.ok} opacity={s.you} lit={0.6 * s.you} />
    </Canvas>
  );
};
