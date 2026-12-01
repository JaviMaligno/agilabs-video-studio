// BenchStage: reel 27 (2026-11-16), "Number one… at what?". Classic animation drawn in code, except
// the two real sources (2026-11-28): The Leaderboard Illusion's page in S6 and METR's Figure 1 in S7.
// Otherwise:
// the robots, the podium, the exam desks, the flying practice sheets, the curtain on 27 versions, the
// clock and the drafts are SVG; the author appears as his avatar cut-outs. 1080 x 1230 under the
// badge, like the picture scenes of the other reels. State in BenchStage.state.ts.
import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import type { AnimProps } from './types.ts';
import { frameState, type BenchStageProps, type BenchStageState, type Face } from './BenchStage.state.ts';

export { frameState };
export type { BenchStageProps };

type S<V extends BenchStageState['view']> = Extract<BenchStageState, { view: V }>;
const c01 = (x: number) => (Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const W = 1080;
const H = 1230;
const TEAL = '#2dd4bf';
const TEAL_D = '#0f766e';
const NAVY = '#0f1b3d';
const GOLD = '#fbbf24';
const GOLD_D = '#b45309';
const RED = '#ef4444';
const GREEN = '#22c55e';
const PAPER = '#f8fafc';
const INK = '#1e293b';
const EYE = '#f2fbff';

// ---- the robot --------------------------------------------------------------------------------

type Arm = { a: number; hold?: React.ReactNode };
/**
 * A cartoon robot, feet at (x, y), `s` scale (1 = 300 px tall). Arms are angles in degrees from
 * hanging down (positive = forward/up on that side); `hold` is drawn at the hand.
 */
const Robot: React.FC<{ x: number; y: number; s?: number; f: Face; l?: Arm; r?: Arm; tilt?: number; seated?: boolean; dim?: number }> = ({ x, y, s = 1, f, l = { a: 10 }, r = { a: 10 }, tilt = 0, seated = false, dim = 0 }) => {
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

const Trophy: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s}) translate(-40 -110)`}>
    <path d="M 14 10 L 66 10 L 62 52 Q 40 74 18 52 Z" fill={GOLD} stroke={GOLD_D} strokeWidth="4" />
    <path d="M 14 16 Q -4 18 4 36 Q 10 46 20 44" fill="none" stroke={GOLD_D} strokeWidth="5" />
    <path d="M 66 16 Q 84 18 76 36 Q 70 46 60 44" fill="none" stroke={GOLD_D} strokeWidth="5" />
    <rect x="34" y="64" width="12" height="20" fill={GOLD} stroke={GOLD_D} strokeWidth="3" />
    <rect x="20" y="84" width="40" height="14" rx="3" fill={GOLD_D} />
    <path d="M 28 20 Q 30 40 38 48" stroke="#fff7d6" strokeWidth="4" fill="none" opacity="0.8" />
  </g>
);

const Txt: React.FC<{ x: number; y: number; size: number; color?: string; weight?: number; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode; opacity?: number }> = ({ x, y, size, color = C.text, weight = 900, anchor = 'middle', children, opacity = 1 }) => (
  <text x={x} y={y} fontFamily={fontFamily} fontSize={size} fontWeight={weight} fill={color} textAnchor={anchor} opacity={opacity}>
    {children}
  </text>
);

/** A dark stage: back wall, floor and a soft spotlight. */
const Stage: React.FC<{ spot?: number; spotX?: number }> = ({ spot = 1, spotX = 540 }) => (
  <>
    <defs>
      <radialGradient id="spot" cx="50%" cy="0%" r="100%">
        <stop offset="0%" stopColor="#fff3c4" stopOpacity="0.55" />
        <stop offset="100%" stopColor="#fff3c4" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#151a3a" />
        <stop offset="100%" stopColor="#262b55" />
      </linearGradient>
      <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#7c3f12" />
        <stop offset="100%" stopColor="#3b1d08" />
      </linearGradient>
    </defs>
    <rect x="0" y="0" width={W} height={H} fill="url(#wall)" />
    <rect x="0" y="860" width={W} height={H - 860} fill="url(#floor)" />
    {spot > 0 && <path d={`M ${spotX - 70} 0 L ${spotX + 70} 0 L ${spotX + 330} 1000 L ${spotX - 330} 1000 Z`} fill="url(#spot)" opacity={c01(spot)} />}
  </>
);

const Confetti: React.FC<{ tc: number; n?: number }> = ({ tc, n = 40 }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const x = (i * 197) % W;
      const sp = 120 + ((i * 53) % 90);
      const y = ((((i * 311) % 900) + tc * sp) % 1000) - 40;
      const col = ['#f472b6', '#60a5fa', GOLD, GREEN, '#a78bfa', '#fb923c'][i % 6];
      return <rect key={i} x={x + 18 * Math.sin(tc * 2 + i)} y={y} width="14" height="7" fill={col} transform={`rotate(${(tc * 180 + i * 40) % 360} ${x} ${y})`} />;
    })}
  </>
);

// ---- the scenes --------------------------------------------------------------------------------

const Podium: React.FC = () => (
  <g>
    <rect x="300" y="760" width="160" height="140" rx="8" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="4" />
    <rect x="620" y="790" width="160" height="110" rx="8" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="4" />
    <rect x="440" y="700" width="200" height="200" rx="8" fill="#f8fafc" stroke="#94a3b8" strokeWidth="4" />
    <Txt x={540} y={830} size={90} color="#cbd5e1">1</Txt>
  </g>
);

const Scoreboard: React.FC<{ value: number; badge: number }> = ({ value, badge }) => (
  <g transform="translate(0 -70)">
    <rect x="240" y="150" width="600" height="230" rx="22" fill="#0b1024" stroke="#6366f1" strokeWidth="6" />
    <Txt x={540} y={215} size={40} color={C.muted}>TEST SCORE</Txt>
    <Txt x={540} y={330} size={110} color={GOLD}>{`${Math.round(value)}%`}</Txt>
    {badge > 0 && (
      <g transform={`translate(800 170) scale(${0.4 + 0.6 * c01(badge) + 0.2 * Math.sin(Math.PI * c01(badge))})`} opacity={c01(badge * 2)}>
        <circle r="70" fill={GOLD} stroke={GOLD_D} strokeWidth="6" />
        <Txt x={0} y={22} size={64} color={INK}>#1</Txt>
      </g>
    )}
  </g>
);

const HookView: React.FC<{ s: S<'hook'> }> = ({ s }) => (
  <>
    <Stage />
    <Scoreboard value={lerp(62, 97, c01(s.count))} badge={s.badge} />
    <Podium />
    <Robot x={540} y={706} s={1.15} f={s.face} l={{ a: 25 }} r={{ a: 160 + 6 * Math.sin(s.tc * 3), hold: <Trophy s={1.1} /> }} />
    <Confetti tc={s.tc} />
  </>
);

const Desk: React.FC<{ x: number; y: number; w?: number }> = ({ x, y, w = 200 }) => (
  <g>
    <rect x={x - w / 2} y={y} width={w} height="24" rx="6" fill="#92400e" stroke="#451a03" strokeWidth="4" />
    <rect x={x - w / 2 + 14} y={y + 24} width="14" height="110" fill="#451a03" />
    <rect x={x + w / 2 - 28} y={y + 24} width="14" height="110" fill="#451a03" />
  </g>
);

/** An exam sheet seen from the front: lines, ticks; `fill` 0..1 writes the answers. */
const Sheet: React.FC<{ x: number; y: number; w?: number; fill?: number; rot?: number; q?: string; tick?: number }> = ({ x, y, w = 130, fill = 1, rot = 0, q, tick = 0 }) => {
  const h = w * 1.25;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="6" fill={PAPER} stroke="#94a3b8" strokeWidth="3" />
      {q ? (
        <Txt x={0} y={-h / 2 + w * 0.26} size={w * 0.16} color={INK}>{q}</Txt>
      ) : (
        <rect x={-w * 0.36} y={-h / 2 + 12} width={w * 0.5} height="8" rx="4" fill="#475569" />
      )}
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={-w * 0.36} y={-h / 2 + w * 0.42 + i * w * 0.2} width={w * 0.72 * c01(fill * 4 - i)} height="6" rx="3" fill="#94a3b8" />
      ))}
      {tick > 0 && <path d={`M ${w * 0.1} ${h * 0.22} l ${w * 0.1} ${w * 0.1} l ${w * 0.2} -${w * 0.24}`} stroke={GREEN} strokeWidth="8" fill="none" strokeLinecap="round" opacity={c01(tick)} />}
    </g>
  );
};

const SUBJECTS = [
  ['</>', 'CODING'],
  ['∑', 'MATHS'],
  ['✎', 'WRITING'],
  ['▣', 'IMAGES'],
] as const;

const ExamView: React.FC<{ s: S<'exam'> }> = ({ s }) => {
  const xs = [165, 415, 665, 915];
  // The subject being said: the last one that has started (-1 before line 2).
  const subj = s.kinds.reduce((acc, k, i) => (k > 0 ? i : acc), -1);
  const subjK = subj >= 0 ? s.kinds[subj] : 0;
  // Each subject has its own ranking: a different robot comes first each time.
  const TABLE = [
    [91, 88, 95, 84],
    [86, 94, 80, 90],
    [79, 85, 88, 93],
    [96, 72, 84, 87],
  ];
  const scores = TABLE[Math.max(0, subj)];
  const best = scores.indexOf(Math.max(...scores));

  return (
    <>
      <Stage spot={0} />
      {s.word > 0 && (
        <g transform={`translate(540 150) rotate(-3) scale(${1.6 - 0.6 * c01(s.word)})`} opacity={c01(s.word * 1.5)}>
          <rect x="-380" y="-70" width="760" height="130" rx="20" fill="#1e1b4b" stroke="#a78bfa" strokeWidth="10" />
          <Txt x={0} y={30} size={96} color="#c4b5fd">BENCHMARK</Txt>
        </g>
      )}
      {s.same > 0 && (
        <g opacity={c01(s.same)} transform={`translate(540 298) scale(${1 + 0.08 * Math.sin(Math.PI * c01(subjK))})`}>
          <rect x="-280" y="-48" width="560" height="96" rx="48" fill="#0b1024" stroke={subj >= 0 ? '#a78bfa' : '#6366f1'} strokeWidth="5" />
          <Txt x={0} y={16} size={50} color={subj >= 0 ? '#c4b5fd' : C.text}>{subj >= 0 ? `${SUBJECTS[subj][0]}  ${SUBJECTS[subj][1]} EXAM` : 'SAME EXAM'}</Txt>
        </g>
      )}
      {xs.map((x, i) => (
        <g key={i}>
          <Robot x={x} y={930} s={0.78} seated f={{ mood: 'focus', blink: 0, look: 0.2 * Math.sin(s.tc * 2 + i) }} l={{ a: 60 }} r={{ a: 70 + 12 * Math.sin(s.tc * 9 + i * 1.7) }} />
          <Desk x={x} y={930} w={220} />
          <Sheet x={x} y={870} w={120} fill={c01(s.papers) * (0.3 + 0.7 * c01((s.tc - 0.5 - i * 0.2) / 3))} />
          {subj >= 0 && <Txt x={x} y={835} size={30} color="#6d28d9">{SUBJECTS[subj][0]}</Txt>}
          {s.scores[i] > 0 && (
            <g transform={`translate(${x} 600) scale(${0.5 + 0.5 * c01(s.scores[i])})`} opacity={c01(s.scores[i] * 2)}>
              <rect x="-80" y="-50" width="160" height="90" rx="20" fill={i === best ? GOLD : '#e2e8f0'} />
              <Txt x={0} y={22} size={58} color={INK}>{scores[i]}</Txt>
            </g>
          )}
        </g>
      ))}
    </>
  );
};

/** A labelled bar 0..1 (horizontal). */
const Bar: React.FC<{ x: number; y: number; w: number; v: number; label: string; color: string }> = ({ x, y, w, v, label, color }) => (
  <g>
    <Txt x={x} y={y - 18} size={40} anchor="start">{label}</Txt>
    <rect x={x} y={y} width={w} height="56" rx="28" fill="#1e293b" />
    <rect x={x} y={y} width={Math.max(56, w * c01(v))} height="56" rx="28" fill={color} />
  </g>
);

const CatchView: React.FC<{ s: S<'catch'> }> = ({ s }) => (
  <>
    <Stage spot={0} />
    <Bar x={110} y={300} w={860} v={0.2 + 0.75 * c01(s.exam)} label="Exam score" color={GOLD} />
    <Bar x={110} y={470} w={860} v={0.3 + 0.04 * c01(s.job)} label="Doing the job" color={TEAL} />
    {s.job > 0 && <Txt x={540} y={600} size={36} color={C.muted} opacity={c01(s.job)}>…barely moves</Txt>}
    <Robot x={540} y={1060} s={1.05} seated f={s.face} l={{ a: 70 }} r={{ a: 75 + 10 * Math.sin(s.tc * 10) }} />
    <Desk x={540} y={1060} w={420} />
    <Sheet x={470} y={1000} w={130} fill={1} rot={-6} />
    <Sheet x={610} y={1004} w={130} fill={1} rot={5} />
    {s.word > 0 && (
      <g transform={`translate(540 150) rotate(-4) scale(${1.6 - 0.6 * c01(s.word)})`} opacity={c01(s.word * 1.5)}>
        <rect x="-430" y="-70" width="860" height="130" rx="20" fill="none" stroke="#a78bfa" strokeWidth="10" />
        <Txt x={0} y={30} size={96} color="#c4b5fd">BENCHMAXING</Txt>
      </g>
    )}
  </>
);

const QS = ['2 + 2 = ?', '2 + 2 =  ?', '2+2 = ?', '2 + 2 = ?!', '(2) + 2 = ?', '2 + 2 = ??'];
const PracticeView: React.FC<{ s: S<'practice'> }> = ({ s }) => {
  // Sheets stream right to left past the robot, accelerating; the counter climbs.
  const k = c01(s.flow);
  const travel = k * k * 18; // sheets passed
  return (
    <>
      <Stage spot={0} />
      <Txt x={540} y={170} size={44} color={C.muted}>practice sheets</Txt>
      <Txt x={540} y={265} size={110} color={GOLD}>{Math.round(travel * 7)}</Txt>
      {Array.from({ length: 9 }, (_, i) => {
        const pos = i - (travel % 9);
        const x = 1180 - ((pos + 9) % 9) * 150;
        return <Sheet key={i} x={x} y={560 + 30 * Math.sin(i)} w={170} q={QS[i % QS.length]} tick={x < 700 ? 1 : 0} rot={-4 + (i % 3) * 4} />;
      })}
      <Robot x={540} y={1100} s={1.05} seated f={s.face} l={{ a: 80 + 15 * Math.sin(s.tc * 12) }} r={{ a: 80 + 15 * Math.sin(s.tc * 12 + 2) }} />
      <Desk x={540} y={1100} w={420} />
    </>
  );
};

const ShowView: React.FC<{ s: S<'show'> }> = ({ s }) => {
  const cards = [62, 71, 95, 58, 66];
  const h = c01(s.hide);
  const r = c01(s.raise);
  return (
    <>
      <Stage spotX={540} />
      {cards.map((v, i) => {
        const best = v === 95;
        const fanX = 540 + (i - 2) * 120;
        const fanY = 640 + Math.abs(i - 2) * 26;
        const x = best ? fanX : lerp(fanX, 540 + (i - 2) * 30, h);
        const y = best ? lerp(fanY, 300, r) : lerp(fanY, 840, h);
        const rot = best ? 0 : lerp((i - 2) * 9, (i - 2) * 4, h);
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${rot}) scale(${best ? 1 + 0.4 * r : 1})`} opacity={best ? c01(s.fan * 2) : c01(s.fan * 2) * (1 - h)}>
            <rect x="-70" y="-90" width="140" height="180" rx="14" fill={PAPER} stroke={best ? GOLD : '#94a3b8'} strokeWidth={best ? 8 : 4} />
            <Txt x={0} y={22} size={64} color={best ? '#b45309' : INK}>{v}</Txt>
          </g>
        );
      })}
      <Robot x={540} y={1110} s={1.1} f={s.face} l={{ a: 30 + 30 * (1 - h) }} r={{ a: 40 + 100 * r }} />
      {r > 0.6 && <Confetti tc={s.tc} n={18} />}
    </>
  );
};

const MetaView: React.FC<{ s: S<'meta'> }> = ({ s }) => {
  const open = c01(s.open) * (1 - 0.86 * c01(s.close));
  const lit = Math.round(c01(s.count) * 27);
  return (
    <>
      <Stage spot={c01(s.close)} />
      {/* The ranking where people vote: two anonymous answers, a tick on one. */}
      <g opacity={c01(s.ranking)} transform={`translate(540 140) scale(${0.9 + 0.1 * c01(s.ranking)})`}>
        <rect x="-330" y="-70" width="660" height="140" rx="22" fill="#0b1024" stroke="#6366f1" strokeWidth="5" />
        <Txt x={0} y={-22} size={30} color={C.muted}>public ranking · people vote</Txt>
        <rect x="-280" y="0" width="240" height="50" rx="12" fill="#1e293b" />
        <Txt x={-160} y={36} size={30}>answer A</Txt>
        <rect x="40" y="0" width="240" height="50" rx="12" fill="#1e293b" stroke={GREEN} strokeWidth="4" />
        <Txt x={160} y={36} size={30}>answer B ✓</Txt>
      </g>
      {/* Backstage: 27 versions, lighting up as they are counted. */}
      {Array.from({ length: 27 }, (_, i) => {
        const col = i % 9;
        const row = Math.floor(i / 9);
        const x = 120 + col * 105;
        const y = 560 + row * 170;
        const chosen = i === 13;
        return <Robot key={i} x={x} y={y} s={0.45} f={{ mood: chosen ? 'proud' : 'smile', blink: 0, look: 0 }} dim={i < lit ? 0 : 0.85} />;
      })}
      {s.logo > 0 && (
        <g transform={`translate(560 300) scale(${0.6 + 0.4 * c01(s.logo) + 0.12 * Math.sin(Math.PI * c01(s.logo))})`} opacity={c01(s.logo * 2)}>
          <rect x="-130" y="-62" width="260" height="124" rx="24" fill="#ffffff" />
          <foreignObject x="-125" y="-58" width="116" height="116">
            <Img src={staticFile('logos/meta.png')} style={{ width: 116, height: 116 }} />
          </foreignObject>
          <Txt x={50} y={18} size={52} color="#1c2b33">Meta</Txt>
        </g>
      )}
      <Txt x={980} y={300} size={120} color={GOLD} anchor="end">{lit}</Txt>
      <Txt x={980} y={350} size={30} color={C.muted} anchor="end">private versions</Txt>
      {s.allowed > 0 && (
        <g opacity={c01(s.allowed)}>
          <rect x="70" y="250" width="290" height="70" rx="35" fill="#052e16" stroke={GREEN} strokeWidth="4" />
          <Txt x={215} y={297} size={34} color="#86efac">rules: allowed ✓</Txt>
        </g>
      )}
      {/* The curtain: two drapes that open, then close on all but the chosen one. */}
      <rect x={0} y={380} width={W / 2 - open * 540} height={H - 380} fill="#9f1239" />
      <rect x={W / 2 + open * 540} y={380} width={W / 2} height={H - 380} fill="#9f1239" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i} opacity="0.35">
          <rect x={(W / 2 - open * 540) * (i / 6)} y={380} width="10" height={H - 380} fill="#4c0519" />
          <rect x={W / 2 + open * 540 + (W / 2) * (i / 6)} y={380} width="10" height={H - 380} fill="#4c0519" />
        </g>
      ))}
      <rect x="0" y="360" width={W} height="40" fill="#7f1d1d" />
      {s.close > 0.5 && <Robot x={540} y={1150} s={0.9 + 0.2 * c01(s.close)} f={{ mood: 'proud', blink: 0, look: 0 }} r={{ a: 150, hold: <Trophy s={0.8} /> }} />}
      {/* Label beside the winner, on the curtain and above the caption band (frame y ~1170-1230). */}
      {s.close > 0.7 && (
        <g opacity={c01((s.close - 0.7) * 3)}>
          <rect x="650" y="970" width="330" height="64" rx="32" fill="#0b1024" stroke={GOLD} strokeWidth="4" />
          <Txt x={815} y={1015} size={36}>the one you saw</Txt>
        </g>
      )}
    </>
  );
};

const Clock: React.FC<{ x: number; y: number; r: number; k: number }> = ({ x, y, r, k }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={PAPER} stroke="#334155" strokeWidth="10" />
    {Array.from({ length: 12 }, (_, i) => (
      <rect key={i} x="-3" y={-r + 12} width="6" height="22" fill="#334155" transform={`rotate(${i * 30})`} />
    ))}
    <rect x="-5" y={-r * 0.75} width="10" height={r * 0.75} rx="5" fill={RED} transform={`rotate(${k * 360 * 1.19})`} />
    <circle r="12" fill="#334155" />
  </g>
);

const MetrView: React.FC<{ s: S<'metr'> }> = ({ s }) => {
  const k = c01(s.clock);
  const L = c01(s.lift);
  // Line 1: programmer and clock centred; on "study" they move up to make room for METR's figure.
  const av = { x: lerp(40, 60, L), y: lerp(330, 215, L), w: lerp(460, 420, L) };
  return (
    <>
      <Stage spot={0} />
      <Txt x={540} y={140} size={40} color={C.muted}>experienced programmers · with AI</Txt>
      <g opacity={c01(s.desk)}>
        <Clock x={800} y={lerp(540, 410, L)} r={lerp(150, 135, L)} k={k} />
      </g>
      <foreignObject x={av.x} y={av.y} width={av.w} height={av.w}>
        <Img src={staticFile('avatar/avatar-laptop.png')} style={{ width: av.w, height: av.w }} />
      </foreignObject>
      {s.felt > 0 && (
        <g transform={`translate(320 228) scale(${0.6 + 0.4 * c01(s.felt)})`} opacity={c01(s.felt * 2)}>
          <ellipse cx="0" cy="0" rx="150" ry="70" fill={PAPER} stroke="#334155" strokeWidth="5" />
          <circle cx="-110" cy="80" r="16" fill={PAPER} stroke="#334155" strokeWidth="4" />
          <Txt x={0} y={18} size={52} color={GREEN}>faster! ⚡</Txt>
        </g>
      )}
    </>
  );
};

// ---- real sources (2026-11-28; files in public/real, sources and licences in CREDITS.md) -------

const REAL = {
  /** METR (Becker et al., 2025), arXiv:2507.09089, Figure 1, cropped from page 2 at 300 dpi: 1595 x 782. */
  metr: {
    src: 'real/metr-fig1.png',
    w: 1595,
    h: 782,
    /** Dot centres measured on the image: the observed result (+19%) and the developers' after-study estimate. */
    observed: { x: 1444, y: 561 },
    estimate: { x: 1132, y: 287 },
    credit: 'METR, 2025 · arXiv:2507.09089',
  },
  /** Singh et al., 2025, arXiv:2504.20879, page 1 at 300 dpi: the title, and the abstract's phrase cut on word boundaries. */
  illusion: {
    title: { src: 'real/leaderboard-illusion-title.png', w: 1062, h: 89 },
    phrase: { src: 'real/leaderboard-illusion-27.png', w: 808, h: 59 },
    credit: 'Singh et al., 2025 · arXiv:2504.20879',
  },
};

const CARD = { bg: '#ffffff', shadow: '0 16px 32px rgba(0,0,0,0.5)', credit: '#555555' };

/** S7: METR's headline figure as a card under the programmer; rings on the observed result and on the developers' estimate. */
const METR_AT = { x: 138, y: 650, w: 804, pad: 12, strip: 34 };
const MetrCard: React.FC<{ s: S<'metr'> }> = ({ s }) => {
  const k = c01(s.card);
  if (k <= 0) return null;
  const m = REAL.metr;
  const iw = METR_AT.w - 2 * METR_AT.pad;
  const ih = (m.h * iw) / m.w;
  const o = c01(s.over);
  const d = c01(s.dev);
  return (
    <div
      style={{
        position: 'absolute',
        left: METR_AT.x,
        top: METR_AT.y + 90 * (1 - k),
        width: METR_AT.w,
        opacity: c01(k * 3),
        background: CARD.bg,
        borderRadius: 12,
        padding: METR_AT.pad,
        paddingBottom: 0,
        boxSizing: 'border-box',
        boxShadow: CARD.shadow,
        fontFamily,
      }}
    >
      <div style={{ position: 'relative', width: iw, height: ih }}>
        <Img src={staticFile(m.src)} style={{ width: iw, height: ih, display: 'block' }} />
        <svg width={iw} height={ih} viewBox={`0 0 ${m.w} ${m.h}`} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          {o > 0 && (
            <g opacity={o}>
              <circle cx={m.observed.x} cy={m.observed.y} r={30 + 34 * o} fill="none" stroke={RED} strokeWidth={9} />
              <text x={m.observed.x - 78} y={m.observed.y + 26} fontSize={78} fontWeight={900} fill={RED} textAnchor="end" style={{ fontFamily, paintOrder: 'stroke', stroke: '#ffffff', strokeWidth: 12, strokeLinejoin: 'round' }}>
                +19%
              </text>
            </g>
          )}
          {d > 0 && <circle cx={m.estimate.x} cy={m.estimate.y} r={30 + 34 * d} fill="none" stroke={GREEN} strokeWidth={9} opacity={d} />}
        </svg>
      </div>
      <div style={{ height: METR_AT.strip, lineHeight: `${METR_AT.strip}px`, fontSize: 18, fontWeight: 600, color: CARD.credit, textAlign: 'right' }}>{m.credit}</div>
    </div>
  );
};

/**
 * S6: The Leaderboard Illusion as a card on the free floor under the robots (frame y ~1115-1295, above
 * the caption band): the paper's title, then its phrase "27 private LLM variants tested by Meta",
 * highlighted as it is read. The robots being counted stay visible above it.
 */
const PAPER_AT = { x: 72, y: 915, w: 936, pad: 14, titleW: 620, gap: 10, strip: 30 };
const PaperCard: React.FC<{ s: S<'meta'> }> = ({ s }) => {
  const k = c01(s.paper);
  const leave = c01(s.paperOut);
  if (k <= 0 || leave >= 1) return null;
  const pp = REAL.illusion;
  const vw = PAPER_AT.w - 2 * PAPER_AT.pad;
  const th = (pp.title.h * PAPER_AT.titleW) / pp.title.w;
  const ph = (pp.phrase.h * vw) / pp.phrase.w;
  const hl = c01(s.hl);
  return (
    <div
      style={{
        position: 'absolute',
        left: PAPER_AT.x,
        top: PAPER_AT.y,
        width: PAPER_AT.w,
        // grows in place and shrinks away (scale <= 1 about its centre), so it never leaves its box
        // and never reaches the caption band; opaque until the last third, so it never ghosts
        opacity: c01(k * 4) * c01((1 - leave) * 3),
        transform: `scale(${(0.9 + 0.1 * k) * (1 - 0.1 * leave)})`,
        transformOrigin: '50% 50%',
        background: CARD.bg,
        borderRadius: 14,
        padding: PAPER_AT.pad,
        paddingBottom: 0,
        boxSizing: 'border-box',
        boxShadow: CARD.shadow,
        fontFamily,
      }}
    >
      <Img src={staticFile(pp.title.src)} style={{ display: 'block', width: PAPER_AT.titleW, height: th, margin: '0 auto' }} />
      <div style={{ position: 'relative', width: vw, height: ph, marginTop: PAPER_AT.gap }}>
        {hl > 0 && (
          <div
            style={{
              position: 'absolute',
              left: -6,
              top: 2,
              width: (vw + 12) * hl,
              height: ph - 4,
              background: 'rgba(255, 212, 0, 0.55)',
              borderRadius: 6,
            }}
          />
        )}
        <Img src={staticFile(pp.phrase.src)} style={{ position: 'absolute', left: 0, top: 0, width: vw, height: ph, mixBlendMode: 'multiply' }} />
      </div>
      <div style={{ height: PAPER_AT.strip, lineHeight: `${PAPER_AT.strip}px`, fontSize: 18, fontWeight: 600, color: CARD.credit, textAlign: 'right' }}>{pp.credit}</div>
    </div>
  );
};

const LieView: React.FC<{ s: S<'lie'> }> = ({ s }) => {
  const sw = 10 * Math.sin(s.tc * 3) * (1 - c01(s.tag) * 0.6);
  return (
    <>
      <Stage />
      <g transform="translate(540 760)">
        <Trophy s={5.2} />
      </g>
      {s.tick > 0 && (
        <g transform={`translate(810 300) scale(${0.5 + 0.5 * c01(s.tick)})`} opacity={c01(s.tick * 2)}>
          <circle r="70" fill={GREEN} stroke="#fff" strokeWidth="6" />
          <path d="M -30 2 L -8 24 L 34 -24" stroke="#fff" strokeWidth="14" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {s.tag > 0 && (
        <g transform={`translate(560 640) rotate(${sw})`} opacity={c01(s.tag * 2)}>
          <path d="M 0 0 L 0 70" stroke="#e2e8f0" strokeWidth="4" />
          <rect x="-170" y="70" width="340" height="110" rx="16" fill={PAPER} stroke={GOLD} strokeWidth="6" />
          <Txt x={0} y={142} size={46} color={INK}>for THIS exam</Txt>
        </g>
      )}
    </>
  );
};

const TaskView: React.FC<{ s: S<'task'> }> = ({ s }) => {
  const r = c01(s.rank);
  const d = c01(s.dim);
  const h = c01(s.hand);
  const w = c01(s.work);
  const k = c01(s.tick);
  return (
    <>
      <Stage spot={0} />
      {/* The public ranking: bright on "ranking", dimmed once the real task arrives. */}
      <g opacity={r * (1 - 0.75 * d)} transform={`translate(540 ${lerp(260, 230, d)}) scale(${lerp(1, 0.85, d)})`}>
        <rect x="-300" y="-150" width="600" height="300" rx="22" fill="#0f172a" stroke={GOLD} strokeWidth="5" />
        <Txt x={0} y={-98} size={34} color={C.muted}>RANKING</Txt>
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <Txt x={-240} y={-28 + i * 70} size={40} color={i === 0 ? GOLD : C.text} anchor="start">#{i + 1}</Txt>
            <rect x="-150" y={-56 + i * 70} width={[380, 300, 240][i]} height="36" rx="18" fill={i === 0 ? GOLD : '#475569'} />
          </g>
        ))}
      </g>
      <Robot x={780} y={1150} s={1.45} f={s.face} l={{ a: lerp(10, 75, h) }} r={{ a: lerp(10, 55, h) }} />
      {/* The man's own work: a folder that travels from his laptop to the robot. */}
      {h > 0 && (
        <g transform={`translate(${lerp(330, 780, h)} ${lerp(1000, 1010, h)}) rotate(${lerp(-8, 0, h)})`}>
          <path d="M -95 -60 L -30 -60 L -15 -78 L 95 -78 L 95 62 L -95 62 Z" fill="#f59e0b" stroke={GOLD_D} strokeWidth="5" />
          <rect x="-82" y="-44" width="164" height="40" rx="8" fill={PAPER} />
          <Txt x={0} y={-12} size={28} color={INK}>my work</Txt>
        </g>
      )}
      {/* What the robot makes of it, with the tick on "yours". */}
      {w > 0 && (
        <g transform="translate(780 545)" opacity={c01(w * 3)}>
          <rect x="-200" y="-120" width="400" height="240" rx="18" fill={PAPER} stroke={k > 0 ? GREEN : '#94a3b8'} strokeWidth={k > 0 ? 9 : 4} />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x="-160" y={-70 + i * 40} width={300 * c01(w * 4 - i) * (i === 3 ? 0.6 : 1)} height="14" rx="7" fill="#94a3b8" />
          ))}
          {k > 0 && (
            <g transform={`translate(190 -120) scale(${0.5 + 0.5 * k})`}>
              <circle r="52" fill={GREEN} stroke="#fff" strokeWidth="6" />
              <path d="M -22 2 L -6 18 L 26 -18" stroke="#fff" strokeWidth="12" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          )}
        </g>
      )}
      <foreignObject x="20" y="720" width="480" height="480">
        <Img src={staticFile('avatar/avatar-laptop.png')} style={{ width: 480, height: 480 }} />
      </foreignObject>
    </>
  );
};

const CloseView: React.FC<{ s: S<'close'> }> = ({ s }) => {
  const a = c01(s.ask);
  return (
    <>
      <Stage />
      <Podium />
      <Robot x={540} y={706} s={1.15} f={s.face} tilt={-6 * c01(s.look)} l={{ a: 25 }} r={{ a: lerp(160, 120, c01(s.look)), hold: <Trophy s={1.1} /> }} />
      {a > 0 && (
        <g transform={`translate(800 250) scale(${0.4 + 0.6 * a + 0.2 * Math.sin(Math.PI * a)})`} opacity={c01(a * 2)}>
          <circle r="110" fill={GOLD} stroke={GOLD_D} strokeWidth="8" />
          <Txt x={0} y={58} size={170} color={INK}>?</Txt>
        </g>
      )}
    </>
  );
};

export const BenchStage: React.FC<AnimProps & BenchStageProps> = ({ t, beats, dur, vertical, mode, cues }) => {
  const s = frameState({ mode, cues }, t, beats, dur);
  const scale = vertical ? 1 : 1080 / 1230;
  return (
    <div style={{ position: 'absolute', left: vertical ? 0 : (1920 - W * scale) / 2, top: vertical ? 200 : 0, width: W, height: H, transform: `scale(${scale})`, transformOrigin: 'top left', overflow: 'hidden' }}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, width: W, height: H }}>
        {s.view === 'hook' && <HookView s={s} />}
        {s.view === 'exam' && <ExamView s={s} />}
        {s.view === 'catch' && <CatchView s={s} />}
        {s.view === 'practice' && <PracticeView s={s} />}
        {s.view === 'show' && <ShowView s={s} />}
        {s.view === 'meta' && <MetaView s={s} />}
        {s.view === 'metr' && <MetrView s={s} />}
        {s.view === 'lie' && <LieView s={s} />}
        {s.view === 'task' && <TaskView s={s} />}
        {s.view === 'close' && <CloseView s={s} />}
      </svg>
      {s.view === 'meta' && <PaperCard s={s} />}
      {s.view === 'metr' && <MetrCard s={s} />}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 70, background: `linear-gradient(${C.bg0}, transparent)` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 110, background: `linear-gradient(transparent, ${alpha(C.bg0, 1)})` }} />
    </div>
  );
};
