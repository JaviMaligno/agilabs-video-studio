import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import type { AnimProps } from './types.ts';
import { KINDS, LEAD, LEVEL, frameState, type StepsProps } from './Steps.state.ts';

const COL = ['#fbbf24', '#2dd4bf', '#38bdf8'];
const SIGN = ['PAY TO USE', 'DOWNLOAD', 'ON A LAPTOP'];
const NAME = ['', 'Kimi K3', 'Muse Glimmer 1.5'];
const BOTTOM = 1352;
const mix = (a: number, b: number, p: number) => a + (b - a) * p;

const Art: React.FC<{ src: string; x: number; y: number; w: number; o?: number; r?: number; z?: number }> = ({ src, x, y, w, o = 1, r = 0, z = 3 }) =>
  o <= 0.001 ? null : (
    <Img
      src={staticFile(`cast/${src}.png`)}
      style={{ position: 'absolute', left: x - w / 2, top: y - w, width: w, height: w, objectFit: 'contain', objectPosition: 'bottom', opacity: o, transform: `rotate(${r}deg)`, transformOrigin: 'bottom center', zIndex: z }}
    />
  );

const Chip: React.FC<{ x: number; y: number; o: number; color?: string; size?: number; w?: number; children: React.ReactNode; r?: number; solid?: boolean }> = ({ x, y, o, color = C.text, size = 38, w, children, r = 0, solid }) =>
  o <= 0.001 ? null : (
    <div
      style={{ position: 'absolute', left: x, top: y, width: w, transform: `translate(-50%, 0) scale(${0.85 + 0.15 * o}) rotate(${r}deg)`, opacity: o, zIndex: 8, padding: '12px 22px', borderRadius: 18, background: solid ? color : C.card, color: solid ? C.bg0 : color, border: `3px solid ${color}`, fontSize: size, fontWeight: 800, lineHeight: 1.12, textAlign: 'center', whiteSpace: w ? 'normal' : 'nowrap', boxShadow: '0 12px 30px rgba(0,0,0,.45)' }}
    >
      {children}
    </div>
  );

/** The reel's one picture; `mode` says which part of the story plays (Steps.state.ts). */
export const Steps: React.FC<AnimProps & StepsProps & { clock?: number }> = ({ mode, m, t, beats, dur, clock = t }) => {
  const s = frameState({ mode, m }, t, beats, dur);
  const px = mix(mix(16, 14, s.low), 16, s.lay);
  const base = mix(mix(1010, 1130, s.low), 1190, s.lay);
  const yOf = (score: number) => base - (score - 138.09) * px;
  const xs = [mix(216, 365, s.lay), mix(540, 598, s.lay), mix(864, 831, s.lay)];
  const colW = mix(mix(320, 300, s.low), 224, s.lay) * 0.98;
  const w = mix(mix(mix(320, 300, s.low), 224, s.lay), 200, s.avg); // smaller robots leave the lead in sight
  const shelfX = 148;
  const lineY = yOf(LEVEL);
  // yearly averages: the laptop stays put and the others stand above it by their average distance
  const PT = 30, lapTop = 1100;
  const lead = (y: 0 | 1) => [LEAD.open[y] * PT, LEAD.laptop[y] * PT] as const;
  const gap = [0, 1].map((i) => mix(lead(0)[i] as number, lead(1)[i] as number, s.grow)) as [number, number];
  const avgTops = [lapTop - gap[1], lapTop - gap[1] + gap[0], lapTop];
  const tops = s.scores.map((v, i) => mix(yOf(v), avgTops[i] as number, s.avg));
  const bob = (i: number) => Math.sin(clock * 2.6 + i * 1.7) * 5;
  const paid = { x: xs[0] as number, y: tops[0] as number };
  const lap = { x: xs[2] as number, y: tops[2] as number };
  // receipts: out to the paid AI (first half), back in piles (second half)
  const out = Math.min(1, s.trip * 2), back = Math.max(0, s.trip * 2 - 1);
  const rx = s.trip < 0.5 ? mix(shelfX, paid.x, out) : mix(paid.x, shelfX, back);
  const ry = s.trip < 0.5 ? mix(lineY, paid.y - 30, out) : mix(paid.y - 30, lineY, back);
  const gone = s.hand; // once the receipts leave the shelf, only the level stays
  const world = 1 - s.veil;
  // a name only while that model is the best of its kind (Kimi K3 until K3.1 Pro, 23 Oct 2026)
  const named = [false, s.reached[0] === 1 && s.day < 306 && mode === 'race', s.reached[1] === 1 && (mode === 'race' || mode === 'moral')];
  // the second, untidy heap: from the shelf to the laptop, then (if it doesn't work) up to the paid AI
  const hx = s.back > 0 ? mix(lap.x, paid.x, s.back) : mix(shelfX, lap.x, s.hand);
  const hy = s.back > 0 ? mix(lap.y + 6, paid.y - 20, s.back) : mix(lineY - 10, lap.y + 6, s.hand) - Math.sin(s.hand * Math.PI) * 170;
  const heap2 = mode === 'catch' ? Math.min(1, s.hand * 4) : mode === 'result' ? 1 : 0;
  return (
    <div style={{ position: 'absolute', inset: 0, fontFamily, color: C.text, isolation: 'isolate' }}>
      <div style={{ position: 'absolute', inset: 0, opacity: world }}>
        {KINDS.map((k, i) => {
          const x = xs[i] as number, y = tops[i] as number, c = COL[i] as string, lit = s.lit[i] as number;
          const pw = colW;
          return (
            <div key={k} style={{ filter: lit < 1 ? `brightness(${lit})` : undefined }}>
              <div style={{ position: 'absolute', left: x - pw / 2, top: y, width: pw, height: BOTTOM - y, borderRadius: '16px 16px 0 0', background: `linear-gradient(180deg, ${alpha(c, 0.42)}, ${alpha(c, 0.1)}), ${C.bg0}`, border: `3px solid ${c}`, borderBottom: 'none', boxShadow: `inset 0 14px 0 ${alpha(c, 0.75)}`, zIndex: 2 }} />
              <div style={{ position: 'absolute', left: x, top: y + 26, transform: 'translateX(-50%)', padding: '6px 10px', borderRadius: 12, background: alpha(C.bg0, 0.88), textAlign: 'center', whiteSpace: 'nowrap', fontSize: mix(38, 27, s.lay), lineHeight: 1.15, fontWeight: 800, zIndex: 4 }}>
                {SIGN[i]}
                {named[i] && <div style={{ fontSize: 23, fontWeight: 600, color: c }}>{NAME[i]}</div>}
                {i === 1 && !named[i] && <div style={{ fontSize: mix(32, 23, s.lay), height: mix(38, 27, s.lay) * s.server, overflow: 'hidden', fontWeight: 600, color: c, opacity: s.server }}>needs a server</div>}
              </div>
              <Art src={k} x={x} y={y + 10 + bob(i)} w={w * (i === 0 ? 1.1 : 1)} />
            </div>
          );
        })}
        {/* the paid AI's average lead over the other two: 2025, and what 2026 added */}
        {s.avg > 0 &&
          [1, 2].map((i) => {
            const x = xs[i] as number, was = lead(0)[i - 1] as number, now = gap[i - 1] as number, top = tops[0] as number, y = tops[i] as number;
            const extra = Math.max(0, now - was);
            return (
              <div key={i} style={{ opacity: s.avg }}>
                <div style={{ position: 'absolute', left: x - colW / 2, width: colW, top: top + extra, height: Math.max(0, y - top - extra), background: `linear-gradient(${alpha(COL[0] as string, 0.16)}, ${alpha(COL[0] as string, 0.16)}), ${C.bg0}`, borderTop: `4px dashed ${COL[0]}`, zIndex: 1 }} />
                <div style={{ position: 'absolute', left: x - colW / 2, width: colW, top, height: extra, background: '#dba520', color: C.bg0, textAlign: 'center', lineHeight: 1.05, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', fontSize: 37, fontWeight: 800, zIndex: 1 }}>
                  <span style={{ opacity: Math.max(0, s.grow * 6 - 5) }}>paid AI's<br />lead grew</span>
                </div>
              </div>
            );
          })}
        {/* coins into the paid AI's booth, from the first frame */}
        {s.coins > 0 &&
          [0, 1, 2].map((i) => {
            const q = (clock * 0.9 + i / 3 + 0.2) % 1;
            return <div key={i} style={{ position: 'absolute', left: paid.x + 190 * (1 - q) - 25, top: mix(paid.y - w * 1.02, paid.y - w * 0.13 - 25, q * q), width: 50, height: 50, transform: `scaleY(${q > 0.88 ? Math.max(0, (1 - q) / 0.12) : 1})`, borderRadius: 25, opacity: s.coins, background: '#fcd34d', border: '4px solid #92600a', color: '#92600a', fontWeight: 800, fontSize: 30, lineHeight: '42px', textAlign: 'center', zIndex: 6 }}>$</div>;
          })}

        {/* the level the job needed, and the shelf that holds it */}
        <div style={{ position: 'absolute', left: 62, top: lineY, width: 878, borderTop: `5px dashed ${C.text}`, opacity: 0.9 * s.lineOpacity, zIndex: 2 }} />
        <div style={{ position: 'absolute', left: 52, top: lineY - 2, width: 192, height: 20, borderRadius: 8, background: '#a16207', border: '3px solid #3f2a06', opacity: s.shelfOpacity, zIndex: 5, boxShadow: s.still > 0 ? `0 0 ${40 * s.still}px ${C.text}` : 'none' }} />
        <Art src={s.trip < 0.5 ? 'heap' : 'piles'} x={rx} y={ry + 8 - (1 - s.drop) * 420} w={mix(200, 130, Math.sin(s.trip * Math.PI))} o={mode === 'result' || mode === 'more' || mode === 'ask' ? 0 : Math.min(1, s.drop * 3) * (1 - Math.min(1, s.hand * 5))} z={6} />
        <div style={{ position: 'absolute', left: 48, width: 200, top: lineY + 32, textAlign: 'center', fontSize: 28, fontWeight: 800, lineHeight: 1.15, opacity: s.shelfOpacity, zIndex: 5 }}>
          <span style={{ opacity: 1 - gone }}>your receipts</span>
          <div style={{ fontSize: 23, fontWeight: 600, color: COL[0], opacity: s.lineOpacity, marginTop: 8 }}>GPT-5.2's level, Dec 2025</div>
        </div>

        <Chip x={540} y={246} o={s.dateOpacity} size={44}>{s.date}</Chip>

        {s.up > 0 && <div style={{ position: 'absolute', left: paid.x + 118, top: paid.y - 190 - 18 * Math.sin(t * 6), fontSize: 110, fontWeight: 800, color: COL[0], opacity: s.up, zIndex: 8, lineHeight: 1 }}>↑</div>}
        <Chip x={shelfX} y={lineY - 300} o={s.still} size={32} w={190}>same as before</Chip>

        <Chip x={shelfX + 4} y={lineY - 290} o={s.tag * (1 - s.hand)} color={s.flip > 0.5 ? COL[2] : COL[0]} size={s.flip > 0.5 ? 60 : 24} solid r={-4}>
          <span style={{ display: 'inline-block', transform: `scaleX(${Math.abs(Math.cos(s.flip * Math.PI))})` }}>{s.flip > 0.5 ? '?' : 'PAY TO USE'}</span>
        </Chip>

        <Chip x={lap.x + 26} y={lap.y - 330 - (1 - s.price) * 120} o={s.price} color="#fcd34d" size={36} solid r={5}>
          {s.strike > 0 ? 'BUY ONE' : 'HIGH-END'}
          <div style={{ position: 'absolute', left: -14, top: '46%', height: 10, width: `calc(${s.strike * 100}% + ${28 * s.strike}px)`, borderRadius: 5, background: '#ef4444', transform: 'rotate(-7deg)', opacity: s.strike }} />
        </Chip>
        <Chip x={745} y={400} o={s.card} size={48} w={380} color={COL[2]}>Try it on YOUR job</Chip>
        <Chip x={lap.x + 22} y={lap.y - 306} o={s.keep * (1 - s.back)} size={31} color={COL[2]} solid>yours to keep</Chip>
        <Art src="heap" x={hx} y={hy} w={104} o={heap2} z={7} />

        {/* more jobs settle next to the laptop */}
        {(mode === 'more' || mode === 'ask') &&
          (['heap', 'emails', 'travel'] as const).map((k, i) => {
            const q = s.moved[i] as number;
            const x0 = paid.x + (i === 0 ? 0 : i === 1 ? -72 : 72), x1 = lap.x + (i - 1) * 74;
            const grow = i === 0 ? 1 : s.enter;
            return <Art key={k} src={k} x={mix(x0, x1, q)} y={mix(paid.y - (i === 0 ? 20 : 2), lap.y + 8, q) - Math.sin(q * Math.PI) * 110} w={mix(i === 0 ? 104 : 88 * grow, 84, q)} o={grow} z={7} />;
          })}
      </div>

      {s.ask > 0 &&
        (['heap', 'emails', 'travel'] as const).map((k, i) => {
          const q = Math.max(0, Math.min(1, s.ask * 1.6 - i * 0.3));
          const x = 216 + i * 324;
          return (
            <div key={k} style={{ opacity: q }}>
              <div style={{ position: 'absolute', left: x - 146, top: 560 + (1 - q) * 60, width: 292, height: 460, borderRadius: 28, background: C.card, border: `3px solid ${COL[i]}`, zIndex: 9 }} />
              <Art src={k} x={x} y={870 + (1 - q) * 60 + bob(i)} w={230} z={10} />
              <div style={{ position: 'absolute', left: x - 146, width: 292, top: 572 + (1 - q) * 60, textAlign: 'center', fontSize: 76, fontWeight: 800, color: COL[i], zIndex: 11, lineHeight: 1 }}>?</div>
              <div style={{ position: 'absolute', left: x - 146, width: 292, top: 920 + (1 - q) * 60, textAlign: 'center', fontSize: 40, fontWeight: 700, zIndex: 11 }}>{['receipts', 'emails', 'travel plans'][i]}</div>
            </div>
          );
        })}
    </div>
  );
};
