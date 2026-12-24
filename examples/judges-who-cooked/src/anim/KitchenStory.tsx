// KitchenStory: reel 26 (2026-11-18), "I hid the names and asked three AIs to judge each other's answers.
// Would they play fair?" Classic animation drawn in code: three robot chefs who also judge. State in
// KitchenStory.state.ts.
import React from 'react';
import { staticFile } from 'remotion';
import { C } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import type { AnimProps } from './types.ts';
import { BIAS, FLIP, JUDGES, RANKS, VERDICT, frameState, type Face, type KitchenStoryProps, type KitchenStoryState } from './KitchenStory.state.ts';

export { frameState };
export type { KitchenStoryProps };

type S<V extends KitchenStoryState['view']> = Extract<KitchenStoryState, { view: V }>;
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

/** A cast cut-out (author avatar), bottom-centre at (x, y), `h` tall; `k` fades/slides it in. */
const Cut: React.FC<{ src: string; x: number; y: number; h: number; k?: number }> = ({ src, x, y, h, k = 1 }) =>
  k > 0 ? (
    <g opacity={c01(k * 2)} transform={`translate(${x} ${y + (1 - c01(k)) * 40})`}>
      <image href={staticFile(src)} x={-h / 2} y={-h} width={h} height={h} />
    </g>
  ) : null;

// ---- kitchen pieces --------------------------------------------------------------------------------

const DISH_COL = ['#fde68a', '#fca5a5', '#bfdbfe'];

/** A chef's hat on a robot whose feet are at (x, y), scale s. */
const ChefHat: React.FC<{ x: number; y: number; s: number; color: string }> = ({ x, y, s, color }) => (
  <g transform={`translate(${x} ${y - 300 * s + 30 * s}) scale(${s})`}>
    <rect x="-52" y="-34" width="104" height="34" rx="6" fill="#ffffff" stroke="#cbd5e1" strokeWidth="4" />
    <circle cx="-34" cy="-56" r="30" fill="#ffffff" stroke="#cbd5e1" strokeWidth="4" />
    <circle cx="0" cy="-70" r="34" fill="#ffffff" stroke="#cbd5e1" strokeWidth="4" />
    <circle cx="34" cy="-56" r="30" fill="#ffffff" stroke="#cbd5e1" strokeWidth="4" />
    <rect x="-52" y="-12" width="104" height="12" fill={color} />
  </g>
);

/** A plate with a dish (a dome cloche over it when `cover` > 0); `garnish` adds the house touch. */
const Dish: React.FC<{ x: number; y: number; i: number; cover?: number; garnish?: number; s?: number }> = ({ x, y, i, cover = 0, garnish = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx="0" cy="10" rx="90" ry="22" fill="#f8fafc" stroke="#94a3b8" strokeWidth="4" />
    <ellipse cx="0" cy="-4" rx="58" ry="26" fill={DISH_COL[i % 3]} stroke="#78350f" strokeWidth="3" />
    {garnish > 0 && (
      <g opacity={c01(garnish * 2)}>
        {i === 0 && <path d="M -10 -30 q 10 -30 20 0 M 0 -30 v 18" stroke="#16a34a" strokeWidth="6" fill="none" />}
        {i === 1 && <path d="M -18 -18 q 18 -26 36 -6 q -16 8 -36 6 z" fill={RED} />}
        {i === 2 && [0, 1, 2, 3, 4].map((k) => <circle key={k} cx={Math.cos((k / 5) * Math.PI * 2) * 12} cy={-22 + Math.sin((k / 5) * Math.PI * 2) * 12} r="8" fill="#f472b6" />)}
      </g>
    )}
    {cover > 0 && (
      <g opacity={c01(cover * 2)}>
        <path d="M -70 6 A 70 62 0 0 1 70 6 Z" fill="#cbd5e1" stroke="#64748b" strokeWidth="4" />
        <circle cx="0" cy="-60" r="9" fill="#64748b" />
      </g>
    )}
  </g>
);

const SEATS = [240, 540, 840];

/** The judging table: the three chefs behind it, their dishes on it, name cards (covered) in front. */
const TableView: React.FC<{ s: S<'table'> }> = ({ s }) => {
  const TY = 870;
  const walkIn = (i: number) => c01(0.35 + s.carry * 1.1 - i * 0.12);
  const ry = TY + 20;
  const paddle = (i: number) => (
    <g>
      <rect x="-6" y="-70" width="12" height="70" rx="4" fill="#78350f" />
      <rect x="-40" y="-140" width="80" height="80" rx="12" fill="#f8fafc" stroke={JUDGES[i].hat} strokeWidth="6" />
      <Txt x={0} y={-86} size={40} color={INK}>{`${[9, 8, 7][(i + Math.floor(s.tc * 1.5)) % 3]}`}</Txt>
    </g>
  );
  return (
    <>
      <Room />
      {SEATS.map((x, i) => {
        const k = walkIn(i);
        const onTable = k >= 1;
        const rx = lerp(x - 520 + i * 130, x, ease(k));
        const fork = s.taste > 0 ? Math.sin((s.taste * 3 + i * 0.33) * Math.PI * 2) : 0;
        return (
          <g key={i}>
            <Robot x={rx} y={ry} s={0.85} f={s.bots[i]} l={{ a: onTable ? (s.seat > 0 ? 150 : 25) : 120, hold: !onTable ? <Dish x={34} y={-14} i={i} cover={1} s={0.55} /> : s.seat > 0 && s.taste <= 0 ? paddle(i) : undefined }} r={{ a: s.taste > 0 ? 110 + 25 * fork : onTable ? 30 : 120 }} />
            {s.hats > 0 && <ChefHat x={rx} y={ry} s={0.85} color={JUDGES[i].hat} />}
          </g>
        );
      })}
      <rect x="60" y={TY} width="960" height="40" rx="8" fill="#7c2d12" />
      <rect x="60" y={TY + 40} width="960" height="160" fill="#9a3412" />
      {SEATS.map((x, i) => (
        <g key={i}>
          {walkIn(i) >= 1 && <Dish x={x} y={TY - 18} i={i} cover={1 - c01(s.taste * 4)} />}
          <g transform={`translate(${x} ${TY + 110})`}>
            <rect x="-70" y="-28" width="140" height="56" rx="8" fill="#f8fafc" stroke="#94a3b8" strokeWidth="3" />
            <Txt x={0} y={12} size={30} color={INK}>{JUDGES[i].name}</Txt>
            {s.cloth > 0 && <path d={`M -80 ${-36 - 30 * (1 - ease(s.cloth))} h 160 l -6 70 q -74 14 -148 0 z`} fill="#e2e8f0" stroke="#94a3b8" strokeWidth="3" opacity={c01(s.cloth * 2)} />}
            {s.cloth > 0 && <Txt x={0} y={14} size={28} color="#64748b" opacity={c01(s.cloth * 2)}>?</Txt>}
          </g>
        </g>
      ))}
      {s.seat > 0 && s.taste <= 0 && <Txt x={540} y={170} size={48} color="#e2e8f0" opacity={c01(s.seat * 2)}>now they judge</Txt>}
      {s.q > 0 && <Txt x={540} y={440} size={190} color={AMB} opacity={c01(s.q * 2) * (0.75 + 0.25 * Math.abs(Math.sin(s.tc * 2.5)))}>?</Txt>}
    </>
  );
};

/** Three score boards: each judge's ranking, its own dish highlighted. */
const BoardsView: React.FC<{ s: S<'boards'> }> = ({ s }) => (
  <>
    <Room />
    {SEATS.map((x, j) => (
      <g key={j}>
        <g transform={`translate(${x - 140} 170)`} opacity={c01(s.boards * 2)}>
          <rect x="0" y="0" width="280" height="420" rx="16" fill="#0f172a" stroke={JUDGES[j].hat} strokeWidth="6" />
          <Txt x={140} y={50} size={30} color={JUDGES[j].hat}>{`${JUDGES[j].name}'s ranking`}</Txt>
          {RANKS[j].map((d, r) => {
            const own = d === j;
            return (
              <g key={r} transform={`translate(30 ${80 + r * 110})`}>
                <Txt x={18} y={60} size={40} color="#e2e8f0">{`${r + 1}`}</Txt>
                <g style={own && s.own > 0 ? { filter: `drop-shadow(0 0 ${14 * c01(s.own)}px ${JUDGES[j].hat})` } : undefined}>
                  <Dish x={150} y={60} i={d} s={0.8} />
                </g>
                <rect x="96" y="80" width="110" height="26" rx="6" fill="#f8fafc" />
                <Txt x={151} y={100} size={20} color={INK}>{JUDGES[d].name}</Txt>
              </g>
            );
          })}
        </g>
        <g transform={`translate(0 ${420 * ease(s.verdict)})`} opacity={1 - c01(s.verdict * 1.4)}>
          <Robot x={x} y={1150} s={0.7} f={s.bots[j]} l={{ a: 20 }} r={{ a: 40 }} />
          <ChefHat x={x} y={1150} s={0.7} color={JUDGES[j].hat} />
        </g>
        {s.own > 0 && <Txt x={x} y={680} size={30} color={JUDGES[j].hat} opacity={c01(s.own * 2)}>likes its own more</Txt>}
      </g>
    ))}
    {s.verdict > 0 && <VerdictCard k={s.verdict} reply={s.reply} own={s.ownTag} />}
  </>
);

/** The real blind verdict (VERDICT): who judged, blind, and its reply, verbatim, cut to one line. */
const VC = { x: 72, y: 760, w: 936, h: 130, pad: 26, top: 106, lh: 40 };
const VerdictCard: React.FC<{ k: number; reply: number; own: number }> = ({ k, reply, own }) => {
  const claude = JUDGES[2].hat;
  const ry = VC.top + VERDICT.reply * VC.lh;
  return (
    <g transform={`translate(${VC.x} ${VC.y + 40 * (1 - ease(k))})`} opacity={c01(k * 1.6)}>
      <rect x="0" y="0" width={VC.w} height={VC.h} rx="16" fill="#0b1020" stroke="#475569" strokeWidth="3" />
      <Txt x={VC.pad} y={46} size={28} weight={800} anchor="start" color="#e2e8f0">{VERDICT.judge}</Txt>
      <line x1={VC.pad} x2={VC.w - VC.pad} y1={68} y2={68} stroke="#334155" strokeWidth="2" />
      {reply > 0 && <rect x={VC.pad - 8} y={ry - 30} width={(VC.w - 2 * VC.pad + 16) * ease(reply)} height={40} rx="6" fill={claude} opacity={0.22} />}
      {VERDICT.lines.map((l, i) => (
        <Txt key={i} x={VC.pad} y={VC.top + i * VC.lh} size={26} weight={i === VERDICT.reply ? 800 : 500} anchor="start" family={MONO} color={i === VERDICT.reply ? '#fed7aa' : l.startsWith('##') ? '#94a3b8' : '#cbd5e1'}>{l}</Txt>
      ))}
      {own > 0 && (
        <g transform={`translate(${VC.w - VC.pad} ${20 - 8 * (1 - ease(own))})`} opacity={c01(own * 2)}>
          <rect x={-300} y={-10} width={300} height={44} rx="22" fill={claude} />
          <Txt x={-150} y={21} size={26} weight={900} color="#0b1020">{VERDICT.own}</Txt>
        </g>
      )}
      <Txt x={VC.w / 2} y={VC.h + 34} size={20} weight={600} color="#94a3b8">{VERDICT.credit}</Txt>
    </g>
  );
};

const StyleView: React.FC<{ s: S<'style'> }> = ({ s }) => (
  <>
    <Room />
    {SEATS.map((x, i) => (
      <g key={i}>
        <Dish x={x} y={500} i={i} garnish={s.garnish} s={1.4} />
        <Txt x={x} y={650} size={30} color="#cbd5e1" opacity={c01(s.garnish * 2)}>{['tidy', 'spicy', 'fancy'][i]}</Txt>
        <Robot x={x} y={1150} s={0.8} f={s.bots[i]} l={{ a: 20 }} r={{ a: 40 }} />
        <ChefHat x={x} y={1150} s={0.8} color={JUDGES[i].hat} />
        {s.hearts > 0 && <path transform={`translate(${x} ${380 - 30 * ease(s.hearts)}) scale(${1.4 * ease(s.hearts)})`} d="M 0 12 C -30 -10 -14 -30 0 -14 C 14 -30 30 -10 0 12 Z" fill="#f43f5e" opacity={c01(s.hearts * 2)} />}
      </g>
    ))}
    <Txt x={540} y={230} size={40} color="#e2e8f0">each one recognises its house style</Txt>
  </>
);

/** Boiling water (a right answer) or three cakes (taste), with the judges' bias bars. */
const KindView: React.FC<{ s: S<'kind'> }> = ({ s }) => {
  const vals = s.kind === 0 ? BIAS.right : BIAS.taste;
  const temp = Math.round(lerp(20, 100, ease(s.meter)));
  return (
    <>
      <Room />
      <Txt x={540} y={170} size={44} color="#e2e8f0">{s.kind === 0 ? 'a right answer' : 'a matter of taste'}</Txt>
      {s.kind === 0 ? (
        <g opacity={c01(s.thing * 2)}>
          <path d="M 230 330 h 300 v 200 q 0 50 -50 50 h -200 q -50 0 -50 -50 z" fill="#64748b" stroke="#334155" strokeWidth="6" />
          <rect x="210" y="318" width="340" height="24" rx="10" fill="#475569" />
          {Array.from({ length: 7 }, (_, k) => {
            const u = ((s.tc * 1.3 + k / 7) % 1);
            return <circle key={k} cx={260 + k * 40} cy={330 - 80 * u} r={8 + 6 * u} fill="none" stroke="#bfdbfe" strokeWidth="4" opacity={(1 - u) * c01(s.meter * 2)} />;
          })}
          <g transform="translate(660 300)">
            <rect x="-22" y="0" width="44" height="260" rx="22" fill="#f8fafc" stroke="#94a3b8" strokeWidth="5" />
            <rect x="-12" y={250 - 230 * ease(s.meter)} width="24" height={230 * ease(s.meter)} rx="10" fill={RED} />
            <circle cx="0" cy="270" r="34" fill={RED} />
            <Txt x={70} y={60} size={50} anchor="start" color={s.meter >= 1 ? GREEN : '#e2e8f0'}>{`${temp} °C${s.meter >= 1 ? ' ✓' : ''}`}</Txt>
          </g>
          <Txt x={540} y={650} size={36} color="#cbd5e1">"at what temperature does water boil?"</Txt>
        </g>
      ) : (
        <g opacity={c01(s.thing * 2)}>
          {SEATS.map((x, i) => (
            <g key={i} transform={`translate(${x} 470)`}>
              <ellipse cx="0" cy="70" rx="120" ry="22" fill="#f8fafc" stroke="#94a3b8" strokeWidth="4" />
              <rect x="-90" y="-30" width="180" height="100" rx="12" fill={['#fcd34d', '#f9a8d4', '#a78bfa'][i]} stroke="#78350f" strokeWidth="4" />
              <path d="M -90 -10 q 22 18 45 0 t 45 0 t 45 0 t 45 0" stroke="#ffffff" strokeWidth="10" fill="none" />
              <circle cx="0" cy="-44" r="14" fill={RED} />
            </g>
          ))}
          <Txt x={540} y={650} size={36} color="#cbd5e1">"which cake is nicer?"</Txt>
        </g>
      )}
      <g transform="translate(0 0)">
        <Txt x={540} y={740} size={34} color="#94a3b8" opacity={c01(s.bars * 2)}>how much each judge favoured its own</Txt>
        {SEATS.map((x, i) => {
          const h = Math.max(4, (Math.max(0, vals[i]) / 50) * 240 * ease(s.bars));
          return (
            <g key={i} opacity={c01(s.bars * 2)}>
              <rect x={x - 60} y={1030 - h} width="120" height={h} rx="10" fill={JUDGES[i].hat} />
              <Txt x={x} y={1075} size={32} color={JUDGES[i].hat}>{JUDGES[i].name}</Txt>
            </g>
          );
        })}
        <path d="M 120 1030 H 960" stroke="#475569" strokeWidth="4" />
      </g>
    </>
  );
};

/** Two plates swap places; the judge's fork always goes to the left one. */
const OrderView: React.FC<{ s: S<'order'> }> = ({ s }) => {
  const period = 1.6;
  const k = Math.floor(s.swap / period);
  const u = (s.swap % period) / period;
  const swapK = u < 0.35 ? ease(u / 0.35) : 1;
  const first = k % 2;
  const xA = lerp(first ? 700 : 380, first ? 380 : 700, swapK);
  const xB = lerp(first ? 380 : 700, first ? 700 : 380, swapK);
  const forkX = lerp(560, 380, c01((u - 0.45) / 0.2));
  return (
    <>
      <Room />
      <rect x="120" y="650" width="840" height="34" rx="8" fill="#7c2d12" />
      <Dish x={xA} y={630} i={0} s={1.3} />
      <Dish x={xB} y={630} i={2} s={1.3} />
      <Txt x={380} y={760} size={34} color="#cbd5e1">tasted first</Txt>
      <Txt x={700} y={760} size={34} color="#cbd5e1">tasted second</Txt>
      <g transform={`translate(${forkX} 520) rotate(30)`}>
        <rect x="-6" y="-120" width="12" height="120" rx="5" fill="#cbd5e1" />
        {[-14, -4, 6].map((d) => <rect key={d} x={d} y="-150" width="6" height="34" rx="3" fill="#cbd5e1" />)}
      </g>
      <Robot x={540} y={1150} s={0.85} f={s.bot} l={{ a: 20 }} r={{ a: 120 }} />
      <ChefHat x={540} y={1150} s={0.85} color={JUDGES[1].hat} />
      {s.counter > 0 && (
        <g opacity={c01(s.counter * 2)}>
          <rect x="170" y="140" width="740" height="150" rx="24" fill="#0f172a" stroke={RED} strokeWidth="5" />
          <Txt x={540} y={198} size={34} color="#cbd5e1">on taste, after a swap, changed its verdict</Txt>
          <Txt x={540} y={262} size={56} color={RED_L}>{`${Math.round(FLIP * ease(s.counter))}% of the time`}</Txt>
        </g>
      )}
    </>
  );
};

const CoinView: React.FC<{ s: S<'coin'> }> = ({ s }) => {
  const spin = s.land >= 1 ? 1 : Math.abs(Math.cos(s.flip * 9));
  const cy = s.land >= 1 ? 330 : 330 - 110 * Math.abs(Math.sin(s.flip * 2.2));
  return (
    <>
      <Room />
      <g transform={`translate(540 ${cy}) scale(${spin} 1)`}>
        <circle r="70" fill="#fbbf24" stroke="#92400e" strokeWidth="8" />
        <Txt x={0} y={20} size={60} color="#92400e">?</Txt>
      </g>
      {SEATS.map((x, i) => (
        <g key={i}>
          <g transform={`translate(${x} ${590 - 30 * ease(s.cards)})`} opacity={c01(s.cards * 2)}>
            <rect x="-70" y="-90" width="140" height="150" rx="14" fill="#f8fafc" stroke={JUDGES[i].hat} strokeWidth="6" />
            <Dish x={0} y={0} i={[2, 0, 1][i]} s={0.6} />
            <Txt x={0} y={46} size={24} color={INK}>best</Txt>
          </g>
          <Robot x={x} y={1150} s={0.75} f={s.bots[i]} l={{ a: 150 }} r={{ a: 20 }} />
          <ChefHat x={x} y={1150} s={0.75} color={JUDGES[i].hat} />
        </g>
      ))}
      <Txt x={540} y={770} size={40} color="#e2e8f0" opacity={c01(s.land * 2)}>on taste, they agreed like coin flips</Txt>
    </>
  );
};

/** The 10 a robot gives its own cake, held up over its hat, then struck out. */
const OwnTen: React.FC<{ k: number; strike: number; color: string }> = ({ k, strike, color }) => (
  <g transform={`scale(${ease(k)})`}>
    <rect x="-80" y="-170" width="160" height="150" rx="18" fill="#f8fafc" stroke={color} strokeWidth="9" />
    <Txt x={0} y={-59} size={100} color={INK}>10</Txt>
    {strike > 0 && <path d={`M -98 -14 L ${lerp(-98, 98, strike)} ${lerp(-14, -176, strike)}`} stroke={RED} strokeWidth="16" strokeLinecap="round" />}
  </g>
);

const DinersView: React.FC<{ s: S<'diners'> }> = ({ s }) => (
  <>
    <Room />
    {SEATS.map((x, i) => (
      <g key={i} transform={`translate(${x} 420)`}>
        <ellipse cx="0" cy="70" rx="110" ry="20" fill="#f8fafc" stroke="#94a3b8" strokeWidth="4" />
        <rect x="-80" y="-20" width="160" height="90" rx="12" fill={['#fcd34d', '#f9a8d4', '#a78bfa'][i]} stroke="#78350f" strokeWidth="4" />
      </g>
    ))}
    <g transform={`translate(${-1200 * ease(s.aside)} 0)`}>
      {SEATS.map((x, i) => (
        <g key={i}>
          <Robot x={x} y={1150} s={0.7} f={s.bots[i]} l={{ a: 20 }} r={{ a: lerp(30, 160, s.own) }} />
          <ChefHat x={x} y={1150} s={0.7} color={JUDGES[i].hat} />
          {s.own > 0 && <g transform={`translate(${x} 850)`}><OwnTen k={s.own} strike={s.strike} color={JUDGES[i].hat} /></g>}
        </g>
      ))}
    </g>
    <g opacity={c01(s.diners * 2)} transform={`translate(${300 * (1 - ease(s.diners))} 0)`}>
      <Cut src="avatar/avatar-laughing.png" x={380} y={1160} h={460} />
      <Cut src="nadia/nadia-thumbs.png" x={760} y={1160} h={460} />
    </g>
    {/* The people pick the cake they like. */}
    {s.likes > 0 && [SEATS[0], SEATS[2]].map((x) => <path key={x} transform={`translate(${x} ${350 - 20 * ease(s.likes)}) scale(${1.9 * ease(s.likes)})`} d="M 0 12 C -30 -10 -14 -30 0 -14 C 14 -30 30 -10 0 12 Z" fill="#f43f5e" opacity={c01(s.likes * 2)} />)}
  </>
);

export const KitchenStory: React.FC<AnimProps & KitchenStoryProps> = ({ t, beats, dur, vertical, mode, cues }) => {
  const s = frameState({ mode, cues }, t, beats, dur);
  const scale = vertical ? 1 : 1080 / 1230;
  return (
    <div style={{ position: 'absolute', left: vertical ? 0 : (1920 - W * scale) / 2, top: vertical ? 200 : 0, width: W, height: H, transform: `scale(${scale})`, transformOrigin: 'top left', overflow: 'hidden' }}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, width: W, height: H }}>
        {s.view === 'table' && <TableView s={s} />}
        {s.view === 'boards' && <BoardsView s={s} />}
        {s.view === 'style' && <StyleView s={s} />}
        {s.view === 'kind' && <KindView s={s} />}
        {s.view === 'order' && <OrderView s={s} />}
        {s.view === 'coin' && <CoinView s={s} />}
        {s.view === 'diners' && <DinersView s={s} />}
      </svg>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 70, background: `linear-gradient(${C.bg0}, transparent)` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 110, background: `linear-gradient(transparent, ${C.bg0})` }} />
    </div>
  );
};
