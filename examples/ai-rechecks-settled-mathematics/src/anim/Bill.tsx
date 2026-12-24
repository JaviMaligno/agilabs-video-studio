import React from 'react';
import { Img, interpolate, staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import type { AnimProps } from './types.ts';
import { easeInOutCubic } from './steps.ts';
import { frameState, type BillProps } from './Bill.state.ts';

export { frameState };
export type { BillProps };

// The cover and the article share this look: teal = checked, amber = the sign, off-white paper.
const TEAL = '#0d9488';
const TEAL_L = '#2dd4bf';
const AMBER = '#f59e0b';
const RED = '#ef4444';
const PAPER = '#fbf7ec';
const INK = '#1e293b';
const FAINT = '#a8a29e';
const MONO = "'Consolas','Menlo','Courier New',monospace";
const SERIF = "'Cambria Math','Cambria','Georgia',serif";

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const at = (x: number, y: number, w?: number, h?: number): React.CSSProperties => ({ position: 'absolute', left: x, top: y, width: w, height: h });

const Bg: React.FC<{ src: string; dim?: number; push?: number }> = ({ src, dim = 0, push = 0 }) => (
  <>
    <Img src={staticFile(src)} style={{ ...at(0, 0, 1080, 1920), objectFit: 'cover', transform: `scale(${1 + push})`, transformOrigin: '50% 45%' }} />
    <div style={{ ...at(0, 0, 1080, 1920), background: alpha(C.bg0, dim) }} />
  </>
);

/** A tick stamped on paper: lands from above with a small overshoot. */
const Tick: React.FC<{ k: number; size: number; color?: string }> = ({ k, size, color = TEAL }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ opacity: Math.min(1, k * 2), transform: `scale(${interpolate(k, [0, 1], [2, 1], clamp)}) rotate(-6deg)` }}>
    <path d="M7 21 L16 31 L34 8" fill="none" stroke={color} strokeWidth={6.5} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** A sign drawn with two strokes, so a plus can turn into a minus and back. `plus` 1 = plus, 0 = minus. */
const Sign: React.FC<{ plus: number; size: number; color: string; glow?: number; glowColor?: string }> = ({ plus, size, color, glow = 0, glowColor = AMBER }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ display: 'inline-block', verticalAlign: 'middle', overflow: 'visible' }}>
    <rect x={-3} y={-3} width={46} height={46} rx={8} fill={glowColor} opacity={glow * 0.4} />
    <line x1={7} x2={33} y1={20} y2={20} stroke={color} strokeWidth={5.5} strokeLinecap="round" />
    <line x1={20} x2={20} y1={20 - 13 * plus} y2={20 + 13 * plus} stroke={color} strokeWidth={5.5} strokeLinecap="round" opacity={plus > 0.03 ? 1 : 0} />
  </svg>
);

const Sheet: React.FC<{ x: number; y: number; w: number; h: number; rot?: number; sx?: number; children?: React.ReactNode }> = ({ x, y, w, h, rot = 0, sx = 1, children }) => (
  <div style={{ ...at(x, y, w, h), background: PAPER, borderRadius: 10, boxShadow: '0 26px 60px rgba(0,0,0,0.55)', transform: `rotate(${rot}deg) scaleX(${sx})`, color: INK, overflow: 'hidden' }}>{children}</div>
);

const PRICES = [
  ['Pasta', '35'],
  ['Fish', '40'],
  ['Steak', '40'],
  ['Wine', '25'],
];

/** The full bill (660x824 design): one ticked dish per person, and a discount and a total that were
 * nobody's part. The discount sign and the total are driven by `fixed` 0..1; `whole` ticks the total. */
const BillFace: React.FC<{ hit: number; fixed: number; whole?: number }> = ({ hit, fixed, whole = 0 }) => {
  const row = (l: React.ReactNode, r: React.ReactNode, y: number, extra: React.CSSProperties = {}) => (
    <div style={{ ...at(124, y, 486), display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: MONO, fontSize: 50, fontWeight: 700, ...extra }}>
      <span>{l}</span>
      <span>{r}</span>
    </div>
  );
  return (
    <>
      <div style={{ ...at(0, 44, 660), textAlign: 'center', fontFamily: MONO, fontSize: 60, fontWeight: 800, letterSpacing: 8 }}>THE BILL</div>
      <div style={{ ...at(50, 134, 560), borderTop: `5px dashed ${FAINT}` }} />
      {PRICES.map(([l, r], i) => (
        <React.Fragment key={l}>
          {row(l, r, 162 + i * 76)}
          <div style={at(40, 160 + i * 76)}><Tick k={1} size={66} /></div>
        </React.Fragment>
      ))}
      <div style={{ ...at(26, 482, 608, 92), borderRadius: 14, background: interpolate(fixed, [0, 1], [0, 1]) > 0.5 ? alpha(TEAL_L, 0.28 * hit) : alpha(RED, 0.2 * hit) }} />
      {row('Discount', <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><Sign plus={1 - fixed} size={52} color={hit < 0.5 ? INK : fixed > 0.5 ? TEAL : RED} />20</span>, 496)}
      <div style={{ ...at(50, 598, 560), borderTop: `5px dashed ${FAINT}` }} />
      {row('TOTAL', <span style={{ position: 'relative', display: 'inline-block', width: 130, height: 72, textAlign: 'right' }}>
        <span style={{ position: 'absolute', right: 0, opacity: 1 - fixed }}>160</span>
        <span style={{ position: 'absolute', right: 0, opacity: fixed, color: TEAL, transform: `scale(${interpolate(fixed, [0, 1], [1.7, 1])})`, transformOrigin: '100% 50%' }}>120</span>
      </span>, 640, { fontSize: 62, fontWeight: 800 })}
      {whole > 0 && <div style={at(34, 640)}><Tick k={whole} size={78} /></div>}
    </>
  );
};

// Where each line of the maths page carries its sign: grey ink for the text, real strokes for the signs.
const LINES: { widths: number[]; plus: boolean[] }[] = [
  { widths: [150, 120, 130], plus: [true, false] },
  { widths: [110, 200], plus: [false] },
  { widths: [170, 90, 120], plus: [true, true] },
  { widths: [130, 150, 110], plus: [false, true] },
  { widths: [220, 130], plus: [true] },
  { widths: [120, 110, 160], plus: [false, false] },
  { widths: [140, 180], plus: [false] },
  { widths: [160, 100, 110], plus: [true, false] },
];
const PITCH = 82;

/** The page of the paper (660x880 design). `lit(i)` lights line i's signs, `mark(i)` adds a correction. */
const MathsPage: React.FC<{ lit?: (i: number) => number; mark?: (i: number) => number; bad?: number }> = ({ lit = () => 0, mark = () => 0, bad }) => (
  <>
    <div style={{ ...at(130, 50, 400, 26), background: INK, borderRadius: 8 }} />
    <div style={{ ...at(210, 92, 240, 14), background: FAINT, borderRadius: 7 }} />
    {LINES.map((l, i) => {
      const y = 132 + i * PITCH;
      const k = lit(i);
      return (
        <div key={i} style={{ ...at(46, y, 580, 72), display: 'flex', alignItems: 'center', gap: 12 }}>
          {l.widths.map((w, j) => (
            <React.Fragment key={j}>
              {j > 0 && <Sign plus={l.plus[j - 1] ? 1 : 0} size={44} color={INK} glow={k} glowColor={i === bad ? RED : AMBER} />}
              <span style={{ display: 'inline-block', width: w * 0.86, height: 16, borderRadius: 8, background: '#64748b', opacity: 0.75 }} />
            </React.Fragment>
          ))}
          {mark(i) > 0 && (
            <div style={{ position: 'absolute', right: 0, top: 8, opacity: mark(i), transform: `scale(${interpolate(mark(i), [0, 1], [1.8, 1])})` }}>
              <svg width={56} height={56} viewBox="0 0 56 56"><circle cx={28} cy={28} r={22} fill="none" stroke={i === bad ? RED : AMBER} strokeWidth={6} /></svg>
            </div>
          )}
        </div>
      );
    })}
  </>
);

const Pill: React.FC<{ x: number; y: number; w: number; k: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, k, color = C.text, size = 48, children }) => (
  <div style={{ ...at(x, y, w), opacity: k, transform: `translateY(${interpolate(k, [0, 1], [24, 0])}px)`, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: alpha(C.bg0, 0.86), border: `3px solid ${alpha(color, 0.8)}`, borderRadius: 26, padding: '14px 30px', color, fontSize: size, fontWeight: 800, textAlign: 'center', lineHeight: 1.2 }}>{children}</div>
  </div>
);

const Speech: React.FC<{ x: number; y: number; w: number; k: number; tail: number; dim?: number; strike?: number; children: React.ReactNode }> = ({ x, y, w, k, tail, dim = 0, strike = 0, children }) => (
  <div style={{ ...at(x, y, w), opacity: k * (1 - 0.55 * dim), transform: `scale(${interpolate(k, [0, 1], [0.7, 1])})`, transformOrigin: `${tail}px 100%` }}>
    <div style={{ background: C.text, color: INK, borderRadius: 30, padding: '20px 26px', fontSize: 46, fontWeight: 800, lineHeight: 1.18, textAlign: 'center', textWrap: 'balance' }}>
      <span style={{ backgroundImage: `linear-gradient(${RED},${RED})`, backgroundSize: `${strike * 100}% 7px`, backgroundPosition: '0 55%', backgroundRepeat: 'no-repeat' }}>{children}</span>
    </div>
    <svg width={50} height={34} style={{ position: 'absolute', left: tail - 25, bottom: -30 }}><path d="M4 0 L46 0 L22 32 Z" fill={C.text} /></svg>
  </div>
);

const cut = (name: string, x: number, y: number, w: number, style: React.CSSProperties = {}) => <Img src={staticFile(`${name}.png`)} style={{ ...at(x, y, w), ...style }} />;

const EDGE = 1010; // far edge of the table in table.png
// Four friends behind the table (the two personal cut-outs are copied in, not committed): file, width drawn, and the cut-out's own base (fraction of its height).
const FRIENDS = [
  { f: 'cast/marta', x: -58, w: 420, base: 0.875 },
  { f: 'avatar/avatar-table', x: 206, w: 396, base: 1 },
  { f: 'nadia/nadia-thumbs', x: 476, w: 326, base: 1.1 },
  { f: 'cast/guest-4', x: 736, w: 410, base: 1 },
];
const SEATS = [166, 402, 672, 928];

/** The bill and the paper: one sheet everybody ticked and nobody added up. */
export const Bill: React.FC<AnimProps & BillProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const { clock, starts } = s;
  const drift = Math.sin(clock * 1.6);
  let body: React.ReactNode = null;

  if (p.mode === 'table') {
    const i0 = Math.min(3, Math.floor(s.seat));
    const f = s.seat - i0;
    const bx = i0 >= 3 ? SEATS[3] : SEATS[i0] + (SEATS[i0 + 1] - SEATS[i0]) * f;
    const lift = Math.sin(f * Math.PI) * 60;
    const thought = s.m('each', starts[2] + 1.3);
    // Opens close on the bill changing hands, then pulls back to the whole table.
    const zoom = interpolate(easeInOutCubic(Math.min(1, clock / 2.6)), [0, 1], [1.4, 1]);
    const leave = Math.min(1, Math.max(0, (p.dur - 0.6 - clock) / 0.3));
    body = (
      <div style={{ ...at(0, 0, 1080, 1920), transform: `scale(${zoom})`, transformOrigin: '0px 1150px' }}>
        <Bg src="art/table.png" />
        {FRIENDS.map((q, i) => cut(q.f, q.x, EDGE + 6 - q.w * q.base, q.w, { transform: `translateY(${Math.max(0, s.nod[i]) * 34}px) rotate(${s.nod[i] * 4}deg)`, transformOrigin: '50% 90%' }))}
        <div style={{ ...at(0, EDGE, 1080, 910), overflow: 'hidden' }}>
          <Img src={staticFile('art/table.png')} style={{ ...at(0, -EDGE, 1080, 1920), objectFit: 'cover' }} />
        </div>
        {FRIENDS.map((_, i) => {
          const k = s.tick[i] * (1 - s.on('nobody', starts[2], 0.35));
          return (
            <div key={i} style={{ ...at(SEATS[i] - 58, 490, 116, 116), borderRadius: 58, background: C.text, opacity: k, transform: `scale(${interpolate(k, [0, 1], [0.4, 1])})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Tick k={s.tick[i]} size={76} />
            </div>
          );
        })}
        {FRIENDS.map((_, i) => {
          const k = s.on('thought', thought + i * 0.2, 0.3) * leave;
          return (
            <div key={`th${i}`} style={{ ...at(SEATS[i] - (i === 0 ? 132 : 118), 340, 236), opacity: k, transform: `translateY(${interpolate(k, [0, 1], [30, 0]) + drift * 4}px)` }}>
              <div style={{ background: C.text, borderRadius: 60, height: 150, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: INK, fontSize: 40, fontWeight: 800 }}>
                <svg width={130} height={56} viewBox="0 0 130 56" style={{ transform: i === 3 ? 'scaleX(-1)' : undefined }}><path d="M8 28 H112 M90 8 L114 28 L90 48" fill="none" stroke={AMBER} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" /></svg>
                <span>they did</span>
              </div>
              <div style={{ ...at(100, 160, 26, 26), borderRadius: 13, background: C.text }} />
              <div style={{ ...at(108, 194, 15, 15), borderRadius: 8, background: C.text }} />
            </div>
          );
        })}
        <div style={{ ...at(bx - 130, 996 - lift, 260, 325), transform: `rotate(${interpolate(f, [0, 0.5, 1], [-3, 7, -3])}deg)` }}>
          <div style={{ transform: 'scale(0.394)', transformOrigin: '0 0', width: 660, height: 824, background: PAPER, borderRadius: 20, boxShadow: '0 40px 80px rgba(0,0,0,0.6)', position: 'relative' }}>
            <div style={{ ...at(0, 50, 660), textAlign: 'center', fontFamily: MONO, fontSize: 104, fontWeight: 800, color: INK }}>BILL</div>
            {/* One dish per person, ticked by its owner; the last two lines are nobody's part. */}
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const y = 206 + i * 96 + (i > 3 ? 26 : 0);
              return (
                <React.Fragment key={i}>
                  <div style={{ ...at(170, y, [230, 180, 220, 200, 260, 240][i], 34), background: i > 3 ? '#475569' : '#94a3b8', borderRadius: 14 }} />
                  <div style={{ ...at(500, y, 100, 34), background: '#475569', borderRadius: 14 }} />
                  {i < 4 && <div style={at(30, y - 44)}><Tick k={s.tick[i]} size={124} /></div>}
                </React.Fragment>
              );
            })}
            <div style={{ ...at(50, 578, 560), borderTop: `8px dashed ${FAINT}` }} />
          </div>
        </div>
      </div>
    );
  }

  if (p.mode === 'bill') {
    const hit = s.on('twenty', starts[0] + 0.7, 0.4);
    const fixed = s.on('off', starts[0] + 2.6, 0.55);
    // Grows out of the little bill in front of the last friend, once the table has faded.
    const come = easeInOutCubic(Math.min(1, Math.max(0, (clock - 0.5) / 0.65)));
    body = (
      <>
        <Bg src="art/table.png" dim={0.6} />
        <div style={{ ...at(0, 0, 1080, 1920), transform: `translate(${interpolate(come, [0, 1], [388, 0])}px, ${interpolate(come, [0, 1], [386, 0])}px) scale(${interpolate(come, [0, 1], [0.394, 1.12])})`, transformOrigin: '540px 780px' }}>
          <Sheet x={210} y={360} w={660} h={824} rot={interpolate(come, [0, 1], [-3, -2])}><BillFace hit={hit} fixed={fixed} /></Sheet>
        </div>
      </>
    );
  }

  if (p.mode === 'paper') {
    const turn = s.on('paper', starts[0] + 0.6, 0.6);
    const isPaper = turn > 0.5;
    const settle = turn;
    const who: [string, string, number][] = [
      ['me', 'I’d', starts[1] + 0.3],
      ['my supervisor', 'sup', starts[1] + 1.8],
      ['outside reviewers', 'out', starts[1] + 3.2],
    ];
    const dull = s.m('plus', starts[2] + 1);
    body = (
      <>
        <Bg src="art/desk.png" dim={0.25} />
        <div style={{ ...at(0, 0, 1080, 1920), transform: `translateY(${interpolate(settle, [0, 1], [0, -90])}px) scale(${interpolate(settle, [0, 1], [1.12, 1])})`, transformOrigin: '540px 780px' }}>
        <Sheet x={210} y={360} w={660} h={824} rot={-2} sx={Math.max(0.02, Math.abs(1 - 2 * turn))}>
          {isPaper ? (
            <MathsPage lit={(i) => {
              const d = clock - (dull + i * 0.32);
              return d <= 0 ? 0 : Math.max(0.35, 1 - d * 0.7);
            }} />
          ) : (
            <BillFace hit={1} fixed={1} />
          )}
        </Sheet>
        </div>
        {/* The AI that found it: in on "AI", out before the people who had checked the paper. */}
        {cut('cast/checker', interpolate(s.on('ai', starts[0] + 0.1, 0.5) - s.on('leave', starts[1] - 0.45, 0.4), [0, 1], [-400, 20]), 740, 340, { transform: `rotate(${drift * 1.5}deg)` })}
        {who.map(([label, mark, d], i) => {
          const k = s.on(mark, d, 0.4);
          const w = [190, 350, 410][i];
          const x = [44, 252, 620][i];
          return (
            <div key={label} style={{ ...at(x, 1140, w, 170), opacity: k, transform: `translateY(${interpolate(k, [0, 1], [50, 0])}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ width: 100, height: 100, borderRadius: 50, background: C.text, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Tick k={k} size={66} /></div>
              <div style={{ marginTop: 12, fontSize: 42, fontWeight: 800, color: C.text, textShadow: '0 3px 12px #000', whiteSpace: 'nowrap' }}>{label}</div>
            </div>
          );
        })}
      </>
    );
  }

  if (p.mode === 'audit') {
    const go = s.m('line', starts[0] + 1.8);
    const end = Math.max(go + 3, s.m('n98', starts[1] + 1.4));
    const scan = Math.min(1, Math.max(0, (clock - go) / (end - go)));
    const y = interpolate(scan, [0, 1], [0, 640]);
    const n = Math.round(98 * scan);
    const come = s.on('ai', starts[0] + 0.5, 0.6);
    const move = s.on('move', 0.55, 0.6);
    body = (
      <>
        <Bg src="art/desk.png" dim={0.25} />
        <Sheet x={interpolate(move, [0, 1], [210, 350])} y={270} w={660} h={824} rot={interpolate(move, [0, 1], [-2, 0])}>
          <MathsPage bad={3} mark={(i) => Math.min(1, Math.max(0, (y - i * PITCH - 20) / 40))} />
          <div style={{ ...at(0, 150 + y, 660, 60), background: `linear-gradient(${alpha(TEAL_L, 0)}, ${alpha(TEAL_L, 0.45)})`, borderBottom: `5px solid ${TEAL_L}`, opacity: come * (scan >= 1 ? 0.35 : 1) }} />
        </Sheet>
        {cut('cast/checker', interpolate(come, [0, 1], [-360, 40]), 340 + y, 340, { transform: `rotate(${drift * 1.5}deg)` })}
        <Pill x={400} y={1135} w={620} k={s.on('end', starts[1], 0.4)} color={TEAL_L} size={76}><span style={{ fontVariantNumeric: 'tabular-nums' }}>{n}</span> corrections</Pill>
      </>
    );
  }

  if (p.mode === 'sign') {
    const eq = s.on('sign', starts[0] + 0.6, 0.5);
    const zero = s.on('zero', starts[0] + 3, 0.45);
    const fix = s.on('fix', starts[1] + 0.5, 0.6);
    const works = s.on('works', starts[1] + 1.6, 0.45);
    const idea = s.on('idea', starts[2] + 0.4, 0.45);
    const wrote = s.on('wrote', starts[2] + 2, 0.45);
    const big: React.CSSProperties = { fontFamily: SERIF, fontWeight: 700, color: INK };
    const pulse = 0.75 + 0.25 * Math.sin(clock * 5);
    body = (
      <>
        <Bg src="art/desk.png" dim={0.35} />
        <Sheet x={90} y={290} w={900} h={700} rot={-1.2}>
          <div style={{ ...at(0, 70, 900), ...big, fontSize: 210, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 34, opacity: 0.25 + 0.75 * eq }}>
            <span>2</span><span>=</span><span>1</span>
            <Sign plus={fix} size={150} color={fix > 0.5 ? TEAL : '#b45309'} glow={pulse * eq} glowColor={fix > 0.5 ? TEAL_L : AMBER} />
            <span>1</span>
          </div>
          <div style={{ ...at(100, 352, 700), borderTop: `6px solid ${alpha(FAINT, 0.6)}`, opacity: zero }} />
          <div style={{ ...at(0, 390, 900), ...big, fontSize: 230, textAlign: 'center', color: RED, opacity: zero * (1 - fix), transform: `scale(${interpolate(zero, [0, 1], [1.5, 1])})` }}>2 = 0</div>
          <div style={{ ...at(0, 390, 900), ...big, fontSize: 230, textAlign: 'center', color: TEAL, opacity: works }}>2 = 2</div>
        </Sheet>
        <Pill x={60} y={1050} w={960} k={idea} color={TEAL_L} size={54}>✓ the idea</Pill>
        <Pill x={60} y={1180} w={960} k={wrote} color="#fbbf24" size={54}>✗ how we wrote it down</Pill>
      </>
    );
  }

  if (p.mode === 'proof') {
    const say1 = s.on('wrong', starts[0] + 0.5, 0.4);
    const mach = s.on('second', starts[1] + 0.4, 0.5);
    const feed = easeInOutCubic(Math.min(1, Math.max(0, (clock - s.m('second', starts[1] + 0.4) - 0.45) / 0.95)));
    const rest = s.on('rest', starts[2] + 2.2, 0.4);
    const mid = 300 * (1 - mach); // the robot is alone in the middle until the second program arrives
    const steps = s.m('step', starts[1] + 2);
    const done = s.on('n46', starts[2] + 0.3, 0.45);
    body = (
      <>
        <Bg src="art/desk.png" dim={0.3} />
        {cut('cast/checker', 20 + mid, 690, 430, { transform: `rotate(${drift * 1.5}deg)` })}
        <Speech x={50 + mid} y={440} w={420} k={say1} tail={190}>This is wrong!{s.on('hint', starts[0] + 1.4, 0.3) > 0.5 ? ' …maybe' : ''}</Speech>
        <div style={{ ...at(560 + 560 * (1 - mach), 420, 460, 690), opacity: mach, borderRadius: 44, background: '#243044', border: '8px solid #0f172a', boxShadow: '0 26px 60px rgba(0,0,0,0.5)' }}>
          <div style={{ ...at(0, 26, 444), textAlign: 'center', color: C.text, fontSize: 50, fontWeight: 800 }}>Lean</div>
          <div style={{ ...at(0, 88, 444), textAlign: 'center', color: C.muted, fontSize: 34, fontWeight: 700 }}>checks every step</div>
          <div style={{ ...at(34, 150, 376, 430), borderRadius: 22, background: '#0b1220', overflow: 'hidden' }}>
            {[0, 1, 2, 3, 4].map((i) => {
              const k = Math.min(1, Math.max(0, (clock - (steps + i * 0.34)) / 0.3));
              return (
                <div key={i} style={{ ...at(24, 20 + i * 80, 330, 70), display: 'flex', alignItems: 'center', gap: 20, opacity: feed }}>
                  <Tick k={k} size={52} color={TEAL_L} />
                  <span style={{ width: [210, 160, 230, 180, 200][i], height: 16, borderRadius: 8, background: '#64748b' }} />
                </div>
              );
            })}
          </div>
          <div style={{ ...at(60, 606, 324, 26), borderRadius: 13, background: '#0b1220' }} />
        </div>
        <div style={{ ...at(interpolate(feed, [0, 1], [330, 640]) + mid, interpolate(feed, [0, 0.6, 1], [860, 700, 640]), 190, 236), transform: `rotate(${interpolate(feed, [0, 1], [-8, 6])}deg) scale(${interpolate(feed, [0.7, 1], [1, 0.3], clamp)})`, opacity: say1 * interpolate(feed, [0.85, 1], [1, 0], clamp) }}>
          <div style={{ transform: 'scale(0.288)', transformOrigin: '0 0', width: 660, height: 824, background: PAPER, borderRadius: 20, position: 'relative' }}><MathsPage /></div>
        </div>
        <Pill x={60} y={1150} w={960} k={done} color={TEAL_L} size={52}>46 of 98 checked by machine<br /><span style={{ opacity: rest }}>the rest on paper</span></Pill>
      </>
    );
  }

  if (p.mode === 'advice') {
    const ask = s.on('opinion', starts[1] + 0.8, 0.4);
    const strike = s.on('strike', starts[1] + 1.9, 0.35);
    const show = s.on('show', starts[2] + 0.3, 0.45);
    const found = s.on('breaks', starts[2] + 1.6, 0.4);
    const sway = interpolate(show, [0, 1], [0, 1]) * (1 - found);
    const mini = (x: number, y: number, rot: number, k: number, kids: React.ReactNode, key: string) => (
      <div key={key} style={{ ...at(x, y, 330, 412), opacity: k, transform: `rotate(${rot}deg) translateY(${interpolate(k, [0, 1], [60, 0])}px)` }}>
        <div style={{ transform: 'scale(0.5)', transformOrigin: '0 0', width: 660, height: 824, background: PAPER, borderRadius: 16, boxShadow: '0 40px 90px rgba(0,0,0,0.6)', position: 'relative', color: INK, overflow: 'hidden' }}>{kids}</div>
      </div>
    );
    const sheet = (title: string) => (
      <>
        <div style={{ ...at(0, 54, 660), textAlign: 'center', fontSize: 76, fontWeight: 800 }}>{title}</div>
        {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{ ...at(60, 196 + i * 86, [520, 440, 540, 390, 480][i], 26), borderRadius: 13, background: '#94a3b8' }} />)}
        <div style={{ ...at(70, 660, 520), display: 'flex', justifyContent: 'space-between' }}>{[0, 1, 2, 3].map((i) => <Tick key={i} k={1} size={110} />)}</div>
      </>
    );
    body = (
      <>
        <Bg src="art/desk.png" dim={0.3} />
        {mini(30, 590, -8, s.on('a', 0, 0.4), sheet('Budget'), 'a')}
        {mini(720, 590, 8, s.on('c', 0.25, 0.4), sheet('Contract'), 'c')}
        {mini(375, 560, 0, s.on('b', 0.12, 0.4), (
          <>
            {sheet('Report')}
          </>
        ), 'b')}
        <div style={{ ...at(388, 812, 306, 48), border: `7px solid ${RED}`, borderRadius: 14, background: alpha(RED, 0.18), opacity: found }} />
        {cut('cast/checker', interpolate(found, [0, 1], [352 + Math.sin(clock * 1.8) * 190 * sway, 154]), 700, 380, { opacity: s.on('d', starts[1] + 0.1, 0.4) })}
        <div style={{ ...at(395, 774, 124, 124), borderRadius: 62, background: PAPER, overflow: 'hidden', opacity: Math.max(0, found * 3 - 2) }}>
          <div style={{ ...at(0, 45, 124, 34), background: RED }} />
        </div>
        <Speech x={60} y={240} w={720} k={ask} tail={420} dim={strike} strike={strike}>What do you think of it?</Speech>
        <Speech x={240} y={390} w={780} k={show} tail={300}>Show me the exact line that's wrong.</Speech>
      </>
    );
  }

  if (p.mode === 'street') {
    const q = s.m('where', starts[1] + 1.2);
    body = (
      <>
        <Bg src="art/street.png" push={0.02 + clock * 0.004} />
        {[190, 540, 890].map((x, i) => {
          const k = Math.min(1, Math.max(0, (clock - (q + i * 0.22)) / 0.35));
          return (
            <div key={x} style={{ ...at(x - 80, 330 + Math.sin(clock * 2 + i) * 10, 160, 160), borderRadius: 80, background: alpha(C.bg0, 0.8), border: `6px solid ${AMBER}`, color: '#fbbf24', opacity: k, transform: `scale(${interpolate(k, [0, 1], [0.4, 1])})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 104, fontWeight: 900 }}>?</div>
          );
        })}
        {cut('cast/checker', 300, 830, 460, { transform: `rotate(${drift * 1.5}deg)` })}
        <div style={{ ...at(140, 960, 210, 262), transform: `rotate(${-10 + drift * 2}deg)` }}>
          <div style={{ transform: 'scale(0.318)', transformOrigin: '0 0', width: 660, height: 824, background: PAPER, borderRadius: 20, boxShadow: '0 30px 60px rgba(0,0,0,0.6)', position: 'relative', color: INK }}><BillFace hit={1} fixed={1} whole={s.on('good', starts[0] + 0.8, 0.4)} /></div>
        </div>
      </>
    );
  }

  return <div style={{ ...at(0, 0, 1080, 1920), fontFamily, overflow: 'hidden' }}>{body}</div>;
};
