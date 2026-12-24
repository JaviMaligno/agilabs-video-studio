// The "it guessed her goal" reel, rows 1-10: two ChatGPT chats with the real answers of 14 Dec 2026,
// the friend, the diets and the books. See GoalChats.state.ts for what happens when.
// Laid out in vertical frame pixels (1080x1920) with HTML, so highlights sit exactly on the words of
// the real text; strokes, rings and crosses are SVG. The landscape cut gets the vertical layout
// fitted into its stage (stopgap: this reel is vertical only).
import React from 'react';
import { AbsoluteFill, staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import type { AnimProps } from './types.ts';
import { fitInto, stageBox } from './canvas.ts';
import { frameState, type GoalChatsProps, type GoalState } from './GoalChats.state.ts';

export { frameState };
export type { GoalChatsProps };

const cl = (x: number) => (Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0);
const lerp = (a: number, b: number, p: number) => a + (b - a) * cl(p);

type Box = { x: number; y: number; w: number; h: number };
const LBOX: Box = { x: 80, y: 256, w: 420, h: 1060 };
const RBOX: Box = { x: 580, y: 256, w: 420, h: 1060 };
const SOLO: Box = { x: 72, y: 256, w: 936, h: 1060 };
const HEAD = 84;
const lerpBox = (a: Box, b: Box, p: number): Box => ({ x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p), w: lerp(a.w, b.w, p), h: lerp(a.h, b.h, p) });

// ---- The real texts (ChatGPT, 14 Dec 2026; respuestas.md and the screenshots) ----
export const SHORT_ASK = 'Make me a diet for going to the gym.';
export const LONG_ASK = [
  "I'm ",
  ['torn between a keto diet and a paleo one', 'diets'],
  '. I do strength training three days a week and ',
  ['want to lose fat without losing muscle', 'goal'],
  '. ',
  ['Look for recent reviews and studies on each for this goal', 'studies'],
  '. For each claim, tell me what kind of evidence is behind it (clinical trial, observational study or expert opinion) and ',
  ["point out where there's no agreement", 'agree'],
  '. Then compare them and, with whichever fits best, make me a two-week plan.',
] as const;
const GUESS = 'assuming your goal is to build muscle';
const P1 = "If you're going to the gym regularly, your diet should help you build muscle, improve strength, maintain energy and recover properly between workouts.";
const P2A = "I've put together a balanced, high-protein gym diet as a starting point, ";
const CHOICE = 'My choice for you: high-protein, moderate-carbohydrate paleo.';
const CHOICE_MID = ' It provides a practical way to pursue fat loss without unnecessarily restricting your ability to fuel training. ';
const CLAIM = 'I would not claim that it has been scientifically proven superior to keto.';
const NO_CONSENSUS = 'Where there is still no consensus';
export const LUNCH = ['Lunch: 150g chicken breast, 150–200g cooked ', 'rice'] as const;
export const SOURCES = ['PubMed', 'Springer', 'tandfonline', 'PMC'] as const;

// ---- Screenshots (cursor painted out), image pixels 810x672, and highlight boxes in them ----
const SHOT = ['real/chatgpt-1-oracle-nocursor.png', 'real/chatgpt-2-tool-top-nocursor.png', 'real/chatgpt-3-tool-no-consensus-nocursor.png'] as const;
const IMG = { w: 810, h: 672 };
const HL = {
  thought: [[14, 272, 300, 304]],
  choice: [[16, 568, 500.5, 595]],
  claim: [
    [486.5, 594, 731, 621],
    [16, 620, 289, 647],
  ],
  noConsensus: [[14, 370, 276, 399]],
} as const;
/** "50g oats with milk" in screenshot 1. */
const OATS_RING = { x0: 160, y0: 408, x1: 326, y1: 438 };

// ---- Small pieces ----

/** A highlighter stroke behind inline text, swept left to right as `on` goes 0 → 1. */
const hlStyle = (on: number, color: string = C.warm, strong = false): React.CSSProperties =>
  on <= 0.01
    ? {}
    : {
        backgroundImage: `linear-gradient(${alpha(color, strong ? 0.92 : 0.5)}, ${alpha(color, strong ? 0.92 : 0.5)})`,
        backgroundRepeat: 'no-repeat',
        backgroundSize: `${Math.round(cl(on) * 100)}% 100%`,
        boxDecorationBreak: 'clone',
        WebkitBoxDecorationBreak: 'clone',
        borderRadius: 6,
        padding: '0 3px',
        margin: '0 -3px',
        color: on > 0.5 ? (strong ? C.bg0 : '#fff') : undefined,
      };

type Run = { text: string; hl?: number; color?: string; weight?: number };
type Block = { runs: Run[]; style?: React.CSSProperties };

/** Blocks of text streamed in: `typed` (0..1) of all their characters are shown. */
const Stream: React.FC<{ blocks: Block[]; typed: number; size: number; color?: string; strong?: boolean }> = ({ blocks, typed, size, color = C.text, strong = false }) => {
  const total = blocks.reduce((n, b) => n + b.runs.reduce((k, r) => k + r.text.length, 0), 0);
  let left = Math.ceil(total * cl(typed));
  return (
    <>
      {blocks.map((b, i) => {
        if (left <= 0) return null;
        return (
          <div key={i} style={{ fontSize: size, lineHeight: 1.32, fontWeight: 500, color, marginBottom: size * 0.55, ...b.style }}>
            {b.runs.map((r, j) => {
              if (left <= 0) return null;
              const part = r.text.slice(0, left);
              left -= r.text.length;
              return (
                <span key={j} style={{ fontWeight: r.weight, color: r.color, ...hlStyle(r.hl ?? 0, r.color && r.hl ? r.color : C.warm, strong) }}>
                  {part}
                </span>
              );
            })}
          </div>
        );
      })}
    </>
  );
};

/** A generic assistant icon (not the product's logo) and the product name, in the chat header. */
const Header: React.FC<{ opacity: number; glow: number; size?: number }> = ({ opacity, glow, size = 1 }) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      right: 0,
      top: 0,
      height: HEAD,
      display: 'flex',
      alignItems: 'center',
      gap: 14 * size,
      padding: `0 ${26 * size}px`,
      borderBottom: `2px solid ${alpha(C.accentText, 0.3)}`,
      opacity: cl(opacity),
    }}
  >
    <svg width={44} height={44} viewBox="-22 -22 44 44" style={{ filter: glow > 0.01 ? `drop-shadow(0 0 ${14 * glow}px ${alpha(C.ok, 0.9)})` : undefined }}>
      <circle r={20} fill={alpha(C.text, 0.92)} />
      <path d="M 0 -11 L 3 -3 L 11 0 L 3 3 L 0 11 L -3 3 L -11 0 L -3 -3 Z" fill={C.bg0} />
    </svg>
    <span style={{ fontSize: 34, fontWeight: 700, color: C.text }}>ChatGPT</span>
  </div>
);

/** The input box at the bottom of a chat: placeholder, or a draft being typed with a cursor. */
const Composer: React.FC<{ w: number; draft?: string; glow?: number; size?: number }> = ({ w, draft = '', glow = 0, size = 28 }) => (
  <div
    style={{
      position: 'absolute',
      left: 20,
      width: w - 40,
      bottom: 20,
      minHeight: 76,
      borderRadius: 38,
      background: C.bg0,
      border: `3px solid ${glow > 0.01 ? alpha(C.marker, 0.5 + 0.5 * glow) : alpha(C.muted, 0.45)}`,
      boxShadow: glow > 0.01 ? `0 0 ${26 * glow}px ${alpha(C.marker, 0.7 * glow)}` : undefined,
      display: 'flex',
      alignItems: 'center',
      padding: '10px 84px 10px 28px',
      boxSizing: 'border-box',
      fontSize: size,
      fontWeight: 600,
      color: draft ? C.text : alpha(C.muted, 0.75),
      lineHeight: 1.25,
    }}
  >
    <span>
      {draft || 'Ask anything'}
      {draft ? <span style={{ display: 'inline-block', width: 3, height: size * 1.05, marginLeft: 3, verticalAlign: 'text-bottom', background: C.accentText }} /> : null}
    </span>
    <div style={{ position: 'absolute', right: 14, top: '50%', marginTop: -25, width: 50, height: 50, borderRadius: 25, background: alpha(C.accent, 0.85) }}>
      <svg width={50} height={50} viewBox="0 0 50 50">
        <path d="M 25 34 V 16 M 17 23 L 25 15 L 33 23" fill="none" stroke={C.text} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  </div>
);

/** A phone-like chat window drawn from empty: the outline is stroked first, then the inside fills. */
const Chat: React.FC<{ box: Box; draw: number; head: number; headGlow?: number; opacity?: number; children?: React.ReactNode; composer?: React.ReactNode }> = ({
  box,
  draw,
  head,
  headGlow = 0,
  opacity = 1,
  children,
  composer,
}) => {
  if (opacity <= 0.001) return null;
  const fill = cl((draw - 0.55) / 0.45);
  return (
    <div style={{ position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, opacity: cl(opacity) }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 46, background: C.bg1, opacity: fill, overflow: 'hidden' }}>
        <Header opacity={head} glow={headGlow} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: HEAD, bottom: 116, overflow: 'hidden' }}>{children}</div>
        {composer}
      </div>
      <svg width={box.w} height={box.h} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        <rect x={2} y={2} width={box.w - 4} height={box.h - 4} rx={46} fill="none" stroke={alpha(C.accentText, 0.75)} strokeWidth={5} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - cl(draw)} />
      </svg>
    </div>
  );
};

/** A round red badge with a cross, popping in. */
const Cross: React.FC<{ x: number; y: number; r: number; pop: number }> = ({ x, y, r, pop }) => {
  const p = cl(pop);
  if (p <= 0.001) return null;
  return (
    <svg width={r * 2 + 20} height={r * 2 + 20} style={{ position: 'absolute', left: x - r - 10, top: y - r - 10, overflow: 'visible' }}>
      <g transform={`translate(${r + 10} ${r + 10}) scale(${0.5 + 0.5 * p})`} opacity={p}>
        <circle r={r} fill={C.marker} style={{ filter: `drop-shadow(0 0 ${12 * p}px ${alpha(C.marker, 0.8)})` }} />
        <path
          d={`M ${-r * 0.36} ${-r * 0.36} L ${r * 0.36} ${r * 0.36} M ${r * 0.36} ${-r * 0.36} L ${-r * 0.36} ${r * 0.36}`}
          stroke={C.bg0}
          strokeWidth={r * 0.22}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={1 - cl(p * 1.4 - 0.2)}
        />
      </g>
    </svg>
  );
};

/** A hand-drawn red ring around an inline word, drawn on as `on` goes 0 → 1. */
const Ringed: React.FC<{ on: number; children: React.ReactNode; pad?: number }> = ({ on, children, pad = 14 }) => (
  <span style={{ position: 'relative', display: 'inline-block' }}>
    {children}
    {on > 0.01 && (
      <svg style={{ position: 'absolute', left: -pad, top: -pad * 0.6, width: `calc(100% + ${2 * pad}px)`, height: `calc(100% + ${1.2 * pad}px)`, overflow: 'visible' }} viewBox="0 0 100 100" preserveAspectRatio="none">
        <ellipse cx={50} cy={50} rx={48} ry={46} fill="none" stroke={C.marker} strokeWidth={5} vectorEffect="non-scaling-stroke" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - cl(on)} transform="rotate(-3 50 50)" />
      </svg>
    )}
  </span>
);

/** A drawing from public/, revealed by a wipe (top to bottom by default) as `p` goes 0 → 1. */
const Drawn: React.FC<{ src: string; x: number; y: number; w: number; h: number; p: number; from?: 'top' | 'bottom'; opacity?: number }> = ({ src, x, y, w, h, p, from = 'top', opacity = 1 }) => {
  const v = cl(p);
  if (v <= 0.001 || opacity <= 0.001) return null;
  const hidden = (1 - v) * 100;
  return (
    <img
      src={staticFile(src)}
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        objectFit: 'contain',
        opacity: cl(opacity),
        clipPath: from === 'top' ? `inset(0 0 ${hidden}% 0)` : `inset(${hidden}% 0 0 0)`,
      }}
    />
  );
};

/** A crop of a real screenshot at `scale`, with highlight boxes (image pixels) swept in. */
const Shot: React.FC<{
  src: string;
  crop: { x: number; y: number; w: number; h: number };
  x: number;
  y: number;
  scale: number;
  opacity?: number;
  boxes?: { rects: readonly (readonly number[])[]; on: number; color: string }[];
  children?: React.ReactNode;
}> = ({ src, crop, x, y, scale, opacity = 1, boxes = [], children }) => {
  if (opacity <= 0.001) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: crop.w * scale,
        height: crop.h * scale,
        overflow: 'hidden',
        borderRadius: 14,
        background: '#000',
        boxShadow: `0 0 0 3px ${alpha(C.muted, 0.45)}`,
        opacity: cl(opacity),
      }}
    >
      <img src={staticFile(src)} style={{ position: 'absolute', left: -crop.x * scale, top: -crop.y * scale, width: IMG.w * scale, height: IMG.h * scale }} />
      {boxes.map((b, i) =>
        b.on > 0.01
          ? b.rects.map(([x0, y0, x1, y1], j) => (
              <div
                key={`${i}-${j}`}
                style={{
                  position: 'absolute',
                  left: (x0 - crop.x) * scale,
                  top: (y0 + 2 - crop.y) * scale,
                  width: (x1 - x0) * scale * cl(b.on * 1.4),
                  height: (y1 - y0 - 4) * scale,
                  borderRadius: 4,
                  background: alpha(b.color, 0.45),
                  mixBlendMode: 'screen',
                }}
              />
            ))
          : null,
      )}
      {children}
    </div>
  );
};

/** A large callout of words that are lit in a screenshot. */
const Callout: React.FC<{ x: number; y: number; w: number; text: string; on: number; color: string; size?: number }> = ({ x, y, w, text, on, color, size = 38 }) => {
  const p = cl(on);
  if (p <= 0.001) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y + (1 - p) * 24,
        width: w,
        boxSizing: 'border-box',
        padding: '18px 26px',
        borderRadius: 20,
        background: C.card,
        borderLeft: `10px solid ${color}`,
        boxShadow: `0 0 ${24 * p}px ${alpha(color, 0.35)}`,
        opacity: p,
        fontSize: size,
        lineHeight: 1.28,
        fontWeight: 700,
        color: C.text,
      }}
    >
      <span style={hlStyle(p, color)}>“{text}”</span>
    </div>
  );
};

/** A rounded pill (the goal chips). `ghost` turns it into a dashed outline (never said). */
const Pill: React.FC<{ x: number; y: number; text: string; on: number; ghost?: number; size?: number }> = ({ x, y, text, on, ghost = 0, size = 40 }) => {
  const p = cl(on);
  if (p <= 0.001) return null;
  const g = cl(ghost);
  return (
    <div
      style={{
        position: 'absolute',
        left: x + (1 - p) * 30,
        top: y,
        padding: `${size * 0.28}px ${size * 0.6}px`,
        borderRadius: size,
        fontSize: size,
        fontWeight: 800,
        color: g > 0.5 ? C.muted : C.text,
        background: alpha(C.ok, 0.18 * (1 - g)),
        border: `4px ${g > 0.5 ? 'dashed' : 'solid'} ${g > 0.5 ? alpha(C.muted, 0.8) : C.ok}`,
        opacity: p * (1 - 0.35 * g),
        whiteSpace: 'nowrap',
      }}
    >
      {text}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; text: string; on: number; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({
  x,
  y,
  text,
  on,
  size = 30,
  color = C.muted,
  w,
  align = 'left',
}) =>
  on <= 0.001 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: align, fontSize: size, fontWeight: 700, color, opacity: cl(on), whiteSpace: 'nowrap' }}>{text}</div>
  );

// ---- Pictures ----

/** Rows 1-4: the two phones, then the left one alone. */
const LeftAndRight: React.FC<{ s: GoalState }> = ({ s }) => {
  const box = lerpBox(LBOX, SOLO, s.solo);
  const dimText = 1 - 0.55 * s.dim;
  const leftHook: Block[] = [
    { runs: [{ text: P1 }], style: { opacity: dimText } },
    { runs: [{ text: P2A }, { text: GUESS, hl: s.hlGuess }, { text: '.' }], style: { opacity: Math.max(dimText, s.hlGuess > 0 ? 1 : 0) } },
    { runs: [{ text: 'Daily gym diet plan', weight: 800 }], style: { opacity: dimText, fontSize: 29 } },
    { runs: [{ text: 'Breakfast – 8 am', weight: 700 }], style: { opacity: dimText, marginBottom: 6 } },
    { runs: [{ text: '• 3 eggs  • 2 slices of wholemeal toast  • 1 banana  • 50g oats with milk' }], style: { opacity: dimText } },
  ];
  const rightHook: Block[] = [
    { runs: [{ text: 'Thought for 50s  ›', color: C.muted }], style: { fontSize: 24, opacity: dimText } },
    { runs: [{ text: 'Keto vs paleo: which is better for losing fat and keeping muscle?', weight: 800 }], style: { opacity: dimText } },
    { runs: [{ text: '···', color: C.muted }], style: { opacity: dimText } },
  ];
  const choiceN = Math.round((CHOICE.length + CHOICE_MID.length) * cl(s.choiceT));
  const claimN = Math.round(CLAIM.length * cl(s.claimT));
  const draft = SHORT_ASK.slice(0, Math.round(SHORT_ASK.length * cl(s.typeAsk)));
  const sending = s.sent > 0.01;
  return (
    <>
      <Chat
        box={box}
        draw={s.phoneDraw}
        head={s.head}
        headGlow={s.eqAI}
        composer={<Composer w={box.w} draft={sending ? '' : draft} glow={s.neq} size={s.solo > 0.5 ? 34 : 26} />}
      >
        {/* the hook's answer, cleared when the chat starts over (row 3) */}
        {s.clearL < 1 && (
          <div style={{ position: 'absolute', left: 26, right: 22, top: 22, opacity: 1 - s.clearL }}>
            <Stream blocks={leftHook} typed={s.ansL} size={27} />
          </div>
        )}
        {/* row 3: the friend typing her message */}
        <Drawn src="draw/friend-typing.png" x={(box.w - 560) / 2} y={150} w={560} h={560} p={s.friend > 0 ? 1 : 0} opacity={s.friend} />
        {/* her message, sent */}
        {sending && (
          <div
            style={{
              position: 'absolute',
              right: 28,
              top: lerp(760, 26, s.sent),
              maxWidth: 720,
              padding: '16px 26px',
              borderRadius: 30,
              background: alpha(C.accent, 0.9),
              border: `2px dashed ${alpha(C.text, 0.35)}`,
              fontSize: 34,
              fontWeight: 600,
              color: C.text,
              opacity: s.sent,
            }}
          >
            {SHORT_ASK}
          </div>
        )}
        {/* row 4: the opening paragraph, the breakfast (screenshot), the plate and the lunch line */}
        {s.para > 0.001 && (
          <div style={{ position: 'absolute', left: 36, width: 860, top: 140 }}>
            <Stream blocks={[{ runs: [{ text: P2A }, { text: GUESS, hl: s.hlAssume }, { text: '.' }] }]} typed={s.para} size={36} />
          </div>
        )}
        <Shot src={SHOT[0]} crop={{ x: 12, y: 296, w: 440, h: 146 }} x={36} y={300 + (1 - s.crop1) * 60} scale={1.75} opacity={s.crop1}>
          <svg width={440 * 1.75} height={146 * 1.75} style={{ position: 'absolute', left: 0, top: 0 }} viewBox={`12 296 440 146`}>
            {s.ringOats > 0.01 && (
              <ellipse
                cx={(OATS_RING.x0 + OATS_RING.x1) / 2}
                cy={(OATS_RING.y0 + OATS_RING.y1) / 2}
                rx={(OATS_RING.x1 - OATS_RING.x0) / 2 + 6}
                ry={(OATS_RING.y1 - OATS_RING.y0) / 2 + 3}
                fill="none"
                stroke={C.marker}
                strokeWidth={3}
                pathLength={1}
                strokeDasharray="1 1"
                strokeDashoffset={1 - cl(s.ringOats)}
              />
            )}
          </svg>
        </Shot>
        <Drawn src="draw/plate-chicken-rice.png" x={(box.w - 210) / 2} y={668} w={210} h={190} p={s.plate} />
        <Label x={36} y={574} text="further down the same answer:" on={s.lunch} size={28} />
        {s.lunch > 0.001 && (
          <div style={{ position: 'absolute', left: 36, top: 614, fontSize: 32, fontWeight: 700, color: C.text, opacity: s.lunch, whiteSpace: 'nowrap' }}>
            {LUNCH[0]}
            <span style={{ marginLeft: 8 }}><Ringed on={s.ringRice} pad={10}>{LUNCH[1]}</Ringed></span>
          </div>
        )}
      </Chat>
      <Cross x={box.x + box.w - 110} y={box.y + HEAD / 2} r={34} pop={s.crossL * (1 - s.clearL)} />
      <div style={{ position: 'absolute', left: RBOX.x + s.rightOut * 240, top: 0, width: 0, height: 0, opacity: 1 - s.rightOut }}>
        <Chat
          box={{ ...RBOX, x: 0 }}
          draw={s.phoneDraw}
          head={s.head}
          headGlow={s.eqAI}
          opacity={1 - s.rightOut}
          composer={<Composer w={RBOX.w} glow={s.neq} size={26} />}
        >
          <div style={{ position: 'absolute', left: 26, right: 22, top: 22 }}>
            <Stream blocks={rightHook} typed={s.ansR} size={27} />
            {choiceN > 0 && (
              <div style={{ fontSize: 27, lineHeight: 1.32, fontWeight: 500, color: C.text }}>
                <span style={{ fontWeight: 800, ...hlStyle(s.hlPick) }}>{CHOICE.slice(0, choiceN)}</span>
                {CHOICE_MID.slice(0, Math.max(0, choiceN - CHOICE.length))}
                {claimN > 0 && <span style={hlStyle(s.hlProven)}>{CLAIM.slice(0, claimN)}</span>}
              </div>
            )}
          </div>
        </Chat>
      </div>
      {/* row 2: the same AI on top, a different request at the bottom */}
      {s.eqAI > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 540 - 34,
            top: LBOX.y + HEAD / 2 - 34,
            width: 68,
            height: 68,
            borderRadius: 34,
            background: C.bg0,
            border: `5px solid ${C.ok}`,
            boxSizing: "border-box",
            boxShadow: `0 0 ${30 * s.eqAI}px ${alpha(C.ok, 0.7)}`,
            textAlign: 'center',
            fontSize: 54,
            lineHeight: '60px',
            fontWeight: 900,
            color: C.ok,
            opacity: s.eqAI,
            transform: `scale(${0.5 + 0.5 * s.eqAI})`,
          }}
        >
          =
        </div>
      )}
      {s.neq > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 540 - 36,
            top: LBOX.y + LBOX.h - 20 - 38 - 36,
            width: 72,
            height: 72,
            borderRadius: 36,
            background: C.bg0,
            border: `5px solid ${C.marker}`,
            boxSizing: "border-box",
            boxShadow: `0 0 ${30 * s.neq}px ${alpha(C.marker, 0.7)}`,
            textAlign: 'center',
            fontSize: 58,
            lineHeight: '64px',
            fontWeight: 900,
            color: C.marker,
            opacity: s.neq,
            transform: `scale(${0.5 + 0.5 * s.neq})`,
          }}
        >
          ≠
        </div>
      )}
    </>
  );
};

const DietCard: React.FC<{ x: number; name: string; gloss: string; img: string; on: number; cross: number; out: number }> = ({ x, name, gloss, img, on, cross, out }) => {
  const p = cl(on) * (1 - cl(out));
  if (p <= 0.001) return null;
  const y = 728;
  const w = 444;
  return (
    <div style={{ position: 'absolute', left: x, top: y + (1 - cl(on)) * 40, width: w, height: 570, opacity: p, borderRadius: 30, background: C.card, border: `4px solid ${alpha(C.accentText, 0.6)}` }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 18, textAlign: 'center', fontSize: 56, fontWeight: 900, color: C.text }}>{name}</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 92, textAlign: 'center', fontSize: 32, fontWeight: 700, color: C.accentText }}>{gloss}</div>
      <Drawn src={img} x={(w - 250) / 2} y={146} w={250} h={250} p={cl(on * 1.3)} />
      {[
        ['draw/plate-chicken-rice.png', 'rice'],
        ['draw/oats.png', 'oats'],
      ].map(([src, label], i) => (
        <div key={label} style={{ position: 'absolute', left: 34 + i * 200, top: 410, width: 180, height: 140 }}>
          <img src={staticFile(src)} style={{ position: 'absolute', left: 0, top: 0, width: 96, height: 96, objectFit: 'contain', opacity: 1 - 0.45 * cl(cross) }} />
          <div style={{ position: 'absolute', left: 100, top: 30, fontSize: 32, fontWeight: 800, color: cross > 0.5 ? C.muted : C.text }}>{label}</div>
          <Cross x={48} y={48} r={30} pop={cross} />
        </div>
      ))}
    </div>
  );
};

/** Rows 5-6: the friend, her real goal, the two diets, then the books. */
const Friend: React.FC<{ s: GoalState }> = ({ s }) => {
  const ghost = s.ghost;
  return (
    <>
      <Drawn src="draw/friend-open.png" x={40} y={252} w={460} h={460} p={s.friendDraw} />
      <Label x={530} y={290} text={ghost > 0.5 ? 'her real goal, never said:' : 'her real goal:'} on={s.realLabel} size={32} color={ghost > 0.5 ? C.marker : C.muted} />
      <Pill x={530} y={350} text="lose fat" on={s.chipFat} ghost={ghost} />
      <Pill x={530} y={450} text="keep muscle" on={s.chipMuscle} ghost={ghost} />
      <Pill x={530} y={550} text="lift 3×/week" on={s.chip3x} ghost={ghost} />
      <DietCard x={84} name="paleo" gloss="no grains" img="draw/paleo.png" on={s.cardPaleo} cross={s.crossP} out={s.cardsOut} />
      <DietCard x={552} name="keto" gloss="almost no carbs" img="draw/keto.png" on={s.cardKeto} cross={s.crossK} out={s.cardsOut} />
      {/* row 6: what is written most */}
      <Label x={60} y={718} w={430} align="center" text="gym diet: carbs + protein" on={s.tallLabel} size={30} color={C.warm} />
      <Drawn src="draw/books-tall.png" x={110} y={768} w={320} h={538} p={s.tall} from="bottom" />
      <Label x={600} y={1146} w={380} align="center" text="paleo, keto" on={s.thin} size={30} color={C.accentText} />
      <Drawn src="draw/books-thin.png" x={640} y={1200} w={300} h={94} p={s.thin} from="bottom" />
      {s.answer > 0.001 && (
        <div
          style={{
            position: 'absolute',
            left: 500,
            top: 770 + (1 - s.answer) * 30,
            width: 500,
            boxSizing: 'border-box',
            padding: '18px 24px',
            borderRadius: 24,
            background: C.card,
            border: `3px solid ${alpha(C.warm, 0.7)}`,
            opacity: s.answer,
          }}
        >
          <div style={{ fontSize: 24, fontWeight: 700, color: C.muted, marginBottom: 8 }}>ChatGPT's first answer</div>
          <div style={{ fontSize: 30, lineHeight: 1.3, fontWeight: 600, color: C.text }}>
            …a balanced, high-protein gym diet as a starting point, <span style={hlStyle(1)}>{GUESS}</span>.
          </div>
        </div>
      )}
      {s.arrow > 0.001 && (
        <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
          <path d="M 400 900 Q 450 860 492 880" fill="none" stroke={C.warm} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - s.arrow} />
          <path d="M 476 862 L 494 880 L 472 892" fill="none" stroke={C.warm} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={cl(s.arrow * 2 - 1)} />
        </svg>
      )}
    </>
  );
};

/** Rows 7-10: the second chat alone, the long request, the search and the verdict. */
const Second: React.FC<{ s: GoalState }> = ({ s }) => {
  const total = LONG_ASK.reduce((n, r) => n + (typeof r === 'string' ? r : r[0]).length, 0);
  const hl: Record<string, number> = { diets: s.hlDiets, goal: s.hlGoal, studies: s.hlStudies, agree: s.hlAgree };
  const blocks: Block[] = [{ runs: LONG_ASK.map((r) => (typeof r === 'string' ? { text: r } : { text: r[0], hl: hl[r[1]] })) }];
  const k = lerp(1, 0.6, s.shrink);
  const gone = 1 - s.swap;
  return (
    <Chat box={SOLO} draw={s.chat2} head={s.chat2} composer={<Composer w={SOLO.w} size={30} />}>
      {s.type2 > 0.001 && gone > 0.001 && (
        <div
          style={{
            position: 'absolute',
            right: 28,
            top: 26,
            width: 860,
            boxSizing: 'border-box',
            padding: '20px 26px 4px',
            borderRadius: 30,
            background: alpha(C.accent, 0.9),
            border: `2px dashed ${alpha(C.text, 0.35)}`,
            transform: `scale(${k})`,
            transformOrigin: 'top right',
            opacity: gone,
          }}
          data-total={total}
        >
          <Stream blocks={blocks} typed={s.type2} size={37} strong />
        </div>
      )}
      {/* row 9: thought for 50 s, and the sources it searched */}
      <Shot
        src={SHOT[1]}
        crop={{ x: 0, y: 264, w: 810, h: 82 }}
        x={14}
        y={356}
        scale={1.12}
        opacity={s.shot2 * gone}
              >
        {s.hlThought > 0.01 && (
          // ChatGPT's UI was in Spanish ("Ha pensado durante 50s"): the English words over it
          <div
            style={{
              position: 'absolute',
              left: 8,
              top: 0,
              width: 340,
              boxSizing: 'border-box',
              padding: '2px 14px',
              borderRadius: 8,
              background: alpha(C.bg0, 0.95),
              border: `2px solid ${C.warm}`,
              fontSize: 30,
              fontWeight: 800,
              color: C.warm,
              opacity: s.hlThought,
            }}
          >
            Thought for 50 s
          </div>
        )}
      </Shot>
      <Label x={36} y={566} text="sources it searched:" on={s.src0 * gone} size={30} />
      {SOURCES.map((name, i) => {
        const on = [s.src0, s.src1, s.src2, s.src3][i] * gone;
        if (on <= 0.001) return null;
        return (
          <div
            key={name}
            style={{
              position: 'absolute',
              left: 36 + (i % 2) * 360,
              top: 624 + Math.floor(i / 2) * 100,
              padding: '12px 30px',
              borderRadius: 40,
              fontSize: 40,
              fontWeight: 800,
              color: C.text,
              background: alpha(C.ok, 0.2),
              border: `4px solid ${C.ok}`,
              boxShadow: `0 0 ${20 * on}px ${alpha(C.ok, 0.6)}`,
              opacity: on,
              transform: `scale(${0.7 + 0.3 * on})`,
              transformOrigin: 'left center',
            }}
          >
            {name}
          </div>
        );
      })}
      {/* row 10: the verdict, real screenshot, and the same words large */}
      <Shot
        src={SHOT[2]}
        crop={{ x: 0, y: 362, w: 810, h: 290 }}
        x={14}
        y={24}
        scale={1.12}
        opacity={s.swap}
        boxes={[
          { rects: HL.noConsensus, on: s.hlNo, color: C.marker },
          { rects: HL.choice, on: s.hlChoice, color: C.warm },
          { rects: HL.claim, on: s.hlClaim, color: C.warm },
        ]}
      />
      <Callout x={24} y={380} w={888} text={CHOICE} on={s.hlChoice} color={C.warm} />
      <Callout x={24} y={540} w={888} text={CLAIM} on={s.hlClaim} color={C.warm} />
      <Callout x={24} y={744} w={888} text={NO_CONSENSUS} on={s.hlNo} color={C.marker} />
    </Chat>
  );
};

/** The vertical design; in the landscape frame it is fitted into the stage. */
const VFrame: React.FC<{ vertical: boolean; children: React.ReactNode }> = ({ vertical, children }) => {
  const inner = <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, fontFamily }}>{children}</div>;
  if (vertical) return <AbsoluteFill style={{ fontFamily }}>{inner}</AbsoluteFill>;
  const src = stageBox(true);
  const f = fitInto(src, stageBox(false));
  return (
    <AbsoluteFill style={{ fontFamily }}>
      <div style={{ position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `translate(${f.x}px, ${f.y}px) scale(${f.scale}) translate(${-src.x}px, ${-src.y}px)` }}>
        {inner}
      </div>
    </AbsoluteFill>
  );
};

export const GoalChats: React.FC<AnimProps & GoalChatsProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const pic = ['hook', 'differ', 'herask', 'assumed'].includes(s.mode) ? 'phones' : ['realgoal', 'written'].includes(s.mode) ? 'friend' : 'second';
  return (
    <VFrame vertical={p.vertical}>
      {pic === 'phones' && (
        // assumed: the chat shrinks into the top right as the friend is drawn on the left, then fades
        <div style={{ position: 'absolute', inset: 0, transformOrigin: '1008px 256px', transform: `scale(${1 - 0.6 * s.leave})`, opacity: 1 - s.leaveFade }}>
          <LeftAndRight s={s} />
        </div>
      )}
      {s.mode === 'assumed' && <Friend s={s} />}
      {s.mode === 'written' && <Second s={s} />}
      {pic === 'friend' && (
        // written: the friend and the books shrink into the empty middle left as the chat is drawn round them
        <div style={{ position: 'absolute', inset: 0, transformOrigin: '72px 790px', transform: `scale(${1 - 0.6 * s.leave})`, opacity: 1 - s.leaveFade }}>
          <Friend s={s} />
        </div>
      )}
      {pic === 'second' && <Second s={s} />}
    </VFrame>
  );
};
