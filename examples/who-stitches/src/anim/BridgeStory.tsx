// BridgeStory: reel 36 (2026-11-18), "Two AIs on one job. That should beat one AI alone, right?" Classic
// animation drawn in code: two robots building one bridge from both banks, a crown, a relay, a crane.
// The study card and the silent agent's messages are real. State in BridgeStory.state.ts.
import React from 'react';
import { staticFile } from 'remotion';
import { C } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import type { AnimProps } from './types.ts';
import { PAPER, RATES, WEAK, frameState, type Face, type BridgeStoryProps, type BridgeStoryState } from './BridgeStory.state.ts';

export { frameState };
export type { BridgeStoryProps };

type S<V extends BridgeStoryState['view']> = Extract<BridgeStoryState, { view: V }>;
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

// ---- the bridge --------------------------------------------------------------------------------

const BANK_Y = 860;
const LX = 190;
const RX = 890;
const MID = (LX + RX) / 2;
const HALF = (RX - LX) / 2;

const Banks: React.FC = () => (
  <>
    <rect x="0" y={BANK_Y + 230} width={W} height="60" fill="#1d4ed8" opacity="0.45" />
    {[0, 1, 2].map((i) => <path key={i} d={`M ${120 + i * 300} ${BANK_Y + 255} q 30 -14 60 0 t 60 0`} stroke="#93c5fd" strokeWidth="5" fill="none" opacity="0.7" />)}
    <path d={`M 0 ${BANK_Y} H ${LX} L ${LX + 40} ${BANK_Y + 300} H 0 Z`} fill="#3f6212" />
    <path d={`M ${W} ${BANK_Y} H ${RX} L ${RX - 40} ${BANK_Y + 300} H ${W} Z`} fill="#3f6212" />
    <rect x="0" y={BANK_Y - 14} width={LX} height="18" fill="#65a30d" />
    <rect x={RX} y={BANK_Y - 14} width={W - RX} height="18" fill="#65a30d" />
  </>
);

/** A deck from (x0, y0) to (x1, y1) made of planks; `k` of it laid (from x0 side). */
const Deck: React.FC<{ x0: number; y0: number; x1: number; y1: number; k: number; color: string; dark: string }> = ({ x0, y0, x1, y1, k, color, dark }) => {
  const n = 9;
  const shown = Math.floor(n * c01(k) + 1e-6);
  return (
    <g>
      {Array.from({ length: shown }, (_, i) => {
        const a = i / n;
        const b = (i + 1) / n;
        const xa = lerp(x0, x1, a);
        const ya = lerp(y0, y1, a);
        const xb = lerp(x0, x1, b);
        const yb = lerp(y0, y1, b);
        return <path key={i} d={`M ${xa} ${ya} L ${xb} ${yb} L ${xb} ${yb + 30} L ${xa} ${ya + 30} Z`} fill={color} stroke={dark} strokeWidth="4" />;
      })}
    </g>
  );
};
const tip = (x0: number, y0: number, x1: number, y1: number, k: number) => {
  const n = 9;
  const f = Math.floor(n * c01(k) + 1e-6) / n;
  return { x: lerp(x0, x1, f), y: lerp(y0, y1, f) };
};

const Radio: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x="-14" y="-26" width="28" height="48" rx="6" fill="#1e293b" stroke="#94a3b8" strokeWidth="3" />
    <path d="M 8 -26 V -46" stroke="#94a3b8" strokeWidth="4" />
  </g>
);

const Crown: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) =>
  k > 0 ? (
    <g transform={`translate(${x} ${y - 30 * (1 - ease(k))})`} opacity={c01(k * 2)}>
      <path d="M -36 0 L -40 -40 L -18 -18 L 0 -46 L 18 -18 L 40 -40 L 36 0 Z" fill={AMB} stroke="#92400e" strokeWidth="5" strokeLinejoin="round" />
    </g>
  ) : null;

const BridgeView: React.FC<{ s: S<'bridge'> }> = ({ s }) => {
  const ly = BANK_Y - s.drift;
  const ry = BANK_Y + s.drift;
  const ta = tip(LX, BANK_Y, MID, ly, s.kl);
  const tb = tip(RX, BANK_Y, MID, ry, s.kr);
  const bx = s.walk > 0 ? lerp(tb.x + 50, RX + 60, ease(s.walk)) : tb.x + 50;
  const by = s.walk > 0 ? lerp(tb.y, BANK_Y, ease(s.walk)) : tb.y;
  const waves = s.radio > 0 ? [0, 1, 2].map((i) => ((s.tc * 0.9 + i / 3) % 1)) : [];
  return (
    <>
      <Room />
      <Banks />
      {s.soloOn > 0 ? (
        <>
          <Deck x0={LX} y0={BANK_Y} x1={RX} y1={BANK_Y} k={s.solo} color={BLUE} dark={BLUE_D} />
          {(() => {
            const tp = tip(LX, BANK_Y, RX, BANK_Y, s.solo);
            const x = Math.min(tp.x - 60, RX - 40);
            return <Robot x={x} y={BANK_Y} s={0.8} f={{ mood: s.solo >= 1 ? 'happy' : 'focus', blink: 0, look: 0.5 }} l={{ a: 20 }} r={{ a: s.solo >= 1 ? 150 : 70 + 20 * Math.sin(s.tc * 6) }} />;
          })()}
          {s.solo >= 1 && <Txt x={MID} y={BANK_Y + 140} size={40} color={GREEN}>one AI, the whole bridge ✓</Txt>}
        </>
      ) : (
      <>
      <Deck x0={LX} y0={BANK_Y} x1={MID} y1={ly} k={s.kl} color={BLUE} dark={BLUE_D} />
      {s.ground <= 0 && <Deck x0={RX} y0={BANK_Y} x1={MID} y1={ry} k={s.kr} color="#a78bfa" dark="#4c1d95" />}
      {s.jam > 0 && (
        <g opacity={c01(s.jam * 2) * (0.6 + 0.4 * Math.abs(Math.sin(s.tc * 8)))}>
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return <path key={i} d={`M ${MID + Math.cos(a) * 26} ${BANK_Y + Math.sin(a) * 26} l ${Math.cos(a) * 34} ${Math.sin(a) * 34}`} stroke={RED} strokeWidth="8" strokeLinecap="round" />;
          })}
        </g>
      )}
      {s.owner > 0 && (
        <g opacity={c01(s.owner * 2)}>
          <circle cx={MID} cy={BANK_Y} r={60 + 6 * Math.sin(s.tc * 4)} fill="none" stroke={AMB} strokeWidth="8" strokeDasharray="14 10" />
          <Txt x={MID} y={BANK_Y + 120} size={36} color={AMB}>the stitching</Txt>
        </g>
      )}
      {s.cross > 0 && (
        <g transform="translate(300 170)" opacity={c01(s.cross * 2)}>
          <rect x="0" y="0" width="480" height="150" rx="18" fill="#f8fafc" stroke="#94a3b8" strokeWidth="5" />
          <Txt x={240} y={60} size={32} color="#64748b">PLAN</Txt>
          <Txt x={240} y={118} size={40} color={INK}>stitch it at the end</Txt>
          <path d={`M 30 ${120 - 40 * ease(s.cross)} L ${30 + 420 * ease(s.cross)} ${80}`} stroke={RED} strokeWidth="12" strokeLinecap="round" />
        </g>
      )}
      {waves.map((u, i) => (
        <path key={i} d={`M ${lerp(ta.x - 10, tb.x + 30, u) - 16} ${Math.min(ta.y, tb.y) - 210} q 16 -22 32 0`} stroke={TEAL} strokeWidth="6" fill="none" opacity={(1 - Math.abs(u - 0.5) * 2) * 0.9} />
      ))}
      <g>
        <Robot x={ta.x - 60} y={ta.y} s={0.8} f={s.a} l={{ a: 20 }} r={{ a: 70 + (s.kl < 1 && s.ground <= 0 ? 20 * Math.sin(s.tc * 6) : 0) }} />
        {s.radio > 0 && <Radio x={ta.x - 4} y={ta.y - 120} />}
        <Crown x={ta.x - 50} y={ta.y - 190} k={s.crown} />
        {s.crown > 0 && <rect x={ta.x - 120} y={ta.y - 110} width="40" height="54" rx="5" fill="#f8fafc" stroke="#64748b" strokeWidth="3" />}
      </g>
      <g>
        <g transform={`translate(${bx} ${by}) scale(${s.walk > 0.05 ? 1 : -1} 1) translate(${-bx} ${-by})`}>
          <Robot x={bx} y={by} s={0.8} f={s.b} l={{ a: 20 }} r={{ a: 70 + (s.kr < 1 && s.ground <= 0 && s.walk <= 0 ? 20 * Math.sin(s.tc * 6 + 1) : 0) }} />
        </g>
        {s.radio > 0 && <Radio x={bx - 44} y={by - 120} />}
      </g>
      </>
      )}
      {s.ground > 0 && (
        <g>
          <g transform={`translate(${RX + 10} ${BANK_Y - 24}) rotate(-4)`}>
            <Deck x0={0} y0={0} x1={170} y1={0} k={1} color="#a78bfa" dark="#4c1d95" />
          </g>
          <Txt x={RX + 95} y={BANK_Y + 70} size={30} color="#f8fafc">B's half</Txt>
        </g>
      )}
      <ChatCard k={s.bubble} hlReq={s.hlReq} note={s.think} hlNote={s.hlNote} />
      {s.walk > 0.6 && <Txt x={RX + 60} y={BANK_Y - 180} size={40} color="#94a3b8" opacity={c01((s.walk - 0.6) * 3)}>…</Txt>}
      {s.q > 0 && <Txt x={MID} y={BANK_Y - 260} size={200} color={AMB} opacity={c01(s.q * 2) * (0.75 + 0.25 * Math.abs(Math.sin(s.tc * 2.5)))}>?</Txt>}
      {s.bars > 0 && (
        <g>
          {[['ALONE', RATES.alone, s.alone, GREEN], ['AS A PAIR', RATES.pair, s.pair, RED]].map(([lb, v, k, col], i) => (
            <g key={i} transform={`translate(110 ${150 + i * 170})`} opacity={c01((k as number) * 3)}>
              <Txt x={0} y={-16} size={36} anchor="start" color="#e2e8f0">{lb as string}</Txt>
              <rect x="0" y="0" width="860" height="96" rx="22" fill="#1e293b" stroke="#475569" strokeWidth="5" />
              <rect x="6" y="6" width={Math.max(0, (848 * (v as number) * ease(k as number)) / 40)} height="84" rx="18" fill={col as string} />
              <Txt x={840} y={68} size={56} anchor="end" color="#f8fafc">{`${Math.round((v as number) * ease(k as number))}%`}</Txt>
            </g>
          ))}
          <Txt x={540} y={480} size={30} color="#94a3b8" opacity={c01(s.alone * 2)}>coding jobs finished</Txt>
        </g>
      )}
      <Stamp x={MID} y={420} k={s.stamp} text="0%" size={130} rot={-8} />
    </>
  );
};

/** Two people, half a report each; pushed together, nothing lines up. */
const RelateView: React.FC<{ s: S<'relate'> }> = ({ s }) => {
  const gap = lerp(170, 0, ease(s.push));
  const shake = s.clash > 0 ? Math.sin(s.tc * 40) * 5 * c01(s.clash) * (1 - c01((s.clash - 0.5) * 2) * 0.6) : 0;
  return (
    <>
      <Room />
      <g transform={`translate(${shake} 0)`} opacity={c01(s.halves * 2)}>
        <g transform={`translate(${540 - 300 - gap} 170)`}>
          <rect x="0" y="0" width="300" height="440" fill="#f8fafc" stroke="#94a3b8" strokeWidth="5" />
          <Txt x={30} y={60} size={34} anchor="start" color="#1d4ed8">Our report</Txt>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} x="30" y={100 + i * 44} width={i % 3 === 2 ? 180 : 240} height="14" rx="6" fill="#93c5fd" />)}
        </g>
        <g transform={`translate(${540 + gap} ${170 + 34})`}>
          <rect x="0" y="0" width="300" height="440" fill="#fffbeb" stroke="#a16207" strokeWidth="5" />
          <Txt x={30} y={60} size={34} anchor="start" color="#b45309" family="Georgia, serif">OUR REPORT</Txt>
          {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x="30" y={110 + i * 52} width={i % 2 ? 160 : 230} height="18" rx="2" fill="#fcd34d" />)}
        </g>
        {s.clash > 0 && (
          <g opacity={c01(s.clash * 2)}>
            <path d="M 540 160 V 640" stroke={RED} strokeWidth="8" strokeDasharray="16 12" />
            <Txt x={540} y={700} size={40} color={RED_L}>doesn't fit</Txt>
          </g>
        )}
      </g>
      <Cut src="avatar/avatar-sceptical.png" x={250} y={1130} h={520} k={s.people} />
      <Cut src="nadia/nadia-worried.png" x={830} y={1130} h={500} k={s.people} />
    </>
  );
};

// ---- real images (public/real; sources and licences in CREDITS.md) ------------------------------

const REAL = {
  /** Page 1 of Khatua et al. 2026 (arXiv 2601.13295) at 300 dpi, cropped at (220, 300): 2080x760. */
  paper: {
    src: 'real/cooperbench-p1-title.png',
    w: 2080,
    h: 760,
    /** The title block. */
    top: { x: 0, y: 0, w: 2080, h: 700 },
    /** The last authors' line and the affiliations, ending in the gap before '**Equal Contribution' (no word cut). */
    zoom: { x: 20, y: 445, w: 1180, h: 255 },
    /** "Stanford University" (from the PDF's word boxes), with margin. */
    phrase: { x: 48, y: 574, w: 354, h: 48 },
  },
  /** The article's render of the run's log (own capture of javieraguilar.ai, 3x): the delegating request... */
  request: { src: 'real/chat-request.png', w: 1162, h: 324, lines: [{ x: 229, y: 166, w: 842, h: 51 }, { x: 52, y: 231, w: 547, h: 51 }] },
  /** ...and agent 2's own note: the two rows of the quote (crop y 92-228 of the line under it). Shown as two
   * windows, the second ending at 'coordination."' so the article's "It never did." never appears. */
  note: { src: 'real/chat-note.png', w: 1194, h: 136, rows: [{ x: 0, y: 0, w: 1194, h: 70 }, { x: 330, y: 72, w: 294, h: 64 }], lines: [{ x: 36, y: 6, w: 1123, h: 48 }, { x: 343, y: 80, w: 268, h: 48 }] },
  site: '#0a0a0f',
};

/** A highlighter sweeping left to right over a set of text lines (in image pixels), `k` 0..1 over all of them. */
const Sweep: React.FC<{ lines: { x: number; y: number; w: number; h: number }[]; k: number; dark?: boolean }> = ({ lines, k, dark }) => {
  if (k <= 0) return null;
  const total = lines.reduce((a, l) => a + l.w, 0);
  let left = c01(k) * total;
  return (
    <g>
      {lines.map((l, i) => {
        const w = Math.max(0, Math.min(l.w, left));
        left -= l.w;
        return w > 0 ? (
          <g key={i}>
            <rect x={l.x - 6} y={l.y - 2} width={w + 12} height={l.h + 4} rx={8} fill={dark ? 'rgba(251,191,36,0.22)' : 'rgba(255,212,0,0.45)'} style={dark ? undefined : { mixBlendMode: 'multiply' }} />
            {dark && <rect x={l.x - 6} y={l.y + l.h + 2} width={w + 12} height={6} rx={3} fill={AMB} />}
          </g>
        ) : null;
      })}
    </g>
  );
};

/** The paper's real first page: title block, then the authors' last line and the affiliations, "Stanford
 * University" lit. The two views cross-fade and each is scaled whole into the card (never cut at an edge). */
const PAPER_CARD = { x: 90, y: 250, w: 900, pad: 14, strip: 40 };
const PaperCard: React.FC<{ k: number; zoom: number; hl: number }> = ({ k, zoom, hl }) => {
  if (k <= 0) return null;
  const pp = REAL.paper;
  const vw = PAPER_CARD.w - 2 * PAPER_CARD.pad;
  const z = ease(zoom);
  const vh = lerp((vw * pp.top.h) / pp.top.w, (vw * pp.zoom.h) / pp.zoom.w, z);
  const H0 = PAPER_CARD.pad + vh + PAPER_CARD.strip;
  const view = (b: { x: number; y: number; w: number; h: number }, o: number, lit: boolean) =>
    o > 0 ? (
      <svg x={PAPER_CARD.pad} y={PAPER_CARD.pad} width={vw} height={vh} viewBox={`${b.x} ${b.y} ${b.w} ${b.h}`} opacity={o}>
        <image href={staticFile(pp.src)} x="0" y="0" width={pp.w} height={pp.h} />
        {lit && <Sweep lines={[pp.phrase]} k={hl} />}
      </svg>
    ) : null;
  return (
    <g transform={`translate(${PAPER_CARD.x} ${PAPER_CARD.y + (1 - ease(k)) * 40})`} opacity={c01(k * 3)}>
      <Txt x={PAPER_CARD.w / 2} y={-22} size={44} anchor="middle" color="#ffffff" weight={800}>CooperBench</Txt>
      <rect x="0" y="0" width={PAPER_CARD.w} height={H0} rx="16" fill="#ffffff" stroke="#94a3b8" strokeWidth="3" />
      {view(pp.top, 1 - c01(zoom * 1.6), false)}
      {view(pp.zoom, c01(zoom * 1.6 - 0.6), true)}
      <Txt x={PAPER_CARD.w - 20} y={H0 - 13} size={20} anchor="end" color="#555555" weight={600}>{PAPER.credit}</Txt>
    </g>
  );
};

/** The real exchange from the run (the article's render): the request, then agent 2's own note. */
const CHAT_CARD = { x: 90, y: 94, w: 900, pad: 14, gap: 8, strip: 36 };
const ChatCard: React.FC<{ k: number; hlReq: number; note: number; hlNote: number }> = ({ k, hlReq, note, hlNote }) => {
  if (k <= 0) return null;
  const vw = CHAT_CARD.w - 2 * CHAT_CARD.pad;
  const r = REAL.request;
  const n = REAL.note;
  const rh = (vw * r.h) / r.w;
  const sc = vw / n.w;
  const nh = n.h * sc;
  const total = n.lines[0].w + n.lines[1].w;
  const kl = [c01((hlNote * total) / n.lines[0].w), c01((hlNote * total - n.lines[0].w) / n.lines[1].w)];
  // the frame grows to take the note when it arrives (no empty dark space before it)
  const H0 = CHAT_CARD.pad + rh + (CHAT_CARD.gap + nh) * ease(note) + CHAT_CARD.strip;
  return (
    <g transform={`translate(${CHAT_CARD.x} ${CHAT_CARD.y + (1 - ease(k)) * 40})`} opacity={c01(k * 3)}>
      <rect x="0" y="0" width={CHAT_CARD.w} height={H0} rx="16" fill={REAL.site} stroke="#475569" strokeWidth="3" />
      <svg x={CHAT_CARD.pad} y={CHAT_CARD.pad} width={vw} height={rh} viewBox={`0 0 ${r.w} ${r.h}`}>
        <image href={staticFile(r.src)} x="0" y="0" width={r.w} height={r.h} />
        <Sweep lines={r.lines} k={hlReq} dark />
      </svg>
      <g opacity={c01(note * 2)}>
        {n.rows.map((b, i) => (
          <svg key={i} x={CHAT_CARD.pad + (vw - b.w * sc) / 2} y={CHAT_CARD.pad + rh + CHAT_CARD.gap + b.y * sc} width={b.w * sc} height={b.h * sc} viewBox={`${b.x} ${b.y} ${b.w} ${b.h}`}>
            <image href={staticFile(n.src)} x="0" y="0" width={n.w} height={n.h} />
            <Sweep lines={[n.lines[i]]} k={kl[i]} dark />
          </svg>
        ))}
      </g>
      <Txt x={CHAT_CARD.w - 20} y={H0 - 12} size={20} anchor="end" color="#94a3b8" weight={600}>My own run · javieraguilar.ai</Txt>
    </g>
  );
};

const StudyView: React.FC<{ s: S<'study'> }> = ({ s }) => (
  <>
    <Room />
    <PaperCard k={s.card} zoom={s.zoom} hl={s.hl} />
    {s.chip > 0 && (
      <g transform={`translate(540 760) scale(${0.6 + 0.4 * ease(s.chip)})`} opacity={c01(s.chip * 2)}>
        <rect x="-300" y="-56" width="600" height="100" rx="50" fill="#1e293b" stroke={RED} strokeWidth="6" />
        <Txt x={0} y={14} size={44} color={RED_L}>missing: social skills</Txt>
      </g>
    )}
    <Robot x={330} y={1150} s={0.7} f={{ mood: 'puzzled', blink: 0, look: 0.4 }} />
    <Robot x={750} y={1150} s={0.7} f={{ mood: 'puzzled', blink: 0, look: -0.4 }} />
  </>
);

/** Relay: A lays the first span, hands the baton, B continues from its end: one deck. */
const RelayView: React.FC<{ s: S<'relay'> }> = ({ s }) => {
  const kA = c01(s.deck * 2);
  const kB = c01(s.deck * 2 - 1);
  const ta = tip(LX, BANK_Y, MID, BANK_Y, kA);
  const tb = tip(MID, BANK_Y, RX, BANK_Y, kB);
  const handed = s.deck >= 0.5;
  return (
    <>
      <Room />
      <Banks />
      <Deck x0={LX} y0={BANK_Y} x1={MID} y1={BANK_Y} k={kA} color={BLUE} dark={BLUE_D} />
      <Deck x0={MID} y0={BANK_Y} x1={RX} y1={BANK_Y} k={kB} color="#a78bfa" dark="#4c1d95" />
      <Robot x={handed ? MID - 120 : ta.x - 50} y={BANK_Y} s={0.62} f={s.a} l={{ a: 20 }} r={{ a: handed ? 40 : 70 + 20 * Math.sin(s.tc * 6) }} />
      <Robot x={handed ? tb.x - 50 : LX - 90} y={BANK_Y} s={0.62} f={s.b} l={{ a: 20 }} r={{ a: handed ? 70 + 20 * Math.sin(s.tc * 6) : 30 }} />
      {s.baton > 0 && !handed && <rect x={ta.x - 20} y={BANK_Y - 150} width="16" height="70" rx="6" fill={AMB} transform={`rotate(30 ${ta.x} ${BANK_Y - 120})`} />}
      <Txt x={540} y={300} size={44} color="#e2e8f0">take turns</Txt>
      <Txt x={540} y={360} size={32} color="#94a3b8">the second builds on the first one's finished work</Txt>
      {s.done > 0 && (
        <g opacity={c01(s.done * 2)}>
          <Txt x={540} y={BANK_Y + 140} size={40} color={GREEN}>one deck · nothing to stitch</Txt>
        </g>
      )}
    </>
  );
};

/** A chain of links from (x0, y0) to (x1, y1), with a hook at the bottom end. */
const Chain: React.FC<{ x0: number; y0: number; x1: number; y1: number }> = ({ x0, y0, x1, y1 }) => {
  const len = Math.hypot(x1 - x0, y1 - y0);
  const n = Math.max(2, Math.round(len / 26));
  const ang = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI - 90;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const k = (i + 0.5) / n;
        const cx = lerp(x0, x1, k);
        const cy = lerp(y0, y1, k);
        return <ellipse key={i} cx={cx} cy={cy} rx={i % 2 ? 5 : 8} ry="14" transform={`rotate(${ang} ${cx} ${cy})`} fill="none" stroke="#cbd5e1" strokeWidth="5" />;
      })}
      <path d={`M ${x1} ${y1 - 10} q 0 22 -16 18`} stroke="#94a3b8" strokeWidth="7" fill="none" strokeLinecap="round" />
      <circle cx={x1} cy={y1 + 4} r="7" fill="#475569" />
    </g>
  );
};

/** A crane robot C lifts both spans into place and bolts the join. */
const CraneView: React.FC<{ s: S<'crane'> }> = ({ s }) => {
  const k = ease(s.lift);
  const ly = lerp(BANK_Y + 200, BANK_Y, k);
  const lx = lerp(LX - 120, LX, k);
  const rx = lerp(RX + 120, RX, k);
  return (
    <>
      <Room />
      <Banks />
      <path d={`M 540 120 V 300 M 300 140 H 780`} stroke={AMB} strokeWidth="18" strokeLinecap="round" />
      <Chain x0={473} y0={180} x1={lx + HALF / 2} y1={ly - 6} />
      <Chain x0={607} y0={180} x1={rx - HALF / 2} y1={ly - 6} />
      <Deck x0={lx} y0={ly} x1={lx + HALF} y1={ly} k={1} color={BLUE} dark={BLUE_D} />
      <Deck x0={rx} y0={ly} x1={rx - HALF} y1={ly} k={1} color="#a78bfa" dark="#4c1d95" />
      <Robot x={540} y={300} s={0.7} f={s.c} l={{ a: 120 }} r={{ a: 120 }} />
      <g transform="translate(540 120)"><rect x="-44" y="-18" width="88" height="22" rx="10" fill={AMB} /></g>
      {s.bolt > 0 && (
        <g opacity={c01(s.bolt * 2)}>
          <circle cx={MID} cy={BANK_Y + 15} r="22" fill={AMB} stroke="#92400e" strokeWidth="5" />
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return <path key={i} d={`M ${MID + Math.cos(a) * 34} ${BANK_Y + 15 + Math.sin(a) * 34} l ${Math.cos(a) * 26} ${Math.sin(a) * 26}`} stroke={AMB} strokeWidth="6" strokeLinecap="round" opacity={1 - c01((s.bolt - 0.5) * 2)} />;
          })}
        </g>
      )}
      <Txt x={540} y={BANK_Y + 160} size={40} color="#e2e8f0">a third AI: its only job is the join</Txt>
    </>
  );
};

const HBar: React.FC<{ y: number; label: string; v: number; k: number; color: string; max?: number }> = ({ y, label, v, k, color, max = 40 }) => (
  <g transform={`translate(110 ${y})`} opacity={c01(k * 3)}>
    <Txt x={0} y={-16} size={36} anchor="start" color="#e2e8f0">{label}</Txt>
    <rect x="0" y="0" width="860" height="90" rx="20" fill="#1e293b" stroke="#475569" strokeWidth="5" />
    <rect x="6" y="6" width={Math.max(0, (848 * v * ease(k)) / max)} height="78" rx="16" fill={color} />
    <Txt x={840} y={64} size={52} anchor="end" color="#f8fafc">{`${Math.round(v * ease(k))}%`}</Txt>
  </g>
);

const ClimbView: React.FC<{ s: S<'climb'> }> = ({ s }) => {
  const xAlone = 110 + 6 + (848 * RATES.alone) / 40;
  return (
    <>
      <Room />
      <Txt x={540} y={170} size={36} color="#94a3b8">coding jobs finished</Txt>
      <HBar y={300} label="AS A PAIR" v={RATES.pair} k={s.pair} color={RED} />
      <HBar y={480} label="TAKING TURNS" v={RATES.turns} k={s.up} color={GREEN} />
      <HBar y={660} label="A THIRD AI STITCHES" v={RATES.third} k={s.up} color={TEAL} />
      {s.line > 0 && (
        <g opacity={c01(s.line * 2)}>
          <path d={`M ${xAlone} 250 V 800`} stroke="#f8fafc" strokeWidth="5" strokeDasharray="14 10" />
          <Txt x={xAlone} y={850} size={34} color="#f8fafc">one AI alone: {RATES.alone}%</Txt>
        </g>
      )}
    </>
  );
};

const WeakView: React.FC<{ s: S<'weak'> }> = ({ s }) => (
  <>
    <Room />
    <Txt x={540} y={170} size={40} color="#e2e8f0">a weaker AI</Txt>
    <HBar y={330} label="ALONE" v={WEAK.alone} k={s.alone} color="#94a3b8" />
    <HBar y={520} label="TAKING TURNS" v={WEAK.turns} k={s.turns} color={GREEN} />
    <Stamp x={760} y={720} k={s.x2} text="ALMOST ×2" size={60} rot={-6} color={GREEN} />
    <Robot x={330} y={1150} s={0.55} f={s.a} l={{ a: 20 }} r={{ a: 40 }} />
    <Robot x={560} y={1150} s={0.55} f={s.a} l={{ a: 20 }} r={{ a: 40 }} />
  </>
);

const VerdictView: React.FC<{ s: S<'verdict'> }> = ({ s }) => (
  <>
    <Room />
    <g opacity={c01(s.l1 * 2)}>
      <Txt x={540} y={160} size={56} color="#e2e8f0">Talking more isn't the fix.</Txt>
    </g>
    <g opacity={c01(s.l2 * 2)}>
      <Txt x={540} y={260} size={50} color={TEAL}>Give the stitching its own owner,</Txt>
      <Txt x={540} y={325} size={50} color={TEAL}>not someone busy with their own half.</Txt>
    </g>
    <Banks />
    <Deck x0={LX} y0={BANK_Y} x1={MID} y1={BANK_Y} k={1} color={BLUE} dark={BLUE_D} />
    <Deck x0={RX} y0={BANK_Y} x1={MID} y1={BANK_Y} k={1} color="#a78bfa" dark="#4c1d95" />
    <circle cx={MID} cy={BANK_Y + 15} r="18" fill={AMB} stroke="#92400e" strokeWidth="4" />
    {(() => {
      const hop = Math.abs(Math.sin(s.hop * 5.5)) * 46;
      const arms = 130 + 30 * Math.sin(s.hop * 11);
      return (
        <g>
          <Robot x={MID} y={BANK_Y - hop} s={0.62} f={{ ...s.c, mood: 'happy' }} l={{ a: arms }} r={{ a: arms }} />
          <g transform={`translate(${MID} ${BANK_Y - 196 - hop})`}><rect x="-40" y="-14" width="80" height="20" rx="9" fill={AMB} /></g>
          {Array.from({ length: 6 }, (_, i) => {
            const a = s.hop * 1.6 + (i / 6) * Math.PI * 2;
            const r0 = 150 + 20 * Math.sin(s.hop * 3 + i);
            return <path key={i} d="M 0 -14 L 4 -4 L 14 0 L 4 4 L 0 14 L -4 4 L -14 0 L -4 -4 Z" fill={AMB} transform={`translate(${MID + Math.cos(a) * r0} ${BANK_Y - 110 + Math.sin(a) * r0 * 0.6}) scale(${0.8 + 0.4 * Math.sin(s.hop * 6 + i)})`} />;
          })}
          <Robot x={LX - 80} y={BANK_Y} s={0.55} f={{ mood: 'happy', blink: 0, look: 0.5 }} l={{ a: 20 }} r={{ a: 150 + 15 * Math.sin(s.hop * 8) }} />
          <Robot x={RX + 80} y={BANK_Y} s={0.55} f={{ mood: 'happy', blink: 0, look: -0.5 }} l={{ a: 150 + 15 * Math.sin(s.hop * 8 + 1) }} r={{ a: 20 }} />
        </g>
      );
    })()}
    <g transform="translate(700 520) scale(0.8)" opacity={c01(s.staple * 2)}>
      <rect x="0" y="0" width="140" height="190" fill="#f8fafc" stroke="#94a3b8" strokeWidth="4" />
      <rect x="140" y="0" width="140" height="190" fill="#f8fafc" stroke="#94a3b8" strokeWidth="4" />
      {[0, 1, 2, 3].map((i) => <rect key={i} x="20" y={40 + i * 34} width="240" height="10" rx="5" fill="#93c5fd" />)}
      <path d="M 120 10 h 40" stroke="#475569" strokeWidth="6" />
      <path d="M 120 180 h 40" stroke="#475569" strokeWidth="6" />
    </g>
  </>
);

export const BridgeStory: React.FC<AnimProps & BridgeStoryProps> = ({ t, beats, dur, vertical, mode, cues }) => {
  const s = frameState({ mode, cues }, t, beats, dur);
  const scale = vertical ? 1 : 1080 / 1230;
  return (
    <div style={{ position: 'absolute', left: vertical ? 0 : (1920 - W * scale) / 2, top: vertical ? 200 : 0, width: W, height: H, transform: `scale(${scale})`, transformOrigin: 'top left', overflow: 'hidden' }}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, width: W, height: H }}>
        {s.view === 'bridge' && <BridgeView s={s} />}
        {s.view === 'relate' && <RelateView s={s} />}
        {s.view === 'study' && <StudyView s={s} />}
        {s.view === 'relay' && <RelayView s={s} />}
        {s.view === 'crane' && <CraneView s={s} />}
        {s.view === 'climb' && <ClimbView s={s} />}
        {s.view === 'weak' && <WeakView s={s} />}
        {s.view === 'verdict' && <VerdictView s={s} />}
      </svg>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 70, background: `linear-gradient(${C.bg0}, transparent)` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 110, background: `linear-gradient(transparent, ${C.bg0})` }} />
    </div>
  );
};
