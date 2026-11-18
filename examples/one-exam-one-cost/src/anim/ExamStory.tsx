// ExamStory: reel 34 (2026-11-17), "I taught a small AI one new thing. Afterwards, it got worse at doing
// what it's told. And it kept passing its exam." Classic animation drawn in code; every example on screen
// is real (an ARC-Easy question, an IFEval instruction, commands from the experiment). State in
// ExamStory.state.ts.
import React from 'react';
import { staticFile } from 'remotion';
import { C } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import type { AnimProps } from './types.ts';
import { INSTRUCTION, QUIZ, PRACTISED, UNSEEN, IFEVAL, frameState, type ExamStoryProps, type ExamStoryState, type Face } from './ExamStory.state.ts';

export { frameState };
export type { ExamStoryProps };

type S<V extends ExamStoryState['view']> = Extract<ExamStoryState, { view: V }>;
const c01 = (x: number) => (Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const W = 1080;
const H = 1230;
const TEAL = '#2dd4bf';
const TEAL_D = '#0f766e';
const NAVY = '#0f1b3d';
const RED = '#ef4444';
const INK = '#1e293b';
const EYE = '#f2fbff';
const NOTE_Y = '#fde68a';

// ---- the robot --------------------------------------------------------------------------------

type Arm = { a: number; hold?: React.ReactNode };
/**
 * A cartoon robot, feet at (x, y), `s` scale (1 = 300 px tall). Arms are angles in degrees from
 * hanging down (positive = forward/up on that side); `hold` is drawn at the hand.
 */
const Robot: React.FC<{ x: number; y: number; s?: number; f: Face; l?: Arm; r?: Arm; tilt?: number; seated?: boolean; dim?: number; coat?: boolean }> = ({ x, y, s = 1, f, l = { a: 10 }, r = { a: 10 }, tilt = 0, seated = false, dim = 0, coat = false }) => {
  const arm = (side: -1 | 1, A: Arm) => {
    const sx = 100 + side * 42;
    const sy = 150;
    const len = 62;
    const hx2 = sx + side * Math.sin((A.a * Math.PI) / 180) * len;
    const hy = sy + Math.cos((A.a * Math.PI) / 180) * len;
    return (
      <g>
        <path d={`M ${sx} ${sy} L ${hx2} ${hy}`} stroke={TEAL_D} strokeWidth="20" strokeLinecap="round" />
        <path d={`M ${sx} ${sy} L ${hx2} ${hy}`} stroke={TEAL} strokeWidth="13" strokeLinecap="round" />
        <circle cx={hx2} cy={hy} r="11" fill={TEAL} stroke={TEAL_D} strokeWidth="3" />
        {A.hold && <g transform={`translate(${hx2} ${hy})`}>{A.hold}</g>}
      </g>
    );
  };
  // Face on the screen (screen 55..145 x 48..112, centre 100, 80).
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
    ) : f.mood === 'smug' ? (
      <path d="M 86 99 Q 102 106 116 94" stroke={EYE} strokeWidth="4" fill="none" strokeLinecap="round" />
    ) : (
      <path d="M 84 97 Q 100 110 116 97" stroke={EYE} strokeWidth="4" fill="none" strokeLinecap="round" />
    );
  return (
    <g transform={`translate(${x - 100 * s} ${y - 300 * s}) scale(${s}) rotate(${tilt} 100 300)`} opacity={1 - 0.65 * c01(dim)}>
      {!seated && (
        <>
          <rect x="70" y="228" width="24" height="62" rx="11" fill={TEAL} stroke={TEAL_D} strokeWidth="4" />
          <rect x="106" y="228" width="24" height="62" rx="11" fill={TEAL} stroke={TEAL_D} strokeWidth="4" />
          <ellipse cx="80" cy="292" rx="22" ry="9" fill={TEAL_D} />
          <ellipse cx="120" cy="292" rx="22" ry="9" fill={TEAL_D} />
        </>
      )}
      <rect x="60" y="136" width="80" height="96" rx="26" fill={TEAL} stroke={TEAL_D} strokeWidth="5" />
      <rect x="78" y="160" width="44" height="10" rx="5" fill={NAVY} opacity="0.5" />
      {coat && (
        <g>
          <path d="M 56 140 L 144 140 L 150 246 L 50 246 Z" fill="#ffffff" stroke="#94a3b8" strokeWidth="4" />
          <path d="M 100 140 L 84 186 L 100 246 M 100 140 L 116 186" stroke="#94a3b8" strokeWidth="4" fill="none" />
          <rect x="112" y="200" width="24" height="18" rx="3" fill="none" stroke="#94a3b8" strokeWidth="3" />
          <path d="M 70 150 Q 64 200 92 214" stroke="#334155" strokeWidth="5" fill="none" />
          <circle cx="94" cy="216" r="8" fill="#94a3b8" stroke="#334155" strokeWidth="3" />
        </g>
      )}
      {arm(-1, l)}
      {arm(1, r)}
      <path d="M 100 30 L 100 8" stroke={TEAL_D} strokeWidth="6" />
      <circle cx="100" cy="8" r="9" fill={TEAL} stroke={TEAL_D} strokeWidth="3" />
      <rect x="34" y="28" width="132" height="108" rx="38" fill={TEAL} stroke={TEAL_D} strokeWidth="5" />
      <rect x="26" y="62" width="14" height="40" rx="7" fill={TEAL_D} />
      <rect x="160" y="62" width="14" height="40" rx="7" fill={TEAL_D} />
      <rect x="52" y="46" width="96" height="72" rx="24" fill={NAVY} />
      {coat && (
        <g>
          <path d="M 40 40 Q 100 14 160 40" stroke="#94a3b8" strokeWidth="6" fill="none" />
          <circle cx="100" cy="28" r="15" fill="#e2e8f0" stroke="#64748b" strokeWidth="4" />
          <circle cx="100" cy="28" r="6" fill="#ffffff" />
        </g>
      )}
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

// ---- props ------------------------------------------------------------------------------------

const BG = '#1b2145';
const AMBER = '#f59e0b';
const AMBER_L = '#fcd34d';

const Room: React.FC = () => (
  <>
    <rect x="0" y="0" width={W} height={H} fill={BG} />
    <rect x="0" y="1090" width={W} height={H - 1090} fill="#141a38" />
  </>
);



/** A cast cut-out (author avatar or Nadia), bottom-centre at (x, y), `h` tall; `k` fades/slides it in. */
const Cut: React.FC<{ src: string; x: number; y: number; h: number; ratio?: number; k?: number; flip?: boolean }> = ({ src, x, y, h, ratio = 1, k = 1, flip = false }) =>
  k > 0 ? (
    <g opacity={c01(k * 2)} transform={`translate(${x} ${y + (1 - c01(k)) * 40}) scale(${flip ? -1 : 1} 1)`}>
      <image href={staticFile(src)} x={(-h * ratio) / 2} y={-h} width={h * ratio} height={h} />
    </g>
  ) : null;


/** A round thought bubble with a question mark. */
const Huh: React.FC<{ x: number; y: number; k: number; s?: number }> = ({ x, y, k, s = 1 }) =>
  k > 0 ? (
    <g transform={`translate(${x} ${y}) scale(${s * (0.5 + 0.5 * c01(k))})`} opacity={c01(k * 2)}>
      <circle cx="-56" cy="70" r="10" fill="#ffffff" />
      <circle cx="-34" cy="44" r="16" fill="#ffffff" />
      <circle r="58" fill="#ffffff" stroke="#cbd5e1" strokeWidth="4" />
      <Txt x={0} y={30} size={84} color={INK}>?</Txt>
    </g>
  ) : null;

const Chip: React.FC<{ x: number; y: number; text: string; color: string; k: number; size?: number; ink?: string }> = ({ x, y, text, color, k, size = 44, ink = '#ffffff' }) =>
  k > 0 ? (
    <g transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * c01(k)})`} opacity={c01(k * 2)}>
      <rect x={-text.length * size * 0.31 - 26} y={-size * 0.82} width={text.length * size * 0.62 + 52} height={size * 1.5} rx={size * 0.5} fill={color} />
      <Txt x={0} y={size * 0.28} size={size} color={ink}>{text}</Txt>
    </g>
  ) : null;

/** A rubber stamp. */
const Stamp: React.FC<{ x: number; y: number; k: number; text: string; sub?: string; rot?: number; size?: number }> = ({ x, y, k, text, sub, rot = -8, size = 92 }) =>
  k > 0 ? (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${1.6 - 0.6 * c01(k)})`} opacity={c01(k * 2)}>
      <rect x={-text.length * size * 0.33 - 40} y={-size * 1.05} width={text.length * size * 0.66 + 80} height={size * (sub ? 1.95 : 1.5)} rx="18" fill="rgba(15,23,42,0.85)" stroke={RED} strokeWidth="10" />
      <Txt x={0} y={sub ? -size * 0.1 : size * 0.12} size={size} color="#fecaca">{text}</Txt>
      {sub && <Txt x={0} y={size * 0.7} size={size * 0.5} color="#fecaca">{sub}</Txt>}
    </g>
  ) : null;

// ---- props ------------------------------------------------------------------------------------

const GOLD = '#fbbf24';
const GOLD_D = '#92400e';
const GREY = '#cbd5e1';

/** A key, bow centred at (x, y). */
const KeyIcon: React.FC<{ x: number; y: number; s?: number; hot?: number; rot?: number }> = ({ x, y, s = 1, hot = 0, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} style={{ filter: hot > 0 ? `drop-shadow(0 0 ${14 * c01(hot)}px rgba(239,68,68,${0.95 * c01(hot)}))` : undefined }}>
    <circle r="24" fill="none" stroke={GOLD_D} strokeWidth="18" />
    <circle r="24" fill="none" stroke={GOLD} strokeWidth="11" />
    <path d="M 24 0 H 96 M 76 0 V 22 M 92 0 V 16" stroke={GOLD_D} strokeWidth="18" strokeLinecap="round" />
    <path d="M 24 0 H 96 M 76 0 V 22 M 92 0 V 16" stroke={GOLD} strokeWidth="11" strokeLinecap="round" />
  </g>
);

/** A small page, centred at (x, y); `hide` makes one of its lines glow. */
const PageIcon: React.FC<{ x: number; y: number; s?: number; hide?: number }> = ({ x, y, s = 1, hide = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x="-52" y="-66" width="104" height="132" rx="10" fill="#f8fafc" stroke="#94a3b8" strokeWidth="5" />
    <rect x="-52" y="-66" width="104" height="22" rx="10" fill="#e2e8f0" />
    {[-22, -4, 14, 32, 50].map((ly, i) => (
      <rect key={i} x="-38" y={ly} width={i === 3 ? 76 : i % 2 ? 58 : 70} height="8" rx="4" fill={i === 3 && hide > 0 ? AMBER : GREY} opacity={i === 3 ? 0.35 + 0.65 * c01(hide) : 1} style={i === 3 && hide > 0 ? { filter: `drop-shadow(0 0 ${10 * c01(hide)}px rgba(251,191,36,0.95))` } : undefined} />
    ))}
  </g>
);

/** A way out: an arrow leaving a box. */
const OutIcon: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x="-58" y="-44" width="70" height="88" rx="12" fill="none" stroke="#93c5fd" strokeWidth="9" />
    <path d="M -14 0 H 62 M 36 -26 L 62 0 L 36 26" stroke="#93c5fd" strokeWidth="11" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

const Envelope: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x="-60" y="-40" width="120" height="80" rx="10" fill="#f8fafc" stroke="#64748b" strokeWidth="5" />
    <path d="M -58 -36 L 0 8 L 58 -36" stroke="#64748b" strokeWidth="5" fill="none" strokeLinejoin="round" />
  </g>
);

/** A white speech bubble with a tail pointing down-left. */
const Say: React.FC<{ x: number; y: number; k: number; text: string; size?: number }> = ({ x, y, k, text, size = 36 }) => {
  const w = text.length * size * 0.56 + 56;
  return k > 0 ? (
    <g transform={`translate(${x} ${y}) scale(${0.7 + 0.3 * c01(k)})`} opacity={c01(k * 2)}>
      <path d={`M 30 ${size * 0.9} L 10 ${size * 2} L 70 ${size * 0.9} Z`} fill="#ffffff" />
      <rect x="0" y={-size * 0.9} width={w} height={size * 1.85} rx={size * 0.8} fill="#ffffff" />
      <Txt x={w / 2} y={size * 0.32} size={size} color={INK}>{text}</Txt>
    </g>
  ) : null;
};

const Tint: React.FC<{ deg: number; children: React.ReactNode }> = ({ deg, children }) => <g style={{ filter: `hue-rotate(${deg}deg)` }}>{children}</g>;
const GREEN = '#4ade80';
const ease = (k: number) => 1 - (1 - c01(k)) ** 3;

/** A name tag on a robot's chest (robot feet at (x, y), scale s). */
const Tag: React.FC<{ x: number; y: number; s: number; text: string; color?: string }> = ({ x, y, s, text, color = '#0f172a' }) => (
  <g transform={`translate(${x} ${y - 125 * s})`}>
    <rect x={-text.length * 11 - 14} y={-22} width={text.length * 22 + 28} height={40} rx="10" fill={color} stroke="#e2e8f0" strokeWidth="3" />
    <Txt x={0} y={9} size={26} color="#e2e8f0">{text}</Txt>
  </g>
);

const MONO = 'ui-monospace, Menlo, monospace';
const AMB = '#fbbf24';

/** The real instruction card, with its measured drop. */
const InstrCard: React.FC<{ x: number; y: number; k: number; s?: number; stat?: string; statK?: number }> = ({ x, y, k, s = 1, stat, statK = 1 }) =>
  k > 0 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={c01(k * 2)}>
      <rect x="0" y="0" width="540" height="300" rx="20" fill="#f8fafc" stroke="#94a3b8" strokeWidth="6" />
      <Txt x={30} y={52} size={26} anchor="start" weight={700} color="#64748b">INSTRUCTION TEST (real item)</Txt>
      {INSTRUCTION.map((l, i) => <Txt key={i} x={30} y={112 + i * 50} size={40} anchor="start" color={INK}>{l}</Txt>)}
      {stat && (
        <g opacity={c01(statK * 2)}>
          <rect x="30" y="236" width="480" height="48" rx="24" fill="#fee2e2" stroke={RED} strokeWidth="4" />
          <Txt x={270} y={270} size={30} color="#991b1b">{stat}</Txt>
        </g>
      )}
    </g>
  ) : null;

/** Frame 0: the question, not the answer. A proud robot with its new skill and a passed exam, while blank
 *  pages slip out of its head: something is being lost, and the picture doesn't say what. */
const HookView: React.FC<{ s: S<'hook'> }> = ({ s }) => {
  const head = { x: 540, y: 1180 - 300 * 1.7 + 60 };
  const pages = Array.from({ length: 7 }, (_, i) => {
    const u = (s.tc * 0.22 + i / 7) % 1;
    const a = -1.35 + 0.5 * Math.sin(i * 2.1);
    return { x: head.x + Math.cos(a) * 520 * u + 40 * Math.sin(u * 6 + i), y: head.y + Math.sin(a) * 620 * u, r: -20 + 50 * u + i * 9, o: u < 0.08 ? u / 0.08 : 1 - Math.max(0, (u - 0.75) / 0.25), sc: 0.7 + 0.5 * u };
  });
  return (
    <>
      <Room />
      <circle cx={540} cy={560} r={430} fill="rgba(45,212,191,0.07)" />
      {pages.map((p, i) => (
        <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${p.r}) scale(${p.sc})`} opacity={c01(p.o)}>
          <rect x="-55" y="-70" width="110" height="140" rx="8" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="4" />
          {[0, 1, 2, 3].map((j) => <rect key={j} x="-38" y={-45 + j * 26} width={j === 3 ? 50 : 76} height="9" rx="4" fill={GREY} />)}
        </g>
      ))}
      <Txt x={790} y={330} size={210} color={AMB} opacity={0.75 + 0.25 * Math.abs(Math.sin(s.tc * 2.5))}>?</Txt>
      <Robot x={540} y={1180} s={1.7} f={s.bot} l={{ a: 115 }} r={{ a: 115 }} />
      {/* The new skill, glowing in one hand. */}
      <g transform="translate(300 760) rotate(-8)" style={{ filter: 'drop-shadow(0 0 18px rgba(74,222,128,0.8))' }}>
        <rect x="-110" y="-75" width="220" height="150" rx="16" fill="#0b1020" stroke={GREEN} strokeWidth="6" />
        <Txt x={-80} y={-5} size={40} anchor="start" family={MONO} weight={700} color={GREEN}>$ _</Txt>
        <Txt x={0} y={52} size={26} color={GREEN}>NEW SKILL</Txt>
      </g>
      {/* The exam it keeps passing, in the other. */}
      <g transform="translate(790 770) rotate(8)">
        <rect x="-110" y="-90" width="220" height="180" rx="14" fill="#f0fdf4" stroke={GREEN} strokeWidth="6" />
        <Txt x={0} y={-40} size={28} color="#166534">EXAM</Txt>
        <path d="M -50 10 L -10 50 L 60 -25" stroke="#16a34a" strokeWidth="20" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <Txt x={0} y={78} size={26} color="#166534">PASSED</Txt>
      </g>
    </>
  );
};

const Meter: React.FC<{ x: number; y: number; w: number; from: number; to: number; k: number; label: string; color?: string }> = ({ x, y, w, from, to, k, label, color = GREEN }) => {
  const v = lerp(from, to, ease(k));
  return (
    <g transform={`translate(${x} ${y})`}>
      <Txt x={0} y={-16} size={34} anchor="start" color="#e2e8f0">{label}</Txt>
      <rect x="0" y="0" width={w} height="56" rx="28" fill="#1e293b" stroke="#475569" strokeWidth="4" />
      <rect x="4" y="4" width={Math.max(0, (w - 8) * v / 100)} height="48" rx="24" fill={color} />
      <Txt x={w + 20} y={42} size={44} anchor="start" color={color}>{`${Math.round(v)}%`}</Txt>
    </g>
  );
};

const Terminal: React.FC<{ x: number; y: number; w: number; h: number; children: React.ReactNode }> = ({ x, y, w, h, children }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x="0" y="0" width={w} height={h} rx="18" fill="#0b1020" stroke="#475569" strokeWidth="6" />
    <rect x="0" y="0" width={w} height="44" rx="18" fill="#1e293b" />
    {[0, 1, 2].map((i) => <circle key={i} cx={30 + i * 28} cy="22" r="8" fill={['#f87171', '#fbbf24', '#4ade80'][i]} />)}
    {children}
  </g>
);

const SkillView: React.FC<{ s: S<'skill'> }> = ({ s }) => {
  const total = PRACTISED.reduce((a, l) => a + l.length, 0);
  let left = Math.round(total * c01(s.type));
  return (
    <>
      <Room />
      <Terminal x={90} y={140} w={900} h={420}>
        {PRACTISED.map((l, i) => {
          const n = Math.min(l.length, left);
          left -= l.length;
          return <Txt key={i} x={40} y={120 + i * 80} size={44} anchor="start" family={MONO} weight={700} color="#e2e8f0">{l.slice(0, Math.max(0, n))}</Txt>;
        })}
        {s.guess > 0 && (
          <g opacity={c01(s.guess * 2)}>
            <rect x="30" y="248" width="300" height="76" rx="14" fill="rgba(45,212,191,0.18)" stroke={TEAL} strokeWidth="4" strokeDasharray="10 8" />
            <Txt x={50} y={300} size={44} anchor="start" family={MONO} weight={700} color={TEAL}>hello</Txt>
            <Txt x={350} y={300} size={30} anchor="start" color={TEAL}>← the AI's guess</Txt>
          </g>
        )}
      </Terminal>
      <Meter x={120} y={720} w={700} from={36} to={90} k={s.meter} label="predicted it exactly" />
      <Robot x={170} y={1170} s={0.9} f={s.bot} l={{ a: 20 }} r={{ a: 60 }} />
    </>
  );
};

const QuizView: React.FC<{ s: S<'quiz'> }> = ({ s }) => (
  <>
    <Room />
    <g opacity={c01(s.card * 2)} transform="translate(70 130)">
      <rect x="0" y="0" width="940" height="520" rx="22" fill="#f8fafc" stroke="#94a3b8" strokeWidth="6" />
      <Txt x={36} y={60} size={28} anchor="start" weight={700} color="#64748b">GENERAL KNOWLEDGE QUIZ (real question)</Txt>
      <Txt x={36} y={140} size={50} anchor="start" color={INK}>{`${QUIZ.q}…`}</Txt>
      {QUIZ.options.map((o, i) => {
        const ok = i === QUIZ.answer && s.answer > 0;
        return (
          <g key={i} transform={`translate(${36 + (i % 2) * 440} ${190 + Math.floor(i / 2) * 140})`}>
            <rect x="0" y="0" width="420" height="110" rx="20" fill={ok ? '#dcfce7' : '#e2e8f0'} stroke={ok ? '#16a34a' : '#94a3b8'} strokeWidth="5" />
            <Txt x={30} y={70} size={46} anchor="start" color={INK}>{`${'ABCD'[i]}  ${o}`}</Txt>
          </g>
        );
      })}
    </g>
    {s.bill > 0 && (
      <g opacity={c01(s.bill * 2)} transform={`translate(520 ${700 + (1 - ease(s.bill)) * 40}) rotate(3)`}>
        <path d="M 0 0 H 460 V 360 L 430 380 L 400 360 L 370 380 L 340 360 L 310 380 L 280 360 L 250 380 L 220 360 L 190 380 L 160 360 L 130 380 L 100 360 L 70 380 L 40 360 L 0 380 Z" fill="#fefce8" stroke="#a16207" strokeWidth="4" />
        <Txt x={230} y={60} size={32} color={INK}>COST OF THE NEW SKILL</Txt>
        <path d="M 30 90 H 430" stroke="#a16207" strokeWidth="3" strokeDasharray="8 6" />
        <Txt x={30} y={160} size={36} anchor="start" color={INK} weight={800}>Quiz</Txt>
        <Txt x={430} y={160} size={36} anchor="end" color="#b91c1c">−8 points</Txt>
        <path d="M 30 210 H 430" stroke="#a16207" strokeWidth="3" strokeDasharray="8 6" />
        <Txt x={30} y={280} size={40} anchor="start" color={INK}>TOTAL?</Txt>
        <Txt x={430} y={280} size={40} anchor="end" color="#b91c1c">−8 points</Txt>
      </g>
    )}
    <Robot x={230} y={1170} s={1.0} f={s.bot} l={{ a: 20 }} r={{ a: 20 }} />
  </>
);

// ---- the two ways of teaching --------------------------------------------------------------------

const Book: React.FC<{ x: number; y: number; k: number; scribble?: number; notes?: number; label: string; color: string; name?: string; nameK?: number }> = ({ x, y, k, scribble = 0, notes = 0, label, color, name, nameK = 0 }) =>
  k > 0 ? (
    <g transform={`translate(${x} ${y})`} opacity={c01(k * 2)}>
      <path d="M -220 -200 Q -110 -230 0 -200 Q 110 -230 220 -200 V 220 Q 110 190 0 220 Q -110 190 -220 220 Z" fill="#f8fafc" stroke="#475569" strokeWidth="6" />
      <path d="M 0 -200 V 220" stroke="#94a3b8" strokeWidth="5" />
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i}>
          <rect x="-190" y={-150 + i * 44} width={i % 3 === 2 ? 120 : 160} height="12" rx="6" fill={GREY} />
          <rect x="30" y={-150 + i * 44} width={i % 3 === 1 ? 110 : 160} height="12" rx="6" fill={GREY} />
        </g>
      ))}
      {scribble > 0 && (
        <path d={Array.from({ length: 14 }, (_, i) => `${i ? 'L' : 'M'} ${-200 + (i % 2) * 400} ${-170 + i * 26}`).join(' ')} stroke={RED} strokeWidth="14" fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - c01(scribble)} opacity="0.85" />
      )}
      {notes > 0 &&
        [[-150, -120, -6], [60, -60, 5], [-120, 60, 4], [80, 120, -4]].map(([nx, ny, r], i) =>
          c01(notes * 4 - i) > 0 ? <rect key={i} x={nx} y={ny} width="110" height="90" rx="6" fill="#fde047" stroke="#ca8a04" strokeWidth="4" transform={`rotate(${r} ${nx + 55} ${ny + 45})`} opacity={c01(notes * 4 - i)} /> : null,
        )}
      <Txt x={0} y={300} size={38} color={color}>{label}</Txt>
      {name && nameK > 0 && <Txt x={0} y={355} size={32} color="#cbd5e1" weight={600} opacity={c01(nameK * 2)}>“{name}”</Txt>}
    </g>
  ) : null;

const BooksView: React.FC<{ s: S<'books'> }> = ({ s }) => (
  <>
    <Room />
    <Book x={s.right > 0 ? 280 : 540} y={520} k={s.left} scribble={s.scribble} label="REWRITE EVERYTHING" color="#fca5a5" name="full fine-tuning" nameK={s.nameL} />
    <Book x={800} y={520} k={s.right} notes={s.notes} label="FREEZE + NOTEBOOK" color={GREEN} name="LoRA" nameK={s.nameR} />
  </>
);

/** One result row in a pupil's column. */
const Row: React.FC<{ y: number; k: number; label: string; value: string; color: string }> = ({ y, k, label, value, color }) =>
  k > 0 ? (
    <g transform={`translate(0 ${y})`} opacity={c01(k * 2)}>
      <rect x="0" y="0" width="440" height="74" rx="16" fill="#0f172a" stroke={color} strokeWidth="4" />
      <Txt x={20} y={48} size={30} anchor="start" color="#cbd5e1">{label}</Txt>
      <Txt x={420} y={50} size={36} anchor="end" color={color}>{value}</Txt>
    </g>
  ) : null;

const PairView: React.FC<{ s: S<'pair'> }> = ({ s }) => {
  const ifRw = Math.round(lerp(IFEVAL.before, IFEVAL.rewrite, ease(s.rw)));
  const ifNb = Math.round(lerp(IFEVAL.before, IFEVAL.notebook, ease(s.nb)));
  const col = (x: number, rewrite: boolean) => (
    <g transform={`translate(${x} 560)`}>
      <Row y={0} k={s.skill} label="New skill" value="90%" color={GREEN} />
      <Row y={90} k={s.quiz} label="Quiz" value={rewrite ? '−8 pts' : '≈ 0'} color={rewrite ? '#fca5a5' : GREEN} />
      <Row y={180} k={s.instr} label="Instructions" value={(rewrite ? s.rw : s.nb) > 0 ? `${IFEVAL.before}% → ${rewrite ? ifRw : ifNb}%` : `${IFEVAL.before}% → ?`} color={rewrite ? (s.rw > 0 ? '#fca5a5' : '#cbd5e1') : s.nb > 0 ? GREEN : '#cbd5e1'} />
      <Row y={270} k={s.wrong + s.some > 0 ? 1 : 0} label="New commands" value={rewrite ? (s.wrong > 0 ? '0%' : '…') : s.some > 0 ? '15%' : '…'} color={rewrite ? '#fca5a5' : GREEN} />
    </g>
  );
  return (
    <>
      <Room />
      {s.card <= 0 && s.unseen <= 0 && (
        <g>
          <g transform="translate(260 300) scale(0.5)"><Book x={0} y={0} k={1} scribble={1} label="" color="#fca5a5" /></g>
          <g transform="translate(820 300) scale(0.5)"><Book x={0} y={0} k={1} notes={1} label="" color={GREEN} /></g>
        </g>
      )}
      {s.card > 0 && s.unseen <= 0 && <InstrCard x={270} y={150} s={1} k={s.card} />}
      {s.unseen > 0 && (
        <g opacity={c01(s.unseen * 2)}>
          <Terminal x={140} y={150} w={800} h={330}>
            <Txt x={40} y={110} size={30} anchor="start" color="#94a3b8">a kind of command it never practised:</Txt>
            <Txt x={40} y={180} size={46} anchor="start" family={MONO} weight={700} color="#e2e8f0">{UNSEEN}</Txt>
            <Txt x={40} y={260} size={46} anchor="start" family={MONO} weight={700} color={GREEN}>elppa</Txt>
            <Txt x={250} y={260} size={30} anchor="start" color="#94a3b8">← the right answer</Txt>
          </Terminal>
        </g>
      )}
      {col(40, true)}
      {col(600, false)}
      <Robot x={260} y={1190} s={0.75} f={s.wrong > 0 ? { ...s.bot, mood: 'oops' } : s.bot} />
      <Tag x={260} y={1190} s={0.75} text="REWRITE · full FT" color="#7f1d1d" />
      <Robot x={820} y={1190} s={0.75} f={{ ...s.bot, mood: 'happy' }} />
      <Tag x={820} y={1190} s={0.75} text="NOTEBOOK · LoRA" color="#14532d" />
      <Stamp x={260} y={880} k={s.stamp} text="MEMORISED" size={64} rot={-10} />
    </>
  );
};

const CloseView: React.FC<{ s: S<'close'> }> = ({ s }) => {
  const cards: [string, string][] = [['Quiz', '−8 points'], ['Instructions', `${IFEVAL.before}% → ${IFEVAL.rewrite}%`], ['New commands', '0%']];
  return (
    <>
      <Room />
      <Txt x={540} y={170} size={50} color="#e2e8f0">The rewrite's three costs</Txt>
      {cards.map(([a, b], i) => {
        const k = c01(s.k[i]);
        return (
          <g key={i} transform={`translate(${540} ${380 + i * 230}) scale(${0.3 + 0.7 * ease(k)} 1)`} opacity={c01(k * 2)}>
            <rect x="-420" y="-90" width="840" height="180" rx="26" fill="#0f172a" stroke={i === 0 ? AMB : RED} strokeWidth="6" />
            <Txt x={-380} y={20} size={50} anchor="start" color="#e2e8f0">{a}</Txt>
            <Txt x={380} y={22} size={56} anchor="end" color={i === 0 ? AMB : '#fca5a5'}>{b}</Txt>
          </g>
        );
      })}
      <Txt x={540} y={1100} size={36} color="#94a3b8" opacity={c01(s.k[2])}>the quiz only showed the first</Txt>
    </>
  );
};

export const ExamStory: React.FC<AnimProps & ExamStoryProps> = ({ t, beats, dur, vertical, mode, cues }) => {
  const s = frameState({ mode, cues }, t, beats, dur);
  const scale = vertical ? 1 : 1080 / 1230;
  return (
    <div style={{ position: 'absolute', left: vertical ? 0 : (1920 - W * scale) / 2, top: vertical ? 200 : 0, width: W, height: H, transform: `scale(${scale})`, transformOrigin: 'top left', overflow: 'hidden' }}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, width: W, height: H }}>
        {s.view === 'hook' && <HookView s={s} />}
        {s.view === 'skill' && <SkillView s={s} />}
        {s.view === 'quiz' && <QuizView s={s} />}
        {s.view === 'books' && <BooksView s={s} />}
        {s.view === 'pair' && <PairView s={s} />}
        {s.view === 'close' && <CloseView s={s} />}
      </svg>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 70, background: `linear-gradient(${C.bg0}, transparent)` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 110, background: `linear-gradient(transparent, ${C.bg0})` }} />
    </div>
  );
};
