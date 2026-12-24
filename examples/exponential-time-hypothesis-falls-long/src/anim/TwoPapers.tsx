import React from 'react';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { CHIPS, frameState, type TwoPapersProps } from './TwoPapers.state.ts';
import { LandStage } from './land.tsx';
import { gradientText } from './Stage.tsx';

/** "2^o(n)" set as a real superscript, and "3-SAT" kept on one line. */
export const PaperTitle: React.FC<{ text: string }> = ({ text }) => {
  const [a, b] = text.split('2ᵒ⁽ⁿ⁾');
  const nb = (s: string) => s.replace('3-SAT', '3\u2011SAT');
  if (b === undefined) return <>{nb(text)}</>;
  return (
    <>
      {nb(a)}2<sup style={{ fontSize: '0.6em', verticalAlign: '0.7em', lineHeight: 0 }}>o(n)</sup>{nb(b)}
    </>
  );
};


export { frameState };
export type { TwoPapersProps };

const PAPERS = [
  {
    lab: 'OpenAI',
    title: 'The Exponential Time Hypothesis is False',
    meta: ['manuscript dated 17 October', '67 pages · proof in Lean'],
    door: { en: 'deform, then read back', es: 'deformar y leer de vuelta' },
  },
  {
    lab: 'Anthropic · credited to “Claude”',
    title: 'A 2ᵒ⁽ⁿ⁾ Time Algorithm for 3-SAT',
    meta: ['found 16 October · 14M tokens, “no human input”', '49 pages · proof in Lean'],
    door: { en: 'a grid + an 1818 identity', es: 'una cuadrícula + una identidad de 1818' },
  },
];

const Card: React.FC<{ i: number; appear: number; door: number; es: boolean }> = ({ i, appear, door, es }) => {
  const pp = PAPERS[i];
  return (
    <div
      style={{
        position: 'absolute',
        top: 40,
        left: i === 0 ? 0 : 920,
        width: 680,
        height: 470,
        boxSizing: 'border-box',
        padding: '38px 44px',
        borderRadius: 28,
        background: alpha(C.card, 0.96),
        border: `3px solid ${alpha(C.accentText, 0.55)}`,
        opacity: appear,
        transform: `translateY(${(1 - appear) * 50}px) rotate(${(i === 0 ? -1.5 : 1.5) * appear}deg)`,
        display: 'flex',
        flexDirection: 'column',
        gap: 22,
      }}
    >
      <div style={{ fontSize: 32, fontWeight: 700, color: C.accentText }}>{pp.lab}</div>
      <div style={{ fontSize: 56, fontWeight: 800, color: C.text, lineHeight: 1.15, fontFamily: 'Georgia, serif' }}><PaperTitle text={pp.title} /></div>
      <div style={{ marginTop: 'auto', fontSize: 30, color: C.muted, lineHeight: 1.45 }}>
        {pp.meta.map((m) => (
          <div key={m}>{m}</div>
        ))}
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: -110,
          textAlign: 'center',
          fontSize: 44,
          fontWeight: 800,
          opacity: door,
          ...gradientText,
        }}
      >
        {es ? pp.door.es : pp.door.en}
      </div>
    </div>
  );
};

/** The two papers of 26 October, the minus sign between them, and the route of the video. */
export const TwoPapers: React.FC<AnimProps & TwoPapersProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const es = p.lang === 'es';
  return (
    <LandStage vertical={p.vertical}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: -46, textAlign: 'center', fontSize: 34, fontWeight: 700, color: C.muted, opacity: s.cards[0] }}>
        {es ? '26 de octubre, con horas de diferencia' : '26 October, hours apart'}
      </div>
      <Card i={0} appear={s.cards[0]} door={s.doors} es={es} />
      <Card i={1} appear={s.cards[1]} door={s.doors} es={es} />
      <div style={{ position: 'absolute', left: 680, width: 240, top: 150, textAlign: 'center', fontSize: 260, lineHeight: 1, fontWeight: 900, opacity: s.minus, transform: `scale(${1.4 - 0.4 * s.minus})`, ...gradientText }}>
        −
      </div>
      <div style={{ position: 'absolute', left: 690, width: 220, top: 430, textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.text, opacity: s.tag }}>1818</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 580, display: 'flex', justifyContent: 'center', gap: 16 }}>
        {CHIPS.map((c, i) => (
          <div
            key={i}
            style={{
              opacity: s.chips[i],
              transform: `translateY(${(1 - s.chips[i]) * 20}px)`,
              padding: '12px 24px',
              whiteSpace: 'nowrap',
              borderRadius: 40,
              border: `3px solid ${i === CHIPS.length - 1 ? C.accent2 : alpha(C.accentText, 0.7)}`,
              background: alpha(C.bg0, 0.8),
              fontSize: 34,
              fontWeight: 700,
              color: i === CHIPS.length - 1 ? C.accent2 : C.text,
            }}
          >
            {i + 1} · {es ? c.es : c.en}
            {i === CHIPS.length - 1 ? ' …' : ''}
          </div>
        ))}
      </div>
    </LandStage>
  );
};
