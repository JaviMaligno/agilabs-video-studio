// NoteTrue: reel 23 rewritten (2026-11-15), "The note that was true". Each scene is a Codex
// illustration (public/scenes/r23-<scene>.png, 1080 x 1230, robots with blank screens) drawn edge to
// edge under the badge with a slow push-in; the words, the robots' faces and the motion are drawn
// here in the picture's pixels. Same method as reel 20 (Rosetta). State in NoteTrue.state.ts.
import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import type { AnimProps } from './types.ts';
import { frameState, PREF_NOTE, RED_NOTES, WALL_NOTES, type Face, type NoteTrueProps, type NoteTrueState } from './NoteTrue.state.ts';

export { frameState };
export type { NoteTrueProps };

type S<V extends NoteTrueState['view']> = Extract<NoteTrueState, { view: V }>;
const c01 = (x: number) => (Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0);
const GREEN = '#22c55e';
const RED = '#ef4444';
const AMBER = '#f59e0b';
const INK = '#1e1b16';
const CODE = '#9a3412';
const EYE = '#f2fbff';
const IMG = { top: 200, w: 1080, h: 1230 } as const;
const pic = (name: string) => staticFile(`scenes/r23-${name}.png`);
const Base: React.FC<{ name: string }> = ({ name }) => <Img src={pic(name)} style={{ position: 'absolute', inset: 0, width: IMG.w, height: IMG.h }} />;

type FaceSpec = { eyes: { x: number; y: number; w: number; h: number }[]; mouth: { x: number; y: number; w: number }; rot: number; screen: string };
/** Measured on the Codex pictures (image pixels). */
const FACES: Record<string, FaceSpec> = {
  door: { eyes: [{ x: 195, y: 552, w: 30, h: 46 }, { x: 275, y: 552, w: 30, h: 46 }], mouth: { x: 235, y: 598, w: 56 }, rot: -6, screen: '#162040' },
  wall: { eyes: [{ x: 466, y: 720, w: 24, h: 36 }, { x: 528, y: 720, w: 24, h: 36 }], mouth: { x: 497, y: 756, w: 44 }, rot: -3, screen: '#162040' },
  laptop: { eyes: [{ x: 902, y: 566, w: 28, h: 42 }, { x: 974, y: 566, w: 28, h: 42 }], mouth: { x: 938, y: 604, w: 52 }, rot: 0, screen: '#162040' },
  newdoor: { eyes: [{ x: 410, y: 522, w: 26, h: 40 }, { x: 470, y: 522, w: 26, h: 40 }], mouth: { x: 440, y: 560, w: 46 }, rot: 0, screen: '#162040' },
  close: { eyes: [{ x: 492, y: 312, w: 50, h: 74 }, { x: 622, y: 312, w: 50, h: 74 }], mouth: { x: 557, y: 388, w: 100 }, rot: 0, screen: '#162040' },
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

/** Draws the live face on a robot whose screen is blank in the picture (Codex plates r20-<scene>-blank). */
const RobotFace: React.FC<{ spec: FaceSpec; f: Face }> = ({ spec, f }) => {
  const m = spec.mouth;
  const sw = Math.max(3, m.w * 0.13);
  return (
    <>
      <svg
        viewBox={`0 0 ${IMG.w} ${IMG.h}`}
        style={{ position: 'absolute', inset: 0, width: IMG.w, height: IMG.h, overflow: 'visible', filter: 'drop-shadow(0 0 5px rgba(150,220,255,0.75))' }}
      >
        <g>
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
            <ellipse transform={`rotate(${spec.rot} ${m.x} ${m.y})`} cx={m.x} cy={m.y + m.w * 0.05} rx={m.w * 0.13} ry={m.w * 0.17} fill="none" stroke={EYE} strokeWidth={sw} />
          ) : (
            <path d={mouthPath(f.mood, m.w)} transform={`translate(${m.x} ${m.y}) rotate(${spec.rot})`} fill="none" stroke={EYE} strokeWidth={sw} strokeLinecap="round" />
          )}
        </g>
      </svg>
    </>
  );
};

// ---- small pieces ------------------------------------------------------------------------------

/** A pill label in image pixels, centred on (x, y). */
const Pill: React.FC<{ x: number; y: number; a?: number; tone?: string; size?: number; children: React.ReactNode; rot?: number; scale?: number }> = ({
  x,
  y,
  a = 1,
  tone = AMBER,
  size = 40,
  children,
  rot = 0,
  scale = 1,
}) =>
  c01(a) > 0 ? (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${(0.7 + 0.3 * c01(a)) * scale})`,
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

/** Dark text on blank paper in the picture. */
const Paper: React.FC<{ x: number; y: number; w: number; a?: number; size?: number; rot?: number; children: React.ReactNode; align?: 'left' | 'center' }> = ({
  x,
  y,
  w,
  a = 1,
  size = 34,
  rot = 0,
  children,
  align = 'center',
}) =>
  c01(a) > 0 ? (
    <div
      style={{
        position: 'absolute',
        left: x - w / 2,
        top: y,
        width: w,
        transform: `rotate(${rot}deg)`,
        transformOrigin: 'center top',
        fontFamily,
        fontSize: size,
        fontWeight: 800,
        lineHeight: 1.18,
        color: INK,
        textAlign: align,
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
  // Overshoot on the way in, so marks pop.
  const s = v < 1 ? 0.4 + 0.6 * v + 0.3 * Math.sin(Math.PI * v) : 1;
  return (
    <svg viewBox="0 0 100 100" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, opacity: Math.min(1, v * 2), transform: `scale(${s})` }}>
      <circle cx="50" cy="50" r="46" fill={fill} stroke="#fff" strokeWidth="5" />
      {kind === 'tick' && <path d="M27 52 L43 67 L74 34" fill="none" stroke="#fff" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />}
      {kind === 'cross' && <path d="M31 31 L69 69 M69 31 L31 69" stroke="#fff" strokeWidth="11" strokeLinecap="round" />}
      {kind === 'q' && (
        <text x="50" y="69" textAnchor="middle" fontFamily={fontFamily} fontWeight={900} fontSize="56" fill="#fff">
          ?
        </text>
      )}
    </svg>
  );
};

const Code: React.FC<{ children: React.ReactNode; tone?: string }> = ({ children, tone = AMBER }) => <span style={{ color: tone }}>{children}</span>;
const Caret: React.FC<{ on: boolean; color?: string }> = ({ on, color = INK }) => <span style={{ display: 'inline-block', width: 3, height: '0.95em', marginLeft: 2, verticalAlign: '-0.12em', background: on ? color : 'transparent' }} />;

// ---- views (image pixels, 1080 x 1230) ----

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

/** Text written on a sticky note given by its box in the picture. */
const NoteText: React.FC<{ box: readonly [number, number, number, number]; size: number; children: React.ReactNode; color?: string; a?: number; rot?: number }> = ({ box, size, children, color = INK, a = 1, rot = 0 }) => {
  const [x0, x1, y0, y1] = box;
  return c01(a) > 0 ? (
    <div style={{ position: 'absolute', left: x0, top: y0, width: x1 - x0, height: y1 - y0, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 8, boxSizing: 'border-box', fontFamily, fontSize: size, fontWeight: 800, lineHeight: 1.12, color, opacity: c01(a), transform: `rotate(${rot}deg)` }}>
      {children}
    </div>
  ) : null;
};

const DOOR = { x0: 762, x1: 1071, y0: 155, y1: 1125 } as const;
// The green exit sign painted on the wall left of the bricked door (cover A): x0, x1, y0, y1.
const SIGN = [646, 736, 170, 244] as const;
const GREEN_SIGN = '#16a34a';
/** A soft green halo around the painted sign, so the eye lands on it. */
const SignGlow: React.FC<{ a: number }> = ({ a }) => (
  <div style={{ position: 'absolute', left: SIGN[0], top: SIGN[2], width: SIGN[1] - SIGN[0], height: SIGN[3] - SIGN[2], borderRadius: 8, boxShadow: `0 0 ${30 + 30 * c01(a)}px ${alpha(GREEN_SIGN, c01(a))}` }} />
);
/** The same exit sign, drawn: white running figure and arrow on green (no letters). */
const ExitSign: React.FC<{ w: number }> = ({ w }) => (
  <svg viewBox="0 0 120 60" style={{ width: w, height: w / 2, display: 'block', filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.45))' }}>
    <rect x="2" y="2" width="116" height="56" rx="5" fill={GREEN_SIGN} stroke="#e5e7eb" strokeWidth="3" />
    <circle cx="30" cy="15" r="5" fill="#fff" />
    <path d="M28 21 L22 34 L14 36 M26 27 L36 32 M24 34 L30 44 L26 52 M24 34 L16 44 L10 44" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M52 30 L96 30 M82 16 L100 30 L82 44" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const HookView: React.FC<{ s: S<'hook'> }> = ({ s }) => (
  <>
    <Base name="door" />
    <RobotFace spec={FACES.door} f={s.faces[0]} />
    <SignGlow a={0.35 + 0.35 * s.bob} />
    {s.door > 0 && <div style={{ position: 'absolute', left: DOOR.x0, top: DOOR.y0, width: DOOR.x1 - DOOR.x0, height: DOOR.y1 - DOOR.y0, border: `8px solid ${alpha(RED, s.door)}`, borderRadius: 10, boxShadow: `0 0 ${40 * s.door}px ${alpha(RED, 0.8 * s.door)}` }} />}
  </>
);

const MONTHS = ['JULY', 'SEPT'];

const JulyView: React.FC<{ s: S<'july'> }> = ({ s }) => {
  const rows = 18;
  const rowH = (DOOR.y1 - DOOR.y0) / rows;
  const h = Math.round(c01(s.bricks) * rows) * rowH;
  const flip = c01(s.turn);
  const month = flip < 0.5 ? MONTHS[0] : MONTHS[1];
  return (
    <>
      <Base name="door-open" />
      {h > 0 && (
        <div style={{ position: 'absolute', left: DOOR.x0, top: DOOR.y1 - h, width: DOOR.x1 - DOOR.x0, height: h, overflow: 'hidden' }}>
          <Img src={pic('door')} style={{ position: 'absolute', left: -DOOR.x0, top: -(DOOR.y1 - h), width: IMG.w, height: IMG.h }} />
        </div>
      )}
      <RobotFace spec={FACES.door} f={s.faces[0]} />
      {s.stay > 0 && <div style={{ position: 'absolute', left: SIGN[0] - 12, top: SIGN[2] - 12, width: SIGN[1] - SIGN[0] + 24, height: SIGN[3] - SIGN[2] + 24, borderRadius: 14, border: `6px solid ${alpha(AMBER, s.stay)}` }} />}
      {/* Calendar card, top left: July turns to September as things change. */}
      <div style={{ position: 'absolute', left: 60, top: 90, width: 210, height: 230, borderRadius: 18, background: '#fff', boxShadow: '0 12px 30px rgba(0,0,0,0.4)', opacity: c01(s.cal), overflow: 'hidden', fontFamily }}>
        <div style={{ height: 58, background: RED, color: '#fff', fontSize: 30, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>2026</div>
        <div style={{ height: 172, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, color: INK, transform: `scaleY(${Math.abs(1 - 2 * flip) || 0.02})` }}>{month}</div>
      </div>
    </>
  );
};

/** The twelve notes on the wall (image pixels: x0, x1, y0, y1), row by row. */
const WALL: readonly (readonly [number, number, number, number])[] = [
  [312, 473, 133, 266], [495, 657, 131, 266], [678, 844, 129, 266], [868, 1044, 127, 266],
  [314, 474, 292, 425], [496, 658, 291, 425], [680, 846, 291, 426], [869, 1043, 291, 426],
  // The magnifier covers the lower half of the first note of row 3: its text sits in the top half.
  [315, 475, 450, 525], [498, 660, 451, 589], [682, 848, 452, 592], [871, 1044, 453, 595],
];

const NoteOnWall: React.FC<{ i: number; a?: number; red?: number; stamp?: number; age?: number; hi?: number; glass?: number; sand?: number }> = ({ i, a = 1, red = 0, stamp = 0, age = 0, hi = 0, glass = 0, sand = 0 }) => {
  const [x0, x1, y0, y1] = WALL[i];
  const r = c01(red);
  const g = c01(age);
  const h = c01(hi);
  return (
    <>
      {r > 0 && <div style={{ position: 'absolute', left: x0, top: y0, width: x1 - x0, height: y1 - y0, background: alpha(RED, 0.9 * r), borderRadius: 3 }} />}
      {g > 0 && <div style={{ position: 'absolute', left: x0, top: y0, width: x1 - x0, height: y1 - y0, background: `radial-gradient(circle at 30% 70%, ${alpha('#8a5a12', 0.55 * g)}, ${alpha('#b7791f', 0.35 * g)} 60%, ${alpha('#d69e2e', 0.2 * g)})`, borderRadius: 3 }} />}
      {h > 0 && <div style={{ position: 'absolute', left: x0 - 8, top: y0 - 8, width: x1 - x0 + 16, height: y1 - y0 + 16, border: `6px solid ${GREEN}`, borderRadius: 8, boxShadow: `0 0 ${30 * h}px ${alpha(GREEN, 0.8 * h)}`, opacity: h, transform: `scale(${1 + 0.12 * h})` }} />}
      <NoteText box={WALL[i]} size={23} a={a} color={r > 0.5 ? '#fff' : INK}>
        <span style={{ transform: `scale(${1 + 0.12 * h})`, display: 'inline-block' }}>{WALL_NOTES[i]}</span>
      </NoteText>
      {c01(stamp) > 0 && (
        <div style={{ position: 'absolute', left: (x0 + x1) / 2, top: y1 - 26, transform: `translate(-50%, -50%) rotate(-8deg) scale(${1.6 - 0.6 * c01(stamp)})`, opacity: c01(stamp), border: '3px solid #fff', borderRadius: 6, padding: '2px 8px', background: alpha('#7f1d1d', 0.9), color: '#fff', fontFamily, fontSize: 15, fontWeight: 900, whiteSpace: 'nowrap', letterSpacing: 0.5 }}>
          TRUE WHEN WRITTEN
        </div>
      )}
      <Hourglass x={x1 - 18} y={y0 + 26} size={26} a={glass} sand={sand} />
    </>
  );
};

const WallView: React.FC<{ s: S<'wall'> }> = ({ s }) => (
  <>
    <Base name="wall" />
    {WALL.map((_, i) => {
      const k = (RED_NOTES as readonly number[]).indexOf(i);
      return <NoteOnWall key={i} i={i} a={s.notes[i]} red={k >= 0 ? s.red[k] : 0} stamp={k >= 0 ? s.stamp[k] : 0} />;
    })}
    <RobotFace spec={FACES.wall} f={s.faces[0]} />
  </>
);

const PrefView: React.FC<{ s: S<'pref'> }> = ({ s }) => (
  <>
    <Base name="wall" />
    {WALL.map((_, i) => {
      const k = (RED_NOTES as readonly number[]).indexOf(i);
      return <NoteOnWall key={i} i={i} red={k >= 0 ? 1 : 0} stamp={k >= 0 ? 1 : 0} hi={i === PREF_NOTE ? s.hi : 0} />;
    })}
    <RobotFace spec={FACES.wall} f={s.faces[0]} />
    <Pill x={700} y={68} a={s.mind} tone={GREEN} size={30}>
      changes only when <Code tone={GREEN}>I</Code> change my mind
    </Pill>
  </>
);

const RotView: React.FC<{ s: S<'rot'> }> = ({ s }) => (
  <>
    <Base name="wall" />
    {WALL.map((_, i) => {
      const k = (RED_NOTES as readonly number[]).indexOf(i);
      return <NoteOnWall key={i} i={i} red={k >= 0 ? s.was : 0} stamp={k >= 0 ? s.was : 0} hi={i === PREF_NOTE ? s.was : 0} age={k >= 0 ? s.age : 0} glass={k >= 0 ? s.glass : 0} sand={s.sand} />;
    })}
    <RobotFace spec={FACES.wall} f={s.faces[0]} />
    <Pill x={700} y={68} a={s.was} tone={GREEN} size={30}>
      changes only when <Code tone={GREEN}>I</Code> change my mind
    </Pill>
    <Pill x={790} y={960} a={s.q1} size={32}>
      “this is pending”
    </Pill>
    <Pill x={790} y={1045} a={s.q2} size={32}>
      “for now it works like this”
    </Pill>
  </>
);

const PendingView: React.FC<{ s: S<'pending'> }> = ({ s }) => (
  <>
    <Base name="laptop" />
    {/* The published article: title and text lines on the laptop's blank page. */}
    <div style={{ position: 'absolute', left: 360, top: 664, width: 350, opacity: c01(s.lines * 2) }}>
      <div style={{ height: 22, width: '78%', background: '#1e293b', borderRadius: 4, marginBottom: 14 }} />
      {[0.95, 0.9, 0.97, 0.7, 0.92, 0.6].map((w, i) => (
        <div key={i} style={{ height: 10, width: `${w * 100 * c01(s.lines * 6 - i)}%`, background: '#94a3b8', borderRadius: 4, marginBottom: 10 }} />
      ))}
    </div>
    {c01(s.stamp) > 0 && (
      <div style={{ position: 'absolute', left: 535, top: 735, transform: `translate(-50%, -50%) rotate(-10deg) scale(${1.8 - 0.8 * c01(s.stamp)})`, opacity: c01(s.stamp), border: `6px solid ${GREEN}`, borderRadius: 12, padding: '6px 20px', color: GREEN, background: alpha('#ffffff', 0.92), fontFamily, fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>
        PUBLISHED ✓
      </div>
    )}
    <NoteText box={[749, 881, 353, 485]} size={22}>
      article:
      <br />
      pending
    </NoteText>
    <RobotFace spec={FACES.laptop} f={s.faces[0]} />
  </>
);

const MovingView: React.FC<{ s: S<'moving'> }> = ({ s }) => {
  const f = c01(s.fall);
  return (
    <>
      <Base name="moving" />
      <div style={{ position: 'absolute', left: 70, top: 110, width: 230, height: 180, transformOrigin: '50% 0%', transform: `translateY(${f * f * 950}px) rotate(${6 * Math.sin(s.shake * 12) * s.shake + 70 * f}deg)`, background: '#fde68a', boxShadow: '0 10px 20px rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily, fontSize: 30, fontWeight: 800, color: INK, padding: 10, boxSizing: 'border-box', opacity: 1 - c01((f - 0.85) / 0.15) }}>
        team room:
        <br />
        2nd floor
      </div>
    </>
  );
};

const FixView: React.FC<{ s: S<'fix'> }> = ({ s }) => {
  const k = c01(s.fly);
  // From the bricked door (left) to the new door (right), in an arc.
  const x = 215 + (650 - 215) * k;
  const y = 330 - 120 * Math.sin(Math.PI * k);
  return (
    <>
      <Base name="newdoor" />
      <RobotFace spec={FACES.newdoor} f={s.faces[0]} />
      <NoteText box={[244, 344, 385, 492]} size={20}>
        today?
      </NoteText>
      <div style={{ position: 'absolute', left: x - 95, top: y - 48, transform: `rotate(${-6 + 12 * k}deg)` }}>
        <ExitSign w={190} />
      </div>
      <Mark x={735} y={262} size={90} a={s.tick} kind="tick" />
      {c01(s.card) > 0 && (
        <div style={{ position: 'absolute', left: 90, top: 1000, width: 900, padding: '16px 26px', boxSizing: 'border-box', borderRadius: 22, background: alpha('#0b1020', 0.9), border: `4px solid ${AMBER}`, color: C.text, fontFamily, fontSize: 38, fontWeight: 800, textAlign: 'center', lineHeight: 1.2, opacity: c01(s.card), transform: `scale(${0.9 + 0.1 * c01(s.card)})` }}>
          “What did we write down that stopped being <span style={{ color: AMBER }}>true today</span>?”
        </div>
      )}
    </>
  );
};

const CloseView: React.FC<{ s: S<'close'> }> = ({ s }) => (
  <>
    <Base name="close" />
    <RobotFace spec={FACES.close} f={s.faces[0]} />
    <NoteText box={[366, 714, 603, 852]} size={40} a={s.note}>
      you: new job
      <br />
      next month
    </NoteText>
    <Hourglass x={690} y={640} size={40} a={s.note} sand={s.sand} />
    <Pill x={557} y={96} a={s.label} size={32} tone={C.muted}>
      Claude Code · project notes
    </Pill>
    <Pill x={557} y={1010} a={s.ask} size={40}>
      only true <Code>for now</Code>?
    </Pill>
  </>
);

export const NoteTrue: React.FC<AnimProps & NoteTrueProps> = ({ t, beats, dur, vertical, mode, cues }) => {
  const s = frameState({ mode, cues }, t, beats, dur);
  const scale = vertical ? 1 : 1080 / 1230;
  return (
    <div style={{ position: 'absolute', left: vertical ? 0 : (1920 - IMG.w * scale) / 2, top: vertical ? IMG.top : 0, width: IMG.w, height: IMG.h, transform: `scale(${scale})`, transformOrigin: 'top left', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${s.zoom})`, transformOrigin: '50% 45%' }}>
        {s.view === 'hook' && <HookView s={s} />}
        {s.view === 'july' && <JulyView s={s} />}
        {s.view === 'wall' && <WallView s={s} />}
        {s.view === 'pref' && <PrefView s={s} />}
        {s.view === 'rot' && <RotView s={s} />}
        {s.view === 'pending' && <PendingView s={s} />}
        {s.view === 'moving' && <MovingView s={s} />}
        {s.view === 'fix' && <FixView s={s} />}
        {s.view === 'close' && <CloseView s={s} />}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 70, background: `linear-gradient(${C.bg0}, transparent)` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 110, background: `linear-gradient(transparent, ${C.bg0})` }} />
    </div>
  );
};
