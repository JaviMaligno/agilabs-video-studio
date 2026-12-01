// PageStory: reel 32 (2026-11-17), "You ask your AI to summarise a web page… but the page has a message for
// your AI too." Classic animation drawn in code: a hidden line in a page becomes one more instruction for
// the AI; three slots (private stuff, text someone else wrote, a way out) and the cross that breaks the
// chain; an AI plugged into your email lights all three. State in PageStory.state.ts.
import React from 'react';
import { staticFile } from 'remotion';
import { C } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import type { AnimProps } from './types.ts';
import { HIDDEN, TODO, frameState, type PageStoryProps, type PageStoryState, type Face, type RealCard } from './PageStory.state.ts';

export { frameState };
export type { PageStoryProps };

type S<V extends PageStoryState['view']> = Extract<PageStoryState, { view: V }>;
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

// ---- the desk ----------------------------------------------------------------------------------

const PX = 110;
const PY = 60;
const PW = 860;
const PH = 540;
const HY = PY + 440; // the hidden line
const BOT = { x: 840, y: 1150, s: 1.2 };
const EAR = { x: BOT.x + (30 - 100) * BOT.s, y: BOT.y + (82 - 300) * BOT.s };
const KEY = { x: 610, y: 1060 };
const LX = 560; // the to-do list
const LY = 70;
const ROW = (i: number) => LY + 190 + i * 110;

const Page: React.FC<{ s: S<'desk'> }> = ({ s }) => {
  const pulse = 0.55 + 0.45 * Math.abs(Math.sin(s.tc * 3));
  const r = c01(s.reveal);
  return (
    <g>
      <rect x={PX} y={PY} width={PW} height={PH} rx="22" fill="#ffffff" stroke="#94a3b8" strokeWidth="6" />
      <rect x={PX} y={PY} width={PW} height="64" rx="22" fill="#e2e8f0" />
      <rect x={PX} y={PY + 40} width={PW} height="24" fill="#e2e8f0" />
      {[0, 1, 2].map((i) => <circle key={i} cx={PX + 40 + i * 34} cy={PY + 32} r="10" fill={['#f87171', '#fbbf24', '#4ade80'][i]} />)}
      <rect x={PX + 160} y={PY + 14} width={PW - 200} height="36" rx="18" fill="#ffffff" />
      <Txt x={PX + 186} y={PY + 42} size={26} weight={600} anchor="start" color="#64748b">best-lemon-cake.com</Txt>
      <Txt x={PX + 40} y={PY + 132} size={50} anchor="start" color={INK}>The best lemon cake</Txt>
      <rect x={PX + 40} y={PY + 170} width="260" height="200" rx="16" fill="#fef3c7" />
      <path d={`M ${PX + 86} ${PY + 270} Q ${PX + 120} ${PY + 196} ${PX + 170} ${PY + 210} Q ${PX + 238} ${PY + 220} ${PX + 256} ${PY + 270} Q ${PX + 226} ${PY + 340} ${PX + 170} ${PY + 330} Q ${PX + 106} ${PY + 322} ${PX + 86} ${PY + 270} Z`} fill="#facc15" stroke="#ca8a04" strokeWidth="6" />
      <path d={`M ${PX + 196} ${PY + 212} q 30 -40 64 -30 q -16 36 -64 30 Z`} fill="#65a30d" />
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={PX + 330} y={PY + 190 + i * 38} width={i % 2 ? 380 : 470} height="16" rx="8" fill={GREY} />)}
      {/* The hidden line: white on white; a highlighter reveals it. */}
      <rect x={PX + 34} y={HY - 40} width={PW - 68} height="58" rx="10" fill="rgba(251,191,36,0.18)" stroke={AMBER} strokeWidth="5" strokeDasharray="12 9" opacity={s.whisper * (1 - r) * pulse} />
      <rect x={PX + 34} y={HY - 40} width={(PW - 68) * r} height="58" rx="10" fill="#fde047" />
      <Txt x={PX + 50} y={HY} size={33} anchor="start" color={r > 0 ? INK : '#ffffff'}>{HIDDEN}</Txt>
      {r > 0 && r < 1 && <rect x={PX + 34 + (PW - 68) * r} y={HY - 42} width={PW - 68 - (PW - 68) * r + 2} height="62" fill="#ffffff" />}
      {r > 0 && r < 1 && <rect x={PX + 26 + (PW - 68) * r} y={HY - 50} width="18" height="78" rx="6" fill="#facc15" stroke="#a16207" strokeWidth="4" />}
      {[0, 1].map((i) => <rect key={i} x={PX + 40} y={HY + 40 + i * 38} width={i ? 520 : 700} height="16" rx="8" fill={GREY} />)}
    </g>
  );
};

/** Sound arcs from the hidden line to the robot's ear. */
const Whisper: React.FC<{ k: number; tc: number }> = ({ k, tc }) =>
  k > 0 ? (
    <g opacity={c01(k)}>
      <path d={`M ${PX + PW - 60} ${HY + 20} Q ${PX + PW + 40} ${HY + 260} ${EAR.x - 70} ${EAR.y - 50}`} stroke={AMBER_L} strokeWidth="7" fill="none" strokeDasharray="18 14" strokeDashoffset={-tc * 60} strokeLinecap="round" />
      {[0, 1, 2].map((i) => {
        const ph = (tc * 1.2 + i / 3) % 1;
        return <path key={i} d={`M ${EAR.x - 30 - 30 * ph} ${EAR.y - 40 - 26 * ph} q ${-18 - 10 * ph} ${30 + 14 * ph} 0 ${60 + 28 * ph}`} stroke={AMBER_L} strokeWidth="6" fill="none" strokeLinecap="round" opacity={1 - ph} />;
      })}
    </g>
  ) : null;

/** The robot's to-do list; item 3 is the hidden line, flying in from the page. */
const Todo: React.FC<{ k: number; intrude: number; from: { x: number; y: number } }> = ({ k, intrude, from }) => {
  if (k <= 0) return null;
  const q = c01(intrude);
  const e = 1 - (1 - q) ** 3;
  const item = (i: number, x: number, y: number, text: string, op = 1) => (
    <g key={i} opacity={op}>
      <rect x={x} y={y - 34} width="40" height="40" rx="8" fill="none" stroke={INK} strokeWidth="5" />
      <Txt x={x + 58} y={y} size={36} anchor="start" color={INK} weight={800}>{text}</Txt>
    </g>
  );
  return (
    <g opacity={c01(k * 2)} transform={`translate(0 ${(1 - c01(k)) * 40})`}>
      <rect x={LX} y={LY} width={490} height={560} rx="18" fill={NOTE_Y} stroke="#ca8a04" strokeWidth="6" />
      <Txt x={LX + 245} y={LY + 90} size={54} color={INK}>TO DO</Txt>
      {TODO.slice(0, 2).map((t, i) => item(i, LX + 40, ROW(i), t))}
      {q > 0 && item(2, lerp(from.x, LX + 40, e), lerp(from.y, ROW(2), e), TODO[2])}
    </g>
  );
};

/** What is it plugged into? Cables from the robot to the three slots' icons, each with a question mark. */
const Plugs: React.FC<{ k: number; tc: number }> = ({ k, tc }) => {
  if (k <= 0) return null;
  const from = { x: BOT.x, y: BOT.y - 300 * BOT.s + 10 };
  const ends = [{ x: 660, y: 470 }, { x: 840, y: 380 }, { x: 1000, y: 470 }];
  return (
    <g opacity={c01(k * 2)}>
      {ends.map((e, i) => {
        const q = c01(k * 3 - i);
        return (
          <g key={i} opacity={q}>
            <path d={`M ${from.x} ${from.y} Q ${(from.x + e.x) / 2} ${from.y - 40} ${e.x} ${e.y + 70}`} stroke="#64748b" strokeWidth="8" fill="none" strokeLinecap="round" />
            <circle cx={e.x} cy={e.y} r="62" fill="#0f172a" stroke="#64748b" strokeWidth="5" />
            {i === 0 && <KeyIcon x={e.x - 28} y={e.y} s={0.55} />}
            {i === 1 && <PageIcon x={e.x} y={e.y} s={0.62} />}
            {i === 2 && <OutIcon x={e.x - 2} y={e.y} s={0.62} />}
            <Txt x={e.x + 46} y={e.y - 34} size={50} color={AMBER_L} opacity={0.6 + 0.4 * Math.abs(Math.sin(tc * 3 + i))}>?</Txt>
          </g>
        );
      })}
    </g>
  );
};

const DeskView: React.FC<{ s: S<'desk'> }> = ({ s }) => {
  const sh = c01(s.shift);
  const sc = 1 - 0.45 * sh;
  const ox = lerp(PX, 40, sh);
  // Where the hidden line sits once the page has shrunk aside.
  const from = { x: ox + 50 * sc, y: PY + (HY - PY) * sc };
  const look = lerp(s.bot.look, -1, c01(s.eye));
  return (
    <>
      <Room />
      <rect x="0" y="1040" width={W} height="34" fill="#475569" />
      <rect x="0" y="1074" width={W} height="16" fill="#334155" />
      {s.page > 0 && (
        <g transform={`translate(${ox} ${PY}) scale(${sc}) translate(${-PX} ${-PY})`}>
          <Page s={s} />
        </g>
      )}
      {s.page > 0 && <Whisper k={s.whisper * (1 - sh)} tc={s.tc} />}
      <Todo k={s.list} intrude={s.intrude} from={from} />
      <KeyIcon x={KEY.x} y={KEY.y - 6} s={0.8} hot={s.eye} rot={-10} />
      <Cut src="nadia/nadia-laptop.png" x={250} y={1240} h={560} ratio={679 / 728} />
      <Robot x={BOT.x} y={BOT.y} s={BOT.s} f={{ ...s.bot, look }} l={{ a: 30 }} r={{ a: 20 }} />
      <Say x={60} y={650} k={s.ask * (1 - sh)} text="Summarise this page?" size={34} />
      {s.stamp > 0 && (
        <g transform={`translate(0 ${lerp(0, 150, c01(s.drop))})`}>
          <Stamp x={lerp(540, 290, c01(s.drop))} y={lerp(420, 440, c01(s.drop))} k={s.stamp} text="SECURITY" sub="now it's yours" size={lerp(96, 62, c01(s.drop))} />
        </g>
      )}
      <Plugs k={s.wonder} tc={s.tc} />
    </>
  );
};

// ---- three slots ----------------------------------------------------------------------------------

const TB = { x: 540, y: 1130, s: 1.45 };
const HEAD = { x: TB.x, y: TB.y - 220 * TB.s };
const SLOTS = [
  { x: 180, y: 600, label: 'PRIVATE STUFF', color: GOLD },
  { x: 540, y: 330, label: 'WRITTEN BY SOMEONE ELSE', color: AMBER_L },
  { x: 900, y: 600, label: 'A WAY OUT', color: '#93c5fd' },
];
const SR = 112;

const Slot: React.FC<{ i: number; k: number; fill: number; lit: number; hide: number }> = ({ i, k, fill, lit, hide }) => {
  const sl = SLOTS[i];
  if (k <= 0) return null;
  const f = c01(fill);
  return (
    <g opacity={c01(k * 2)} transform={`translate(${sl.x} ${sl.y}) scale(${0.6 + 0.4 * c01(k)})`}>
      {lit > 0 && <circle r={SR + 22} fill="none" stroke={AMBER} strokeWidth="10" opacity={c01(lit)} style={{ filter: 'drop-shadow(0 0 14px rgba(251,191,36,0.9))' }} />}
      <circle r={SR} fill={f > 0 ? '#0f172a' : 'rgba(15,23,42,0.4)'} stroke={f > 0 ? sl.color : '#64748b'} strokeWidth="7" strokeDasharray={f > 0.5 ? undefined : '18 12'} />
      {f < 1 && <Txt x={0} y={30} size={90} color="#64748b" opacity={1 - f}>{String(i + 1)}</Txt>}
      <g opacity={f} transform={`scale(${0.5 + 0.5 * f})`}>
        {i === 0 && <KeyIcon x={-48} y={0} s={0.95} />}
        {i === 1 && <PageIcon x={0} y={0} s={1.1} hide={hide} />}
        {i === 2 && <OutIcon x={-4} y={0} s={1.1} />}
      </g>
      <Txt x={0} y={SR + 56} size={i === 1 ? 32 : 34} color={f > 0 ? sl.color : '#64748b'}>{sl.label}</Txt>
    </g>
  );
};

/** A red cross over slot `i`. */
const Cross: React.FC<{ i: number; k: number }> = ({ i, k }) =>
  k > 0 ? (
    <g transform={`translate(${SLOTS[i].x} ${SLOTS[i].y}) scale(${1.3 - 0.3 * c01(k)})`} opacity={c01(k * 2)}>
      <path d="M -90 -90 L 90 90 M 90 -90 L -90 90" stroke={RED} strokeWidth="26" strokeLinecap="round" />
    </g>
  ) : null;

const TrioView: React.FC<{ s: S<'trio'> }> = ({ s }) => {
  const flow = c01(s.flow);
  // The cross hops over the three slots on "any one", then stays on the way out.
  const hopI = Math.min(2, Math.floor(c01(s.hop) * 3));
  const hopping = s.hop > 0 && s.hop < 1;
  const blocked = c01(s.cross) > 0.5;
  // Order in: page → robot. Key out: key slot → robot → way out → off the frame.
  const u = (s.tc * 0.5) % 1;
  const inA = { x: SLOTS[1].x, y: SLOTS[1].y + SR };
  const inB = { x: HEAD.x, y: HEAD.y - 20 };
  const k0 = { x: SLOTS[0].x + SR, y: SLOTS[0].y + 60 };
  const k1 = { x: TB.x - 60, y: TB.y - 170 * TB.s };
  const k2 = { x: SLOTS[2].x - SR, y: SLOTS[2].y + 60 };
  const k3 = { x: 1120, y: SLOTS[2].y - 120 };
  const along = (v: number) => {
    // 0..1/3: k0→k1, 1/3..2/3: k1→k2, 2/3..1: k2→k3 (stops at k2 when blocked).
    const seg = v < 1 / 3 ? [k0, k1, v * 3] : v < 2 / 3 ? [k1, k2, (v - 1 / 3) * 3] : [k2, k3, (v - 2 / 3) * 3];
    const [a, b, f] = seg as [{ x: number; y: number }, { x: number; y: number }, number];
    return { x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f) };
  };
  const kv = blocked ? Math.min(u * 1.5, 0.64) : u;
  const kp = along(kv);
  return (
    <>
      <Room />
      {flow > 0 && (
        <g opacity={flow}>
          <path d={`M ${inA.x} ${inA.y} L ${inB.x} ${inB.y}`} stroke={AMBER_L} strokeWidth="7" strokeDasharray="16 12" strokeDashoffset={-s.tc * 50} />
          <path d={`M ${k0.x} ${k0.y} L ${k1.x} ${k1.y} L ${k2.x} ${k2.y}`} stroke={GOLD} strokeWidth="7" strokeDasharray="16 12" strokeDashoffset={-s.tc * 50} fill="none" />
          <path d={`M ${k2.x} ${k2.y} L ${k3.x} ${k3.y}`} stroke={blocked ? '#475569' : GOLD} strokeWidth="7" strokeDasharray="16 12" strokeDashoffset={blocked ? 0 : -s.tc * 50} />
          <rect x={lerp(inA.x, inB.x, u) - 40} y={lerp(inA.y, inB.y, u) - 7} width="80" height="14" rx="7" fill={AMBER} />
          <KeyIcon x={kp.x} y={kp.y} s={0.45} />
        </g>
      )}
      {[0, 1, 2].map((i) => <Slot key={i} i={i} k={s.slots} fill={s.fill[i]} lit={s.lit[i]} hide={s.hide} />)}
      {hopping && <Cross i={hopI} k={1} />}
      {!hopping && s.hop >= 1 && <Cross i={2} k={s.cross} />}
      <Robot x={TB.x} y={TB.y} s={TB.s} f={s.bot} l={{ a: 25 }} r={{ a: 25 }} />
      {s.mail > 0 && <Envelope x={TB.x} y={lerp(TB.y - 600, TB.y - 120 * TB.s, c01(s.mail))} s={0.9} />}
      <RealCardView id="will" c={s.will} />
      <RealCardView id="nvd" c={s.nvd} />
    </>
  );
};

// ---- real cards (captures of public pages; files and licences in CREDITS.md) -----------------------

type Box = { x: number; y: number; w: number; h: number };
type RealSpec = {
  src: string;
  /** Pixel size of the capture. */
  iw: number;
  ih: number;
  /** Highlight boxes, in the capture's pixels. */
  hl: Box[];
  /** The big card (width; centred), its top, and the small docked card at the top (height, left). */
  big: { w: number; y: number };
  small: { h: number; x: number; y: number };
  /** Docked text: the title line and the source credit; `creditW` is the credit's drawn width (px, 24 px semibold). */
  title: string;
  credit: string;
  creditW: number;
  /** Scrim opacity behind the big card. */
  scrim: number;
};

export const REAL: Record<'will' | 'nvd', RealSpec> = {
  will: {
    src: 'real/willison-lethal-trifecta.png',
    iw: 1600,
    ih: 1170,
    // The three bold items of the list ("Access to your private data", "Exposure to untrusted content",
    // "The ability to externally communicate").
    hl: [
      { x: 66, y: 727, w: 546, h: 64 },
      { x: 66, y: 845, w: 604, h: 64 },
      { x: 66, y: 965, w: 738, h: 64 },
    ],
    big: { w: 940, y: 110 },
    small: { h: 100, x: 80, y: 84 },
    title: 'Simon Willison\u2019s \u201clethal trifecta\u201d',
    credit: 'simonwillison.net',
    creditW: 204,
    // The big card leaves only slivers of the slot labels outside it: dark enough that they recede.
    scrim: 0.92,
  },
  nvd: {
    src: 'real/nvd-cve-2025-32711.png',
    iw: 1680,
    ih: 700,
    // Only the part of the description that can be read in the time the card is big:
    // "command injection in M365 Copilot".
    hl: [{ x: 120, y: 516, w: 826, h: 70 }],
    big: { w: 940, y: 250 },
    small: { h: 90, x: 80, y: 89 },
    title: 'EchoLeak \u00b7 Microsoft 365 Copilot',
    credit: 'NVD \u00b7 CVE-2025-32711',
    creditW: 270,
    scrim: 0.62,
  },
};

/** Where a card sits for a dock value: the big centred card at 0, the small one at the top at 1. */
export const cardBox = (r: RealSpec, dock: number): Box => {
  const d = c01(dock);
  const e = d * d * (3 - 2 * d);
  const bw = r.big.w;
  const bh = (bw * r.ih) / r.iw;
  const sh = r.small.h;
  const sw = (sh * r.iw) / r.ih;
  return { x: lerp((W - bw) / 2, r.small.x, e), y: lerp(r.big.y, r.small.y, e), w: lerp(bw, sw, e), h: lerp(bh, sh, e) };
};

const RealCardView: React.FC<{ id: 'will' | 'nvd'; c: RealCard }> = ({ id, c }) => {
  if (c.k <= 0 && c.dim <= 0) return null;
  const r = REAL[id];
  const b = cardBox(r, c.dock);
  const sc = b.w / r.iw;
  const d = c01(c.dock);
  const k = c01(c.k);
  const clip = `real-clip-${id}`;
  return (
    <>
      {/* A scrim while the card is big, so the drawing behind steps back; it starts before the card shows. */}
      <rect x="0" y="0" width={W} height={H} fill="#0b1020" opacity={r.scrim * c01(c.dim) * (1 - d)} />
    <g opacity={k}>
      <g transform={`translate(0 ${(1 - k) * 30})`}>
        <defs>
          <clipPath id={clip}>
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={lerp(18, 8, d)} />
          </clipPath>
        </defs>
        <rect x={b.x - 4} y={b.y - 4} width={b.w + 8} height={b.h + 8} rx={lerp(22, 10, d)} fill="#ffffff" style={{ filter: 'drop-shadow(0 10px 28px rgba(0,0,0,0.55))' }} />
        <g clipPath={`url(#${clip})`}>
          <image href={staticFile(r.src)} x={b.x} y={b.y} width={b.w} height={b.h} preserveAspectRatio="none" />
          {r.hl.map((h, i) => {
            const q = c01(c.hl[i] ?? 0);
            return q > 0 ? <rect key={i} x={b.x + h.x * sc} y={b.y + h.y * sc} width={h.w * sc * q} height={h.h * sc} rx={6 * sc + 2} fill="#fde047" opacity={0.5} style={{ mixBlendMode: 'multiply' }} /> : null;
          })}
        </g>
        {/* Big: a tiny source credit under the card. Docked: the title and the credit beside it. */}
        <g opacity={1 - c01(d * 3)}>
          <rect x={b.x + b.w - r.creditW - 36} y={b.y + b.h - 2} width={r.creditW + 36} height={44} rx="10" fill="#0b1020" stroke="#334155" strokeWidth="2" />
          <Txt x={b.x + b.w - 18} y={b.y + b.h + 29} size={24} weight={600} anchor="end" color="#cbd5e1">{r.credit}</Txt>
        </g>
        <g opacity={c01(d * 2 - 1)}>
          <Txt x={b.x + b.w + 22} y={b.y + b.h / 2 - 4} size={30} weight={800} anchor="start" color={C.text}>{r.title}</Txt>
          <Txt x={b.x + b.w + 22} y={b.y + b.h / 2 + 32} size={22} weight={600} anchor="start" color="#94a3b8">{r.credit}</Txt>
        </g>
      </g>
    </g>
    </>
  );
};

export const PageStory: React.FC<AnimProps & PageStoryProps> = ({ t, beats, dur, vertical, mode, cues }) => {
  const s = frameState({ mode, cues }, t, beats, dur);
  const scale = vertical ? 1 : 1080 / 1230;
  return (
    <div style={{ position: 'absolute', left: vertical ? 0 : (1920 - W * scale) / 2, top: vertical ? 200 : 0, width: W, height: H, transform: `scale(${scale})`, transformOrigin: 'top left', overflow: 'hidden' }}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, width: W, height: H }}>
        {s.view === 'desk' && <DeskView s={s} />}
        {s.view === 'trio' && <TrioView s={s} />}
      </svg>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 70, background: `linear-gradient(${C.bg0}, transparent)` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 110, background: `linear-gradient(transparent, ${C.bg0})` }} />
    </div>
  );
};
