// FixLoses: reel 24 rewritten (2026-11-16), "The fix that loses". Each scene is a Codex illustration
// (public/scenes/r24-<scene>.png, 1080 x 1230, robots with blank screens) drawn edge to edge under the
// badge with a slow push-in; the words, the robot's face and the motion are drawn here in the
// picture's pixels. The walking robot and the box are Codex cut-outs keyed off green (r24-robot-*,
// r24-box) moved over the empty aisle. Same method as reels 20 and 23. State in FixLoses.state.ts.
import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import type { AnimProps } from './types.ts';
import { FIX_LINE, FRESH_CARD, OLD_CHAT, OLD_LINE, PAD_LINES, SCROLL_LINES, frameState, type Face, type FixLosesProps, type FixLosesState } from './FixLoses.state.ts';

export { frameState };
export type { FixLosesProps };

type S<V extends FixLosesState['view']> = Extract<FixLosesState, { view: V }>;
const c01 = (x: number) => (Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const GREEN = '#22c55e';
const RED = '#dc2626';
const AMBER = '#f59e0b';
const INK = '#1e1b16';
const EYE = '#f2fbff';
const PAPER = '#fbf3df';
const IMG = { top: 200, w: 1080, h: 1230 } as const;
const pic = (name: string) => staticFile(`scenes/r24-${name}.png`);
const Base: React.FC<{ name: string }> = ({ name }) => <Img src={pic(name)} style={{ position: 'absolute', inset: 0, width: IMG.w, height: IMG.h }} />;

type FaceSpec = { eyes: { x: number; y: number; w: number; h: number }[]; mouth: { x: number; y: number; w: number }; rot: number };
/** Measured on the Codex pictures (image pixels; the cut-outs in their own 1080 x 1230 frame). */
const FACES: Record<string, FaceSpec> = {
  carry: { eyes: [{ x: 527, y: 664, w: 20, h: 32 }, { x: 572, y: 664, w: 20, h: 32 }], mouth: { x: 550, y: 700, w: 34 }, rot: 0 },
  empty: { eyes: [{ x: 545, y: 664, w: 20, h: 32 }, { x: 590, y: 664, w: 20, h: 32 }], mouth: { x: 568, y: 700, w: 34 }, rot: 0 },
  scroll: { eyes: [{ x: 497, y: 214, w: 28, h: 42 }, { x: 577, y: 214, w: 28, h: 42 }], mouth: { x: 537, y: 262, w: 50 }, rot: 0 },
  notepad: { eyes: [{ x: 500, y: 326, w: 30, h: 46 }, { x: 580, y: 326, w: 30, h: 46 }], mouth: { x: 540, y: 378, w: 54 }, rot: 0 },
  close: { eyes: [{ x: 452, y: 540, w: 56, h: 84 }, { x: 622, y: 540, w: 56, h: 84 }], mouth: { x: 537, y: 640, w: 110 }, rot: 0 },
};

const mouthPath = (mood: Face['mood'], w: number) => {
  const h = w / 2;
  switch (mood) {
    case 'happy':
    case 'proud':
      return `M ${-h} 0 Q 0 ${w * 0.55} ${h} 0`;
    case 'smug':
      return `M ${-h} ${w * 0.05} Q ${w * 0.1} ${w * 0.25} ${h} ${-w * 0.14}`;
    case 'puzzled':
      return `M ${-h} 0 q ${w / 4} ${-w * 0.14} ${h} 0 t ${h} 0`;
    case 'focus':
      return `M ${-w * 0.28} ${w * 0.05} L ${w * 0.28} ${w * 0.05}`;
    default:
      return `M ${-h} 0 Q 0 ${w * 0.32} ${h} 0`;
  }
};

/** The live face on a robot whose screen is blank in the picture; every feature turns about itself. */
const RobotFace: React.FC<{ spec: FaceSpec; f: Face }> = ({ spec, f }) => {
  const m = spec.mouth;
  const sw = Math.max(3, m.w * 0.13);
  return (
    <svg viewBox={`0 0 ${IMG.w} ${IMG.h}`} style={{ position: 'absolute', inset: 0, width: IMG.w, height: IMG.h, overflow: 'visible', filter: 'drop-shadow(0 0 5px rgba(150,220,255,0.75))' }}>
      {spec.eyes.map((e, i) => {
        const x = e.x + f.look * e.w * 0.35;
        const y = e.y + (f.mood === 'focus' ? e.h * 0.15 : 0);
        if (f.mood === 'happy' || f.mood === 'proud') {
          const r = e.w * 0.55;
          return <path key={i} transform={`rotate(${spec.rot} ${x} ${y})`} d={`M ${x - r} ${y + r * 0.35} Q ${x} ${y - r * 1.1} ${x + r} ${y + r * 0.35}`} fill="none" stroke={EYE} strokeWidth={Math.max(3, e.w * 0.28)} strokeLinecap="round" />;
        }
        const big = f.mood === 'oops' ? 1.18 : 1;
        const lid = f.mood === 'smug' ? 0.62 : f.mood === 'puzzled' && i === 1 ? 0.7 : 1;
        const ww = e.w * big;
        const hh = e.h * big * lid * (1 - 0.9 * c01(f.blink));
        return <rect key={i} transform={`rotate(${spec.rot} ${x} ${y})`} x={x - ww / 2} y={y + (e.h * big) / 2 - hh} width={ww} height={hh} rx={Math.min(ww, hh) / 2} fill={EYE} />;
      })}
      {f.mood === 'oops' ? (
        <ellipse cx={m.x} cy={m.y + m.w * 0.05} rx={m.w * 0.13} ry={m.w * 0.17} fill="none" stroke={EYE} strokeWidth={sw} />
      ) : (
        <path d={mouthPath(f.mood, m.w)} transform={`translate(${m.x} ${m.y}) rotate(${spec.rot})`} fill="none" stroke={EYE} strokeWidth={sw} strokeLinecap="round" />
      )}
    </svg>
  );
};

// ---- small pieces ------------------------------------------------------------------------------

const Pill: React.FC<{ x: number; y: number; a?: number; tone?: string; size?: number; children: React.ReactNode }> = ({ x, y, a = 1, tone = AMBER, size = 40, children }) =>
  c01(a) > 0 ? (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${0.7 + 0.3 * c01(a)})`,
        padding: '10px 26px',
        borderRadius: 999,
        background: alpha('#0b1020', 0.88),
        border: `4px solid ${tone}`,
        boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
        fontFamily,
        fontSize: size,
        fontWeight: 800,
        color: C.text,
        whiteSpace: 'nowrap',
        opacity: c01(a),
      }}
    >
      {children}
    </div>
  ) : null;

const Mark: React.FC<{ x: number; y: number; size: number; a?: number; kind: 'tick' | 'cross' | 'q' }> = ({ x, y, size, a = 1, kind }) => {
  const v = c01(a);
  if (v <= 0) return null;
  const fill = kind === 'tick' ? GREEN : kind === 'cross' ? RED : AMBER;
  const s = v < 1 ? 0.4 + 0.6 * v + 0.3 * Math.sin(Math.PI * v) : 1;
  return (
    <svg viewBox="0 0 100 100" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, opacity: Math.min(1, v * 2), transform: `scale(${s})` }}>
      <circle cx="50" cy="50" r="46" fill={fill} stroke="#fff" strokeWidth="5" />
      {kind === 'tick' && <path d="M27 52 L43 67 L74 34" fill="none" stroke="#fff" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />}
      {kind === 'cross' && <path d="M31 31 L69 69 M69 31 L31 69" stroke="#fff" strokeWidth="11" strokeLinecap="round" />}
      {kind === 'q' && (
        <text x="50" y="70" textAnchor="middle" fontFamily={fontFamily} fontWeight={900} fontSize="60" fill="#fff">
          ?
        </text>
      )}
    </svg>
  );
};

// ---- the aisle ---------------------------------------------------------------------------------

/** Plaques on the rack's top beam: [x0, x1, y0, y1, number]. 12 is the empty bay. */
const PLAQUES = [
  [96, 216, 224, 262, '10'],
  [348, 469, 224, 262, '11'],
  [559, 783, 209, 267, '12'],
  [880, 1000, 224, 262, '13'],
] as const;
const BAY12 = { x: 671, shelf: 592 } as const;
const FLOOR = 968;
/** Cut-out scale and its feet in the cut-out's own frame. */
const SPRITE = { s: 0.82, fx: 539, fy: 1099 } as const;

const Plaques: React.FC<{ glow?: number }> = ({ glow = 0 }) => (
  <>
    {PLAQUES.map(([x0, x1, y0, y1, n]) => (
      <div
        key={n}
        style={{
          position: 'absolute',
          left: x0,
          top: y0,
          width: x1 - x0,
          height: y1 - y0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily,
          fontWeight: 900,
          fontSize: n === '12' ? 54 : 30,
          color: n === '12' && glow > 0 ? RED : INK,
          boxShadow: n === '12' && glow > 0 ? `0 0 ${36 * glow}px ${alpha(RED, 0.9 * glow)}` : undefined,
          borderRadius: 4,
        }}
      >
        {n}
      </div>
    ))}
  </>
);

/** The walking robot: the keyed cut-out, its live face, a stride bounce and a little sway. */
const Robot: React.FC<{ kind: 'carry' | 'empty'; x: number; bounce?: number; f: Face; a?: number }> = ({ kind, x, bounce = 0, f, a = 1 }) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      top: 0,
      width: IMG.w,
      height: IMG.h,
      opacity: c01(a),
      transformOrigin: `${SPRITE.fx}px ${SPRITE.fy}px`,
      transform: `translate(${x - SPRITE.fx}px, ${FLOOR - SPRITE.fy - 12 * bounce}px) scale(${SPRITE.s}) rotate(${2.5 * (bounce - 0.5)}deg)`,
    }}
  >
    <Img src={pic(`robot-${kind}`)} style={{ position: 'absolute', inset: 0, width: IMG.w, height: IMG.h }} />
    <RobotFace spec={FACES[kind]} f={f} />
  </div>
);
/** Head top of the robot standing at x (image pixels), for the belief pill above it. */
const HEAD_Y = FLOOR - (SPRITE.fy - 540) * SPRITE.s;

/** A strip of paper: the scroll in miniature (top right of the aisle), the newest lines at the bottom. */
const MiniScroll: React.FC<{ a: number; logged: number; fix: number }> = ({ a, logged, fix }) =>
  c01(a) > 0 ? (
    <div style={{ position: 'absolute', left: 806, top: 300, width: 250, padding: '14px 16px', background: PAPER, borderRadius: 6, boxShadow: '0 12px 26px rgba(0,0,0,0.5)', fontFamily, fontWeight: 800, fontSize: 24, lineHeight: 1.45, color: alpha(INK, 0.55), opacity: c01(a), transform: `rotate(2deg) translateY(${(1 - c01(a)) * -30}px)` }}>
      <div>box C → shelf 9</div>
      <div>order 14: urgent</div>
      <div style={{ color: INK, opacity: c01(logged) }}>box D → shelf 12</div>
      <div style={{ color: RED, fontWeight: 900, opacity: c01(fix), transform: `scale(${1 + 0.2 * (1 - c01(fix))})`, transformOrigin: 'left center' }}>{FIX_LINE}</div>
    </div>
  ) : null;

const HookView: React.FC<{ s: S<'hook'> }> = ({ s }) => (
  <>
    <Base name="aisle" />
    <Plaques glow={s.fix} />
    <Robot kind="carry" x={lerp(630, 900, s.walk / 0.42)} bounce={s.bounce} f={s.faces[0]} />
    <Pill x={250} y={300} a={s.fix} tone={RED} size={34}>
      Shelf 12 is <span style={{ color: '#f87171' }}>EMPTY</span>
    </Pill>
    <Pill x={lerp(630, 900, s.walk / 0.42)} y={HEAD_Y - 50} a={s.belief} tone={AMBER} size={34}>
      12: full ✓
    </Pill>
  </>
);

const FILE_X = 440;
const FileView: React.FC<{ s: S<'file'> }> = ({ s }) => {
  const k = c01(s.put);
  const g = c01(s.gone);
  // The box drops onto shelf 12 (the robot files it), then slides off the back and is gone.
  const bx = BAY12.x;
  const by = lerp(BAY12.shelf - 58 - 170, BAY12.shelf - 58, k) + 240 * g * g;
  return (
    <>
      <Base name="aisle" />
      <Plaques glow={s.slot} />
      {s.slot > 0 && <div style={{ position: 'absolute', left: 560, top: 280, width: 222, height: 560, borderRadius: 8, border: `6px solid ${alpha(RED, s.slot)}`, boxShadow: `0 0 ${40 * s.slot}px ${alpha(RED, 0.7 * s.slot)}` }} />}
      <Robot kind="empty" x={FILE_X} bounce={s.idle} f={s.faces[0]} />
      {k > 0 && g < 1 && (
        <div style={{ position: 'absolute', left: bx - 72, top: by - 60, width: 144, height: 120, opacity: Math.min(c01(k * 3), 1 - g), transform: `rotate(${-14 * g}deg) scale(${1 - 0.25 * g})` }}>
          <Img src={pic('box')} style={{ position: 'absolute', left: -453 * 0.82 - 0, top: -543 * 0.82, width: IMG.w * 0.82, height: IMG.h * 0.82 }} />
        </div>
      )}
      <MiniScroll a={s.inset} logged={s.logged} fix={s.fixLine} />
    </>
  );
};

const PastView: React.FC<{ s: S<'past'> }> = ({ s }) => {
  const x = lerp(FILE_X, 1220, s.walk);
  return (
    <>
      <Base name="aisle" />
      <Plaques />
      <Robot kind="carry" x={x} bounce={s.walk > 0 && s.walk < 1 ? s.bounce : 0.5} f={s.faces[0]} />
      <MiniScroll a={1} logged={1} fix={1} />
      <Pill x={Math.min(x, 940)} y={HEAD_Y - 50} a={s.belief} tone={AMBER} size={34}>
        12: full ✓
      </Pill>
    </>
  );
};

// ---- the scroll --------------------------------------------------------------------------------

const PAPER_BOX = { x: 262, y: 410, w: 566, line: 54, size: 36 } as const;

const ScrollText: React.FC<{ shown: number; withFix?: boolean; dim?: number; old?: number; fix?: number }> = ({ shown, withFix = false, dim = 0, old = 0, fix = 0 }) => {
  const rows = [...SCROLL_LINES.slice(0, Math.ceil(shown)), ...(withFix ? [FIX_LINE] : [])];
  return (
    <div style={{ position: 'absolute', left: PAPER_BOX.x, top: PAPER_BOX.y, width: PAPER_BOX.w, fontFamily, fontWeight: 800, fontSize: PAPER_BOX.size, color: INK, opacity: 1 - 0.93 * c01(dim) }}>
      {rows.map((r, i) => {
        const isFix = withFix && i === rows.length - 1;
        const a = isFix ? 1 : c01(shown - i);
        const box = i === OLD_LINE ? old : isFix ? fix : 0;
        return (
          <div key={i} style={{ height: PAPER_BOX.line, display: 'flex', alignItems: 'center', paddingLeft: 14, opacity: a, color: isFix ? RED : INK, fontWeight: isFix ? 900 : 800, borderRadius: 8, border: `5px solid ${alpha(isFix ? RED : AMBER, c01(box))}`, background: alpha(isFix ? '#fecaca' : '#fde68a', 0.6 * c01(box)), boxSizing: 'border-box' }}>
            {r}
          </div>
        );
      })}
    </div>
  );
};

const ScrollView: React.FC<{ s: S<'scroll'> }> = ({ s }) => (
  <>
    <Base name="scroll" />
    <RobotFace spec={FACES.scroll} f={s.faces[0]} />
    <ScrollText shown={s.shown} />
    <Pill x={850} y={150} a={s.chat} tone={C.muted} size={34}>
      = your chat
    </Pill>
  </>
);

const BothView: React.FC<{ s: S<'both'> }> = ({ s }) => (
  <>
    <Base name="scroll" />
    <RobotFace spec={FACES.scroll} f={s.faces[0]} />
    <ScrollText shown={SCROLL_LINES.length} withFix old={s.old} fix={s.fix} />
  </>
);

/** The scale: a beam on a post with two pans; `tip` drops the old (left) side. */
const Scale: React.FC<{ a: number; tip: number }> = ({ a, tip }) => {
  const ang = -14 * c01(tip);
  const L = 230;
  const rad = (ang * Math.PI) / 180;
  const lx = -L * Math.cos(rad);
  const ly = -L * Math.sin(rad);
  const rx = L * Math.cos(rad);
  const ry = L * Math.sin(rad);
  const pan = (x: number, y: number, label: string, tone: string) => (
    <g transform={`translate(${x} ${y})`}>
      <path d="M 0 0 L -95 120 M 0 0 L 95 120" stroke="#cbd5e1" strokeWidth="4" />
      <path d="M -120 120 Q 0 175 120 120 Z" fill="#b45309" stroke="#fde68a" strokeWidth="5" />
      <rect x="-135" y="62" width="270" height="58" rx="10" fill={PAPER} stroke={tone} strokeWidth="5" />
      <text x="0" y="101" textAnchor="middle" fontFamily={fontFamily} fontWeight={900} fontSize="29" fill={tone === RED ? RED : INK}>
        {label}
      </text>
    </g>
  );
  return c01(a) > 0 ? (
    <svg viewBox="-380 -60 760 520" style={{ position: 'absolute', left: 160, top: 470, width: 760, height: 520, opacity: c01(a), filter: 'drop-shadow(0 14px 22px rgba(0,0,0,0.5))' }}>
      <rect x="-10" y="0" width="20" height="400" fill="#b45309" />
      <rect x="-90" y="395" width="180" height="26" rx="8" fill="#92400e" />
      <g transform={`rotate(${ang})`}>
        <rect x={-L} y="-9" width={2 * L} height="18" rx="9" fill="#d97706" stroke="#fde68a" strokeWidth="4" />
      </g>
      <circle cx="0" cy="0" r="16" fill="#fde68a" />
      {pan(lx, ly, 'box on 12', AMBER)}
      {pan(rx, ry, '12 is EMPTY', RED)}
    </svg>
  ) : null;
};

const TrustView: React.FC<{ s: S<'trust'> }> = ({ s }) => (
  <>
    <Base name="scroll" />
    <RobotFace spec={FACES.scroll} f={s.faces[0]} />
    <ScrollText shown={SCROLL_LINES.length} withFix old={1} fix={1} dim={s.scale} />
    <Scale a={s.scale} tip={s.tip} />
  </>
);

// ---- the notepad -------------------------------------------------------------------------------

const PAD = { x: 405, y: 600, w: 270, line: 78, size: 46 } as const;

const PadText: React.FC<{ lines: number[]; rub?: number; write?: number }> = ({ lines, rub = 0, write = 0 }) => (
  <div style={{ position: 'absolute', left: PAD.x, top: PAD.y, width: PAD.w, fontFamily, fontWeight: 900, fontSize: PAD.size, color: INK }}>
    {PAD_LINES.map((l, i) => {
      const a = c01(lines[i] ?? 0);
      if (i !== 0) return <div key={i} style={{ height: PAD.line, opacity: a, transform: `translateY(${(1 - a) * 10}px)` }}>{l}</div>;
      const [shelf] = l.split(' ');
      return (
        <div key={i} style={{ height: PAD.line, opacity: a, position: 'relative', whiteSpace: 'nowrap' }}>
          {shelf}{' '}
          <span style={{ opacity: 1 - c01(rub * 1.3) }}>full</span>
          <span style={{ position: 'absolute', left: 92, top: 0, color: RED, opacity: c01(write), clipPath: `inset(0 ${100 - 100 * c01(write)}% 0 0)` }}>empty</span>
        </div>
      );
    })}
  </div>
);

/** The scroll leaving: a long paper strip that flies up and off to the right, spinning. */
const FlyingScroll: React.FC<{ k: number }> = ({ k }) => {
  const v = c01(k);
  if (v >= 1) return null;
  const e = v * v;
  return (
    <div style={{ position: 'absolute', left: 60 + 900 * e, top: 520 - 760 * e, width: 230, height: 560, background: PAPER, borderRadius: 8, boxShadow: '0 16px 30px rgba(0,0,0,0.5)', transform: `rotate(${-8 + 70 * e}deg) scale(${1 - 0.4 * e})`, padding: '18px 16px', boxSizing: 'border-box', overflow: 'hidden' }}>
      {SCROLL_LINES.map((l, i) => (
        <div key={i} style={{ fontFamily, fontWeight: 800, fontSize: 21, lineHeight: 1.75, color: alpha(INK, 0.7), whiteSpace: 'nowrap' }}>
          {l}
        </div>
      ))}
    </div>
  );
};

const NotepadView: React.FC<{ s: S<'notepad'> }> = ({ s }) => (
  <>
    <Base name="notepad" />
    <RobotFace spec={FACES.notepad} f={s.faces[0]} />
    <FlyingScroll k={s.fly} />
    <PadText lines={s.lines} />
    <Pill x={540} y={1000} a={s.just} tone={GREEN} size={36}>
      just the current facts
    </Pill>
  </>
);

/** A pink eraser that scrubs back and forth over the word it rubs out. */
const Eraser: React.FC<{ k: number }> = ({ k }) => {
  const v = c01(k);
  if (v <= 0 || v >= 1) return null;
  const x = PAD.x + 110 + 40 * Math.sin(v * Math.PI * 6);
  return (
    <div style={{ position: 'absolute', left: x, top: PAD.y - 34 - 20 * Math.sin(v * Math.PI), width: 120, height: 64, transform: 'rotate(-18deg)', borderRadius: 10, background: 'linear-gradient(90deg, #f9a8d4 0 62%, #60a5fa 62% 100%)', border: '4px solid #831843', boxShadow: '0 10px 18px rgba(0,0,0,0.45)' }} />
  );
};

const EraseView: React.FC<{ s: S<'erase'> }> = ({ s }) => (
  <>
    <Base name="notepad" />
    <RobotFace spec={FACES.notepad} f={s.faces[0]} />
    <PadText lines={[1, 1, 1]} rub={s.rub} write={s.write} />
    <Eraser k={s.rub} />
    <Pill x={540} y={1000} a={1 - c01(s.rub * 3)} tone={GREEN} size={36}>
      just the current facts
    </Pill>
    <Mark x={790} y={640} size={110} a={s.tick} kind="tick" />
  </>
);

// ---- the chat ----------------------------------------------------------------------------------

const SCREEN = { x0: 252, x1: 828, y0: 479, y1: 820 } as const;

const ChatView: React.FC<{ s: S<'chat'> }> = ({ s }) => {
  const w = c01(s.wipe);
  const jig = 8 * s.shake * Math.sin(s.shake * 40);
  return (
    <>
      <Base name="chat" />
      <div style={{ position: 'absolute', left: SCREEN.x0, top: SCREEN.y0, width: SCREEN.x1 - SCREEN.x0, height: SCREEN.y1 - SCREEN.y0, overflow: 'hidden', fontFamily, background: '#fff' }}>
        <div style={{ height: 40, background: '#e5e7eb', display: 'flex', alignItems: 'center', paddingLeft: 16, fontWeight: 800, fontSize: 20, color: '#475569' }}>Chat</div>
        <div style={{ padding: '10px 14px', transform: `translateX(${jig}px)` }}>
          {OLD_CHAT.map((m, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: m.me ? 'flex-end' : 'flex-start', marginBottom: 7, opacity: c01(s.bubbles[i]), transform: `translateY(${(1 - c01(s.bubbles[i])) * 14}px)` }}>
              <div style={{ maxWidth: '78%', padding: '7px 14px', borderRadius: 16, fontSize: 25, fontWeight: 700, background: m.me ? '#3b82f6' : '#f1f5f9', color: m.me ? '#fff' : INK, border: !m.me && s.shake > 0 ? `3px solid ${alpha(RED, s.shake)}` : '3px solid transparent' }}>{m.text}</div>
            </div>
          ))}
        </div>
        {/* The fresh chat slides in over the old one. */}
        {w > 0 && (
          <div style={{ position: 'absolute', inset: 0, background: '#fff', transform: `translateX(${(1 - w) * 100}%)`, boxShadow: '-12px 0 24px rgba(0,0,0,0.25)' }}>
            <div style={{ height: 40, background: '#dcfce7', display: 'flex', alignItems: 'center', paddingLeft: 16, fontWeight: 900, fontSize: 20, color: '#166534' }}>+ New chat</div>
            <div style={{ position: 'absolute', left: 40, right: 40, top: 92, padding: '20px 18px', borderRadius: 18, border: `5px solid ${c01(s.current) > 0 ? alpha(GREEN, 0.3 + 0.7 * c01(s.current)) : '#cbd5e1'}`, background: '#f8fafc', textAlign: 'center', fontSize: 31, fontWeight: 900, lineHeight: 1.3, color: INK, opacity: c01(s.card), transform: `scale(${0.9 + 0.1 * c01(s.card)})`, boxShadow: `0 0 ${30 * c01(s.current)}px ${alpha(GREEN, 0.5 * c01(s.current))}` }}>
              {FRESH_CARD.map((l) => (
                <div key={l}>{l}</div>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
};

// ---- the close ---------------------------------------------------------------------------------

const TYPED = 'no, I said…';
const CloseView: React.FC<{ s: S<'close'> }> = ({ s }) => {
  const n = Math.round(c01(s.type) * TYPED.length);
  return (
    <>
      <Base name="close" />
      <RobotFace spec={FACES.close} f={s.faces[0]} />
      {s.type > 0 && (
        <div style={{ position: 'absolute', left: 300, top: 860, width: 480, padding: '18px 26px', borderRadius: 26, background: '#3b82f6', color: '#fff', fontFamily, fontWeight: 900, fontSize: 52, boxShadow: '0 14px 28px rgba(0,0,0,0.45)', textAlign: 'center' }}>
          {TYPED.slice(0, n)}
          <span style={{ display: 'inline-block', width: 4, height: '0.9em', marginLeft: 3, verticalAlign: '-0.1em', background: n < TYPED.length ? '#fff' : 'transparent' }} />
        </div>
      )}
      <Mark x={870} y={400} size={150} a={s.ask} kind="q" />
    </>
  );
};

export const FixLoses: React.FC<AnimProps & FixLosesProps> = ({ t, beats, dur, vertical, mode, cues }) => {
  const s = frameState({ mode, cues }, t, beats, dur);
  const scale = vertical ? 1 : 1080 / 1230;
  return (
    <div style={{ position: 'absolute', left: vertical ? 0 : (1920 - IMG.w * scale) / 2, top: vertical ? IMG.top : 0, width: IMG.w, height: IMG.h, transform: `scale(${scale})`, transformOrigin: 'top left', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${s.zoom})`, transformOrigin: '50% 45%' }}>
        {s.view === 'hook' && <HookView s={s} />}
        {s.view === 'scroll' && <ScrollView s={s} />}
        {s.view === 'file' && <FileView s={s} />}
        {s.view === 'past' && <PastView s={s} />}
        {s.view === 'both' && <BothView s={s} />}
        {s.view === 'trust' && <TrustView s={s} />}
        {s.view === 'notepad' && <NotepadView s={s} />}
        {s.view === 'erase' && <EraseView s={s} />}
        {s.view === 'chat' && <ChatView s={s} />}
        {s.view === 'close' && <CloseView s={s} />}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 70, background: `linear-gradient(${C.bg0}, transparent)` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 110, background: `linear-gradient(transparent, ${C.bg0})` }} />
    </div>
  );
};
