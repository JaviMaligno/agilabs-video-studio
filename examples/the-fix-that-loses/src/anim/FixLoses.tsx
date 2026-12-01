// FixLoses: reel 24 rewritten (2026-11-16), "The fix that loses". Each scene is a Codex illustration
// (public/scenes/r24-<scene>.png, 1080 x 1230, robots with blank screens) drawn edge to edge under the
// badge with a slow push-in; the words, the robot's face and the motion are drawn here in the
// picture's pixels. Same method as reels 20 and 23. State in FixLoses.state.ts.
import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import type { AnimProps } from './types.ts';
import { CHAT, FIX_MSG, HOOK_MSGS, OLD_MSG, RESTATE, RIGHT, WRONG_MSG, frameState, type Face, type FixLosesProps, type FixLosesState, type Msg } from './FixLoses.state.ts';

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
  fail: { eyes: [{ x: 800, y: 515, w: 26, h: 40 }, { x: 880, y: 515, w: 26, h: 40 }], mouth: { x: 840, y: 560, w: 48 }, rot: 0 },
  list: { eyes: [{ x: 495, y: 250, w: 32, h: 48 }, { x: 583, y: 250, w: 32, h: 48 }], mouth: { x: 539, y: 300, w: 56 }, rot: 0 },
  close: { eyes: [{ x: 460, y: 470, w: 52, h: 78 }, { x: 618, y: 470, w: 52, h: 78 }], mouth: { x: 539, y: 560, w: 104 }, rot: 0 },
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

// ---- the chat on a laptop screen -----------------------------------------------------------------

type Shown = { m: Msg; a: number; ring?: string; ringA?: number; typed?: number };

/** A chat app on a blank laptop screen: newest at the bottom, older messages scroll off the top. */
const Chat: React.FC<{ box: { x0: number; x1: number; y0: number; y1: number }; items: Shown[]; size: number; header?: string; headerTone?: 'plain' | 'new' }> = ({ box, items, size, header = 'Chat', headerTone = 'plain' }) => (
  <div style={{ position: 'absolute', left: box.x0, top: box.y0, width: box.x1 - box.x0, height: box.y1 - box.y0, overflow: 'hidden', background: '#fff', fontFamily, display: 'flex', flexDirection: 'column' }}>
    <div style={{ flex: '0 0 auto', height: size * 1.7, background: headerTone === 'new' ? '#dcfce7' : '#e5e7eb', display: 'flex', alignItems: 'center', paddingLeft: 14, fontWeight: 900, fontSize: size * 0.85, color: headerTone === 'new' ? '#166534' : '#475569' }}>{header}</div>
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: '6px 12px 10px', overflow: 'hidden' }}>
      {items
        .filter((x) => c01(x.a) > 0)
        .map((x, i) => {
          const a = c01(x.a);
          const text = x.typed === undefined ? x.m.text : x.m.text.slice(0, Math.round(c01(x.typed) * x.m.text.length));
          const r = c01(x.ringA ?? 0);
          return (
            <div key={i} style={{ display: 'flex', justifyContent: x.m.me ? 'flex-end' : 'flex-start', marginTop: size * 0.32, opacity: a, transform: `translateY(${(1 - a) * 12}px)`, flex: '0 0 auto' }}>
              <div style={{ maxWidth: '84%', padding: `${size * 0.3}px ${size * 0.6}px`, borderRadius: size * 0.8, fontSize: size, fontWeight: 800, lineHeight: 1.2, background: x.m.me ? '#3b82f6' : '#f1f5f9', color: x.m.me ? '#fff' : INK, boxShadow: r > 0 ? `0 0 0 ${4 + 2 * r}px ${alpha(x.ring ?? GREEN, r)}, 0 0 ${24 * r}px ${alpha(x.ring ?? GREEN, 0.8 * r)}` : undefined }}>
                {text}
                {x.typed !== undefined && c01(x.typed) < 1 && <span style={{ display: 'inline-block', width: 3, height: '0.9em', marginLeft: 2, verticalAlign: '-0.1em', background: '#fff' }} />}
              </div>
            </div>
          );
        })}
    </div>
  </div>
);

/** The laptop screen and the robot's card in r24-fail; the screen in r24-chat. */
const FAIL_SCREEN = { x0: 157, x1: 639, y0: 610, y1: 915 } as const;
const CARD = { x0: 746, x1: 948, y0: 688, y1: 835 } as const;
const CHAT_SCREEN = { x0: 252, x1: 828, y0: 479, y1: 820 } as const;

/** The proud robot's booking card: "Table for 4 ✓", flashing red when the wrong booking lands. */
const Card: React.FC<{ wrong?: number }> = ({ wrong = 0 }) => {
  const w = c01(wrong);
  return (
    <div style={{ position: 'absolute', left: CARD.x0, top: CARD.y0, width: CARD.x1 - CARD.x0, height: CARD.y1 - CARD.y0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily, fontWeight: 900, fontSize: 38, lineHeight: 1.1, color: INK, borderRadius: 6, boxShadow: w > 0 ? `0 0 0 ${6 * w}px ${alpha(RED, w)}, 0 0 ${40 * w}px ${alpha(RED, 0.8 * w)}` : undefined, transform: `scale(${1 + 0.08 * w})` }}>
      <div>Table</div>
      <div>
        for <span style={{ color: w > 0.3 ? RED : INK }}>4</span> <span style={{ color: '#16a34a' }}>✓</span>
      </div>
    </div>
  );
};

const HookView: React.FC<{ s: S<'hook'> }> = ({ s }) => (
  <>
    <Base name="fail" />
    <Chat box={FAIL_SCREEN} size={25} items={CHAT.slice(0, HOOK_MSGS).map((m, i) => ({ m, a: s.msgs[i], ring: GREEN, ringA: i === FIX_MSG ? s.fixGlow : 0 }))} />
    <Card />
    <RobotFace spec={FACES.fail} f={s.faces[0]} />
  </>
);

const BooksView: React.FC<{ s: S<'books'> }> = ({ s }) => (
  <>
    <Base name="fail" />
    <Chat
      box={FAIL_SCREEN}
      size={25}
      items={CHAT.map((m, i) => ({ m, a: i < HOOK_MSGS ? 1 : s.more[i - HOOK_MSGS], ring: i === WRONG_MSG ? RED : GREEN, ringA: i === WRONG_MSG ? s.wrong : i === FIX_MSG ? 1 - c01(s.more[0] * 2) : 0 }))}
    />
    <Card wrong={s.wrong} />
    <RobotFace spec={FACES.fail} f={s.faces[0]} />
  </>
);

// ---- the whole chat as one list ----------------------------------------------------------------

const LIST = { x: 250, y: 455, w: 600, line: 58, size: 30 } as const;

const ListText: React.FC<{ a: number; fix: number; old?: number; win?: number }> = ({ a, fix, old = 0, win = 0 }) => (
  <div style={{ position: 'absolute', left: LIST.x, top: LIST.y, width: LIST.w, fontFamily, fontWeight: 800, fontSize: LIST.size, color: INK }}>
    {CHAT.map((m, i) => {
      const k = c01(a * 1.6 - i * 0.07);
      const isFix = i === FIX_MSG;
      const isOld = i === OLD_MSG;
      const hi = isFix ? c01(fix) : isOld ? c01(old) : 0;
      const tone = isFix ? GREEN : AMBER;
      const sc = isOld ? 1 + 0.12 * c01(win) : isFix ? 1 - 0.1 * c01(win) : 1;
      const op = isFix ? 1 - 0.45 * c01(win) : 1;
      return (
        <div key={i} style={{ height: LIST.line, display: 'flex', alignItems: 'center', paddingLeft: 12, whiteSpace: 'nowrap', opacity: k * op, borderRadius: 8, border: `5px solid ${alpha(tone, hi)}`, background: alpha(isFix ? '#bbf7d0' : '#fde68a', 0.65 * hi), boxSizing: 'border-box', transform: `scale(${sc})`, transformOrigin: 'left center', color: m.me ? '#1d4ed8' : INK }}>
          <span style={{ opacity: 0.55, marginRight: 8 }}>{m.me ? 'You:' : 'AI:'}</span>
          {m.text}
        </div>
      );
    })}
  </div>
);

const ThereView: React.FC<{ s: S<'there'> }> = ({ s }) => (
  <>
    <Base name="list" />
    <RobotFace spec={FACES.list} f={s.faces[0]} />
    <ListText a={s.list} fix={s.fix} />
  </>
);

const FourView: React.FC<{ s: S<'four'> }> = ({ s }) => (
  <>
    <Base name="list" />
    <RobotFace spec={FACES.list} f={s.faces[0]} />
    <ListText a={1} fix={1} old={s.old} win={s.win} />
  </>
);

// ---- back at the laptop ------------------------------------------------------------------------

const RESTATED: Msg = { me: true, text: RESTATE };
const ANSWER: Msg = { me: false, text: RIGHT };

const RestateView: React.FC<{ s: S<'restate'> }> = ({ s }) => (
  <>
    <Base name="chat" />
    <Chat
      box={CHAT_SCREEN}
      size={28}
      items={[
        ...CHAT.map((m) => ({ m, a: 1 })),
        { m: RESTATED, a: c01(s.typed * 8), typed: s.typed, ring: GREEN, ringA: s.sent },
        { m: ANSWER, a: s.right, ring: GREEN, ringA: s.right },
      ]}
    />
  </>
);

const FreshView: React.FC<{ s: S<'fresh'> }> = ({ s }) => {
  const w = c01(s.wipe);
  return (
    <>
      <Base name="chat" />
      <Chat box={CHAT_SCREEN} size={28} items={[...CHAT.map((m) => ({ m, a: 1 })), { m: RESTATED, a: 1 }, { m: ANSWER, a: 1 }]} />
      {w > 0 && (
        <div style={{ position: 'absolute', left: CHAT_SCREEN.x0, top: CHAT_SCREEN.y0, width: CHAT_SCREEN.x1 - CHAT_SCREEN.x0, height: CHAT_SCREEN.y1 - CHAT_SCREEN.y0, overflow: 'hidden' }}>
          <div style={{ position: 'absolute', inset: 0, transform: `translateX(${(1 - w) * 100}%)`, boxShadow: '-12px 0 24px rgba(0,0,0,0.25)' }}>
            <Chat box={{ x0: 0, x1: CHAT_SCREEN.x1 - CHAT_SCREEN.x0, y0: 0, y1: CHAT_SCREEN.y1 - CHAT_SCREEN.y0 }} size={30} header="+ New chat" headerTone="new" items={[{ m: RESTATED, a: s.card }, { m: ANSWER, a: s.right, ring: GREEN, ringA: s.right }]} />
          </div>
        </div>
      )}
    </>
  );
};

// ---- the close ---------------------------------------------------------------------------------

const CloseView: React.FC<{ s: S<'close'> }> = ({ s }) => (
  <>
    <Base name="close" />
    <RobotFace spec={FACES.close} f={s.faces[0]} />
    <Mark x={880} y={330} size={150} a={s.ask} kind="q" />
  </>
);

export const FixLoses: React.FC<AnimProps & FixLosesProps> = ({ t, beats, dur, vertical, mode, cues }) => {
  const s = frameState({ mode, cues }, t, beats, dur);
  const scale = vertical ? 1 : 1080 / 1230;
  return (
    <div style={{ position: 'absolute', left: vertical ? 0 : (1920 - IMG.w * scale) / 2, top: vertical ? IMG.top : 0, width: IMG.w, height: IMG.h, transform: `scale(${scale})`, transformOrigin: 'top left', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${s.zoom})`, transformOrigin: '50% 45%' }}>
        {s.view === 'hook' && <HookView s={s} />}
        {s.view === 'books' && <BooksView s={s} />}
        {s.view === 'there' && <ThereView s={s} />}
        {s.view === 'four' && <FourView s={s} />}
        {s.view === 'restate' && <RestateView s={s} />}
        {s.view === 'fresh' && <FreshView s={s} />}
        {s.view === 'close' && <CloseView s={s} />}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 70, background: `linear-gradient(${C.bg0}, transparent)` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 110, background: `linear-gradient(transparent, ${C.bg0})` }} />
    </div>
  );
};
