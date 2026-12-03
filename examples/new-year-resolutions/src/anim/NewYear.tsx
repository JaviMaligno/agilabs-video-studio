// NewYear: the New Year reel ("Three AI habits for 2027", script v13, 2026-12-03). Three worlds reused
// from approved reels, each dressed for New Year and tied together by the habit stamps:
//   scale   the bathroom scale and the chat of reel 28 (ScaleStory draws it; this adds the overlays)
//   kitchen the cook who scores its own dish and a second, different cook (pieces of reel 26)
//   tower   the crooked tower, mended block by block, and the wrecking ball that stops (pieces of reel 35)
//   final   the three stamps as a 2027 list
// Registered as NYScale / NYKitchen / NYTower / NYFinal so a change of world dips and lines of the same
// world carry one picture on. 1080 x 1230 under the badge. State in NewYear.state.ts.
import React from 'react';
import { C } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import type { AnimProps } from './types.ts';
import { ScaleStory } from './ScaleStory.tsx';
import type { ScaleMode } from './ScaleStory.state.ts';
import type { Face, Mood } from './KitchenStory.state.ts';
import { ChefHat, Cut, Dish, Robot, Room, Txt } from './KitchenStory.tsx';
import { RestartButton, Tower, WreckingBall, blockAt } from './RestartStory.tsx';
import { HabitTag, STAMP_AT, StampChip, StampMark } from './HabitStamp.tsx';
import { frameState, type NewYearProps, type NewYearState } from './NewYear.state.ts';

export { frameState };
export type { NewYearProps };

type S<V extends NewYearState['view']> = Extract<NewYearState, { view: V }>;
const c01 = (x: number) => (Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = (k: number) => 1 - (1 - c01(k)) ** 3;
const W = 1080;
const H = 1230;
const PARTY = ['#f472b6', '#fde047', '#34d399', '#60a5fa', '#fb923c', '#c084fc'];

// ---- New Year dressing ------------------------------------------------------------------------------

/** A striped cone party hat, base centre at (x, y). */
const PartyHat: React.FC<{ x: number; y: number; s?: number; rot?: number; color?: string }> = ({ x, y, s = 1, rot = 0, color = '#f472b6' }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M -46 0 L 0 -122 L 46 0 Z" fill={color} stroke="#831843" strokeWidth="5" strokeLinejoin="round" />
    <circle cx="-12" cy="-24" r="9" fill="#fde047" />
    <circle cx="14" cy="-46" r="9" fill="#ffffff" />
    <circle cx="-3" cy="-74" r="8" fill="#fde047" />
    <ellipse cx="0" cy="0" rx="48" ry="10" fill="#fde047" stroke="#a16207" strokeWidth="4" />
    <circle cx="0" cy="-126" r="14" fill="#fde047" stroke="#a16207" strokeWidth="4" />
  </g>
);

/** A string of flags along the wall; `text` writes one character per flag (the year). */
const Bunting: React.FC<{ x0: number; x1: number; y: number; n: number; text?: string }> = ({ x0, x1, y, n, text }) => {
  const step = (x1 - x0) / n;
  const sag = (i: number) => Math.sin((Math.PI * (i + 0.5)) / n) * 26;
  return (
    <g>
      <path d={`M ${x0} ${y} Q ${(x0 + x1) / 2} ${y + 56} ${x1} ${y}`} stroke="#e2e8f0" strokeWidth="4" fill="none" />
      {Array.from({ length: n }, (_, i) => {
        const fx = x0 + step * (i + 0.5);
        const fy = y + sag(i);
        const ch = text?.[i];
        const half = step * 0.4;
        return (
          <g key={i} transform={`translate(${fx} ${fy})`}>
            <path d={`M ${-half} 0 L ${half} 0 L 0 ${half * 2.1} Z`} fill={PARTY[i % PARTY.length]} stroke="#1e293b" strokeWidth="3" strokeLinejoin="round" />
            {ch && (
              <text x="0" y={half * 1.05} fontFamily={fontFamily} fontSize={half * 1.15} fontWeight={900} fill="#0f172a" textAnchor="middle">
                {ch}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
};

const rnd = (i: number, k: number) => {
  const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return v - Math.floor(v);
};
/** Falling confetti, deterministic; `keep` says where a piece may be drawn (never over lettering). */
const Confetti: React.FC<{ tc: number; n?: number; keep?: (x: number, y: number) => boolean }> = ({ tc, n = 34, keep = () => true }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const x = rnd(i, 1) * W + 30 * Math.sin(tc * 1.4 + i);
      const y = ((rnd(i, 2) + tc * (0.05 + rnd(i, 3) * 0.06)) % 1.05) * H - 20;
      if (!keep(x, y)) return null;
      return <rect key={i} x={x - 6} y={y - 10} width="12" height="20" rx="3" fill={PARTY[i % PARTY.length]} transform={`rotate(${tc * 120 * (rnd(i, 4) - 0.5) + i * 40} ${x} ${y})`} opacity="0.92" />;
    })}
  </g>
);

/** A firework burst at (x, y): `k` 0..1 from spark to faded. */
const Burst: React.FC<{ x: number; y: number; k: number; color: string; r?: number }> = ({ x, y, k, color, r = 90 }) => {
  if (k <= 0 || k >= 1) return null;
  const e = ease(k);
  return (
    <g opacity={c01((1 - k) * 2.2)}>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <path key={i} d={`M ${x + Math.cos(a) * r * e * 0.45} ${y + Math.sin(a) * r * e * 0.45} L ${x + Math.cos(a) * r * e} ${y + Math.sin(a) * r * e}`} stroke={color} strokeWidth="7" strokeLinecap="round" />;
      })}
    </g>
  );
};

/** The stamp of this scene and the earlier ones in their corner stack. */
const Stamps: React.FC<{ s: NewYearState }> = ({ s }) => (
  <>
    {Array.from({ length: s.collected }, (_, i) => (
      <StampChip key={i} n={i + 1} i={i} />
    ))}
    {s.stampNo > 0 && <StampMark n={s.stampNo} pop={s.stamp.pop} appear={s.stamp.appear} />}
  </>
);

// ---- the scale world: overlays over ScaleStory ------------------------------------------------------

const ScaleOverlay: React.FC<{ s: S<'scale'>; mode: string }> = ({ s, mode }) => (
  <>
    {mode === 'hook' && (
      <>
        {/* the hat sits on the laughing avatar of the hook (box 220,235 size 640, hopping then bobbing) */}
        <PartyHat x={574} y={372 + 6 * Math.sin(s.tc * 4) - 24 * Math.abs(Math.sin(s.tc * 6)) * Math.exp(-s.tc * 1.1)} s={1.12} rot={12} />
      </>
    )}
    {s.confettiOn > 0 && <Confetti tc={s.tc} keep={(x, y) => !(y < 190 && x > 210 && x < 870)} />}
    {s.tagOn > 0 && (
      <HabitTag x={540} y={116}>
        <PartyHat x={-262} y={24} s={0.46} rot={-14} color="#34d399" />
      </HabitTag>
    )}
    {mode === 'check' && (
      <>
        <Cut src="avatar/avatar-sceptical.png" x={540} y={1186} h={400} />
        <rect x="0" y="1150" width={W} height={H - 1150} fill="#6b3510" />
      </>
    )}
    <Stamps s={s} />
  </>
);

// ---- the kitchen: the cook, its own dish, and a second cook from another kitchen --------------------

const face = (mood: Mood, blink: number, look = 0): Face => ({ mood, blink, look });

/** A score card held above a robot's hand. */
const Card: React.FC<{ text: string; tilt?: number; color?: string; dx?: number }> = ({ text, tilt = 0, color = '#0f172a', dx = 0 }) => (
  <g transform={`translate(${dx} 0) rotate(${tilt})`}>
    <rect x="-52" y="-128" width="104" height="116" rx="14" fill="#ffffff" stroke="#334155" strokeWidth="6" />
    <text x="0" y="-46" fontFamily={fontFamily} fontSize="68" fontWeight={900} fill={color} textAnchor="middle">
      {text}
    </text>
  </g>
);

const Spoon: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x="-6" y="-6" width="78" height="12" rx="6" fill="#cbd5e1" stroke="#475569" strokeWidth="3" />
    <ellipse cx="-22" cy="0" rx="24" ry="16" fill="#e2e8f0" stroke="#475569" strokeWidth="4" />
  </g>
);

const Heart: React.FC<{ x: number; y: number; s: number; o: number }> = ({ x, y, s, o }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} opacity={c01(o)} d="M 0 12 C -30 -10 -16 -34 0 -16 C 16 -34 30 -10 0 12 Z" fill="#f43f5e" stroke="#881337" strokeWidth="3" />
);

type Pt = { x: number; y: number };
/** A spoon's trip: from the hand to the dish, then to the mouth. */
const trip = (p: number, hand: Pt, dish: Pt, mouth: Pt): Pt => {
  const k = c01(p);
  if (k < 0.45) return { x: lerp(hand.x, dish.x, ease(k / 0.45)), y: lerp(hand.y, dish.y, ease(k / 0.45)) - 40 * Math.sin((Math.PI * k) / 0.45) };
  const q = (k - 0.45) / 0.55;
  return { x: lerp(dish.x, mouth.x, ease(q)), y: lerp(dish.y, mouth.y, ease(q)) - 30 * Math.sin(Math.PI * q) };
};

const KitchenView: React.FC<{ s: S<'kitchen'> }> = ({ s }) => {
  const FY = 1030; // the cooks' feet (behind the table)
  const RS = 1.25;
  const c1 = 330;
  const c2 = lerp(1330, 775, c01(s.enter));
  const dish = { x: 540, y: 872 };
  const droop = c01(s.droop);
  const mood1: Mood = droop > 0.4 ? 'oops' : s.card10 > 0.5 ? 'proud' : 'smile';
  const mood2: Mood = s.card6 > 0.5 ? 'smug' : 'focus';
  const head = FY - 300 * RS; // top of a robot's box
  const sp1 = trip(s.taste1, { x: c1 + 112, y: FY - 128 }, { x: dish.x - 70, y: dish.y - 30 }, { x: c1 + 10, y: head + 104 * RS });
  const sp2 = trip(s.taste2, { x: c2 - 127, y: FY - 122 }, { x: dish.x + 70, y: dish.y - 30 }, { x: c2 - 10, y: head + 104 * RS });
  const av = c01(s.avatar);
  const sp3 = trip(s.spoon, { x: dish.x + 6, y: dish.y - 20 }, { x: dish.x + 150, y: dish.y - 110 }, { x: 612, y: 1074 });
  return (
    <>
      <Room />
      <Bunting x0={30} x1={1050} y={482} n={11} />
      {/* the first cook: it holds its own 10 high, and lets it sink when the 6 goes up */}
      <Robot
        x={c1}
        y={FY}
        s={RS}
        f={face(mood1, s.blink, 0.5)}
        l={{ a: s.card10 > 0 ? lerp(20, lerp(128, 100, droop), c01(s.card10)) : 20, hold: s.card10 > 0 ? <Card text="10" tilt={lerp(0, -16, droop)} color="#16a34a" dx={-34} /> : undefined }}
        r={{ a: 46 }}
        tilt={lerp(0, 4, c01(s.hearts)) * (1 - droop)}
      />
      <ChefHat x={c1} y={FY} s={RS} color="#10b981" />
      {/* the second cook: another colour and build (another company's AI) */}
      {s.enter > 0 && (
        <>
          <g transform={`translate(${c2} ${FY}) scale(1.14 0.95) translate(${-c2} ${-FY})`}>
            <g style={{ filter: 'hue-rotate(150deg) saturate(1.25)' }}>
              <Robot x={c2} y={FY} s={RS} f={face(mood2, s.blink, -0.5)} l={{ a: 46 }} r={{ a: s.card6 > 0 ? lerp(20, 128, c01(s.card6)) : 20, hold: s.card6 > 0 ? <Card text="6" color="#b91c1c" dx={34} /> : undefined }} tilt={-3 * Math.sin(Math.PI * c01(s.taste2))} />
            </g>
            <ChefHat x={c2} y={FY} s={RS} color="#f97316" />
          </g>
        </>
      )}
      {/* the table and the dish on it */}
      <rect x="60" y="900" width="960" height="40" rx="12" fill="#b45309" stroke="#78350f" strokeWidth="5" />
      <rect x="90" y="940" width="900" height="170" fill="#7c3f12" />
      <rect x="90" y="940" width="900" height="16" fill="#5b2d0c" />
      <Dish x={dish.x} y={dish.y} i={0} garnish={1} s={1.45} />
      {[0, 1, 2].map((i) => (
        <Heart key={i} x={400 + i * 56} y={760 - 50 * c01(s.hearts) - i * 26} s={1.1 + 0.3 * i} o={c01(s.hearts * 1.5 - i * 0.2) * (1 - droop)} />
      ))}
      {s.taste1 < 1 && <Spoon x={sp1.x} y={sp1.y} rot={-28} s={1.3} />}
      {s.enter > 0 && s.taste2 < 1 && <Spoon x={sp2.x} y={sp2.y} rot={208} s={1.3} />}
      {/* the author comes up and tastes it himself */}
      <Cut src="avatar/avatar-thinking.png" x={540} y={1214} h={330} k={av} />
      {av > 0.6 && s.spoon > 0 && <Spoon x={sp3.x} y={sp3.y} rot={-52} s={1.5} />}
    </>
  );
};

// ---- the tower: fix the one bad block; the wrecking ball stops --------------------------------------

const TowerView: React.FC<{ s: S<'tower'> }> = ({ s }) => {
  const TX = 600;
  const TY = 1020;
  const TS = 1.25;
  const N = 12;
  const BAD = 7;
  const lift = c01(s.lift);
  const slide = ease(s.slide);
  const crooked = 1 - c01(s.settle);
  const bad = blockAt(TX, TY, BAD, TS);
  const bc = { x: bad.bx + bad.bw / 2, y: bad.by + bad.bh / 2 };
  const pointing = c01(s.point) * (1 - lift);
  const ballIn = ease(s.ball);
  const angle = lerp(lerp(-84, -31, ballIn), -88, c01(s.retreat));
  const litN = c01(s.lit) * N;
  const mood: Mood = s.retreat > 0.5 ? 'happy' : s.ball > 0.1 ? 'oops' : s.settle > 0.6 ? 'happy' : 'puzzled';
  const RX = 968;
  const RY = 1016;
  const RS = 1.0;
  const fresh = s.slide > 0;
  return (
    <>
      <Room />
      <Tower
        x={TX}
        y={TY}
        n={N}
        s={TS}
        look={(i) => (i === BAD ? (lift >= 1 ? 'new' : 'bad') : 'ok')}
        off={(i) => {
          if (i === BAD) {
            if (lift < 1) return { dx: -330 * ease(lift), dy: -190 * ease(lift), rot: 9 - 50 * lift, o: 1 - lift * lift };
            return { dx: 420 * (1 - slide), dy: -120 * (1 - slide), rot: 0, o: fresh ? c01(s.slide * 4) : 0 };
          }
          // the blocks resting on the bad one sit crooked until it is replaced
          return i > BAD + 1 ? { dx: 9 * crooked * (i % 2 ? 1 : -1), dy: -5 * crooked, rot: 4 * crooked * (i % 2 ? 1 : -1), o: 1 } : null;
        }}
      />
      {/* the good blocks, lit one by one: what already worked */}
      {Array.from({ length: N }, (_, i) => {
        const k = c01(litN - i);
        if (k <= 0) return null;
        const b = blockAt(TX, TY, i, TS);
        return <rect key={i} x={b.bx - 4} y={b.by - 4} width={b.bw + 8} height={b.bh + 8} rx="14" fill="rgba(253,224,71,0.16)" stroke="#fde047" strokeWidth="7" opacity={k} style={{ filter: 'drop-shadow(0 0 14px rgba(253,224,71,0.9))' }} />;
      })}
      {/* "tell it what's wrong": a ring on the bad block, the author's finger towards it */}
      {pointing > 0 && (
        <g opacity={pointing}>
          <circle cx={bc.x} cy={bc.y} r={104 + 8 * Math.sin(s.tc * 6)} fill="none" stroke="#fde047" strokeWidth="8" strokeDasharray="16 10" />
          <path d={`M 340 982 L ${bc.x - 118} ${bc.y + 66}`} stroke="#fde047" strokeWidth="8" strokeLinecap="round" strokeDasharray="4 18" />
        </g>
      )}
      <Robot x={RX} y={RY} s={RS} f={face(mood, s.blink, -0.6)} l={{ a: mood === 'oops' ? 150 : 28 }} r={{ a: mood === 'oops' ? 150 : mood === 'happy' ? 140 : 18 }} />
      <PartyHat x={RX} y={RY - 272 * RS} s={0.7} rot={10} color="#60a5fa" />
      {s.leave < 1 && (
        <>
          <Cut src="avatar/avatar-pointing.png" x={196} y={1232} h={380} k={c01(s.point)} />
          {s.point > 0.6 && <PartyHat x={6 + 0.4 * 380} y={852 + 0.075 * 380} s={0.7} rot={-10} />}
        </>
      )}
      <RestartButton x={170} y={1010} s={1.0} k={c01(s.button)} />
      {s.ball > 0 && s.retreat < 1 && <WreckingBall px={470} py={352} len={450} angle={angle} opacity={c01(s.ball * 4) * (1 - c01(s.retreat * 1.2 - 0.2))} />}
    </>
  );
};

// ---- the closing: the three stamps as a 2027 list ---------------------------------------------------

const FinalView: React.FC<{ s: S<'final'> }> = ({ s }) => {
  const toast = c01(s.toast);
  const fw = c01(s.fireworks);
  const bursts = [
    { x: 120, y: 985, at: 0.0, c: PARTY[0] },
    { x: 965, y: 990, at: 0.12, c: PARTY[2] },
    { x: 555, y: 1000, at: 0.26, c: PARTY[4] },
    { x: 960, y: 1110, at: 0.4, c: PARTY[5] },
    { x: 110, y: 1110, at: 0.52, c: PARTY[1] },
    { x: 555, y: 1120, at: 0.64, c: PARTY[3] },
  ];
  return (
    <>
      <Room />
      <Bunting x0={330} x1={750} y={74} n={4} text="2027" />
      {s.stamps.map((st, i) => (
        <StampMark key={i} n={i + 1} pop={st.pop} appear={st.appear} x={STAMP_AT.x} y={292 + i * 214} s={0.92} />
      ))}
      <Cut src="avatar/avatar-laughing.png" x={330} y={1228} h={310} />
      <PartyHat x={330 - 155 + 0.553 * 310} y={1228 - 310 + 0.105 * 310} s={0.7} rot={12} />
      <Robot x={770} y={1200} s={0.9} f={face('happy', s.blink, -0.4)} l={{ a: lerp(24, 148, toast), hold: toast > 0 ? <Glass /> : undefined }} r={{ a: 24 }} />
      <PartyHat x={770} y={1200 - 272 * 0.9} s={0.64} rot={-10} color="#34d399" />
      {bursts.map((b, i) => (
        <Burst key={i} x={b.x} y={b.y} k={(fw - b.at) / 0.34} color={b.c} r={86} />
      ))}
    </>
  );
};

const Glass: React.FC = () => (
  <g transform="translate(0 -6) rotate(-12)">
    <path d="M -20 -70 L 20 -70 L 12 -24 L -12 -24 Z" fill="rgba(253,224,71,0.85)" stroke="#f8fafc" strokeWidth="4" strokeLinejoin="round" />
    <path d="M 0 -24 V 4 M -14 6 H 14" stroke="#f8fafc" strokeWidth="5" strokeLinecap="round" />
  </g>
);

// ---- the component ----------------------------------------------------------------------------------

export const NewYear: React.FC<AnimProps & NewYearProps> = (p) => {
  const { t, beats, dur, vertical, world, mode, cues } = p;
  const s = frameState(p, t, beats, dur);
  const scale = vertical ? 1 : 1080 / 1230;
  const box: React.CSSProperties = { position: 'absolute', left: vertical ? 0 : (1920 - W * scale) / 2, top: vertical ? 200 : 0, width: W, height: H, transform: `scale(${scale})`, transformOrigin: 'top left', overflow: 'hidden' };
  if (world === 'scale' && s.view === 'scale') {
    return (
      <>
        <ScaleStory t={t} beats={beats} dur={dur} lang={p.lang} vertical={vertical} mode={mode as ScaleMode} cues={cues} bare />
        <div style={box}>
          <svg viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, width: W, height: H }}>
            <ScaleOverlay s={s} mode={mode} />
          </svg>
        </div>
      </>
    );
  }
  return (
    <div style={box}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, width: W, height: H }}>
        {s.view === 'kitchen' && <KitchenView s={s} />}
        {s.view === 'tower' && <TowerView s={s} />}
        {s.view === 'final' && <FinalView s={s} />}
        {s.view !== 'final' && <Stamps s={s} />}
      </svg>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 70, background: `linear-gradient(${C.bg0}, transparent)` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 110, background: `linear-gradient(transparent, ${C.bg0})` }} />
    </div>
  );
};

// One name per world: the template dips between different animations and carries the picture on between
// scenes of the same one.
export const NYScale = NewYear;
export const NYKitchen: React.FC<AnimProps & NewYearProps> = (p) => <NewYear {...p} />;
export const NYTower: React.FC<AnimProps & NewYearProps> = (p) => <NewYear {...p} />;
export const NYFinal: React.FC<AnimProps & NewYearProps> = (p) => <NewYear {...p} />;
/** The stamp moment of habit one: its own name, so the desk of the chat dips into it instead of cross-fading two avatars. */
export const NYHabit: React.FC<AnimProps & NewYearProps> = (p) => <NewYear {...p} />;
/** The scale seen from above and the chat: other places than the hook's bathroom wall, so each dips in. */
export const NYScaleTop: React.FC<AnimProps & NewYearProps> = (p) => <NewYear {...p} />;
export const NYScaleChat: React.FC<AnimProps & NewYearProps> = (p) => <NewYear {...p} />;
void Txt;
