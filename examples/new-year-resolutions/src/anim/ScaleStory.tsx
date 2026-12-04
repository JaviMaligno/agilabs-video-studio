// ScaleStory: reel 28 (2026-11-16), "Nobody re-checks good news". Classic animation drawn in code:
// a bathroom, a scale whose reading you believe or re-check, a chat that tells you what you hoped for,
// and the question that would prove you wrong. The author appears as his avatar cut-outs.
// 1080 x 1230 under the badge. State in ScaleStory.state.ts.
import React from 'react';
import { Img, staticFile } from 'remotion';
import { C } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import type { AnimProps } from './types.ts';
import { PROBLEMS, frameState, type ScaleStoryProps, type ScaleStoryState } from './ScaleStory.state.ts';

export { frameState };
export type { ScaleStoryProps };

type S<V extends ScaleStoryState['view']> = Extract<ScaleStoryState, { view: V }>;
const c01 = (x: number) => (Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const W = 1080;
const H = 1230;
const GREEN = '#22c55e';
const RED = '#ef4444';
const INK = '#1e293b';
const PAPER = '#f8fafc';

const Txt: React.FC<{ x: number; y: number; size: number; color?: string; weight?: number; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode; opacity?: number }> = ({ x, y, size, color = C.text, weight = 900, anchor = 'middle', children, opacity = 1 }) => (
  <text x={x} y={y} fontFamily={fontFamily} fontSize={size} fontWeight={weight} fill={color} textAnchor={anchor} opacity={opacity}>
    {children}
  </text>
);

/** The author's avatar cut-out (1024 px square, transparent), placed by its box. */
const Avatar: React.FC<{ name: string; x: number; y: number; size: number; dy?: number; rot?: number }> = ({ name, x, y, size, dy = 0, rot = 0 }) => (
  <foreignObject x={x} y={y + dy} width={size} height={size} transform={`rotate(${rot} ${x + size / 2} ${y + size})`}>
    <Img src={staticFile(`avatar/avatar-${name}.png`)} style={{ width: size, height: size }} />
  </foreignObject>
);

/** A bathroom: tiled wall and floor. `tileShift` moves the floor tiles (the scale slid to another tile). */
const Bathroom: React.FC = () => (
  <>
    <rect x="0" y="0" width={W} height={H} fill="#cfe8f3" />
    {Array.from({ length: 12 }, (_, i) => (
      <path key={`v${i}`} d={`M ${i * 96} 0 L ${i * 96} 700`} stroke="#a7cfe0" strokeWidth="3" />
    ))}
    {Array.from({ length: 8 }, (_, i) => (
      <path key={`h${i}`} d={`M 0 ${i * 96} L ${W} ${i * 96}`} stroke="#a7cfe0" strokeWidth="3" />
    ))}
    <rect x="0" y="700" width={W} height={H - 700} fill="#e7e2d8" />
    {Array.from({ length: 9 }, (_, i) => (
      <path key={`f${i}`} d={`M ${-200 + i * 180} ${H} L ${200 + i * 110} 700`} stroke="#cfc6b6" strokeWidth="4" />
    ))}
    {[790, 900, 1040].map((y) => (
      <path key={y} d={`M 0 ${y} L ${W} ${y}`} stroke="#cfc6b6" strokeWidth="4" />
    ))}
  </>
);

/** The bathroom scale, front-ish view, centred on (x, y): its reading, its colour, an optional crack. */
const Scale: React.FC<{ x: number; y: number; reading: string; tone?: string; crack?: number; smile?: number; s?: number; bump?: number }> = ({ x, y, reading, tone = GREEN, crack = 0, smile = 0, s = 1, bump = 0 }) => (
  <g transform={`translate(${x} ${y - 30 * bump}) scale(${s})`}>
    <ellipse cx="0" cy="96" rx="260" ry="26" fill="rgba(0,0,0,0.18)" />
    <rect x="-250" y="-70" width="500" height="160" rx="60" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="6" />
    <rect x="-230" y="-58" width="460" height="120" rx="48" fill="#ffffff" />
    <rect x="-120" y="-40" width="240" height="84" rx="16" fill="#0b1220" />
    <text x="0" y="22" textAnchor="middle" fontFamily="'SF Mono', Menlo, monospace" fontSize="54" fontWeight="800" fill={tone}>
      {reading}
    </text>
    {smile > 0 && <path d="M -40 70 Q 0 92 40 70" stroke={INK} strokeWidth="6" fill="none" strokeLinecap="round" opacity={c01(smile)} />}
    {crack > 0 && (
      <path
        d="M -230 -10 L -170 6 L -150 -22 L -90 2 L -60 -30 L 10 -6 L 60 -34 L 120 4 L 170 -20 L 230 -2"
        stroke="#475569"
        strokeWidth="6"
        fill="none"
        strokeDasharray="700"
        strokeDashoffset={700 * (1 - c01(crack))}
        strokeLinejoin="round"
      />
    )}
  </g>
);

const Tick: React.FC<{ x: number; y: number; a: number; r?: number }> = ({ x, y, a, r = 70 }) =>
  a > 0 ? (
    <g transform={`translate(${x} ${y}) scale(${0.5 + 0.5 * c01(a) + 0.15 * Math.sin(Math.PI * c01(a))})`} opacity={c01(a * 2)}>
      <circle r={r} fill={GREEN} stroke="#fff" strokeWidth="6" />
      <path d={`M ${-r * 0.42} 0 L ${-r * 0.1} ${r * 0.32} L ${r * 0.48} ${-r * 0.34}`} stroke="#fff" strokeWidth={r * 0.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ) : null;

const Sparkles: React.FC<{ x: number; y: number; a: number; tc: number }> = ({ x, y, a, tc }) => (
  <g opacity={c01(a)}>
    {Array.from({ length: 7 }, (_, i) => {
      const ang = (i / 7) * Math.PI * 2 + tc * 0.8;
      const r = 150 + 20 * Math.sin(tc * 3 + i);
      return <path key={i} transform={`translate(${x + Math.cos(ang) * r} ${y + Math.sin(ang) * r * 0.5}) scale(${0.6 + 0.4 * Math.sin(tc * 5 + i)})`} d="M 0 -18 L 5 -5 L 18 0 L 5 5 L 0 18 L -5 5 L -18 0 L -5 -5 Z" fill="#facc15" />;
    })}
  </g>
);

// ---- the bathroom scenes -----------------------------------------------------------------------

const HookView: React.FC<{ s: S<'hook'>; bare?: boolean }> = ({ s, bare }) =>
  bare ? (
    <>
      <Bathroom />
      <Avatar name="laughing" x={220} y={300} size={640} dy={6 * Math.sin(s.tc * 4) - 24 * Math.abs(Math.sin(s.tc * 6)) * Math.exp(-s.tc * 1.1)} />
      <Scale x={540} y={930} reading="−2.0 kg" s={1.42} bump={Math.abs(Math.sin(s.tc * 6)) * Math.exp(-s.tc * 1.1)} />
      <Sparkles x={540} y={925} a={0.6 + 0.4 * c01(s.spark)} tc={s.tc} />
    </>
  ) : (
  <>
    <Bathroom />
    <Avatar name="laughing" x={290} y={160} size={500} dy={6 * Math.sin(s.tc * 4)} />
    <Scale x={540} y={860} reading="−2.0 kg" smile={0} bump={0} />
    <Sparkles x={540} y={850} a={0.5 + 0.5 * c01(s.spark)} tc={s.tc} />
    <ChatWin x={700} y={110} w={340} h={150} title="AI" bubbles={[{ me: false, text: 'Great plan ✓', a: 1, tone: GREEN }]} size={30} />
  </>
);

// ---- top-down shot (prototype 19/11): the bathroom seen from above, him on the scale ---------------

const SKIN = '#f3b68c'; // sampled from the avatar's face (#f8b078), a touch softer
const SKIN_D = '#cf8a62';
const NAVY = '#22304d';
const HAIR = '#2a1a12';
const sm = (k: number) => { const x = c01(k); return x * x * (3 - 2 * x); };
type Pt = { x: number; y: number };
const mix = (a: Pt, b: Pt, k: number): Pt => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });

/** The floor from above: square tiles, the bathtub rim along the top, a bath mat. */
const TopFloor: React.FC = () => (
  <>
    <rect x="-300" y="-400" width={W + 600} height={H + 800} fill="#ebe5dc" />
    {Array.from({ length: 7 }, (_, i) => (
      <path key={`v${i}`} d={`M ${i * 180} 0 L ${i * 180} ${H}`} stroke="#cfc6b6" strokeWidth="5" />
    ))}
    {Array.from({ length: 8 }, (_, i) => (
      <path key={`h${i}`} d={`M 0 ${i * 180 + 30} L ${W} ${i * 180 + 30}`} stroke="#cfc6b6" strokeWidth="5" />
    ))}
    <rect x="-20" y="-40" width={W + 40} height="200" rx="40" fill="#ffffff" stroke="#cbd5e1" strokeWidth="6" />
    <rect x="40" y="-40" width={W - 80} height="150" rx="60" fill="#dbeafe" />
    <rect x="760" y="980" width="300" height="200" rx="40" fill="#bfdbfe" opacity="0.9" />
  </>
);

/** The scale from above, centred on (x, y): two textured foot pads, the display at the far edge. */
const TopScale: React.FC<{ x: number; y: number; reading: string; tone: string; lift?: number }> = ({ x, y, reading, tone, lift = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${1 + 0.03 * lift})`}>
    <rect x="-186" y="-196" width="380" height="400" rx="70" fill="rgba(0,0,0,0.16)" transform={`translate(${10 + 12 * lift} ${14 + 16 * lift})`} />
    <rect x="-190" y="-200" width="380" height="400" rx="70" fill="#f8fafc" stroke="#94a3b8" strokeWidth="6" />
    {[-78, 78].map((dx) => (
      <g key={dx}>
        <rect x={dx - 58} y="-60" width="116" height="220" rx="50" fill="#e2e8f0" />
        {Array.from({ length: 18 }, (_, i) => <circle key={i} cx={dx - 30 + (i % 3) * 30} cy={-34 + Math.floor(i / 3) * 34} r="5" fill="#cbd5e1" />)}
      </g>
    ))}
    <rect x="-105" y="-170" width="210" height="76" rx="14" fill="#0b1220" />
    <text x="0" y="-116" textAnchor="middle" fontFamily="'SF Mono', Menlo, monospace" fontSize="46" fontWeight="800" fill={tone}>
      {reading}
    </text>
  </g>
);

/** A bare foot seen from above (its top, not the sole), toes pointing up; `side` -1 left foot (big toe
 * on its inner, right-hand side), 1 right. The ankle disappears into a trouser cuff. */
const Foot: React.FC<{ p: Pt; side: -1 | 1; lift: number }> = ({ p, side, lift }) => {
  const k = 1 + 0.1 * lift;
  const f = (x: number) => x * -side; // mirror: inner side = towards the body's centre line
  // toes from the big toe (inner) to the little toe (outer): x, top y, half width, length
  const toes: [number, number, number, number][] = [[14, -66, 11, 26], [-6, -62, 7.5, 20], [-20, -57, 7, 18], [-32, -50, 6.5, 16], [-42, -41, 6, 14]];
  return (
    <g transform={`translate(${p.x} ${p.y})`}>
      <ellipse cx={10 + 18 * lift} cy={6 + 22 * lift} rx="38" ry="66" fill={`rgba(0,0,0,${0.16 - 0.07 * lift})`} />
      <g transform={`scale(${k})`}>
        <path d={`M ${f(-26)} 40 C ${f(-44)} 10, ${f(-50)} -30, ${f(-40)} -46 L ${f(26)} -56 C ${f(30)} -30, ${f(26)} 6, ${f(22)} 40 Z`} fill={SKIN} stroke={SKIN_D} strokeWidth="3.5" strokeLinejoin="round" />
        <path d={`M ${f(-18)} -6 Q ${f(0)} -18 ${f(16)} -10`} stroke={SKIN_D} strokeWidth="2.5" fill="none" opacity="0.5" />
        {toes.map(([x, y, w, l], i) => (
          <g key={i}>
            <rect x={f(x) - w} y={y} width={w * 2} height={l} rx={w} fill={SKIN} stroke={SKIN_D} strokeWidth="2.5" />
            <rect x={f(x) - w * 0.62} y={y + 2.5} width={w * 1.24} height={Math.min(l * 0.45, w * 1.3)} rx={w * 0.5} fill="#fde4d4" stroke="#e8b598" strokeWidth="1.2" />
          </g>
        ))}
      </g>
    </g>
  );
};

/** A tapered outline around a polyline (shoulder → elbow → wrist) with a half-width per point. */
const taper = (pts: Pt[], w: number[]) => {
  const L: Pt[] = [];
  const R: Pt[] = [];
  pts.forEach((pt, i) => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const n = Math.hypot(dx, dy) || 1;
    L.push({ x: pt.x - (dy / n) * w[i], y: pt.y + (dx / n) * w[i] });
    R.push({ x: pt.x + (dy / n) * w[i], y: pt.y - (dx / n) * w[i] });
  });
  const seq = [...L, ...R.reverse()];
  return `M ${seq.map((q) => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(' L ')} Z`;
};

/** A smooth limb outline: samples the quadratic curve p0 → (control c) → p2 and its half-width profile
 * `w(k)`, and closes it with round caps, so arms read as rounded, not as tubes. */
const limb = (p0: Pt, c: Pt, p2: Pt, w: (k: number) => number, n = 24) => {
  const at = (k: number): Pt => ({ x: (1 - k) ** 2 * p0.x + 2 * (1 - k) * k * c.x + k * k * p2.x, y: (1 - k) ** 2 * p0.y + 2 * (1 - k) * k * c.y + k * k * p2.y });
  const L: Pt[] = [];
  const R: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const k = i / n;
    const q = at(k);
    const d1 = at(Math.min(1, k + 0.01));
    const d0 = at(Math.max(0, k - 0.01));
    const dx = d1.x - d0.x;
    const dy = d1.y - d0.y;
    const len = Math.hypot(dx, dy) || 1;
    const ww = w(k);
    L.push({ x: q.x - (dy / len) * ww, y: q.y + (dx / len) * ww });
    R.push({ x: q.x + (dy / len) * ww, y: q.y - (dx / len) * ww });
  }
  const f = (q: Pt) => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
  const r0 = w(0);
  const r1 = w(1);
  return `M ${f(L[0])} L ${L.map(f).join(' L ')} A ${r1} ${r1} 0 0 ${0} ${f(R[n])} L ${R.slice().reverse().map(f).join(' L ')} A ${r0} ${r0} 0 0 0 ${f(L[0])} Z`;
};

/** One arm seen from above, shoulder → hand, foreshortened by `reach` (0 = hanging, hidden under the
 * shoulder; 1 = stretched to `to`): one smooth curve with a soft bend at the elbow, a biceps and a
 * forearm swell, a short navy sleeve, and a rounded hand whose fingers curl over the edge it grips. */
const Arm: React.FC<{ from: Pt; to: Pt; reach: number }> = ({ from, to, reach }) => {
  const r = c01(reach);
  const out = Math.sign(to.x - from.x || 1);
  const end = mix({ x: from.x + 14 * out, y: from.y + 24 }, to, r);
  const len = Math.hypot(end.x - from.x, end.y - from.y);
  if (len < 30) return <ellipse cx={from.x - 8 * out} cy={from.y + 6} rx="30" ry="46" fill={NAVY} stroke="#18223a" strokeWidth="3" />;
  const mid = mix(from, end, 0.5);
  const el = { x: mid.x + 40 * out * r, y: mid.y + 10 };
  // half-width along the arm: shoulder 30, biceps 29, elbow 22, forearm 24, wrist 16
  const prof = (k: number) => (k < 0.5 ? lerp(30, 22, k / 0.5) + 6 * Math.sin(Math.PI * (k / 0.5)) : lerp(22, 15, (k - 0.5) / 0.5) + 5 * Math.sin(Math.PI * ((k - 0.5) / 0.5)) * (1 - (k - 0.5)));
  const at = (k: number): Pt => ({ x: (1 - k) ** 2 * from.x + 2 * (1 - k) * k * el.x + k * k * end.x, y: (1 - k) ** 2 * from.y + 2 * (1 - k) * k * el.y + k * k * end.y });
  const near = at(0.92);
  const armAng = (Math.atan2(end.y - near.y, end.x - near.x) * 180) / Math.PI - 90;
  const ang = lerp(armAng, out * 90 - out * 25, sm((r - 0.6) / 0.4));
  const sl = at(0.26);
  return (
    <g>
      <path d={limb(from, el, end, prof)} fill={SKIN} stroke={SKIN_D} strokeWidth="3" strokeLinejoin="round" />
      <path d={limb(at(0.12), at(0.5), at(0.85), (k) => 7 * Math.sin(Math.PI * k), 12)} fill="#fbd0b0" opacity="0.7" transform={`translate(${-6 * out} -4)`} />
      <path d={limb(mix(from, sl, -0.25), mix(from, sl, 0.5), sl, (k) => 40 - 6 * k, 8)} fill={NAVY} stroke="#18223a" strokeWidth="3" strokeLinejoin="round" />
      <g transform={`translate(${end.x} ${end.y}) rotate(${ang})`}>
        <path d="M -19 -6 C -26 8, -24 28, -12 38 C -4 43, 6 43, 14 38 C 24 28, 26 8, 19 -6 Z" fill={SKIN} stroke={SKIN_D} strokeWidth="3" strokeLinejoin="round" />
        {[-12, -4, 4, 12].map((x, i) => (
          <rect key={i} x={x - 5} y={28} width="10" height={22 - Math.abs(i - 1.5) * 3} rx="5" fill={SKIN} stroke={SKIN_D} strokeWidth="2.2" />
        ))}
        <rect x={-out * 21 - 6.5} y="6" width="13" height="27" rx="6.5" fill={SKIN} stroke={SKIN_D} strokeWidth="2.2" transform={`rotate(${out * 20} ${-out * 21} 6)`} />
      </g>
    </g>
  );
};

/** Him from above at `b` (centre of the shoulders), facing up: shoulders, arms, the top of his head
 * (curly hair, ears, glasses' arms, the white earphone cables), bending forward by `crouch`. */
const TopPerson: React.FC<{ b: Pt; crouch: number; hands: [Pt, Pt]; reach: number; tc: number }> = ({ b, crouch, hands, reach, tc }) => {
  const sy = b.y - 100 * crouch;
  const sh: [Pt, Pt] = [{ x: b.x - 128, y: sy + 6 }, { x: b.x + 128, y: sy + 6 }];
  const head = { x: b.x, y: sy - 18 - 40 * crouch + 2 * Math.sin(tc * 2) };
  const curls = Array.from({ length: 16 }, (_, i) => (i / 16) * Math.PI * 2);
  return (
    <g>
      <ellipse cx={b.x + 22} cy={sy + 40} rx="165" ry="80" fill="rgba(0,0,0,0.14)" />
      {crouch > 0.02 && (
        <g opacity={c01(crouch * 3)}>
          {/* bent over: his back runs from the shoulders to the seat of his trousers */}
          <ellipse cx={b.x} cy={b.y + 44} rx="112" ry={30 + 30 * crouch} fill="#3b4a63" stroke="#2a3549" strokeWidth="3" />
          <path d={`M ${b.x - 140} ${sy + 10} C ${b.x - 130} ${b.y + 10}, ${b.x - 110} ${b.y + 30}, ${b.x - 100} ${b.y + 34} L ${b.x + 100} ${b.y + 34} C ${b.x + 110} ${b.y + 30}, ${b.x + 130} ${b.y + 10}, ${b.x + 140} ${sy + 10} Z`} fill={NAVY} stroke="#18223a" strokeWidth="3" />
          <path d={`M ${b.x} ${sy + 30} L ${b.x} ${b.y + 26}`} stroke="#18223a" strokeWidth="3" opacity="0.5" />
        </g>
      )}
      <Arm from={sh[0]} to={hands[0]} reach={reach} />
      <Arm from={sh[1]} to={hands[1]} reach={reach} />
      <ellipse cx={b.x} cy={sy + 10} rx="150" ry="64" fill={NAVY} stroke="#18223a" strokeWidth="3" />
      <ellipse cx={b.x - 20} cy={sy - 4} rx="110" ry="36" fill="#2c3b5c" />
      <path d={`M ${b.x - 120} ${sy - 10} Q ${b.x} ${sy - 50} ${b.x + 120} ${sy - 10}`} stroke="#2f3f63" strokeWidth="8" fill="none" />
      <g transform={`translate(${head.x} ${head.y})`}>
        <ellipse cx="0" cy="-72" rx="26" ry="14" fill={SKIN_D} />
        <path d="M -30 -66 Q 0 -96 30 -66" fill="#3a2518" />
        <path d="M -82 -6 C -60 -60, -30 -86, -8 -96 M 82 -6 C 60 -60, 30 -86, 8 -96" stroke="#f8fafc" strokeWidth="5" fill="none" />
        <ellipse cx="-80" cy="-10" rx="13" ry="22" fill={SKIN} stroke={SKIN_D} strokeWidth="3" />
        <ellipse cx="80" cy="-10" rx="13" ry="22" fill={SKIN} stroke={SKIN_D} strokeWidth="3" />
        <circle r="74" fill={HAIR} />
        {curls.map((a, i) => <circle key={i} cx={Math.cos(a) * 64} cy={Math.sin(a) * 64} r="21" fill="#3a2518" stroke="#1c110b" strokeWidth="3" />)}
        {curls.slice(0, 8).map((a, i) => <circle key={`c${i}`} cx={Math.cos(a * 2 + 0.4) * 32} cy={Math.sin(a * 2 + 0.4) * 32} r="19" fill="#33201a" stroke="#1c110b" strokeWidth="3" />)}
        <path d="M -78 -22 L -58 -74 M 78 -22 L 58 -74" stroke="#111827" strokeWidth="6" strokeLinecap="round" />
      </g>
    </g>
  );
};

const ON = (sx: number) => ({ l: { x: sx - 66, y: 640 }, r: { x: sx + 66, y: 640 }, b: { x: sx, y: 720 } });
const OFF = (sx: number) => ({ l: { x: sx - 66, y: 885 }, r: { x: sx + 66, y: 885 }, b: { x: sx, y: 965 } });
type Stance = ReturnType<typeof ON>;
/** Two steps from stance a to b: left foot first, then right; the body follows. */
const walk = (a: Stance, b: Stance, p: number) => {
  const pl = c01(p / 0.55);
  const pr = c01((p - 0.45) / 0.55);
  return { l: mix(a.l, b.l, sm(pl)), r: mix(a.r, b.r, sm(pr)), b: mix(a.b, b.b, sm(p)), liftL: Math.sin(Math.PI * pl), liftR: Math.sin(Math.PI * pr) };
};

const BelieveView: React.FC<{ s: S<'believe'> }> = ({ s }) => {
  // Steps on; the reading counts down to −2.0 in green; on "believe" a happy hop with both feet.
  const pose = walk(OFF(540), ON(540), c01(s.step));
  const hop = Math.sin(Math.PI * c01(s.hop));
  const on = c01(s.step) > 0.85;
  const p = c01(s.pulse);
  const reading = !on ? ' 0.0 kg' : p < 1 ? `−${(2 * p).toFixed(1)} kg` : '−2.0 kg';
  const tone = !on ? '#94a3b8' : GREEN;
  const up = (f: Pt): Pt => ({ x: f.x, y: f.y - 10 * hop });
  return (
    <g transform="translate(540 470) scale(1.25) translate(-540 -600)">
      <TopFloor />
      <TopScale x={540} y={600} reading={reading} tone={tone} lift={0} />
      <Sparkles x={540} y={460} a={c01(s.tick)} tc={s.tc} />
      <Foot p={up(pose.l)} side={-1} lift={Math.max(pose.liftL, hop)} />
      <Foot p={up(pose.r)} side={1} lift={Math.max(pose.liftR, hop)} />
      <g transform={`translate(${pose.b.x} ${pose.b.y}) scale(${1 + 0.07 * hop}) translate(${-pose.b.x} ${-pose.b.y})`}>
        <TopPerson b={pose.b} crouch={0} hands={[pose.b, pose.b]} reach={0} tc={s.tc} />
      </g>
      <Tick x={830} y={420} a={s.tick} />
    </g>
  );
};

const GainedView: React.FC<{ s: S<'gained'> }> = ({ s }) => {
  const off = c01(s.off);
  const back = c01(s.back);
  const m = c01(s.move);
  // Where the scale is and how he stands, phase by phase.
  const sx = lerp(540, 360, sm((m - 0.42) / 0.33));
  let pose = walk(ON(540), ON(540), 0);
  let crouch = 0;
  if (m > 0) {
    if (m < 0.22) pose = walk(ON(540), OFF(540), m / 0.22);
    else if (m < 0.8) pose = walk(OFF(540), OFF(360), (m - 0.44) / 0.3);
    else pose = walk(OFF(360), ON(360), (m - 0.82) / 0.18);
    crouch = sm((m - 0.24) / 0.14) * (1 - sm((m - 0.72) / 0.1));
  } else if (back > 0) pose = walk(OFF(540), ON(540), back);
  else if (off > 0) pose = walk(ON(540), OFF(540), off);
  const onScale = (f: Pt, lift: number) => (Math.abs(f.x - sx) < 170 && f.y < 820 && lift < 0.3 ? 1 : 0);
  const load = onScale(pose.l, pose.liftL) + onScale(pose.r, pose.liftR);
  const grip: [Pt, Pt] = [{ x: sx - 222, y: 700 }, { x: sx + 222, y: 700 }];
  const reach = crouch;
  const roll = ['8.8', '3.1', '6.4', '1.9', '7.2'][Math.floor(s.tc * 14) % 5];
  // Until "gained" it still shows the believed −2.0 (seamless blend from the previous scene).
  const early = load === 2 && s.red < 0.05;
  const reading = early ? '−2.0 kg' : load === 2 ? (s.red < 1 ? `+${(2 * c01(s.red)).toFixed(1)} kg` : '+2.0 kg') : load === 1 ? `+${roll} kg` : ' 0.0 kg';
  const tone = early ? GREEN : load === 2 && s.red > 0.3 ? RED : load === 0 ? '#94a3b8' : '#e2e8f0';
  return (
    <g transform="translate(540 470) scale(1.25) translate(-540 -600)">
      <TopFloor />
      <TopScale x={sx} y={600} reading={reading} tone={tone} lift={reach * 0.4} />
      <Foot p={pose.l} side={-1} lift={pose.liftL} />
      <Foot p={pose.r} side={1} lift={pose.liftR} />
      <TopPerson b={pose.b} crouch={crouch} hands={grip} reach={reach} tc={s.tc} />
    </g>
  );
};

const BrokenView: React.FC<{ s: S<'broken'> }> = ({ s }) => {
  const m = c01(s.months);
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN'];
  const idx = Math.min(months.length - 1, Math.floor(m * months.length));
  return (
    <>
      <Bathroom />
      <Scale x={540} y={860} reading="−2.0 kg" crack={s.crack} smile={s.crack} s={1.15} />
      {/* A wall calendar flipping through the months. */}
      <g transform="translate(540 330)">
        <rect x="-170" y="-150" width="340" height="300" rx="18" fill={PAPER} stroke="#94a3b8" strokeWidth="6" />
        <rect x="-170" y="-150" width="340" height="80" rx="18" fill={RED} />
        <Txt x={0} y={-92} size={44} color="#fff">2026</Txt>
        <Txt x={0} y={70} size={120} color={INK}>{months[idx]}</Txt>
        {m > 0 && m < 1 && <rect x="-170" y={-70 + 220 * ((m * months.length) % 1)} width="340" height="12" fill="#cbd5e1" />}
      </g>
    </>
  );
};

// ---- the chat scenes ---------------------------------------------------------------------------

type Bubble = { me: boolean; text: string; a: number; tone?: string };
/** A chat window drawn in code. */
const ChatWin: React.FC<{ x: number; y: number; w: number; h: number; title: string; bubbles: Bubble[]; size?: number; a?: number }> = ({ x, y, w, h, title, bubbles, size = 32, a = 1 }) => (
  <g transform={`translate(${x} ${y})`} opacity={c01(a)}>
    <rect x="0" y="0" width={w} height={h} rx="22" fill="#ffffff" stroke="#cbd5e1" strokeWidth="5" />
    <rect x="0" y="0" width={w} height="62" rx="22" fill="#e2e8f0" />
    <Txt x={26} y={42} size={28} color="#475569" anchor="start">{title}</Txt>
    {bubbles.map((b, i) => {
      const bw = Math.min(w - 60, b.text.length * size * 0.55 + 40);
      const by = 90 + i * (size + 40);
      return (
        <g key={i} opacity={c01(b.a)} transform={`translate(${b.me ? w - 24 - bw : 24} ${by + (1 - c01(b.a)) * 14})`}>
          <rect width={bw} height={size + 26} rx={(size + 26) / 2} fill={b.me ? '#3b82f6' : '#f1f5f9'} stroke={b.tone ?? 'none'} strokeWidth={b.tone ? 5 : 0} />
          <Txt x={bw / 2} y={size + 4} size={size} color={b.me ? '#fff' : INK} weight={800}>{b.text}</Txt>
        </g>
      );
    })}
  </g>
);

const Desk: React.FC = () => (
  <>
    <rect x="0" y="0" width={W} height={H} fill="#1e2347" />
    <rect x="0" y="960" width={W} height={H - 960} fill="#7c3f12" />
    <rect x="0" y="960" width={W} height="14" fill="#5b2d0c" />
  </>
);

const AiView: React.FC<{ s: S<'ai'>; bare?: boolean }> = ({ s, bare }) => {
  const lid = c01(s.close);
  return (
    <>
      <Desk />
      <g opacity={1 - (bare ? 1 : 0.9) * lid} transform={`translate(0 ${(bare ? 84 : 0) - 40 * lid})`}>
        <ChatWin
          x={110}
          y={110}
          w={860}
          h={330}
          title="Chat"
          a={s.laptop}
          bubbles={[
            { me: true, text: 'I want to open a bar. Good plan?', a: s.msg },
            { me: false, text: 'Your plan to open a bar is great ✓', a: s.great, tone: s.great > 0 ? GREEN : undefined },
          ]}
        />
      </g>
      <Avatar name={!bare && lid > 0.3 ? 'laughing' : 'laptop'} x={290} y={bare ? 520 : 480} size={520} />
      {bare && <rect x="0" y="1014" width={W} height={H - 1014} fill="#6b3510" />}
      {lid > 0 && <Txt x={540} y={bare ? 400 : 300} size={60} color="#94a3b8" opacity={c01(lid)}>no second look</Txt>}
    </>
  );
};

const OtherView: React.FC<{ s: S<'other'> }> = ({ s }) => (
  <>
    <Desk />
    <ChatWin
      x={60}
      y={90}
      w={640}
      h={380}
      title="Chat"
      bubbles={[
        { me: false, text: 'This plan has a problem.', a: 1, tone: RED },
        { me: true, text: 'Are you sure?', a: s.again },
        { me: true, text: 'Let me put it another way…', a: s.reph },
      ]}
      size={30}
    />
    <g transform={`translate(${lerp(1100, 0, c01(s.second))} 0)`}>
      <ChatWin x={460} y={330} w={560} h={250} title="Another AI" bubbles={[{ me: true, text: 'Is my bar plan good?', a: s.second }]} size={30} a={s.second} />
    </g>
    <Avatar name="sceptical" x={290} y={560} size={480} />
  </>
);

const Lens: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 110 }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill="rgba(186,230,253,0.25)" stroke="#334155" strokeWidth="14" />
    <rect x={r * 0.62} y={r * 0.62} width="36" height="140" rx="16" fill="#334155" transform={`rotate(-45 ${r * 0.62} ${r * 0.62})`} />
  </g>
);

const CheckView: React.FC<{ s: S<'check'>; bare?: boolean }> = ({ s, bare }) => {
  const k = c01(s.lens);
  // The lens sweeps over the good news: the scale, then the chat.
  const lx = lerp(270, 800, k);
  return (
    <>
      <Desk />
      {!bare && <Txt x={540} y={250} size={72} color={GREEN}>the good news</Txt>}
      <g transform={bare ? 'translate(0 86)' : undefined}>
        <g transform="translate(270 560) scale(0.85)">
          <Scale x={0} y={0} reading="−2.0 kg" />
        </g>
        <ChatWin x={560} y={460} w={470} h={210} title="AI" bubbles={[{ me: false, text: 'Great plan ✓', a: 1, tone: GREEN }]} size={40} />
        <Lens x={lx} y={570 + 30 * Math.sin(k * Math.PI * 2)} r={130} />
      </g>
      <g opacity={bare ? 0 : c01(s.bad)}>
        <Txt x={540} y={850} size={60} color="#94a3b8">…as hard as</Txt>
        <Txt x={540} y={950} size={72} color={RED}>the bad news</Txt>
      </g>
    </>
  );
};

const AskView: React.FC<{ s: S<'ask'> }> = ({ s }) => {
  const q = 'What would prove me wrong?';
  const n = Math.round(c01(s.typed) * q.length);
  return (
    <>
      <Desk />
      <ChatWin
        x={70}
        y={90}
        w={940}
        h={640}
        title="Chat"
        size={36}
        bubbles={[
          { me: true, text: 'I want to open a bar. Good plan?', a: 1 },
          { me: false, text: 'Your plan to open a bar is great ✓', a: 1 },
          { me: true, text: q.slice(0, Math.max(1, n)), a: c01(s.typed * 6) },
          ...PROBLEMS.map((t, i) => ({ me: false, text: t, a: s.problems[i], tone: s.problems[i] > 0 ? RED : undefined })),
        ]}
      />
      <Avatar name={c01(s.go) > 0.5 ? 'pointing' : 'thinking'} x={330} y={760} size={420} />
      {c01(s.go) > 0 && (
        <g opacity={c01(s.go)}>
          <Lens x={760 - 120 * Math.sin(c01(s.sweep) * Math.PI)} y={420 + 260 * c01(s.sweep)} r={95} />
        </g>
      )}
    </>
  );
};

const CloseView: React.FC<{ s: S<'close'> }> = ({ s }) => {
  const a = c01(s.ask);
  return (
    <>
      <Bathroom />
      <Scale x={540} y={860} reading="−2.0 kg" smile={1} s={1.15} />
      {a > 0 && (
        <g transform={`translate(540 380) scale(${0.4 + 0.6 * a + 0.2 * Math.sin(Math.PI * a)})`} opacity={c01(a * 2)}>
          <circle r="130" fill="#facc15" stroke="#b45309" strokeWidth="8" />
          <Txt x={0} y={66} size={190} color={INK}>?</Txt>
        </g>
      )}
    </>
  );
};

export const ScaleStory: React.FC<AnimProps & ScaleStoryProps & { bare?: boolean }> = ({ t, beats, dur, vertical, mode, cues, bare, noMove }) => {
  const s = frameState({ mode, cues, noMove }, t, beats, dur);
  const scale = vertical ? 1 : 1080 / 1230;
  return (
    <div style={{ position: 'absolute', left: vertical ? 0 : (1920 - W * scale) / 2, top: vertical ? 200 : 0, width: W, height: H, transform: `scale(${scale})`, transformOrigin: 'top left', overflow: 'hidden' }}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, width: W, height: H }}>
        {s.view === 'hook' && <HookView s={s} bare={bare} />}
        {s.view === 'believe' && <BelieveView s={s} />}
        {s.view === 'gained' && <GainedView s={s} />}
        {s.view === 'broken' && <BrokenView s={s} />}
        {s.view === 'ai' && <AiView s={s} bare={bare} />}
        {s.view === 'other' && <OtherView s={s} />}
        {s.view === 'check' && <CheckView s={s} bare={bare} />}
        {s.view === 'ask' && <AskView s={s} />}
        {s.view === 'close' && <CloseView s={s} />}
      </svg>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 70, background: `linear-gradient(${C.bg0}, transparent)` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 110, background: `linear-gradient(transparent, ${C.bg0})` }} />
    </div>
  );
};
