// LostBut: reel 25 rewritten (2026-11-16), "The lost 'but'". Each scene is a Codex illustration
// (public/scenes/r25-<scene>.png, 1080 x 1230, robots with blank screens) drawn edge to edge under the
// badge with a slow push-in; the words, the robot's face and the motion are drawn here in the
// picture's pixels. Same method as reels 20 and 23. State in LostBut.state.ts.
import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import type { AnimProps } from './types.ts';
import { EXCUSE, NOTE_AFTER, NOTE_BEFORE, NOTE_BUT, STRAIGHT, frameState, type Face, type LostButProps, type LostButState, type Msg } from './LostBut.state.ts';

export { frameState };
export type { LostButProps };

type S<V extends LostButState['view']> = Extract<LostButState, { view: V }>;
const c01 = (x: number) => (Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const GREEN = '#22c55e';
const RED = '#dc2626';
const AMBER = '#f59e0b';
const INK = '#1e1b16';
const EYE = '#f2fbff';
const PAPER = '#fbf3df';
const IMG = { top: 200, w: 1080, h: 1230 } as const;
const pic = (name: string) => staticFile(`scenes/r25-${name}.png`);
const Base: React.FC<{ name: string }> = ({ name }) => <Img src={pic(name)} style={{ position: 'absolute', inset: 0, width: IMG.w, height: IMG.h }} />;

type FaceSpec = { eyes: { x: number; y: number; w: number; h: number }[]; mouth: { x: number; y: number; w: number }; rot: number };
/** Measured on the Codex pictures (image pixels; the cut-outs in their own 1080 x 1230 frame). */
const FACES: Record<string, FaceSpec> = {
  note: { eyes: [{ x: 322, y: 470, w: 32, h: 50 }, { x: 406, y: 470, w: 32, h: 50 }], mouth: { x: 364, y: 525, w: 58 }, rot: 0 },
  plan: { eyes: [{ x: 490, y: 368, w: 32, h: 50 }, { x: 580, y: 368, w: 32, h: 50 }], mouth: { x: 535, y: 420, w: 58 }, rot: 0 },
  close: { eyes: [{ x: 440, y: 560, w: 64, h: 96 }, { x: 636, y: 560, w: 64, h: 96 }], mouth: { x: 538, y: 672, w: 128 }, rot: 0 },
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

/** Measured on the Codex pictures. */
const NOTE = { x0: 589, x1: 833, y0: 385, y1: 639 } as const;
const BIN = { x: 742, y: 860 } as const;
const MONITOR = { x0: 209, x1: 870, y0: 475, y1: 810 } as const;
const FOLDER_A = { x0: 62, x1: 507, y0: 1012, y1: 1166 } as const;
const FOLDER_B = { x0: 567, x1: 1010, y0: 1013, y1: 1164 } as const;
const CARD = { x0: 222, x1: 854, y0: 576, y1: 974 } as const;

/** The yellow sticky note in the robot's hand, its 'but' lit; `bin` peels the 'but' off into the bin. */
const NoteView: React.FC<{ s: S<'hook'> }> = ({ s }) => {
  const k = c01(s.bin);
  // The 'but' chip: from its place on the note, in an arc down into the bin, shrinking and spinning.
  const sx = (NOTE.x0 + NOTE.x1) / 2;
  const sy = NOTE.y0 + 92;
  const x = lerp(sx, BIN.x, k);
  const y = lerp(sy, BIN.y, k) - 140 * Math.sin(Math.PI * k);
  return (
    <>
      <Base name="note" />
      <RobotFace spec={FACES.note} f={s.faces[0]} />
      <div style={{ position: 'absolute', left: NOTE.x0, top: NOTE.y0, width: NOTE.x1 - NOTE.x0, height: NOTE.y1 - NOTE.y0 - 40, padding: '0 14px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily, fontWeight: 900, fontSize: 24, lineHeight: 1.25, color: INK, textAlign: 'center' }}>
        <div>The slides use</div>
        <div>A’s numbers,</div>
        <div style={{ height: 58 }} />
        <div>I’ll take them</div>
        <div>from the dashboard.</div>
      </div>
      {k < 1 && (
        <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${300 * k}deg) scale(${1 - 0.55 * k})`, padding: '2px 14px', borderRadius: 8, background: k > 0 ? '#fde047' : 'transparent', boxShadow: k > 0 ? '0 8px 16px rgba(0,0,0,0.35)' : `0 0 ${24 * s.glow}px ${alpha(RED, 0.7 * s.glow)}`, fontFamily, fontWeight: 900, fontSize: 48, color: RED }}>
          {NOTE_BUT}
        </div>
      )}
    </>
  );
};

/** A label written on a desk folder. */
const FolderLabel: React.FC<{ box: { x0: number; x1: number; y0: number; y1: number }; a: number; letter: string; text: string; sub?: string }> = ({ box, a, letter, text, sub }) =>
  c01(a) > 0 ? (
    <div style={{ position: 'absolute', left: box.x0, top: box.y0 + 20, width: box.x1 - box.x0, height: box.y1 - box.y0 - 30, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontFamily, color: '#fff', opacity: c01(a), transform: `scale(${0.85 + 0.15 * c01(a)})` }}>
      <span style={{ fontSize: 64, fontWeight: 900 }}>{letter}</span>
      <span style={{ fontSize: 30, fontWeight: 800, lineHeight: 1.1 }}>
        {text}
        {sub && <div style={{ fontSize: 26, opacity: 0.9 }}>{sub}</div>}
      </span>
    </div>
  ) : null;

const ASK: Msg = { me: true, text: 'Plan my Monday, please.' };

/** The note typed into the chat, the 'but' lit as it is said. */
const TypedNote: React.FC<{ typed: number; but: number }> = ({ typed, but }) => {
  const full = NOTE_BEFORE + NOTE_BUT + NOTE_AFTER;
  const n = Math.round(c01(typed) * full.length);
  const pre = full.slice(0, Math.min(n, NOTE_BEFORE.length));
  const mid = n > NOTE_BEFORE.length ? NOTE_BUT.slice(0, n - NOTE_BEFORE.length) : '';
  const post = n > NOTE_BEFORE.length + NOTE_BUT.length ? full.slice(NOTE_BEFORE.length + NOTE_BUT.length, n) : '';
  const b = c01(but);
  return (
    <>
      Note: {pre}
      <span style={{ background: alpha('#fde047', b), color: b > 0.3 ? RED : '#fff', borderRadius: 6, padding: '0 4px', boxShadow: b > 0 ? `0 0 ${18 * b}px ${alpha('#fde047', b)}` : undefined }}>{mid}</span>
      {post}
    </>
  );
};

const MondayView: React.FC<{ s: S<'monday'> }> = ({ s }) => (
  <>
    <Base name="desk" />
    <Chat box={MONITOR} size={30} items={[{ m: ASK, a: s.ask }]} />
    <FolderLabel box={FOLDER_A} a={s.a} letter="A" text="sales numbers" sub="3 hours" />
    <FolderLabel box={FOLDER_B} a={s.b} letter="B" text="slides" />
  </>
);

const NoteChatView: React.FC<{ s: S<'note'> }> = ({ s }) => (
  <>
    <Base name="desk" />
    <div style={{ position: 'absolute', left: MONITOR.x0, top: MONITOR.y0, width: MONITOR.x1 - MONITOR.x0, height: MONITOR.y1 - MONITOR.y0, overflow: 'hidden', background: '#fff', fontFamily, display: 'flex', flexDirection: 'column' }}>
      <div style={{ flex: '0 0 auto', height: 51, background: '#e5e7eb', display: 'flex', alignItems: 'center', paddingLeft: 14, fontWeight: 900, fontSize: 26, color: '#475569' }}>Chat</div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: '6px 12px 12px', gap: 10 }}>
        <div style={{ alignSelf: 'flex-end', padding: '9px 18px', borderRadius: 24, fontSize: 30, fontWeight: 800, background: '#3b82f6', color: '#fff' }}>{ASK.text}</div>
        {s.typed > 0 && (
          <div style={{ alignSelf: 'flex-end', maxWidth: '88%', padding: '9px 18px', borderRadius: 24, fontSize: 30, fontWeight: 800, lineHeight: 1.25, background: '#3b82f6', color: '#fff' }}>
            <TypedNote typed={s.typed} but={s.but} />
          </div>
        )}
      </div>
    </div>
    <FolderLabel box={FOLDER_A} a={1} letter="A" text="sales numbers" sub="3 hours" />
    <FolderLabel box={FOLDER_B} a={1} letter="B" text="slides" />
  </>
);

/** A small hourglass; `sand` (seconds) turns it slowly. */
const Hourglass: React.FC<{ x: number; y: number; size: number; a?: number; sand?: number }> = ({ x, y, size, a = 1, sand = 0 }) =>
  c01(a) > 0 ? (
    <svg viewBox="0 0 40 56" style={{ position: 'absolute', left: x - size / 2, top: y - (size * 1.4) / 2, width: size, height: size * 1.4, opacity: c01(a), transform: `rotate(${8 * Math.sin(sand * 2)}deg)` }}>
      <rect x="4" y="2" width="32" height="5" rx="2" fill="#7c4a1e" />
      <rect x="4" y="49" width="32" height="5" rx="2" fill="#7c4a1e" />
      <path d="M8 7 L32 7 L22 28 L32 49 L8 49 L18 28 Z" fill="#e0f2fe" stroke="#7c4a1e" strokeWidth="2.5" />
      <path d={`M${12 + 4 * ((sand * 0.2) % 1)} 12 L${28 - 4 * ((sand * 0.2) % 1)} 12 L20 26 Z`} fill="#f59e0b" />
      <path d="M12 48 L28 48 L20 38 Z" fill="#f59e0b" />
      <rect x="19" y="26" width="2" height="12" fill="#f59e0b" />
    </svg>
  ) : null;

/** The plan on the robot's card: A then B with a red arrow, and the 'but' repeated under it. */
const PlanCard: React.FC<{ rows: number[]; arrow: number; excuse: number; hi?: number; wait?: number; sand?: number }> = ({ rows, arrow, excuse, hi = 0, wait = 0, sand = 0 }) => {
  const w = c01(wait);
  const ar = c01(arrow);
  return (
    <div style={{ position: 'absolute', left: CARD.x0, top: CARD.y0, width: CARD.x1 - CARD.x0, height: CARD.y1 - CARD.y0, fontFamily, color: INK }}>
      <div style={{ position: 'absolute', left: 36, top: 26, fontSize: 30, fontWeight: 900, color: '#64748b' }}>Monday plan</div>
      <div style={{ position: 'absolute', left: 36, top: 82, fontSize: 44, fontWeight: 900, opacity: c01(rows[0]) }}>1. A · sales numbers</div>
      <div style={{ position: 'absolute', left: 36, top: 212 + 44 * w, fontSize: 44, fontWeight: 900, opacity: c01(rows[1]), whiteSpace: 'nowrap' }}>
        2. B · slides
        {w > 0 && <span style={{ marginLeft: 16, fontSize: 32, color: RED, opacity: w }}>waits 3 h</span>}
      </div>
      {ar > 0 && (
        <svg viewBox="0 0 60 120" style={{ position: 'absolute', left: 50, top: 132, width: 40, height: 80 + 44 * w, overflow: 'visible' }} preserveAspectRatio="none">
          <path d={`M 30 0 L 30 ${100 * ar}`} stroke={RED} strokeWidth="9" strokeLinecap="round" />
          {ar > 0.8 && <path d="M 12 84 L 30 108 L 48 84" fill="none" stroke={RED} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />}
        </svg>
      )}
      <div style={{ position: 'absolute', left: 110, top: 150, fontSize: 30, fontWeight: 900, color: RED, opacity: ar }}>B depends on A</div>
      <div style={{ position: 'absolute', left: 36, right: 30, top: 290 + 30 * w, fontSize: 31, fontWeight: 800, color: '#334155', opacity: c01(excuse), padding: '4px 10px', borderRadius: 8, background: alpha('#fde68a', 0.9 * c01(hi)), boxShadow: hi > 0 ? `0 0 0 ${4 * c01(hi)}px ${alpha(AMBER, c01(hi))}` : undefined }}>
        …{EXCUSE}
      </div>
      {w > 0 && <Hourglass x={575} y={250 + 22 * w} size={46} a={w} sand={sand} />}
    </div>
  );
};

const AnswerView: React.FC<{ s: S<'answer'> }> = ({ s }) => (
  <>
    <Base name="plan" />
    <RobotFace spec={FACES.plan} f={s.faces[0]} />
    <PlanCard rows={s.rows} arrow={s.arrow} excuse={s.excuse} />
  </>
);

const WaitsView: React.FC<{ s: S<'waits'> }> = ({ s }) => (
  <>
    <Base name="plan" />
    <RobotFace spec={FACES.plan} f={s.faces[0]} />
    <PlanCard rows={[1, 1]} arrow={1} excuse={1} hi={s.hi} wait={s.wait} sand={s.sand} />
  </>
);

const TruthView: React.FC<{ s: S<'truth'> }> = ({ s }) => {
  const n = Math.round(c01(s.typed) * STRAIGHT.length);
  const ok = c01(s.ok);
  return (
    <>
      <Base name="desk" />
      <div style={{ position: 'absolute', left: MONITOR.x0, top: MONITOR.y0, width: MONITOR.x1 - MONITOR.x0, height: MONITOR.y1 - MONITOR.y0, overflow: 'hidden', background: '#fff', fontFamily, display: 'flex', flexDirection: 'column' }}>
        <div style={{ flex: '0 0 auto', height: 51, background: '#dcfce7', display: 'flex', alignItems: 'center', paddingLeft: 14, fontWeight: 900, fontSize: 26, color: '#166534' }}>+ New note</div>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <div style={{ maxWidth: '92%', padding: '16px 24px', borderRadius: 24, fontSize: 38, fontWeight: 900, lineHeight: 1.25, background: '#3b82f6', color: '#fff', boxShadow: ok > 0 ? `0 0 0 ${6 * ok}px ${alpha(GREEN, ok)}, 0 0 ${30 * ok}px ${alpha(GREEN, 0.7 * ok)}` : undefined }}>
            {STRAIGHT.slice(0, n)}
            {n < STRAIGHT.length && <span style={{ display: 'inline-block', width: 4, height: '0.9em', marginLeft: 2, verticalAlign: '-0.1em', background: '#fff' }} />}
          </div>
        </div>
      </div>
      <FolderLabel box={FOLDER_A} a={1} letter="A" text="sales numbers" sub="3 hours" />
      <FolderLabel box={FOLDER_B} a={1} letter="B" text="slides" />
    </>
  );
};

const NothingView: React.FC<{ s: S<'nothing'> }> = ({ s }) => (
  <>
    <Base name="plan" />
    <RobotFace spec={FACES.plan} f={s.faces[0]} />
    <div style={{ position: 'absolute', left: CARD.x0, top: CARD.y0, width: CARD.x1 - CARD.x0, height: CARD.y1 - CARD.y0, fontFamily, color: INK, opacity: c01(s.rows) }}>
      <div style={{ position: 'absolute', left: 36, top: 26, fontSize: 30, fontWeight: 900, color: '#64748b' }}>Monday plan</div>
      <div style={{ position: 'absolute', left: 36, right: 36, top: 100, display: 'flex', gap: 24 }}>
        {[
          ['A', 'sales numbers'],
          ['B', 'slides'],
        ].map(([l, t]) => (
          <div key={l} style={{ flex: 1, padding: '22px 16px', borderRadius: 18, border: `5px solid ${alpha(GREEN, 0.5 + 0.5 * c01(s.tick))}`, background: '#f0fdf4', textAlign: 'center' }}>
            <div style={{ fontSize: 64, fontWeight: 900 }}>{l}</div>
            <div style={{ fontSize: 30, fontWeight: 800 }}>{t}</div>
            <div style={{ fontSize: 26, fontWeight: 700, color: '#64748b', marginTop: 6 }}>9:00</div>
          </div>
        ))}
      </div>
    </div>
    <Mark x={CARD.x1 - 20} y={CARD.y0 + 20} size={120} a={s.tick} kind="tick" />
  </>
);

const CloseView: React.FC<{ s: S<'close'> }> = ({ s }) => (
  <>
    <Base name="close" />
    <RobotFace spec={FACES.close} f={s.faces[0]} />
    {['but', 'except', 'unless'].map((w, i) => (
      <Pill key={w} x={[230, 540, 850][i]} y={i === 1 ? 240 : 290} a={s.words[i]} tone={AMBER} size={44}>
        {w}
      </Pill>
    ))}
  </>
);

export const LostBut: React.FC<AnimProps & LostButProps> = ({ t, beats, dur, vertical, mode, cues }) => {
  const s = frameState({ mode, cues }, t, beats, dur);
  const scale = vertical ? 1 : 1080 / 1230;
  return (
    <div style={{ position: 'absolute', left: vertical ? 0 : (1920 - IMG.w * scale) / 2, top: vertical ? IMG.top : 0, width: IMG.w, height: IMG.h, transform: `scale(${scale})`, transformOrigin: 'top left', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${s.zoom})`, transformOrigin: '50% 45%' }}>
        {s.view === 'hook' && <NoteView s={s} />}
        {s.view === 'monday' && <MondayView s={s} />}
        {s.view === 'note' && <NoteChatView s={s} />}
        {s.view === 'answer' && <AnswerView s={s} />}
        {s.view === 'waits' && <WaitsView s={s} />}
        {s.view === 'truth' && <TruthView s={s} />}
        {s.view === 'nothing' && <NothingView s={s} />}
        {s.view === 'close' && <CloseView s={s} />}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 70, background: `linear-gradient(${C.bg0}, transparent)` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 110, background: `linear-gradient(transparent, ${C.bg0})` }} />
    </div>
  );
};
