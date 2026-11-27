import React from 'react';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { frameState, type RhymeProps } from './Rhyme.state.ts';
import { LandStage } from './land.tsx';
import { gradientText } from './Stage.tsx';
import { PaperTitle } from './TwoPapers.tsx';

export { frameState };
export type { RhymeProps };

const AMBER = '#f59e0b';
const TEAL = '#2dd4bf';
const MONO = "ui-monospace, 'JetBrains Mono', monospace";

const Paper: React.FC<{ left: number; on: number; lab: string; title: string; from: number }> = ({ left, on, lab, title, from }) => (
  <div
    style={{
      position: 'absolute',
      left,
      top: 10,
      width: 600,
      height: 170,
      boxSizing: 'border-box',
      padding: '22px 30px',
      borderRadius: 22,
      background: alpha(C.card, 0.96),
      border: `3px solid ${alpha(C.accentText, 0.55)}`,
      opacity: on,
      transform: `translateX(${(1 - on) * from}px)`,
    }}
  >
    <div style={{ fontSize: 30, fontWeight: 700, color: C.accentText }}>{lab}</div>
    <div style={{ marginTop: 8, fontSize: 36, fontWeight: 800, color: C.text, lineHeight: 1.15, fontFamily: 'Georgia, serif' }}><PaperTitle text={title} /></div>
  </div>
);

/** The general bound, the same for both papers on 3-SAT (the article's table, "any formula"). */
const Formula: React.FC<{ note: string; left: number; drop: number }> = ({ note, left, drop }) => (
  <div style={{ position: 'absolute', left, top: 250 - (1 - drop) * 90, width: 600, textAlign: 'center', opacity: drop }}>
    <div style={{ fontSize: 76, fontWeight: 800, color: C.text, whiteSpace: 'nowrap' }}>
      2<sup style={{ fontSize: '0.5em' }}>O(n · log log n / √log n)</sup>
    </div>
    <div style={{ fontSize: 28, fontWeight: 600, color: C.muted }}>{note}</div>
  </div>
);

const Disc: React.FC<{ x: number; y: number; l: string; c: string }> = ({ x, y, l, c }) => (
  <g>
    <circle cx={x} cy={y} r={34} fill={C.card} stroke={c} strokeWidth={5} />
    <text x={x} y={y + 12} textAnchor="middle" fontSize={34} fontWeight={800} fill={C.text} fontFamily={MONO}>
      {l}
    </text>
  </g>
);

/** Same wall, same minus sign: the two bounds, the two swaps, and the world where the bet held. */
export const Rhyme: React.FC<AnimProps & RhymeProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const es = p.lang === 'es';
  if (s.mode === 'bounds') {
    return (
      <LandStage vertical={p.vertical}>
        <Paper left={40} on={s.cards[0]} lab="OpenAI" title="The Exponential Time Hypothesis is False" from={-120} />
        <Paper left={960} on={s.cards[1]} lab="Anthropic" title="A 2ᵒ⁽ⁿ⁾ Time Algorithm for 3-SAT" from={120} />
        <Formula note={es ? '3-SAT, cualquier fórmula' : '3-SAT, any formula'} left={40} drop={s.drops[0]} />
        <Formula note={es ? '3-SAT, cualquier fórmula' : '3-SAT, any formula'} left={960} drop={s.drops[1]} />
        <div style={{ position: 'absolute', left: 650, width: 300, top: 258, textAlign: 'center', opacity: s.same }}>
          <div style={{ fontSize: 90, fontWeight: 900, lineHeight: 1, ...gradientText }}>=</div>
          <div style={{ fontSize: 30, fontWeight: 700, color: C.text }}>{es ? 'mismo tiempo' : 'same running time'}</div>
        </div>
        <svg width={1600} height={690} viewBox="0 0 1600 690" style={{ position: 'absolute', inset: 0 }}>
          <g opacity={s.edge}>
            <line x1={200} y1={520} x2={1400} y2={520} stroke={AMBER} strokeWidth={6} strokeDasharray="22 14" />
            {Array.from({ length: 16 }, (_, i) => (
              <line key={i} x1={220 + i * 75} y1={520} x2={250 + i * 75} y2={552} stroke={alpha(AMBER, 0.5)} strokeWidth={3} />
            ))}
          </g>
        </svg>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 572, textAlign: 'center', opacity: s.edge, fontSize: 34, fontWeight: 700, color: C.text }}>
          {es ? '¿casualidad, o el límite de esta familia de trucos?' : 'a coincidence, or where this family of tricks runs out?'}
        </div>
      </LandStage>
    );
  }
  if (s.mode === 'rhyme') {
    // Left: a swap of a and b; right: two directions, one stays (+1), one flips (−1).
    const ax = 160 + 260 * s.swap;
    const bx = 420 - 260 * s.swap;
    const lift = Math.sin(Math.PI * s.swap) * 50;
    const ang = 180 * s.flip;
    const ox = 1200;
    const oy = 330;
    return (
      <LandStage vertical={p.vertical}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 760, textAlign: 'center', fontSize: 36, fontWeight: 800, color: C.accentText, opacity: s.left }}>
          {es ? 'las notas de Anthropic' : "Anthropic's notes"}
        </div>
        <div style={{ position: 'absolute', left: 840, top: 0, width: 760, textAlign: 'center', fontSize: 36, fontWeight: 800, color: C.accentText, opacity: s.right }}>
          {es ? 'los intercambios de OpenAI' : "OpenAI's swaps"}
        </div>
        <svg width={1600} height={690} viewBox="0 0 1600 690" style={{ position: 'absolute', inset: 0 }}>
          <line x1={800} y1={30} x2={800} y2={640} stroke={alpha(C.muted, 0.3)} strokeWidth={3} opacity={Math.max(s.left, s.right)} />
          <g opacity={s.left}>
            <Disc x={ax} y={170 - lift} l="a" c={C.accentText} />
            <Disc x={bx} y={170 + lift} l="b" c={AMBER} />
          </g>
          <defs>
            <marker id="rh-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
              <path d="M0,0 L10,5 L0,10 z" fill="context-stroke" />
            </marker>
          </defs>
          <g opacity={s.right}>
            <circle cx={ox} cy={oy} r={8} fill={C.text} />
            <line x1={ox} y1={oy} x2={ox + 230} y2={oy - 110} stroke={TEAL} strokeWidth={8} markerEnd="url(#rh-arrow)" opacity={0.35 + 0.65 * Math.max(s.right * 0.4, s.stay)} />
            <g transform={`rotate(${ang} ${ox} ${oy})`}>
              <line x1={ox} y1={oy} x2={ox + 200} y2={oy + 130} stroke={AMBER} strokeWidth={8} markerEnd="url(#rh-arrow)" />
            </g>
          </g>
        </svg>
        <div style={{ position: 'absolute', left: 20, top: 290, width: 720, display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 18, fontSize: 40, fontWeight: 800, color: C.text, whiteSpace: 'nowrap' }}>
          <span style={{ opacity: s.eq[0] }}>{es ? 'intercambio' : 'swap'}</span>
          <span style={{ opacity: s.eq[0], color: C.muted }}>=</span>
          <span style={{ opacity: s.eq[1] }}>{es ? 'identidad' : 'identity'}</span>
          <span style={{ opacity: s.eq[2], color: AMBER, fontSize: 56 }}>−</span>
          <span style={{ opacity: s.eq[2], color: AMBER }}>{es ? 'corrección con signo' : 'signed correction'}</span>
        </div>
        <div style={{ position: 'absolute', left: 20, top: 380, width: 720, textAlign: 'center', fontSize: 34, fontWeight: 700, color: C.muted, fontFamily: MONO, opacity: s.code }}>
          SWAP = I <span style={{ color: AMBER }}>−</span> 2·singlet
        </div>
        <div style={{ position: 'absolute', left: ox + 150, top: oy - 210, fontSize: 40, fontWeight: 800, color: TEAL, opacity: s.stay, whiteSpace: 'nowrap' }}>
          +1 <span style={{ fontSize: 28, fontWeight: 600, color: C.text }}>{es ? 'se queda' : 'stays'}</span>
        </div>
        <div style={{ position: 'absolute', left: ox - 330, top: oy - 150 - 0 * s.flip, fontSize: 40, fontWeight: 800, color: AMBER, opacity: s.flip > 0.6 ? 1 : 0, whiteSpace: 'nowrap' }}>
          −1 <span style={{ fontSize: 28, fontWeight: 600, color: C.text }}>{es ? 'se da la vuelta' : 'flips'}</span>
        </div>
      </LandStage>
    );
  }
  // held: signed tokens cancel on the left; guest-list counts pile on a floor at 0 on the right.
  // Four pairs cancel; tokens 3 and 9 have no partner and stay: what is left is the count.
  const SIGNS = [1, -1, 1, 1, -1, 1, -1, 1, -1, 1];
  const PAIRS = [
    [0, 1],
    [2, 4],
    [5, 6],
    [7, 8],
    [3, 3],
    [9, 9],
  ];
  const tx = (i: number) => 80 + i * 68;
  const ty = 300;
  const pileN = 7;
  return (
    <LandStage vertical={p.vertical}>
      <div style={{ position: 'absolute', left: 0, top: 10, width: 760, textAlign: 'center', fontSize: 38, fontWeight: 800, color: C.accentText, opacity: s.signed }}>
        {es ? 'números con signo' : 'signed numbers'}
      </div>
      <div style={{ position: 'absolute', left: 840, top: 10, width: 760, textAlign: 'center', fontSize: 38, fontWeight: 800, color: C.accentText, opacity: s.counting }}>
        {es ? 'contar listas de invitados' : 'counting guest lists'}
      </div>
      <svg width={1600} height={690} viewBox="0 0 1600 690" style={{ position: 'absolute', inset: 0 }}>
        <line x1={800} y1={30} x2={800} y2={640} stroke={alpha(C.muted, 0.3)} strokeWidth={3} opacity={Math.max(s.signed, s.counting)} />
        <g opacity={s.signed}>
          {SIGNS.map((sg, i) => {
            const pair = PAIRS.find((pr) => pr.includes(i))!;
            const mid = (tx(pair[0]) + tx(pair[1])) / 2;
            const k = s.cancel;
            const x = tx(i) + (mid - tx(i)) * k;
            const stays = pair[0] === pair[1];
            const o = stays ? 1 : 1 - Math.max(0, (k - 0.7) / 0.3);
            const c = sg > 0 ? TEAL : AMBER;
            return (
              <g key={i} opacity={o}>
                <circle cx={x} cy={ty} r={32} fill={C.card} stroke={c} strokeWidth={5} />
                <text x={x} y={ty + 14} textAnchor="middle" fontSize={40} fontWeight={900} fill={c}>
                  {sg > 0 ? '+' : '−'}
                </text>
              </g>
            );
          })}
        </g>
        <g opacity={s.counting}>
          <rect x={900} y={560} width={560} height={22} rx={6} fill={C.accentText} />
          {Array.from({ length: pileN }, (_, i) => {
            const k = Math.min(1, Math.max(0, s.pile * pileN - i));
            const x = 960 + (i % 4) * 120 + (i >= 4 ? 60 : 0);
            const y = 520 - (i >= 4 ? 72 : 0) - (1 - k) * 120;
            return (
              <g key={i} opacity={k}>
                <circle cx={x} cy={y} r={32} fill={C.card} stroke={TEAL} strokeWidth={5} />
                <text x={x} y={y + 14} textAnchor="middle" fontSize={40} fontWeight={900} fill={TEAL}>
                  +
                </text>
              </g>
            );
          })}
        </g>
      </svg>
      <div style={{ position: 'absolute', left: 40, top: 400, width: 680, textAlign: 'center', fontSize: 32, fontWeight: 700, color: C.text, opacity: s.cancel > 0.95 ? 1 : 0 }}>
        {es ? 'los signos se cancelan' : 'the signs cancel'}
      </div>
      <div style={{ position: 'absolute', left: 900, top: 596, width: 560, textAlign: 'center', fontSize: 28, fontWeight: 600, color: C.muted, opacity: s.counting }}>
        {es ? '0: ninguna cuenta baja de aquí' : '0: no count goes below this'}
      </div>
      <div
        style={{
          position: 'absolute',
          left: 900,
          top: 130,
          width: 560,
          textAlign: 'center',
          fontSize: 66,
          fontWeight: 900,
          opacity: s.held,
          transform: `scale(${1.25 - 0.25 * s.held}) rotate(-4deg)`,
          ...gradientText,
        }}
      >
        {es ? 'la apuesta aguantó' : 'the bet held'}
      </div>
    </LandStage>
  );
};
