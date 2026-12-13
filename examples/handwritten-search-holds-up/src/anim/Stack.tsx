import React from 'react';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { Canvas } from './Canvas.tsx';
import { COLS, N, PERM, PERM2, ROWS, frameState, topicOf, type StackProps } from './Stack.state.ts';

export { frameState };
export type { StackProps };

const TOPIC = ['#2dd4bf', '#f59e0b', C.accent, '#f472b6', '#38bdf8', C.accent2, '#a3e635'];
const GOLD = '#fbbf24';
const lab = (l: { en: string; es: string } | string, lang: 'en' | 'es') => (typeof l === 'string' ? l : l[lang]);

/** Vertical layout (1080x1920). Landscape reuses it through Canvas design="vertical". */
const G = { x0: 117, y0: 300, w: 112, h: 100, gx: 14, gy: 20 };
const slotXY = (slot: number) => ({ x: G.x0 + (slot % COLS) * (G.w + G.gx), y: G.y0 + Math.floor(slot / COLS) * (G.h + G.gy) });

const Card: React.FC<{ x: number; y: number; band: string; bandA: number; glow: number; gold?: boolean; lift: number }> = ({ x, y, band, bandA, glow, lift }) => (
  <g transform={`translate(${x} ${y - lift * 14})`}>
    {glow > 0 && <rect x={-6} y={-6} width={G.w + 12} height={G.h + 12} rx={14} fill="none" stroke={GOLD} strokeWidth={4} opacity={glow} />}
    <rect width={G.w} height={G.h} rx={10} fill={C.card} stroke={alpha('#ffffff', 0.12)} />
    <rect width={12} height={G.h} rx={6} fill={band} opacity={0.25 + 0.75 * bandA} />
    {[22, 44, 66].map((ly, k) => (
      <rect key={k} x={22} y={ly} width={k === 0 ? 70 : k === 1 ? 78 : 52} height={6} rx={3} fill={alpha('#ffffff', 0.22)} />
    ))}
  </g>
);

export const Stack: React.FC<AnimProps & StackProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const pick = p.pick?.index ?? -1;
  const pickTopic = pick >= 0 ? topicOf(pick) : -1;
  // Cursor: wanders between two neighbours (hook) or travels to the picked card.
  const home = { x: 980, y: 1000 };
  const wa = slotXY(15);
  const wb = slotXY(16);
  let cur: { x: number; y: number } | null = null;
  if (p.wander) cur = { x: wa.x + (wb.x - wa.x) * s.wander + G.w * 0.6, y: wa.y + G.h * 0.6 };
  else if (pick >= 0 && s.cursor > 0) {
    const target = slotXY(pick);
    cur = { x: home.x + (target.x + G.w * 0.6 - home.x) * s.cursor, y: home.y + (target.y + G.h * 0.6 - home.y) * s.cursor };
  }
  const barY = 1085;
  const bx0 = 140;
  const bw = 800;
  const bar = p.bar;
  const toX = (v: number) => bx0 + (bar ? Math.max(0, Math.min(1, v / bar.max)) : 0) * bw;
  return (
    <Canvas vertical={p.vertical} design="vertical">
      {Array.from({ length: N }, (_, i) => {
        const a = slotXY(i);
        const b = slotXY((p.altShuffle ? PERM2 : PERM)[i]);
        const k = s.shuffle;
        const arc = Math.sin(Math.PI * k) * 60 * (i % 2 ? 1 : -1);
        const x = a.x + (b.x - a.x) * k + arc * 0.3;
        const y = a.y + (b.y - a.y) * k + arc;
        const same = pickTopic >= 0 && topicOf(i) === pickTopic && s.shuffle < 0.5;
        const glow = i === pick ? s.pick : same ? s.lift : 0;
        const wanderGlow = p.wander && (i === 15 || i === 16) ? 0.35 + 0.4 * (i === 15 ? 1 - s.wander : s.wander) : 0;
        return (
          <Card
            key={i}
            x={x}
            y={y}
            band={TOPIC[topicOf(i) % TOPIC.length]}
            bandA={s.bands}
            glow={Math.max(glow, wanderGlow)}
            lift={same || i === pick ? s.lift : 0}
          />
        );
      })}
      {cur && (
        <g transform={`translate(${cur.x} ${cur.y})`}>
          <path d="M0 0 L0 42 L11 31 L19 50 L27 46 L19 28 L34 28 Z" fill={C.text} stroke={C.bg0} strokeWidth={3} />
        </g>
      )}
      {p.badge && (
        <g transform="translate(540 1080)">
          <rect x={-150} y={-80} width={300} height={160} rx={24} fill={C.bg1} />
          <rect x={-150} y={-80} width={300} height={160} rx={24} fill={alpha(GOLD, 0.14)} stroke={GOLD} strokeWidth={4} />
          <text textAnchor="middle" y={30} fontSize={96} fontWeight={800} fill={GOLD}>
            {p.badge}
          </text>
        </g>
      )}
      {bar && (
        <g opacity={s.barIn}>
          <text x={bx0} y={barY - 26} fontSize={32} fontWeight={600} fill={C.muted}>
            {lab(bar.label, p.lang)}
          </text>
          <rect x={bx0} y={barY} width={bw} height={56} rx={28} fill={alpha('#ffffff', 0.08)} />
          <rect x={bx0} y={barY} width={Math.max(0, toX(s.barValue) - bx0)} height={56} rx={28} fill={s.then > 0.5 ? C.muted : GOLD} />
          <text x={bx0 + 24} y={barY + 40} textAnchor="start" fontSize={36} fontWeight={800} fill={C.bg0} opacity={s.barGrow > 0.05 ? 1 : 0}>
            {s.barValue.toFixed(1)}
          </text>
          <line x1={toX(bar.ref)} y1={barY - 18} x2={toX(bar.ref)} y2={barY + 70} stroke={C.text} strokeWidth={4} strokeDasharray="10 8" />
          <text x={toX(bar.ref) - 14} y={barY + 100} textAnchor="end" fontSize={30} fill={C.text}>
            {lab(bar.refLabel, p.lang)}
          </text>
          {bar.note && (
            <g opacity={s.note}>
              <rect x={bx0} y={barY + 118} width={bw} height={70} rx={16} fill={alpha('#2dd4bf', 0.14)} stroke="#2dd4bf" strokeWidth={3} />
              <text x={540} y={barY + 164} textAnchor="middle" fontSize={34} fontWeight={600} fill="#5eead4">
                {lab(bar.note.text, p.lang)}
              </text>
            </g>
          )}
        </g>
      )}
      {p.tag && (
        <g opacity={s.tag}>
          <rect x={140} y={1030} width={800} height={90} rx={18} fill={alpha(C.accent, 0.16)} stroke={C.accentText} strokeWidth={3} />
          <text x={540} y={1088} textAnchor="middle" fontSize={36} fontWeight={600} fill={C.text}>
            {lab(p.tag.text, p.lang)}
          </text>
        </g>
      )}
      {ROWS > 0 && null}
    </Canvas>
  );
};
