// The friend's diet chat: her request, the usual answer, the 7 and the carbs side by side, the
// blurred second answer, and the books behind the usual answer. See ChatDiet.state.ts.
import React from 'react';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { Bubble, ChatWindow } from './chat.tsx';
import { Card, Chip, LFrame, Mark, Para, Pic, Stamp, Title, chipW, cl, glow } from './draw.tsx';
import { lerp } from './usual.ts';
import { Tile } from './ChatSeven.tsx';
import { ANSWER_LINE, ANSWER_TITLE, BADGES, KETO, PALEO, REQUEST, TITLE, frameState, type ChatDietProps } from './ChatDiet.state.ts';

export { frameState };
export type { ChatDietProps };

export const AW = 940;
export const AH = 400;

/** The usual answer as a formatted card, drawn at (x, y) scaled by k. */
export const AnswerCard: React.FC<{ x: number; y: number; k: number; opacity?: number; lit?: number; badges?: number; plate?: number }> = ({
  x,
  y,
  k,
  opacity = 1,
  lit = 0,
  badges = 1,
  plate = 1,
}) => {
  if (opacity <= 0.001) return null;
  let bx = 36;
  return (
    <g opacity={cl(opacity)} transform={`translate(${x} ${y}) scale(${k})`}>
      <rect x={0} y={0} width={AW} height={AH} rx={28} fill={C.card} stroke={alpha(C.accentText, 0.7)} strokeWidth={4} />
      <circle cx={52} cy={52} r={20} fill={alpha(C.accent, 0.7)} stroke={C.accentText} strokeWidth={3} />
      <circle cx={46} cy={49} r={3} fill={C.text} />
      <circle cx={58} cy={49} r={3} fill={C.text} />
      <text x={86} y={63} fontSize={34} fontWeight={800} fill={C.text}>
        {ANSWER_TITLE}
      </text>
      <rect x={28} y={96} width={560} height={118} rx={14} fill={alpha(C.warm, 0.28 * cl(lit))} />
      <Para x={40} y={96} text={ANSWER_LINE} size={42} maxChars={23} weight={800} color={lit > 0.3 ? C.warm : C.text} />
      {[0, 1].map((i) => (
        <rect key={i} x={40} y={236 + i * 26} width={i ? 380 : 500} height={12} rx={6} fill={alpha(C.muted, 0.3)} />
      ))}
      <Pic src="draw/plate-chicken-rice.png" x={770} y={215} w={300} opacity={plate} />
      {BADGES.map((b) => {
        const cx = bx;
        bx += chipW(b, 26) + 14;
        return <Chip key={b} x={cx} y={340} text={b} size={26} opacity={badges} color={C.ok} />;
      })}
    </g>
  );
};

/** One of the options she had in mind: name and a one-line gloss. */
export const OptionCard: React.FC<{ x: number; y: number; w: number; h: number; name: string; gloss: string; opacity: number; size?: number }> = ({
  x,
  y,
  w,
  h,
  name,
  gloss,
  opacity,
  size = 1,
}) => {
  if (opacity <= 0.001) return null;
  return (
    <g opacity={cl(opacity)}>
      <Card x={x} y={y} w={w} h={h} color={C.warm} lit={0.25} />
      <text x={x + 32} y={y + 30 + 56 * size} fontSize={60 * size} fontWeight={900} fill={C.warm}>
        {name}
      </text>
      <Para x={x + 32} y={y + 60 + 70 * size} text={gloss} size={30 * size} maxChars={Math.floor((w - 64) / (30 * size * 0.55))} weight={600} color={C.text} />
    </g>
  );
};

/** Books on a stack, spines facing the viewer. */
const Stack: React.FC<{ x: number; base: number; w: number; n: number; lit: number; label: string; opacity: number }> = ({ x, base, w, n, lit, label, opacity }) => {
  if (opacity <= 0.001) return null;
  const cols = [C.accent, C.ok, C.warm, C.accent2, C.accentText, C.muted];
  return (
    <g opacity={cl(opacity)} style={glow(C.accentText, lit)}>
      {Array.from({ length: n }, (_, i) => {
        const bw = w * (0.82 + 0.18 * (((i * 37) % 10) / 10));
        const off = ((i * 53) % 7) - 3;
        return (
          <g key={i}>
            <rect x={x + (w - bw) / 2 + off * 3} y={base - (i + 1) * 36} width={bw} height={32} rx={5} fill={alpha(cols[i % cols.length], 0.85)} stroke={C.bg0} strokeWidth={2} />
            <rect x={x + (w - bw) / 2 + off * 3 + 14} y={base - (i + 1) * 36 + 12} width={bw * 0.4} height={6} rx={3} fill={alpha(C.bg0, 0.4)} />
          </g>
        );
      })}
      <text x={x + w / 2} y={base + 46} textAnchor="middle" fontSize={32} fontWeight={800} fill={C.text}>
        {label}
      </text>
    </g>
  );
};

export const ChatDiet: React.FC<AnimProps & ChatDietProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const mode = p.mode ?? 'ask';
  const W = { x: 700, y: 150, w: 1020, h: 610 };
  const a = s.answer;

  // Where the answer card sits: in the chat → split (right) → blur (left); or the books layout.
  let ax = 740;
  let ay = 330;
  let ak = 1;
  if (mode === 'books') {
    ax = lerp(240, 170, a.shrink);
    ay = lerp(290, 330, a.shrink);
    ak = lerp(0.9, 0.46, a.shrink);
  } else {
    ax = lerp(ax, 900, a.toSplit);
    ay = lerp(ay, 250, a.toSplit);
    ak = lerp(ak, 0.85, a.toSplit);
    ax = lerp(ax, 190, a.toLeft);
    ay = lerp(ay, 290, a.toLeft);
    ak = lerp(ak, 0.75, a.toLeft);
  }
  const typed = REQUEST.slice(0, Math.ceil(REQUEST.length * s.typed));

  return (
    <LFrame vertical={p.vertical}>
      {s.chat > 0 && (
        <g opacity={s.chat}>
          <ChatWindow x={W.x} y={W.y} w={W.w} h={W.h} title="New chat" draft={s.sent < 0.5 ? typed : ''} draftSize={30} cursor={s.sent < 0.5 && s.typed < 1 ? 1 : 0} />
          <Bubble x={W.x + W.w - 40} y={W.y + 96} side="user" text={REQUEST} size={32} maxW={W.w * 0.8} opacity={s.sent} />
        </g>
      )}
      <Pic src="draw/friend-typing.png" x={380} y={470} w={520} opacity={s.friend} />

      {/* the options she had in mind: in the chat area (answer), or in front (books) */}
      {mode === 'books' ? (
        <>
          <Stack x={1290} base={760} w={200} n={12} lit={s.books.lit} label="mainstream" opacity={s.books.opacity} />
          <Stack x={1540} base={760} w={170} n={2} lit={0} label="alternatives" opacity={s.books.opacity} />
          <OptionCard x={660} y={300} w={500} h={330} name={KETO.name} gloss={KETO.gloss} opacity={s.options.opacity} />
          <OptionCard x={1210} y={300} w={500} h={330} name={PALEO.name} gloss={PALEO.gloss} opacity={s.options.opacity} />
        </>
      ) : (
        <g opacity={1 - 0.82 * s.options.behind}>
          <OptionCard x={760} y={320} w={430} h={300} name={KETO.name} gloss={KETO.gloss} opacity={s.options.opacity} size={0.9} />
          <OptionCard x={1240} y={320} w={430} h={300} name={PALEO.name} gloss={PALEO.gloss} opacity={s.options.opacity} size={0.9} />
        </g>
      )}

      {mode === 'blur' && s.blur.pane > 0 && (
        <g opacity={s.blur.pane}>
          <defs>
            <filter id="frost" x="-10%" y="-10%" width="120%" height="120%">
              <feGaussianBlur stdDeviation={14 - 6 * s.blur.reveal} />
            </filter>
          </defs>
          <g filter="url(#frost)" opacity={0.5 + 0.5 * s.blur.reveal}>
            <rect x={1010} y={290} width={705} height={300} rx={24} fill={C.card} stroke={C.ok} strokeWidth={4} />
            {[0, 1, 2, 3, 4].map((i) => (
              <rect key={i} x={1050} y={330 + i * 44} width={[560, 600, 420, 520, 300][i]} height={18} rx={9} fill={alpha(i === 0 ? C.text : C.muted, 0.7)} />
            ))}
            {[0, 1, 2].map((i) => (
              <rect key={i} x={1050 + i * 170} y={545} width={150} height={30} rx={15} fill={alpha(C.ok, 0.6)} />
            ))}
          </g>
          <rect x={990} y={270} width={745} height={340} rx={28} fill={alpha(C.text, 0.06)} stroke={alpha(C.text, 0.25)} strokeWidth={3} />
          <text x={1362} y={660} textAnchor="middle" fontSize={34} fontWeight={700} fill={C.muted}>
            same AI, same request, asked the other way
          </text>
        </g>
      )}
      {mode === 'blur' && <Title y={215} text={TITLE} size={60} opacity={s.blur.title} />}

      {(mode === 'split' || mode === 'blur') && s.split.seven > 0 && (
        <g opacity={s.split.seven}>
          <Tile x={230} y={250} w={440} h={330} />
        </g>
      )}

      <AnswerCard x={ax} y={ay} k={ak} opacity={a.opacity} lit={a.lit} badges={a.badges} plate={a.plate} />

      {(mode === 'split' || mode === 'blur') && (
        <>
          <Stamp x={450} y={660} text="seen most" pop={s.split.stampL} />
          <Stamp x={1300} y={660} text="seen most" pop={s.split.stampR} rot={6} />
          <g opacity={s.split.checked}>
            <Chip x={960} y={770} text="checked" size={34} anchor="middle" color={C.marker} />
            <Mark x={960 + chipW('checked', 34) / 2 + 36} y={770} r={26} kind="cross" pop={s.split.checked} />
          </g>
        </>
      )}
      {mode === 'books' && (
        <Mark x={ax + AW * ak - 10} y={ay + 10} r={36 * (0.6 + 0.4 * ak)} kind="tick" pop={s.books.tick} />
      )}
    </LFrame>
  );
};
