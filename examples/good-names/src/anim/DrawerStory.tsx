// DrawerStory: reel 37 (2026-11-18), "I wrecked the code an AI had to fix. Did it even care?" Classic
// animation drawn in code: a wall of labelled drawers whose names turn to gibberish, a spreadsheet, an exam
// against the clock. The opaque names follow the experiment's pattern (f12, K3, C5). State in
// DrawerStory.state.ts.
import React from 'react';
import { staticFile } from 'remotion';
import { C } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import type { AnimProps } from './types.ts';
import { BIG, NAMES, OPAQUE, SMALL, frameState, type Face, type DrawerStoryProps, type DrawerStoryState } from './DrawerStory.state.ts';

export { frameState };
export type { DrawerStoryProps };

type S<V extends DrawerStoryState['view']> = Extract<DrawerStoryState, { view: V }>;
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

// ---- drawers ----------------------------------------------------------------------------------

const WOOD = '#92400e';
const WOOD_L = '#b45309';
const LABEL = '#fef3c7';

/** One drawer at (x, y), w×h, with a label that is `glitch` of the way to its opaque name. */
const Drawer: React.FC<{ x: number; y: number; w: number; h: number; i: number; glitch: number; blank?: boolean; bug?: number; open?: number; glow?: number }> = ({ x, y, w, h, i, glitch, blank = false, bug = 0, open = 0, glow = 0 }) => {
  const g = c01(glitch);
  const name = g >= 0.5 ? OPAQUE[i % OPAQUE.length] : NAMES[i % NAMES.length];
  const flick = g > 0 && g < 1 ? Math.sin(i * 7 + g * 40) * 3 : 0;
  return (
    <g transform={`translate(${x} ${y + open * 18})`}>
      <rect x="0" y="0" width={w} height={h} rx="8" fill={WOOD_L} stroke={WOOD} strokeWidth="5" style={glow > 0 ? { filter: `drop-shadow(0 0 ${16 * c01(glow)}px rgba(74,222,128,0.95))` } : undefined} />
      {!blank && <rect x={w * 0.14} y={h * 0.2} width={w * 0.72} height={h * 0.38} rx="4" fill={LABEL} stroke="#a16207" strokeWidth="2" />}
      {!blank && <Txt x={w / 2 + flick} y={h * 0.2 + h * 0.3} size={Math.min(26, h * 0.26, (w * 0.68) / (name.length * 0.62))} color={g >= 0.5 ? '#7f1d1d' : INK} family={MONO} weight={800}>{name}</Txt>}
      <rect x={w / 2 - 18} y={h * 0.7} width="36" height="8" rx="4" fill="#78350f" />
      {bug > 0 && (
        <g transform={`translate(${w - 14} 8) scale(${1.4 + 0.6 * c01(bug)})`} opacity={c01(bug * 2)}>
          <ellipse rx="10" ry="13" fill={RED} stroke="#7f1d1d" strokeWidth="3" />
          <path d="M -14 -4 h 28 M -14 6 h 28 M 0 -13 v -6" stroke="#7f1d1d" strokeWidth="3" />
        </g>
      )}
    </g>
  );
};

/** A wall of drawers: cols×rows from (x, y); `glitchAt(i)` per drawer; folder dividers fade with `div`. */
const Wall: React.FC<{ x: number; y: number; cols: number; rows: number; w: number; h: number; glitchAt: (i: number) => number; hidden?: (i: number) => boolean; div?: number; bugs?: number[]; bugK?: number; openIdx?: number; open?: number; glowIdx?: number; glow?: number }> = ({ x, y, cols, rows, w, h, glitchAt, hidden = () => false, div = 1, bugs = [], bugK = 0, openIdx = -1, open = 0, glowIdx = -1, glow = 0 }) => (
  <g>
    <rect x={x - 16} y={y - 16} width={cols * (w + 10) + 22} height={rows * (h + 10) + 22} rx="12" fill="#451a03" />
    {Array.from({ length: cols * rows }, (_, i) => (
      <Drawer key={i} x={x + (i % cols) * (w + 10)} y={y + Math.floor(i / cols) * (h + 10)} w={w} h={h} i={i} glitch={glitchAt(i)} blank={hidden(i)} bug={bugs.includes(i) ? bugK : 0} open={i === openIdx ? open : 0} glow={i === glowIdx ? glow : 0} />
    ))}
    {div > 0 && Array.from({ length: Math.floor((cols - 1) / 2) }, (_, k) => (
      <g key={k} opacity={c01(div)}>
        <rect x={x + (k * 2 + 2) * (w + 10) - 9} y={y - 30} width="8" height={rows * (h + 10) + 40} fill="#64748b" />
        <rect x={x + (k * 2 + 2) * (w + 10) - 40} y={y - 70} width="70" height="36" rx="6" fill="#e2e8f0" />
      </g>
    ))}
  </g>
);

const TidyView: React.FC<{ s: S<'tidy'> }> = ({ s }) => {
  const cols = 6;
  const W0 = 130;
  const x0 = 70;
  const n = cols * 5;
  const shown = s.labels * n;
  const cur = Math.min(n - 1, Math.floor(shown));
  const hx = x0 + (cur % cols) * (W0 + 10) + W0 / 2;
  const hy = 250 + Math.floor(cur / cols) * 120 + 50;
  return (
    <>
      <Room />
      <g opacity={s.mess > 0 ? 1 - 0.75 * c01(s.mess * 2) : 1}>
        <Wall x={x0} y={250} cols={cols} rows={5} w={W0} h={110} glitchAt={() => 0} div={c01((s.labels - 0.3) * 3)} hidden={(i) => i >= shown} />
        {[0, 1, 2, 3, 4].map((k) => {
          const f = c01(s.labels * 5 - k - 0.5);
          return f > 0 ? <rect key={k} x={x0 + 40 + k * 170} y={290 + (k % 3) * 120} width="70" height="60" rx="4" fill="#fde047" stroke="#ca8a04" strokeWidth="3" transform={`rotate(${-6 + k * 4} ${x0 + 75 + k * 170} ${320 + (k % 3) * 120})`} opacity={f} /> : null;
        })}
        {s.labels < 1 && <circle cx={hx} cy={hy} r="56" fill="none" stroke={AMB} strokeWidth="5" strokeDasharray="10 8" />}
      </g>
      {s.mess > 0 && (
        <g transform={`translate(560 230) rotate(${4 - 4 * ease(s.mess)})`} opacity={c01(s.mess * 2)}>
          <path d="M 0 10 L 420 0 L 440 520 L 10 540 Z" fill="#fffbeb" stroke="#a16207" strokeWidth="5" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M 30 ${60 + i * 66} q 60 ${-20 + (i % 3) * 14} 120 0 t 120 ${i % 2 ? 10 : -10} t 120 0`} stroke="#475569" strokeWidth="6" fill="none" />)}
          <path d="M 60 120 L 320 300 M 340 80 C 400 200 200 380 380 470" stroke={RED} strokeWidth="6" fill="none" />
          <path d="M 300 420 l 60 -30 l -10 50 z" fill={RED} />
          <circle cx="120" cy="420" r="50" fill="none" stroke="#2563eb" strokeWidth="6" />
          {s.ok > 0 && <Txt x={400} y={80} size={110} color={GREEN} opacity={c01(s.ok * 2)}>✓</Txt>}
        </g>
      )}
      <Cut src="avatar/avatar-pointing.png" x={s.mess > 0 ? -400 : 230} y={1180} h={420} k={1 - c01(s.mess * 2)} />
      <Robot x={s.mess > 0 ? 330 : 860} y={1120} s={0.95} f={s.bot} l={{ a: 20 }} r={{ a: s.mess > 0 ? 120 : 60, hold: s.mess > 0 ? undefined : <rect x="-6" y="-4" width="12" height="60" rx="5" fill="#94a3b8" transform="rotate(-30)" /> }} />
      {s.q > 0 && <Txt x={860} y={760} size={170} color={AMB} opacity={c01(s.q * 2) * (0.75 + 0.25 * Math.abs(Math.sin(s.tc * 2.5)))}>?</Txt>}
    </>
  );
};

const WreckView: React.FC<{ s: S<'wreck'> }> = ({ s }) => {
  const cols = 6;
  const W0 = 130;
  const x0 = 70;
  const rx = lerp(x0 - 40, x0 + cols * (W0 + 10) - 60, s.walk);
  const col = (i: number) => x0 + (i % cols) * (W0 + 10) + W0 / 2;
  return (
    <>
      <Room />
      <Wall x={x0} y={250} cols={cols} rows={5} w={W0} h={110} glitchAt={(i) => (s.walk > 0 ? (rx - col(i)) / 120 : 0)} div={1 - s.walk * 1.4} bugs={[3, 14, 22]} bugK={s.bugs} />
      {Array.from({ length: 5 }, (_, k) => {
        const nx = x0 + (k + 0.5) * (cols * (W0 + 10)) / 5;
        const fall = s.walk > 0 ? c01((rx - nx) / 200) : 0;
        return <rect key={k} x={nx - 40} y={300 + k * 60 + fall * 600} width="80" height="70" rx="4" fill="#fde047" stroke="#ca8a04" strokeWidth="3" transform={`rotate(${-8 + 30 * fall} ${nx} ${330 + k * 60 + fall * 600})`} opacity={1 - c01((fall - 0.8) * 5)} />;
      })}
      <Robot x={rx} y={1110} s={1.0} f={s.bot} l={{ a: 20 }} r={{ a: 60, hold: <rect x="-6" y="-4" width="12" height="60" rx="5" fill="#94a3b8" transform="rotate(-30)" /> }} />
      {s.check > 0 && (
        <g transform="translate(540 930)" opacity={c01(s.check * 2)}>
          <rect x="-190" y="-50" width="380" height="100" rx="20" fill="#14532d" stroke={GREEN} strokeWidth="5" />
          <Txt x={0} y={14} size={36} color="#dcfce7">same program ✓</Txt>
        </g>
      )}
    </>
  );
};

const EndView: React.FC<{ s: S<'end'> }> = ({ s }) => (
  <>
    <Room />
    <Wall x={70} y={250} cols={6} rows={5} w={130} h={110} glitchAt={(i) => (i === 7 ? 1 - c01(s.relabel) : 1)} div={0} glowIdx={7} glow={s.relabel} />
    <Cut src="avatar/avatar-pointing.png" x={250} y={1180} h={420} />
    <Robot x={820} y={1120} s={0.95} f={s.bot} l={{ a: 20 }} r={{ a: 60 + 90 * ease(s.thumbs) }} />
    {s.thumbs > 0 && <Txt x={560} y={1000} size={44} opacity={c01(s.thumbs * 2)} color={GREEN}>a good name</Txt>}
  </>
);

const BetView: React.FC<{ s: S<'bet'> }> = ({ s }) => (
  <>
    <Room />
    <g transform="translate(140 130) rotate(-2)" opacity={c01(s.card * 2)}>
      <rect x="0" y="0" width="800" height="200" rx="16" fill="#fefce8" stroke="#a16207" strokeWidth="5" />
      <Txt x={40} y={64} size={30} anchor="start" color="#a16207" weight={800}>MY BET</Txt>
      <Txt x={40} y={140} size={46} anchor="start" color={INK}>losing the folders hurts most</Txt>
      {s.cross > 0 && <path d={`M 30 ${150 - 50 * ease(s.cross)} L ${30 + 740 * ease(s.cross)} ${100}`} stroke={RED} strokeWidth="14" strokeLinecap="round" />}
    </g>
    <Wall x={120} y={450} cols={6} rows={3} w={130} h={100} glitchAt={() => 1} div={0} bugs={[10]} bugK={1} glowIdx={10} glow={s.solved} />
    {s.lost > 0 && [0, 1, 2].map((i) => <Txt key={i} x={250 + i * 300} y={430 + 30 * Math.sin(s.tc * 3 + i)} size={70} color={AMB} opacity={c01(s.lost * 2)}>?</Txt>)}
    {s.beam > 0 && (
      <g opacity={c01(s.beam * 2)}>
        <path d={`M 300 940 L ${lerp(300, 120 + 4 * 140 + 65, ease(s.beam))} ${lerp(940, 450 + 110 + 50, ease(s.beam))}`} stroke={TEAL} strokeWidth="10" strokeLinecap="round" strokeDasharray="20 12" />
        <circle cx="300" cy="960" r="44" fill="none" stroke="#e2e8f0" strokeWidth="10" />
        <path d="M 330 990 l 40 40" stroke="#e2e8f0" strokeWidth="14" strokeLinecap="round" />
        <Txt x={420} y={970} size={30} anchor="start" color={TEAL}>Ctrl+F: "birth date"</Txt>
      </g>
    )}
    {s.solved > 0 && <Txt x={540} y={1060} size={40} color={GREEN} opacity={c01(s.solved * 2)}>finding wasn't the problem</Txt>}
    <Robot x={150} y={1150} s={0.7} f={s.bot} l={{ a: 20 }} r={{ a: s.beam > 0 ? 100 : 40 }} />
  </>
);

// ---- real cards (public/real; sources and licences in CREDITS.md) ------------------------------

/** GitHub repo cards: crops of the public repo pages (name, description, commit count), composed. */
const GITHUB = {
  stdnum: { src: 'real/github-python-stdnum.png', w: 1362, h: 382 },
  pint: { src: 'real/github-pint.png', w: 1362, h: 310 },
} as const;
const CARD_W = 890;

/** A real GitHub repo card, top-left at (x, y), CARD_W wide; `k` fades and lifts it in; tiny "GitHub" credit. */
const GitHubCard: React.FC<{ card: (typeof GITHUB)[keyof typeof GITHUB]; x: number; y: number; k: number; id: string }> = ({ card, x, y, k, id }) => {
  if (k <= 0) return null;
  const h = (CARD_W * card.h) / card.w;
  return (
    <g opacity={c01(k * 2)} transform={`translate(${x} ${y + (1 - ease(k)) * 24})`}>
      <defs>
        <clipPath id={`gh-${id}`}>
          <rect x="0" y="0" width={CARD_W} height={h} rx="18" />
        </clipPath>
      </defs>
      <rect x="0" y="0" width={CARD_W} height={h} rx="18" fill="#ffffff" />
      <image href={staticFile(card.src)} x="0" y="0" width={CARD_W} height={h} clipPath={`url(#gh-${id})`} preserveAspectRatio="xMidYMid meet" />
      <rect x="0" y="0" width={CARD_W} height={h} rx="18" fill="none" stroke="#94a3b8" strokeWidth="3" />
      <Txt x={CARD_W - 22} y={h - 14} size={19} anchor="end" color="#6b7280" weight={700}>GitHub</Txt>
    </g>
  );
};

/**
 * The real code: python-stdnum's stdnum/ee/ik.py (lines 105-107, verbatim, indent trimmed) and the same lines
 * in the experiment's renamed copy (its names transform maps get_birth_date → f183, calc_check_digit → f151).
 */
const CODE = {
  file: 'python-stdnum · stdnum/ee/ik.py',
  licence: 'LGPL-2.1',
  original: [
    [['get_birth_date', 'name'], ['(number)', '']],
    [['if number[-1] != ', ''], ['calc_check_digit', 'name'], ['(number):', '']],
    [['    raise InvalidChecksum()', '']],
  ],
  renamed: [
    [['f183', 'opaque'], ['(number)', '']],
    [['if number[-1] != ', ''], ['f151', 'opaque'], ['(number):', '']],
    [['    raise InvalidChecksum()', '']],
  ],
} as const;
const CODE_FONT = 30;
const CODE_CW = CODE_FONT * 0.602; // Menlo advance width
const CODE_MONO = 'Menlo, monospace';
const RING_GAP = 16; // space after a ringed identifier: ring edge at +6 (+2 stroke), next glyph at +16

/** `gap`: extra px after the first segment, so a highlight ring around it never covers the next glyph. */
const CodeLine: React.FC<{ x: number; y: number; segs: readonly (readonly [string, string])[]; gap?: number }> = ({ x, y, segs, gap = 0 }) => {
  let col = 0;
  return (
    <g>
      {segs.map(([txt, kind], i) => {
        const at = col * CODE_CW + (i > 0 ? gap : 0);
        col += txt.length;
        const color = kind === 'name' ? GREEN : kind === 'opaque' ? RED_L : '#e2e8f0';
        return (
          <text key={i} x={x + at} y={y} fontFamily={CODE_MONO} fontSize={CODE_FONT} fontWeight={700} fill={color} xmlSpace="preserve">
            {txt}
          </text>
        );
      })}
    </g>
  );
};

/** The code card (names scene): original above, renamed below; `hl` rings get_birth_date and f183. */
const CodeCard: React.FC<{ x: number; y: number; w: number; k: number; hl: number }> = ({ x, y, w, k, hl }) => {
  if (k <= 0) return null;
  const px = 30;
  const line = 38;
  const o = [82, 82 + line, 82 + 2 * line];
  const r = [254, 254 + line, 254 + 2 * line];
  const h = r[2] + 22;
  const ring = (yy: number, chars: number) => (
    <rect x={px - 8} y={yy - CODE_FONT + 2} width={chars * CODE_CW + 14} height={CODE_FONT + 12} rx="9" fill="rgba(251,191,36,0.16)" stroke={AMB} strokeWidth="4" opacity={c01(hl * 2)} />
  );
  return (
    <g opacity={c01(k * 2)} transform={`translate(${x} ${y + (1 - ease(k)) * 24})`}>
      <rect x="0" y="0" width={w} height={h} rx="20" fill="#0f172a" stroke="#475569" strokeWidth="4" />
      <Txt x={px} y={40} size={23} anchor="start" color="#94a3b8" weight={800}>{CODE.file}</Txt>
      <Txt x={w - px} y={40} size={19} anchor="end" color="#64748b" weight={700}>{CODE.licence}</Txt>
      {ring(o[0], 14)}
      {CODE.original.map((segs, i) => <CodeLine key={i} x={px} y={o[i]} segs={segs} gap={i === 0 ? RING_GAP : 0} />)}
      <path d={`M ${px} ${o[2] + 22} H ${w - px}`} stroke="#334155" strokeWidth="2" />
      <Txt x={px} y={o[2] + 52} size={23} anchor="start" color="#94a3b8" weight={800}>the same lines, renamed in my experiment</Txt>
      {ring(r[0], 4)}
      {CODE.renamed.map((segs, i) => <CodeLine key={i} x={px} y={r[i]} segs={segs} gap={i === 0 ? RING_GAP : 0} />)}
    </g>
  );
};

const SmallView: React.FC<{ s: S<'small'> }> = ({ s }) => {
  const backs = ['notes', 'folders', 'formatting'];
  const named = c01(s.names);
  return (
    <>
      <Room />
      <Txt x={540} y={170} size={40} color="#e2e8f0">a small project</Txt>
      <Wall x={300} y={250} cols={3} rows={2} w={150} h={120} glitchAt={() => 1 - named} div={0} bugs={[0]} bugK={1} openIdx={0} open={s.open} glowIdx={0} glow={s.ok} />
      <GitHubCard card={GITHUB.stdnum} x={(W - CARD_W) / 2} y={538} k={s.card} id="stdnum" />
      {s.label > 0 && <Txt x={540} y={855} size={40} color="#cbd5e1" opacity={c01(s.label * 2)}>bugs fixed: {SMALL.clean}% clean → {SMALL.wrecked}% wrecked</Txt>}
      {backs.map((b, i) => (
        s.backs[i] > 0 ? (
          <g key={b} transform={`translate(${170 + i * 250} 535)`} opacity={c01(s.backs[i] * 2)}>
            <rect x="0" y="0" width="220" height="70" rx="35" fill="#1e293b" stroke="#64748b" strokeWidth="4" />
            <Txt x={110} y={46} size={30} color="#cbd5e1">+ {b}</Txt>
            <Txt x={110} y={110} size={26} color="#94a3b8">~ no real change</Txt>
          </g>
        ) : null
      ))}
      {s.names > 0 && <Txt x={540} y={698} size={32} color={GREEN} opacity={c01(s.names * 2)}>+ names: the one that made a difference</Txt>}
      <CodeCard x={72} y={726} w={936} k={s.code} hl={s.hl} />
      {/* in the names scene the robot stands beside the cabinet, leaving the bottom to the code card */}
      {s.beside ? (
        <Robot x={905} y={505} s={0.75} f={s.bot} l={{ a: 20 }} r={{ a: s.ok > 0 ? 150 : 60 }} />
      ) : (
        <Robot x={150} y={1150} s={0.8} f={s.bot} l={{ a: 20 }} r={{ a: s.ok > 0 ? 150 : 60 }} />
      )}
    </>
  );
};

const BigView: React.FC<{ s: S<'big'> }> = ({ s }) => {
  // Five rows (was six) and the title on top, to make room for the real pint card above the bars.
  const cols = 9;
  const rows = 5;
  const top = 150;
  const dh = 52;
  const k = Math.floor(s.hop / 0.45);
  const di = (k * 7) % (cols * rows);
  const dx = 40 + (di % cols) * 110 + 50;
  const dy = top + Math.floor(di / cols) * (dh + 10) + dh / 2;
  return (
    <>
      <Room />
      <Txt x={540} y={114} size={40} color="#e2e8f0">a big project</Txt>
      <Wall x={40} y={top} cols={cols} rows={rows} w={100} h={dh} glitchAt={() => 1} div={0} openIdx={di} open={0.6} />
      <circle cx={dx} cy={dy} r="40" fill="none" stroke={AMB} strokeWidth="6" />
      <GitHubCard card={GITHUB.pint} x={(W - CARD_W) / 2} y={482} k={s.card} id="pint" />
      <g transform="translate(0 62)">
        {[['CLEAN CODE', BIG.clean, s.clean, GREEN], ['WRECKED', BIG.wrecked, s.wrecked, RED]].map(([lb, v, kk, col], i) => (
          <g key={i} transform={`translate(110 ${700 + i * 150})`} opacity={c01((kk as number) * 3)}>
            <Txt x={0} y={-14} size={34} anchor="start" color="#e2e8f0">{lb as string}</Txt>
            <rect x="0" y="0" width="860" height="84" rx="20" fill="#1e293b" stroke="#475569" strokeWidth="5" />
            <rect x="6" y="6" width={Math.max(0, (848 * (v as number) * ease(kk as number)) / 100)} height="72" rx="16" fill={col as string} />
            <Txt x={840} y={60} size={48} anchor="end" color="#f8fafc">{`${Math.round((v as number) * ease(kk as number))}%`}</Txt>
          </g>
        ))}
        <Txt x={540} y={1010} size={30} color="#94a3b8" opacity={c01(s.clean * 2)}>bugs fixed</Txt>
      </g>
      <Robot x={dx} y={Math.min(dy + 150, top + rows * (dh + 10) - 2)} s={0.5} f={s.bot} l={{ a: 20 }} r={{ a: 150 }} />
    </>
  );
};

const QUESTIONS = ['1. If f7(K3) ≠ C5, what does f12 return?', '2. Call f9 with x2 before f4. Why?', '3. Where is K1 set when f15 fails?', '4. Fix f3 so that C2 matches f8.', '5. What is f2 for?'];

const ExamView: React.FC<{ s: S<'exam'> }> = ({ s }) => {
  const line = s.read * QUESTIONS.length;
  const ang = s.read * 330 - 90;
  return (
    <>
      <Room />
      <g transform="translate(110 140) rotate(-1.5)" opacity={c01(s.paper * 2)}>
        <rect x="0" y="0" width="720" height="560" rx="10" fill="#f8fafc" stroke="#94a3b8" strokeWidth="5" />
        <Txt x={30} y={60} size={34} anchor="start" color={INK}>EXAM · 40 minutes</Txt>
        {QUESTIONS.map((q, i) => (
          <g key={i}>
            <Txt x={30} y={140 + i * 85} size={27} anchor="start" color={i < line ? '#94a3b8' : INK} family={MONO} weight={700}>{q}</Txt>
            {i < Math.floor(line) && <path d={`M 30 ${150 + i * 85} h 640`} stroke="#cbd5e1" strokeWidth="3" />}
          </g>
        ))}
        {line < QUESTIONS.length && <rect x="22" y={108 + Math.min(4, Math.floor(line)) * 85} width="676" height="46" rx="8" fill="rgba(251,191,36,0.25)" />}
      </g>
      <g transform="translate(910 260)">
        <circle r="110" fill="#ffffff" stroke="#475569" strokeWidth="10" />
        <path d={`M 0 0 A 100 100 0 ${s.read > 0.55 ? 1 : 0} 1 ${Math.cos((ang * Math.PI) / 180) * 100} ${Math.sin((ang * Math.PI) / 180) * 100} L 0 0 Z`} fill={s.read > 0.8 ? '#fecaca' : '#fde68a'} transform="rotate(0)" opacity="0.9" />
        <path d={`M 0 0 L ${Math.cos((ang * Math.PI) / 180) * 90} ${Math.sin((ang * Math.PI) / 180) * 90}`} stroke={INK} strokeWidth="8" strokeLinecap="round" />
        <circle r="10" fill={INK} />
      </g>
      <Stamp x={540} y={520} k={s.up} text="TIME'S UP" size={84} rot={-8} />
      <Robot x={540} y={1150} s={0.85} f={s.bot} l={{ a: 30 }} r={{ a: 30 }} />
      <Txt x={540} y={820} size={38} color="#e2e8f0" opacity={c01(s.paper * 2)}>every question badly written</Txt>
    </>
  );
};

export const DrawerStory: React.FC<AnimProps & DrawerStoryProps> = ({ t, beats, dur, vertical, mode, cues }) => {
  const s = frameState({ mode, cues }, t, beats, dur);
  const scale = vertical ? 1 : 1080 / 1230;
  return (
    <div style={{ position: 'absolute', left: vertical ? 0 : (1920 - W * scale) / 2, top: vertical ? 200 : 0, width: W, height: H, transform: `scale(${scale})`, transformOrigin: 'top left', overflow: 'hidden' }}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, width: W, height: H }}>
        {s.view === 'tidy' && <TidyView s={s} />}
        {s.view === 'wreck' && <WreckView s={s} />}
        {s.view === 'end' && <EndView s={s} />}
        {s.view === 'bet' && <BetView s={s} />}
        {s.view === 'small' && <SmallView s={s} />}
        {s.view === 'big' && <BigView s={s} />}
        {s.view === 'exam' && <ExamView s={s} />}
      </svg>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 70, background: `linear-gradient(${C.bg0}, transparent)` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 110, background: `linear-gradient(transparent, ${C.bg0})` }} />
    </div>
  );
};
