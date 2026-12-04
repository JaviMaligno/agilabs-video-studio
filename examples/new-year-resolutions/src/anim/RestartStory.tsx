// RestartStory: reel 35 (2026-11-18), "Your AI is halfway through a job, and it's stuck. Should it tear it
// all down and start over?" Classic animation drawn in code: a robot, its tower of blocks, a RESTART
// button, a scalpel and a wrecking ball. The job on screen is the real one. State in RestartStory.state.ts.
import React from 'react';
import { getStaticFiles, staticFile } from 'remotion';
import { C } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import type { AnimProps } from './types.ts';
import { HOOK_BLOCKS, POST, RATES, RESCUE, STRONG_TICKS, TASK, WEAK_PRESSES, frameState, oneSwing, swingAt, type Face, type RestartStoryProps, type RestartStoryState } from './RestartStory.state.ts';

export { frameState };
export type { RestartStoryProps };

type S<V extends RestartStoryState['view']> = Extract<RestartStoryState, { view: V }>;
const c01 = (x: number) => (Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = (k: number) => 1 - (1 - c01(k)) ** 3;
const W = 1080;
const H = 1230;
const TEAL = '#2dd4bf';
const TEAL_D = '#0f766e';
const NAVY = '#0f1b3d';
const RED = '#ef4444';
const RED_L = '#fca5a5';
const GREEN = '#4ade80';
const INK = '#1e293b';
const EYE = '#f2fbff';
const AMB = '#fbbf24';
const BLUE = '#60a5fa';
const BLUE_D = '#1e3a8a';
const BG = '#1b2145';
const MONO = 'ui-monospace, Menlo, monospace';

// ---- the robot --------------------------------------------------------------------------------

type Arm = { a: number; hold?: React.ReactNode };
/** A cartoon robot, feet at (x, y), `s` scale (1 = 300 px tall); arms in degrees from hanging down. */
const Robot: React.FC<{ x: number; y: number; s?: number; f: Face; l?: Arm; r?: Arm; tilt?: number }> = ({ x, y, s = 1, f, l = { a: 10 }, r = { a: 10 }, tilt = 0 }) => {
  const arm = (side: -1 | 1, A: Arm) => {
    const sx = 100 + side * 42;
    const sy = 150;
    const len = 62;
    const hx = sx + side * Math.sin((A.a * Math.PI) / 180) * len;
    const hy = sy + Math.cos((A.a * Math.PI) / 180) * len;
    return (
      <g>
        <path d={`M ${sx} ${sy} L ${hx} ${hy}`} stroke={TEAL_D} strokeWidth="20" strokeLinecap="round" />
        <path d={`M ${sx} ${sy} L ${hx} ${hy}`} stroke={TEAL} strokeWidth="13" strokeLinecap="round" />
        <circle cx={hx} cy={hy} r="11" fill={TEAL} stroke={TEAL_D} strokeWidth="3" />
        {A.hold && <g transform={`translate(${hx} ${hy})`}>{A.hold}</g>}
      </g>
    );
  };
  const eyes = [72, 128].map((ex, i) => {
    const x0 = ex + f.look * 8;
    if (f.mood === 'happy' || f.mood === 'proud') return <path key={i} d={`M ${x0 - 11} 84 Q ${x0} 66 ${x0 + 11} 84`} stroke={EYE} strokeWidth="6" fill="none" strokeLinecap="round" />;
    const lid = f.mood === 'smug' ? 0.55 : f.mood === 'puzzled' && i === 1 ? 0.65 : 1;
    const hh = 26 * lid * (1 - 0.9 * c01(f.blink));
    return <rect key={i} x={x0 - 7} y={90 - hh} width="14" height={hh} rx="7" fill={EYE} />;
  });
  const mouth =
    f.mood === 'oops' ? (
      <ellipse cx="100" cy="100" rx="6" ry="8" stroke={EYE} strokeWidth="4" fill="none" />
    ) : f.mood === 'puzzled' ? (
      <path d="M 86 101 q 7 -6 14 0 t 14 0" stroke={EYE} strokeWidth="4" fill="none" strokeLinecap="round" />
    ) : f.mood === 'focus' ? (
      <path d="M 90 101 L 110 101" stroke={EYE} strokeWidth="4" strokeLinecap="round" />
    ) : (
      <path d="M 84 97 Q 100 110 116 97" stroke={EYE} strokeWidth="4" fill="none" strokeLinecap="round" />
    );
  return (
    <g transform={`translate(${x - 100 * s} ${y - 300 * s}) scale(${s}) rotate(${tilt} 100 300)`}>
      <rect x="70" y="228" width="24" height="62" rx="11" fill={TEAL} stroke={TEAL_D} strokeWidth="4" />
      <rect x="106" y="228" width="24" height="62" rx="11" fill={TEAL} stroke={TEAL_D} strokeWidth="4" />
      <ellipse cx="80" cy="292" rx="22" ry="9" fill={TEAL_D} />
      <ellipse cx="120" cy="292" rx="22" ry="9" fill={TEAL_D} />
      <rect x="60" y="136" width="80" height="96" rx="26" fill={TEAL} stroke={TEAL_D} strokeWidth="5" />
      <rect x="78" y="160" width="44" height="10" rx="5" fill={NAVY} opacity="0.5" />
      {arm(-1, l)}
      {arm(1, r)}
      <path d="M 100 30 L 100 8" stroke={TEAL_D} strokeWidth="6" />
      <circle cx="100" cy="8" r="9" fill={TEAL} stroke={TEAL_D} strokeWidth="3" />
      <rect x="34" y="28" width="132" height="108" rx="38" fill={TEAL} stroke={TEAL_D} strokeWidth="5" />
      <rect x="26" y="62" width="14" height="40" rx="7" fill={TEAL_D} />
      <rect x="160" y="62" width="14" height="40" rx="7" fill={TEAL_D} />
      <rect x="52" y="46" width="96" height="72" rx="24" fill={NAVY} />
      <g style={{ filter: 'drop-shadow(0 0 3px rgba(150,220,255,0.9))' }}>
        {eyes}
        {mouth}
      </g>
    </g>
  );
};

const Txt: React.FC<{ x: number; y: number; size: number; color?: string; weight?: number; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode; opacity?: number; family?: string }> = ({ x, y, size, color = C.text, weight = 900, anchor = 'middle', children, opacity = 1, family = fontFamily }) => (
  <text x={x} y={y} fontFamily={family} fontSize={size} fontWeight={weight} fill={color} textAnchor={anchor} opacity={opacity}>
    {children}
  </text>
);

const Room: React.FC = () => (
  <>
    <rect x="0" y="0" width={W} height={H} fill={BG} />
    <rect x="0" y="1090" width={W} height={H - 1090} fill="#141a38" />
  </>
);

/** A rubber stamp. */
const Stamp: React.FC<{ x: number; y: number; k: number; text: string; rot?: number; size?: number; color?: string }> = ({ x, y, k, text, rot = -8, size = 80, color = RED }) =>
  k > 0 ? (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${1.6 - 0.6 * c01(k)})`} opacity={c01(k * 2)}>
      <rect x={-text.length * size * 0.33 - 36} y={-size * 1.0} width={text.length * size * 0.66 + 72} height={size * 1.42} rx="16" fill="rgba(15,23,42,0.88)" stroke={color} strokeWidth="9" />
      <Txt x={0} y={size * 0.1} size={size} color={color === RED ? '#fecaca' : color}>{text}</Txt>
    </g>
  ) : null;

// ---- the tower, the button, the scalpel, the ball ------------------------------------------------

type BlockLook = 'ok' | 'bad' | 'new';
type Off = { dx: number; dy: number; rot: number; o: number };
const COLS = 3;
/** A tower of `n` blocks (bottom-up, left to right), base centre (x, y), block size scaled by `s`. */
export const Tower: React.FC<{ x: number; y: number; n: number; s?: number; look?: (i: number) => BlockLook; off?: (i: number) => Off | null; hide?: number[] }> = ({ x, y, n, s = 1, look = () => 'ok', off = () => null, hide = [] }) => {
  const bw = 130 * s;
  const bh = 76 * s;
  const g = 8 * s;
  const left = x - (COLS * bw + (COLS - 1) * g) / 2;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        if (hide.includes(i)) return null;
        const col = i % COLS;
        const row = Math.floor(i / COLS);
        const o = off(i) ?? { dx: 0, dy: 0, rot: 0, o: 1 };
        const bx = left + col * (bw + g) + o.dx;
        const by = y - (row + 1) * (bh + g) + o.dy;
        const lk = look(i);
        const fill = lk === 'bad' ? RED : lk === 'new' ? GREEN : BLUE;
        const stroke = lk === 'bad' ? '#7f1d1d' : lk === 'new' ? '#14532d' : BLUE_D;
        return (
          <g key={i} transform={`rotate(${o.rot} ${bx + bw / 2} ${by + bh / 2})`} opacity={c01(o.o)} style={lk === 'bad' ? { filter: 'drop-shadow(0 0 12px rgba(239,68,68,0.9))' } : undefined}>
            <rect x={bx} y={by} width={bw} height={bh} rx={10 * s} fill={fill} stroke={stroke} strokeWidth={5 * s} />
            <rect x={bx + 16 * s} y={by + 22 * s} width={bw * 0.5} height={8 * s} rx={4 * s} fill="rgba(255,255,255,0.45)" />
            <rect x={bx + 16 * s} y={by + 42 * s} width={bw * 0.32} height={8 * s} rx={4 * s} fill="rgba(255,255,255,0.35)" />
          </g>
        );
      })}
    </g>
  );
};
/** Top-left corner of block i of a tower like the above. */
export const blockAt = (x: number, y: number, i: number, s = 1) => {
  const bw = 130 * s;
  const bh = 76 * s;
  const g = 8 * s;
  const left = x - (COLS * bw + (COLS - 1) * g) / 2;
  return { bx: left + (i % COLS) * (bw + g), by: y - (Math.floor(i / COLS) + 1) * (bh + g), bw, bh };
};

/** The big red RESTART button on its base, centre (x, y); `press` pushes it down. */
export const RestartButton: React.FC<{ x: number; y: number; s?: number; k?: number; press?: number }> = ({ x, y, s = 1, k = 1, press = 0 }) =>
  k > 0 ? (
    <g transform={`translate(${x} ${y}) scale(${s * (0.6 + 0.4 * ease(k))})`} opacity={c01(k * 2)}>
      <rect x="-120" y="10" width="240" height="70" rx="20" fill="#475569" stroke="#1e293b" strokeWidth="6" />
      <ellipse cx="0" cy="14" rx="92" ry="30" fill="#7f1d1d" />
      <path d={`M -92 14 A 92 ${70 - 46 * c01(press)} 0 0 1 92 14 Z`} fill={RED} stroke="#7f1d1d" strokeWidth="6" />
      <ellipse cx="-30" cy={-26 + 30 * c01(press)} rx="26" ry={12 - 6 * c01(press)} fill="rgba(255,255,255,0.45)" />
      <Txt x={0} y={60} size={34} color="#f8fafc">RESTART</Txt>
    </g>
  ) : null;

const Scalpel: React.FC<{ x: number; y: number; s?: number; rot?: number; glow?: number }> = ({ x, y, s = 1, rot = 0, glow = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} style={glow > 0 ? { filter: `drop-shadow(0 0 ${16 * c01(glow)}px rgba(45,212,191,0.9))` } : undefined}>
    <rect x="-90" y="-11" width="100" height="22" rx="11" fill="#94a3b8" stroke="#334155" strokeWidth="4" />
    {[-70, -52, -34].map((gx) => <path key={gx} d={`M ${gx} -8 V 8`} stroke="#334155" strokeWidth="3" />)}
    <path d="M 8 -9 L 70 -9 Q 100 -6 104 6 L 8 12 Z" fill="#e2e8f0" stroke="#334155" strokeWidth="4" strokeLinejoin="round" />
  </g>
);

/** A wrecking ball on a chain from pivot (px, py), `len` long, at `angle` degrees (0 = straight down). */
export const WreckingBall: React.FC<{ px: number; py: number; len: number; angle: number; r?: number; opacity?: number; crane?: boolean | 'right' }> = ({ px, py, len, angle, r = 74, opacity = 1, crane = true }) => {
  const sd = crane === 'right' ? 1 : -1;
  const a = (angle * Math.PI) / 180;
  const bx = px + Math.sin(a) * len;
  const by = py + Math.cos(a) * len;
  const links = 14;
  return (
    <g opacity={c01(opacity)}>
      {crane && (
        <g>
          <path d={`M ${px + sd * 520} ${py - 14} L ${px - sd * 30} ${py - 14}`} stroke="#f59e0b" strokeWidth="26" strokeLinecap="round" />
          {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M ${px + sd * (20 + i * 60)} ${py - 26} l 30 24`} stroke="#92400e" strokeWidth="5" />)}
          <circle cx={px} cy={py} r="16" fill="#334155" stroke="#0f172a" strokeWidth="5" />
        </g>
      )}
      {Array.from({ length: links }, (_, i) => {
        const k = (i + 0.5) / links;
        const cx = px + (bx - px) * k;
        const cy = py + (by - py) * k * ((len - r) / len);
        return <ellipse key={i} cx={cx} cy={cy} rx="7" ry="13" transform={`rotate(${-angle} ${cx} ${cy})`} fill="none" stroke="#cbd5e1" strokeWidth="5" />;
      })}
      <circle cx={bx} cy={by} r={r} fill="#334155" stroke="#0f172a" strokeWidth="8" />
      <circle cx={bx - r * 0.35} cy={by - r * 0.35} r={r * 0.28} fill="rgba(255,255,255,0.22)" />
      <rect x={bx - 14} y={by - r - 14} width="28" height="22" rx="5" fill="#1e293b" />
    </g>
  );
};

/** A small wrecking-ball icon (for counts). */
const BallIcon: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M 0 -40 V -6" stroke="#cbd5e1" strokeWidth="6" strokeDasharray="6 4" />
    <circle cx="0" cy="16" r="24" fill="#334155" stroke="#0f172a" strokeWidth="5" />
  </g>
);

/** Four round pips: tries used. */
const Pips: React.FC<{ x: number; y: number; n: number; k?: number; label?: string }> = ({ x, y, n, k = 1, label = 'TRIES' }) =>
  k > 0 ? (
    <g transform={`translate(${x} ${y})`} opacity={c01(k * 2)}>
      <Txt x={-150} y={14} size={30} color="#cbd5e1" anchor="end">{label}</Txt>
      {[0, 1, 2, 3].map((i) => <circle key={i} cx={-110 + i * 70} cy="0" r="24" fill={i < n ? AMB : 'none'} stroke={AMB} strokeWidth="6" />)}
    </g>
  ) : null;

/** The checklist card the AI gets after each try: lines, and a result badge (✗ / ✓). */
const Checklist: React.FC<{ x: number; y: number; k: number; pass: number; fail: number; tries: number }> = ({ x, y, k, pass, fail, tries }) =>
  k > 0 ? (
    <g transform={`translate(${x} ${y})`} opacity={c01(k * 2)}>
      <rect x="0" y="0" width="330" height="300" rx="18" fill="#f8fafc" stroke="#94a3b8" strokeWidth="6" />
      <Txt x={165} y={50} size={28} color="#64748b" weight={800}>CHECKLIST</Txt>
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x="30" y={86 + i * 46} width="26" height="26" rx="6" fill={pass > 0 ? '#dcfce7' : tries > 0 ? '#fee2e2' : '#e2e8f0'} stroke={pass > 0 ? '#16a34a' : tries > 0 ? RED : '#94a3b8'} strokeWidth="4" />
          <rect x="72" y={94 + i * 46} width={i % 2 ? 170 : 210} height="11" rx="5" fill="#cbd5e1" />
        </g>
      ))}
      {tries > 0 && pass <= 0 && (
        <g transform="translate(300 20)">
          <circle r="40" fill={RED} stroke="#7f1d1d" strokeWidth="5" />
          <path d="M -16 -16 L 16 16 M 16 -16 L -16 16" stroke="#fff" strokeWidth="9" strokeLinecap="round" />
        </g>
      )}
      {pass > 0 && (
        <g transform={`translate(300 20) scale(${0.5 + 0.5 * ease(pass)})`} opacity={c01(pass * 2)}>
          <circle r="44" fill="#16a34a" stroke="#14532d" strokeWidth="5" />
          <path d="M -18 0 L -4 15 L 20 -14" stroke="#fff" strokeWidth="10" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {fail > 0 && <Txt x={165} y={350} size={30} color={RED_L} opacity={c01(fail * 2)}>never all green</Txt>}
      {pass > 0 && <Txt x={165} y={350} size={32} color={GREEN} opacity={c01(pass * 2)}>all passed</Txt>}
    </g>
  ) : null;

// ---- views ------------------------------------------------------------------------------------

const HOOK_TOWER = { x: 720, y: 1080, n: 10, bad: [4, 6, 8] };
/** How the badly placed blocks sit: shifted and tilted, so the mistake shows without colour. */
const CROOKED: Record<number, Off> = { 4: { dx: 18, dy: -4, rot: 9, o: 1 }, 6: { dx: -20, dy: -6, rot: -8, o: 1 }, 8: { dx: 28, dy: -10, rot: 13, o: 1 } };
const HOOK_BTN = { x: 209, y: 1004, s: 0.55 };

/** True when the real post's capture is in public/ (only then does it replace the drawn note). */
const hasPost = (): boolean => {
  try {
    return getStaticFiles().some((f) => f.name === POST.src);
  } catch {
    return false;
  }
};
/** Where the post card sits: the drawn note's box (above the tower, left of the crane). */
const POST_AT = { x: 110, y: 110, w: 860, h: 310, pad: 18 };

/**
 * The real post (a cropped capture of the X page, header + the lines that matter), on a white card
 * that pops in on "rule"; its credit sits small under its left edge (clear of the crane arm, y ≈ 456, x ≥ 900). The image keeps its own aspect, centred
 * in the card.
 */
const PostCard: React.FC<{ k: number }> = ({ k }) => {
  const b = POST_AT;
  const sc = 0.9 + 0.1 * ease(c01(k));
  return (
    <g opacity={c01(k * 2)} transform={`translate(${b.x + b.w / 2} ${b.y + b.h / 2}) scale(${sc}) rotate(-1.5) translate(${-b.w / 2} ${-b.h / 2})`}>
      <rect x="0" y="0" width={b.w} height={b.h} rx="18" fill="#ffffff" stroke="#cbd5e1" strokeWidth="4" />
      <image href={staticFile(POST.src)} x={b.pad} y={b.pad} width={b.w - 2 * b.pad} height={b.h - 2 * b.pad} preserveAspectRatio="xMidYMid meet" />
      <Txt x={8} y={b.h + 34} size={24} anchor="start" weight={600} color="#cbd5e1">{POST.credit}</Txt>
    </g>
  );
};

/** Frame 0 and the rule: the robot building, getting stuck, then the rule applied with the ball. */
const HookView: React.FC<{ s: S<'hook'> }> = ({ s }) => {
  const jitter = s.shake > 0 ? Math.sin(s.tc * 55) * 7 * c01(s.shake) : 0;
  const shares = Math.round(lerp(1200, 48300, ease(s.shares)));
  const likes = Math.round(lerp(3400, 126000, ease(s.shares)));
  const fmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : `${n}`);
  const note = '“Let the loop restart.”';
  const red = s.red > 0;
  const sw = oneSwing(s.swingU);
  const ballIn = s.press > 0;
  const gone = ballIn && sw.smash >= 1;
  // The block in flight: from the robot's hand to its slot, on an arc.
  const slot = blockAt(HOOK_TOWER.x, HOOK_TOWER.y, s.placed);
  const hand = { x: 420, y: 800 };
  const f = ease(s.carry);
  const fx = lerp(hand.x, slot.bx, f);
  const fy = lerp(hand.y, slot.by, f) - 170 * Math.sin(Math.PI * f);
  const carrying = s.carry > 0 && s.placed < HOOK_BLOCKS.to;
  // The next block that won't sit: flies up, bounces off the crooked ones, stays tilted in the hand.
  const top = blockAt(HOOK_TOWER.x, HOOK_TOWER.y, HOOK_BLOCKS.to);
  const trying = s.placed >= HOOK_BLOCKS.to && s.attempt > 0 && s.note <= 0;
  const a = ease(s.attempt);
  const bump = s.bumpT > 0 ? Math.abs(Math.sin(s.bumpT * 9)) * 46 * Math.exp(-2.4 * s.bumpT) : 0;
  const ax = lerp(hand.x, top.bx + 30, a);
  const ay = lerp(hand.y, top.by - 40, a) - 140 * Math.sin(Math.PI * Math.min(1, a)) - bump;
  const off = (i: number): Off | null => {
    const c = CROOKED[i] ?? null;
    if (!ballIn || sw.smash <= 0) return c;
    const k = sw.smash;
    const vx = -(180 + ((i * 53) % 240));
    const vy = -240 - ((i * 37) % 220);
    return { dx: (c?.dx ?? 0) + vx * k * 1.5, dy: (c?.dy ?? 0) + vy * k + 1000 * k * k, rot: (c?.rot ?? 0) + ((i * 71) % 140) * k * (i % 2 ? 1 : -1), o: 1 - c01((k - 0.6) / 0.4) };
  };
  // Arms: right carries blocks; left goes to the button on "tear" and presses it on "throw".
  const armR = carrying ? 150 - 40 * f : trying ? 140 : 25;
  // Hook: the hand rises to hover just above the button. Rule: it slams down onto it.
  const armL = s.press > 0 ? lerp(140, 40, ease(s.press)) : lerp(10, 140, ease(s.reach));
  const click = s.press >= 1 && s.swingU < 0.9 ? 1 - c01(s.swingU / 0.9) : 0;
  return (
    <>
      <Room />
      <circle cx={640} cy={700} r={420} fill={red && !gone ? `rgba(239,68,68,${0.06 * c01(s.red)})` : 'rgba(45,212,191,0.05)'} />
      {!gone && (
        <g transform={`translate(${jitter} 0)`}>
          <Tower x={HOOK_TOWER.x} y={HOOK_TOWER.y} n={s.placed} look={(i) => (red && HOOK_TOWER.bad.includes(i) ? 'bad' : 'ok')} off={off} />
        </g>
      )}
      {s.fresh > 0 && (
        <g opacity={c01(s.fresh * 2)} transform={`translate(0 ${-180 * (1 - ease(s.fresh))})`}>
          <Tower x={HOOK_TOWER.x} y={HOOK_TOWER.y} n={1} look={() => 'new'} />
        </g>
      )}
      {carrying && (
        <g transform={`translate(${fx} ${fy}) rotate(${-12 * (1 - f)})`}>
          <rect x="0" y="0" width="130" height="76" rx="10" fill={BLUE} stroke={BLUE_D} strokeWidth="5" />
          <rect x="16" y="22" width="65" height="8" rx="4" fill="rgba(255,255,255,0.45)" />
        </g>
      )}
      {trying && (
        <g transform={`translate(${ax} ${ay}) rotate(${-14 + 6 * Math.sin(s.tc * 7) * c01(s.bumpT)})`}>
          <rect x="0" y="0" width="130" height="76" rx="10" fill={BLUE} stroke={BLUE_D} strokeWidth="5" />
          <rect x="16" y="22" width="65" height="8" rx="4" fill="rgba(255,255,255,0.45)" />
        </g>
      )}
      {ballIn && <WreckingBall px={930} py={470} len={340} angle={sw.angle} r={84} opacity={c01(s.press * 3)} crane="right" />}
      <rect x={HOOK_BTN.x - 22} y={HOOK_BTN.y + 44} width="44" height={1100 - HOOK_BTN.y - 44} fill="#334155" stroke="#1e293b" strokeWidth="4" />
      <RestartButton x={HOOK_BTN.x} y={HOOK_BTN.y} s={HOOK_BTN.s} press={c01((s.press - 0.75) / 0.25)} />
      {click > 0 && (
        <g opacity={click}>
          {Array.from({ length: 10 }, (_, i) => {
            const a = Math.PI + (i / 9) * Math.PI;
            const r0 = 70 + 50 * (1 - click);
            return <path key={i} d={`M ${HOOK_BTN.x + Math.cos(a) * r0} ${HOOK_BTN.y - 20 + Math.sin(a) * r0} l ${Math.cos(a) * 40} ${Math.sin(a) * 40}`} stroke={AMB} strokeWidth="8" strokeLinecap="round" />;
          })}
          <Txt x={HOOK_BTN.x - 70} y={HOOK_BTN.y - 130} size={50} color={AMB}>CLICK!</Txt>
        </g>
      )}
      <Robot x={320} y={1100} s={1.35} f={s.bot} l={{ a: armL }} r={{ a: armR }} />
      {s.q > 0 && s.note <= 0 && <Txt x={850} y={420} size={230} color={AMB} opacity={c01(s.q * 2) * (0.75 + 0.25 * Math.abs(Math.sin(s.tc * 2.5)))}>?</Txt>}
      {s.post > 0 && hasPost() && <PostCard k={s.post} />}
      {s.note > 0 && !(s.post > 0 && hasPost()) && (
        <g transform="translate(110 120)" opacity={c01(s.note * 3)}>
          <g transform="rotate(-2 430 150)">
            <rect x="0" y="0" width="860" height="300" rx="16" fill="#fefce8" stroke="#a16207" strokeWidth="5" />
            <Txt x={40} y={64} size={30} anchor="start" color="#a16207" weight={800} family={MONO}>rules for AI agents</Txt>
            <Txt x={430} y={170} size={66} color={INK}>{note.slice(0, Math.round(note.length * c01(s.note)))}</Txt>
            <g opacity={c01(s.shares * 4)}>
              <Txt x={250} y={258} size={36} color="#be123c">{`♥ ${fmt(likes)}`}</Txt>
              <Txt x={600} y={258} size={36} color="#0369a1">{`↻ ${fmt(shares)}`}</Txt>
            </g>
          </g>
        </g>
      )}
    </>
  );
};

const TestView: React.FC<{ s: S<'test'> }> = ({ s }) => (
  <>
    <Room />
    {Array.from({ length: 29 }, (_, i) => {
      const col = i % 6;
      const row = Math.floor(i / 6);
      const k = c01(s.wall * 29 - i);
      return k > 0 ? (
        <g key={i} transform={`translate(${105 + col * 150} ${110 + row * 110})`} opacity={k}>
          <rect x="0" y="0" width="130" height="90" rx="12" fill="#f8fafc" stroke="#94a3b8" strokeWidth="4" />
          <rect x="16" y="22" width="80" height="9" rx="4" fill="#cbd5e1" />
          <rect x="16" y="44" width="98" height="9" rx="4" fill="#cbd5e1" />
          <rect x="16" y="66" width="60" height="9" rx="4" fill="#cbd5e1" />
        </g>
      ) : null;
    })}
    <Txt x={540} y={720} size={44} color="#e2e8f0" opacity={c01(s.wall * 2)}>real coding jobs</Txt>
    <g opacity={c01(s.bots * 2)}>
      <Robot x={540} y={1150} s={1.15} f={s.big} l={{ a: 20 }} r={{ a: 40 }} />
    </g>
  </>
);

/** Little tower icon that crumbles (start fresh) or gets a patch (keep fixing). */
const BarsView: React.FC<{ s: S<'bars'> }> = ({ s }) => {
  const bar = (y: number, label: string, v: number, k: number, color: string) => (
    <g transform={`translate(110 ${y})`} opacity={c01(k * 3)}>
      <Txt x={0} y={-24} size={40} anchor="start" color="#e2e8f0">{label}</Txt>
      <rect x="0" y="0" width="860" height="110" rx="24" fill="#1e293b" stroke="#475569" strokeWidth="5" />
      <rect x="6" y="6" width={Math.max(0, (848 * v * ease(k)) / 100)} height="98" rx="20" fill={color} />
      <Txt x={830} y={78} size={64} anchor="end" color="#f8fafc">{`${Math.round(v * ease(k))}%`}</Txt>
    </g>
  );
  return (
    <>
      <Room />
      <Txt x={540} y={300} size={40} color="#cbd5e1" opacity={c01(s.pips * 2)}>jobs finished</Txt>
      {bar(470, 'START FRESH every try', RATES.fresh, s.fresh, RED)}
      {bar(770, 'KEEP FIXING its work', RATES.fix, s.fix, GREEN)}
      <Stamp x={400} y={560} k={s.stamp} text="RULE LOSES" size={70} rot={-7} />
      <Robot x={540} y={1180} s={0.7} f={{ mood: s.stamp > 0 ? 'smug' : 'focus', blink: 0, look: 0 }} />
    </>
  );
};

const JobView: React.FC<{ s: S<'job'> }> = ({ s }) => (
  <>
    <Room />
    {s.card > 0 && (
      <g transform={`translate(90 ${120 + (1 - ease(s.card)) * 30})`} opacity={c01(s.card * 2)}>
        <rect x="0" y="0" width="900" height="200" rx="20" fill="#f8fafc" stroke="#94a3b8" strokeWidth="6" />
        <Txt x={36} y={56} size={28} anchor="start" weight={800} color="#64748b">REAL TASK · open-source web code</Txt>
        <Txt x={36} y={138} size={38} anchor="start" color={INK} family={MONO} weight={700}>{TASK}</Txt>
      </g>
    )}
    {s.browser > 0 && (
      <g transform="translate(140 400)" opacity={c01(s.browser * 2)}>
        <rect x="0" y="0" width="800" height="520" rx="22" fill="#f8fafc" stroke="#475569" strokeWidth="6" />
        <rect x="0" y="0" width="800" height="70" rx="22" fill="#e2e8f0" />
        {[0, 1, 2].map((i) => <circle key={i} cx={36 + i * 30} cy="35" r="9" fill={['#f87171', '#fbbf24', '#4ade80'][i]} />)}
        <rect x="140" y="16" width="600" height="38" rx="19" fill="#ffffff" stroke="#cbd5e1" strokeWidth="3" />
        <Txt x={164} y={45} size={24} anchor="start" color="#64748b" family={MONO} weight={600}>DELETE /page</Txt>
        <g transform="translate(400 180)"><circle r="56" fill="none" stroke="#b91c1c" strokeWidth="14" /><path d="M -38 38 L 38 -38" stroke="#b91c1c" strokeWidth="14" strokeLinecap="round" /></g>
        <Txt x={400} y={300} size={72} color={INK}>Not allowed</Txt>
        {s.allow > 0 && (
          <g opacity={c01(s.allow * 2)} transform={`translate(400 ${430 + (1 - ease(s.allow)) * 20})`}>
            <rect x="-330" y="-60" width="660" height="90" rx="20" fill="#dcfce7" stroke="#16a34a" strokeWidth="5" />
            <Txt x={0} y={4} size={50} color="#166534">Allowed: GET, HEAD</Txt>
          </g>
        )}
      </g>
    )}
    <Robot x={150} y={1180} s={0.75} f={{ mood: 'focus', blink: 0, look: 0.6 }} />
  </>
);

const T = { x: 500, y: 1080 };
const BAD = [5, 8];

/** The shared tower picture for the real job: fixing, the button, the rescue. */
const TowerView: React.FC<{ s: S<'tower'> }> = ({ s }) => {
  // Block 8 is lifted first, then block 5.
  const ids = [8, 5];
  const repA = (s.liftIdx === 0 && s.lift >= 1) || s.liftIdx === 1;
  const repB = s.liftIdx === 1 && s.lift >= 1;
  const look = (i: number) => {
    if (s.pass > 0) return i === 8 || i === 5 ? 'new' : 'ok';
    if (i === 8 && repA) return 'new';
    if (i === 5 && repB) return 'new';
    return BAD.includes(i) ? 'bad' : 'ok';
  };
  // The lifted block slides out up-right, a clean one slides back in.
  const active = ids[s.liftIdx];
  const L = s.lift;
  const off = (i: number): Off | null => {
    if (i !== active || L <= 0 || L >= 1) return null;
    if (L < 0.45) return { dx: 420 * ease(L / 0.45), dy: -60 * ease(L / 0.45), rot: 14 * ease(L / 0.45), o: 1 - c01((L - 0.3) / 0.15) };
    if (L < 0.6) return { dx: 0, dy: 0, rot: 0, o: 0 };
    return { dx: 420 * (1 - ease((L - 0.6) / 0.4)), dy: 0, rot: 0, o: 1 };
  };
  const lookL = (i: number) => (i === active && L >= 0.6 && L < 1 ? 'new' : look(i));
  const blk = blockAt(T.x, T.y, active);
  const scal = L > 0 && L < 0.6 ? c01(L / 0.12) * (1 - c01((L - 0.5) / 0.1)) : 0;
  const patching = s.patch > 0 && s.pass <= 0;
  return (
    <>
      <Room />
      {(s.card > 0 || s.tries > 0 || s.task > 0) && <Pips x={590} y={110} n={s.tries} />}
      {s.task > 0 && (
        <g transform="translate(50 190)" opacity={c01(s.task * 2)}>
          <rect x="0" y="0" width="610" height="130" rx="18" fill="#f8fafc" stroke="#94a3b8" strokeWidth="5" />
          <Txt x={28} y={52} size={34} anchor="start" color={INK}>a real job: a small fix on a website</Txt>
          <Txt x={28} y={100} size={24} anchor="start" color="#64748b" family={MONO} weight={700}>{TASK}</Txt>
        </g>
      )}
      <Tower x={T.x} y={T.y} n={10} look={lookL} off={off} />
      {patching && (
        <g transform={`translate(${blockAt(T.x, T.y, BAD[(Math.floor(s.tries) + 1) % 2]).bx + 30} ${blockAt(T.x, T.y, BAD[(Math.floor(s.tries) + 1) % 2]).by + 20}) rotate(${-30 + 40 * Math.sin(s.patch * Math.PI * 2)})`}>
          <rect x="-8" y="0" width="16" height="70" rx="6" fill="#94a3b8" stroke="#334155" strokeWidth="3" />
          <path d="M -22 -6 a 22 22 0 1 1 44 0 l -10 8 h -24 Z" fill="#94a3b8" stroke="#334155" strokeWidth="3" />
        </g>
      )}
      {scal > 0 && <g opacity={scal}><Scalpel x={blk.bx - 40 + 60 * c01(L / 0.3)} y={blk.by + blk.bh / 2} s={1.2} glow={1} /></g>}
      <Robot x={170} y={1110} s={1.0} f={s.bot} l={{ a: 15 }} r={{ a: patching ? 70 + 20 * Math.sin(s.patch * Math.PI * 2) : s.btn > 0 ? 60 : 25 }} />
      <Checklist x={700} y={180} k={s.card} pass={s.pass} fail={s.fail} tries={s.tries} />
      {s.btn > 0 && (
        <g>
          <RestartButton x={880} y={980} s={0.62} k={s.btn} press={s.lift > 0 && s.lift < 0.3 ? 1 : 0} />
          {s.dial > 0 && (
            <g transform="translate(880 850)" opacity={c01(s.dial * 2)}>
              <path d="M -120 0 A 120 120 0 0 1 120 0" stroke="#475569" strokeWidth="14" fill="none" />
              {['one file', 'a folder', 'everything'].map((lb, i) => {
                const a = Math.PI * (1 - i / 2);
                return (
                  <g key={i}>
                    <circle cx={Math.cos(a) * 120} cy={-Math.sin(a) * 120} r="12" fill={i === 0 ? TEAL : i === 2 ? RED : AMB} />
                    <Txt x={i === 2 ? 70 : Math.cos(a) * 120} y={i === 1 ? -150 : 44} size={28} color="#e2e8f0">{lb}</Txt>
                  </g>
                );
              })}
              {(() => {
                const a = Math.PI * (1 - ease(s.needle));
                return <path d={`M 0 0 L ${Math.cos(a) * 96} ${-Math.sin(a) * 96}`} stroke="#f8fafc" strokeWidth="9" strokeLinecap="round" />;
              })()}
              <circle r="14" fill="#f8fafc" />
            </g>
          )}
          {s.note > 0 && <Txt x={880} y={1075} size={28} color={AMB} opacity={c01(s.note * 2)}>it picks what goes</Txt>}
        </g>
      )}
    </>
  );
};

const PressesView: React.FC<{ s: S<'presses'> }> = ({ s }) => (
  <>
    <Room />
    <Txt x={540} y={200} size={44} color="#e2e8f0">its presses on the button</Txt>
    <Txt x={540} y={260} size={32} color="#94a3b8">over all its runs</Txt>
    {STRONG_TICKS.map((kind, i) => {
      const k = c01(s.ticks[i]);
      const x = 540 + (i - 3) * 130;
      const y = 470 - (1 - k) * 40;
      const m = kind === 'f' ? c01(s.scal) : 0;
      return k > 0 ? (
        <g key={i} opacity={k}>
          <g opacity={1 - m}>
            <rect x={x - 46} y={y - 22} width="92" height="44" rx="22" fill={kind === 'a' && s.scal > 0 ? '#64748b' : AMB} />
          </g>
          {m > 0 && <g opacity={m}><Scalpel x={x - 10} y={y} s={0.75} rot={-35} glow={m} /></g>}
          {kind === 'a' && s.scal > 0 && <g opacity={c01(s.scal)}><BallIcon x={x} y={y + 70} s={0.8} /></g>}
        </g>
      ) : null;
    })}
    {s.label > 0 && (
      <g opacity={c01(s.label * 2)}>
        <Txt x={540} y={680} size={60} color={TEAL}>7 presses</Txt>
        <Txt x={540} y={750} size={40} color="#e2e8f0">5 for a single file</Txt>
      </g>
    )}
    <Robot x={540} y={1180} s={1.0} f={s.bot} l={{ a: 20 }} r={{ a: 120, hold: <Scalpel x={0} y={0} s={0.55} rot={-60} glow={1} /> }} />
  </>
);

const WeakView: React.FC<{ s: S<'weak'> }> = ({ s }) => {
  const sw = swingAt(s.swingT);
  const TX = 690;
  const TY = 1000;
  const ts = 1;
  const off = (i: number): Off | null => {
    if (sw.restack > 0) return { dx: 0, dy: -260 * (1 - ease(sw.restack)) * (1 + (i % 3) * 0.2), rot: 0, o: c01(sw.restack * 2) };
    if (sw.smash <= 0) return null;
    const k = sw.smash;
    const vx = 160 + ((i * 53) % 220);
    const vy = -260 - ((i * 37) % 200);
    return { dx: vx * k * 1.6, dy: vy * k + 900 * k * k, rot: ((i * 71) % 120) * k * (i % 2 ? 1 : -1), o: 1 - c01((k - 0.7) / 0.3) };
  };
  const n = Math.round(WEAK_PRESSES * c01(s.count));
  return (
    <>
      <Room />
      <rect x="0" y={TY} width={W} height="10" fill="#334155" />
      <Tower x={TX} y={TY} n={10} s={ts} off={off} look={(i) => (i === 4 || i === 7 ? 'bad' : 'ok')} />
      <WreckingBall px={500} py={330} len={500} angle={s.ball > 0 ? sw.angle : -55} r={96} opacity={1} />
      {sw.smash > 0 && sw.smash < 0.4 && (
        <g opacity={1 - sw.smash / 0.4}>
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return <path key={i} d={`M ${560 + Math.cos(a) * 70} ${820 + Math.sin(a) * 70} l ${Math.cos(a) * 70} ${Math.sin(a) * 70}`} stroke={AMB} strokeWidth="9" strokeLinecap="round" />;
          })}
        </g>
      )}
      <Robot x={150} y={TY} s={0.75} f={s.bot} l={{ a: 30 }} r={{ a: 150 }} />
      <Txt x={150} y={TY + 50} size={30} color="#e2e8f0">WEAKER</Txt>
      <g transform="translate(930 200)">
        <Txt x={0} y={0} size={110} color={RED_L}>{n}</Txt>
        <Txt x={0} y={50} size={30} color="#cbd5e1">presses</Txt>
        <Txt x={0} y={90} size={26} color="#94a3b8">mostly everything</Txt>
      </g>
      <Stamp x={600} y={560} k={s.stamp} text="LOST EITHER WAY" size={56} rot={-4} />
    </>
  );
};

const OverallView: React.FC<{ s: S<'overall'> }> = ({ s }) => {
  const bar = (y: number, label: string, v: number, color: string) => (
    <g transform={`translate(110 ${y})`} opacity={c01(s.bars * 2)}>
      <Txt x={0} y={-16} size={32} anchor="start" color="#e2e8f0">{label}</Txt>
      <rect x="0" y="0" width="680" height="70" rx="18" fill="#1e293b" stroke="#475569" strokeWidth="4" />
      <rect x="5" y="5" width={(670 * v * ease(s.bars)) / 100} height="60" rx="14" fill={color} />
      <Txt x={700} y={52} size={46} anchor="start" color={color}>{`${v}%`}</Txt>
    </g>
  );
  const row = (y: number, label: string, greens: number[]) => (
    <g transform={`translate(290 ${y})`} opacity={c01(s.chips * 2)}>
      <Txt x={-20} y={60} size={32} anchor="end" color="#cbd5e1">{label}</Txt>
      {Array.from({ length: RESCUE.of }, (_, i) => {
        const g = c01(greens[i] ?? 0);
        return (
          <g key={i} transform={`translate(${30 + i * 140} 0)`}>
            <rect x="0" y="0" width="120" height="90" rx="14" fill={RED} />
            <rect x="0" y="0" width="120" height="90" rx="14" fill={GREEN} opacity={g} />
            {g > 0.5 && <path d="M 36 46 L 54 64 L 86 28" stroke="#14532d" strokeWidth="10" fill="none" strokeLinecap="round" strokeLinejoin="round" />}
          </g>
        );
      })}
    </g>
  );
  return (
    <>
      <Room />
      <Txt x={540} y={120} size={34} color="#94a3b8" opacity={c01(s.bars * 2)}>the stronger AI · all jobs</Txt>
      {bar(220, 'KEEP FIXING', RATES.fix, '#94a3b8')}
      {bar(360, 'WITH THE BUTTON', RATES.button, TEAL)}
      {s.noise > 0 && (
        <g opacity={c01(s.noise * 2)}>
          <path d="M 945 230 h 20 v 190 h -20" stroke={AMB} strokeWidth="5" fill="none" />
          <Txt x={890} y={480} size={30} color={AMB}>within noise</Txt>
        </g>
      )}
      <Txt x={540} y={620} size={36} color="#e2e8f0" opacity={c01(s.chips * 2)}>the 4 jobs that needed the button</Txt>
      {row(680, 'just fixing', [])}
      {row(820, 'with button', s.green.slice(0, RESCUE.saved))}
      {s.hint > 0 && (
        <g opacity={c01(s.hint * 2)}>
          <rect x={370} y={980} width={340} height={64} rx={32} fill="none" stroke={AMB} strokeWidth="4" strokeDasharray="12 8" />
          <Txt x={540} y={1024} size={32} color={AMB}>n = 4 · a hint</Txt>
        </g>
      )}
    </>
  );
};


/** A cast cut-out (author avatar), bottom-centre at (x, y), `h` tall; `k` fades/slides it in. */
const Cut: React.FC<{ src: string; x: number; y: number; h: number; k?: number }> = ({ src, x, y, h, k = 1 }) =>
  k > 0 ? (
    <g opacity={c01(k * 2)} transform={`translate(${x} ${y + (1 - c01(k)) * 40})`}>
      <image href={staticFile(src)} x={-h / 2} y={-h} width={h} height={h} />
    </g>
  ) : null;

const PATCHES: [number, number, number, string][] = [[40, 90, -6, '#fde047'], [250, 60, 5, '#fda4af'], [130, 210, 4, '#fde047'], [300, 230, -5, '#a5f3fc'], [60, 330, 7, '#fda4af'], [250, 340, -3, '#fde047']];

/** The viewer's own version: the author patching a slide for hours, pages going in the bin. */
const RelateView: React.FC<{ s: S<'relate'> }> = ({ s }) => {
  const sh = s.shudder > 0 ? Math.sin(s.tc * 50) * 6 * c01(s.shudder) * (1 - c01((s.shudder - 0.6) / 0.4) * 0.5) : 0;
  const u = s.toss;
  const px = lerp(420, 900, u);
  const py = lerp(760, 960, u) - 260 * Math.sin(Math.PI * u);
  return (
    <>
      <Room />
      <g transform={`translate(${560 + sh} 150) rotate(2)`}>
        <rect x="0" y="0" width="460" height="460" rx="14" fill="#f8fafc" stroke="#94a3b8" strokeWidth="6" />
        <rect x="0" y="0" width="460" height="56" rx="14" fill="#e2e8f0" />
        <rect x="24" y="18" width="220" height="20" rx="8" fill="#94a3b8" />
        {[0, 1, 2, 3].map((i) => <rect key={i} x="30" y={90 + i * 90} width={i % 2 ? 300 : 380} height="40" rx="8" fill="#cbd5e1" />)}
        {[[40, 110, 360, 150], [50, 300, 330, 260], [60, 380, 300, 410]].map(([a, b, c, d], i) => <path key={i} d={`M ${a} ${b} L ${c} ${d}`} stroke={RED} strokeWidth="9" strokeLinecap="round" />)}
        {PATCHES.slice(0, s.patches).map(([x, y, r, col], i) => <rect key={i} x={x} y={y} width="120" height="90" rx="6" fill={col} stroke="rgba(0,0,0,0.25)" strokeWidth="3" transform={`rotate(${r} ${x + 60} ${y + 45})`} />)}
        <Txt x={230} y={500} size={30} color="#94a3b8">slide 7 · version 23</Txt>
      </g>
      <g transform="translate(900 1000)">
        <path d="M -80 -90 L 80 -90 L 64 60 L -64 60 Z" fill="#475569" stroke="#1e293b" strokeWidth="6" />
        {[-40, 0, 36].map((x, i) => <circle key={i} cx={x} cy={-96 - (i % 2) * 14} r="30" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="4" />)}
      </g>
      <circle cx={px} cy={py} r="26" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="4" />
      <Cut src="avatar/avatar-laptop.png" x={300} y={1120} h={640} k={s.avatar} />
    </>
  );
};

/** The score barely moves; the two robots, each with its own button. */
const DuoView: React.FC<{ s: S<'duo'> }> = ({ s }) => {
  const v = lerp(RATES.fix, RATES.button, ease(s.meter));
  const ang = (pct: number) => Math.PI * (1 - pct / 100);
  return (
    <>
      <Room />
      <g transform="translate(540 470)">
        <path d="M -300 0 A 300 300 0 0 1 300 0" stroke="#334155" strokeWidth="40" fill="none" />
        <path d={`M ${Math.cos(ang(RATES.fix)) * 300} ${-Math.sin(ang(RATES.fix)) * 300} A 300 300 0 0 1 ${Math.cos(ang(v)) * 300} ${-Math.sin(ang(v)) * 300}`} stroke={TEAL} strokeWidth="40" fill="none" />
        <path d={`M 0 0 L ${Math.cos(ang(v)) * 250} ${-Math.sin(ang(v)) * 250}`} stroke="#f8fafc" strokeWidth="12" strokeLinecap="round" />
        <circle r="22" fill="#f8fafc" />
        <Txt x={0} y={90} size={44} color="#e2e8f0">score with the button</Txt>
        <Txt x={0} y={150} size={34} color="#94a3b8">barely moved</Txt>
      </g>
      <g opacity={c01(s.bots * 2)}>
        <Robot x={300} y={1120} s={1.0} f={s.big} l={{ a: 15 }} r={{ a: 50 }} />
        <RestartButton x={440} y={1050} s={0.45} />
        <Txt x={300} y={1180} size={30} color="#e2e8f0">STRONGER</Txt>
        <Robot x={760} y={1120} s={0.72} f={s.small} l={{ a: 15 }} r={{ a: 50 }} />
        <RestartButton x={870} y={1065} s={0.38} />
        <Txt x={760} y={1180} size={30} color="#e2e8f0">WEAKER</Txt>
        <Txt x={540} y={830} size={120} color={AMB}>?</Txt>
      </g>
    </>
  );
};

const VerdictView: React.FC<{ s: S<'verdict'> }> = ({ s }) => (
  <>
    <Room />
    <g opacity={c01(s.l1 * 2)}>
      <Txt x={540} y={190} size={72} color="#e2e8f0">Keep fixing.</Txt>
    </g>
    <g opacity={c01(s.l2 * 2)}>
      <Txt x={540} y={310} size={50} color={TEAL}>Stuck? Try the scalpel</Txt>
      <Txt x={540} y={375} size={50} color={TEAL}>before the wrecking ball.</Txt>
    </g>
    <WreckingBall px={980} py={500} len={250} angle={4 * Math.sin(s.tc * 1.3)} r={58} opacity={0.45} crane={false} />
    <Tower x={560} y={1080} n={12} s={0.85} look={(i) => (i === 5 || i === 8 ? 'new' : 'ok')} />
    <Scalpel x={330} y={720} s={1.5} rot={-30} glow={1} />
    <Robot x={150} y={1110} s={0.8} f={s.bot} l={{ a: 15 }} r={{ a: 40 }} />
  </>
);

export const RestartStory: React.FC<AnimProps & RestartStoryProps> = ({ t, beats, dur, vertical, mode, cues }) => {
  const s = frameState({ mode, cues }, t, beats, dur);
  const scale = vertical ? 1 : 1080 / 1230;
  return (
    <div style={{ position: 'absolute', left: vertical ? 0 : (1920 - W * scale) / 2, top: vertical ? 200 : 0, width: W, height: H, transform: `scale(${scale})`, transformOrigin: 'top left', overflow: 'hidden' }}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, width: W, height: H }}>
        {s.view === 'hook' && <HookView s={s} />}
        {s.view === 'relate' && <RelateView s={s} />}
        {s.view === 'duo' && <DuoView s={s} />}
        {s.view === 'test' && <TestView s={s} />}
        {s.view === 'bars' && <BarsView s={s} />}
        {s.view === 'job' && <JobView s={s} />}
        {s.view === 'tower' && <TowerView s={s} />}
        {s.view === 'presses' && <PressesView s={s} />}
        {s.view === 'weak' && <WeakView s={s} />}
        {s.view === 'overall' && <OverallView s={s} />}
        {s.view === 'verdict' && <VerdictView s={s} />}
      </svg>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 70, background: `linear-gradient(${C.bg0}, transparent)` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 110, background: `linear-gradient(transparent, ${C.bg0})` }} />
    </div>
  );
};
