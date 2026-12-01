import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { BROKEN, IE, LISTS, PIECES, frameState, type SubtractionProps } from './Subtraction.state.ts';
import { LandStage } from './land.tsx';
import { gradientText } from './Stage.tsx';
import { GREEN, RED } from './DinnerParty.tsx';

export { frameState };
export type { SubtractionProps };

const Face: React.FC<{ name: string; yes: boolean; es: boolean }> = ({ name, yes, es }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
    <div style={{ width: 96, height: 96, borderRadius: 48, overflow: 'hidden', border: `4px solid ${C.accentText}`, background: C.card, opacity: yes ? 1 : 0.4 }}>
      <Img src={staticFile(`friends/friend-${name.toLowerCase()}.png`)} style={{ width: '112%', height: '112%', objectFit: 'cover', objectPosition: 'center 20%' }} />
    </div>
    <div style={{ fontSize: 28, fontWeight: 800, color: yes ? GREEN : RED }}>{yes ? (es ? 'viene' : 'comes') : es ? 'en casa' : 'home'}</div>
  </div>
);

/** Four lists of Ana and Bea, one crossed out: the minus sign of counting. */
export const Subtraction: React.FC<AnimProps & SubtractionProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const es = p.lang === 'es';
  if (s.mode === 'expand') {
    const W = 118;
    const x0 = (1600 - PIECES.length * W) / 2;
    const TW = 196;
    const tx0 = (1600 - (IE.length + 1) * (TW + 16) + 16) / 2;
    const before = 1 - s.rewrite;
    const circ = ['', '①', '②', '③'];
    return (
      <LandStage vertical={p.vertical}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 50, textAlign: 'center', fontSize: 46, fontWeight: 700, color: C.text, opacity: before * s.head }}>
          {es ? 'la cuenta = ' : 'the count = '}
          <span style={{ color: C.muted }}>{es ? 'unas piezas se suman, otras se restan' : 'some pieces added, some subtracted'}</span>
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 112, textAlign: 'center', fontSize: 32, fontWeight: 700, color: C.accentText, opacity: before * s.name }}>
          {es ? '(el principio de inclusión–exclusión)' : '(the inclusion–exclusion principle)'}
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 50, textAlign: 'center', fontSize: 46, fontWeight: 700, color: C.text, opacity: s.rewrite }}>
          {es ? 'reescrita: ' : 'rewritten: '}
          <span style={{ color: C.muted }}>{es ? 'piezas que por sí solas no cuentan listas' : "pieces that don't count lists on their own"}</span>
        </div>
        {/* Inclusion–exclusion: every piece a count of lists, with a sign in front. */}
        {[...IE, null].map((pc, i) => {
          const color = pc === null ? C.muted : pc.sign > 0 ? C.accentText : '#fbbf24';
          return (
            <div
              key={`ie${i}`}
              style={{
                position: 'absolute',
                left: tx0 + i * (TW + 16),
                top: 190,
                width: TW,
                height: 150,
                boxSizing: 'border-box',
                borderRadius: 22,
                border: `4px solid ${pc === null ? 'transparent' : color}`,
                background: pc === null ? 'transparent' : alpha(C.card, 0.95),
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 4,
                opacity: s.ie[i] * before,
                transform: `translateY(${(1 - s.ie[i]) * 24}px)`,
              }}
            >
              {pc === null ? (
                <div style={{ fontSize: 64, fontWeight: 900, color }}>…</div>
              ) : (
                <>
                  <div style={{ fontSize: 50, fontWeight: 900, color, lineHeight: 1 }}>{i === 0 ? '' : pc.sign > 0 ? '+' : '−'}</div>
                  <div style={{ fontSize: 27, fontWeight: 700, color: C.text, textAlign: 'center', lineHeight: 1.15 }}>
                    {pc.breaks.length === 0 ? (es ? 'todas las listas' : 'all the lists') : `${es ? 'rompen' : 'break'} ${pc.breaks.map((k) => circ[k]).join('')}`}
                  </div>
                </>
              )}
              {pc !== null ? (
                <div style={{ position: 'absolute', top: 160, fontSize: 30, fontWeight: 800, color: '#34d399', opacity: s.easy }}>✓ {es ? 'fácil' : 'easy'}</div>
              ) : null}
            </div>
          );
        })}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 440, textAlign: 'center', fontSize: 48, fontWeight: 800, color: '#fbbf24', opacity: s.many * before }}>
          {es ? 'pero hay demasiadas piezas' : 'but far too many pieces'}
        </div>
        {/* The rewritten sum: signed pieces, the pairs tying far corners cancel. */}
        {PIECES.map((pc, i) => {
          const meet = pc.partner >= 0 ? (x0 + (i + pc.partner) * W / 2) : x0 + i * W;
          const x = x0 + i * W + (meet - (x0 + i * W)) * s.cancel;
          const fade = pc.partner >= 0 ? 1 - Math.max(0, s.cancel - 0.7) / 0.3 : 1;
          const color = pc.sign > 0 ? C.accentText : '#fbbf24';
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: x,
                top: 230 + (pc.partner >= 0 ? -30 * Math.sin(Math.PI * s.cancel) : 0),
                width: 100,
                height: 100,
                borderRadius: 22,
                border: `4px solid ${color}`,
                background: alpha(C.card, 0.95),
                color,
                fontSize: 64,
                fontWeight: 900,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                opacity: s.pieces[i] * Math.max(0, fade),
                transform: `scale(${0.6 + 0.4 * s.pieces[i]})`,
              }}
            >
              {pc.sign > 0 ? '+' : '−'}
            </div>
          );
        })}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 400, textAlign: 'center', fontSize: 40, fontWeight: 600, color: C.muted, opacity: s.note }}>
          {es ? 'pueden ser negativas · solo el total es la cuenta' : 'they can be negative · only the total is the count'}
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 480, textAlign: 'center', fontSize: 56, fontWeight: 800, opacity: s.cancel, ...gradientText }}>
          {es ? 'las piezas que atan esquinas lejanas se cancelan' : 'the pieces tying far corners cancel'}
        </div>
      </LandStage>
    );
  }
  const tile = (i: number) => {
    const l = LISTS[i];
    const broken = i === BROKEN;
    const x = 820 + (i % 2) * 400;
    const y = 10 + Math.floor(i / 2) * 250;
    return (
      <div
        key={i}
        style={{
          position: 'absolute',
          left: x,
          top: y,
          width: 360,
          height: 220,
          boxSizing: 'border-box',
          borderRadius: 24,
          background: alpha(C.card, 0.95),
          border: `3px solid ${broken && s.broken > 0.5 ? RED : alpha(C.muted, 0.35)}`,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 40,
          opacity: s.lists[i] * (broken ? 1 - 0.5 * s.broken : 1),
          transform: `translateY(${(1 - s.lists[i]) * 30}px)`,
        }}
      >
        <Face name="Ana" yes={l.ana} es={es} />
        <Face name="Bea" yes={l.bea} es={es} />
        {broken ? (
          <svg width={360} height={220} style={{ position: 'absolute', inset: 0, opacity: s.broken }}>
            <line x1={30} y1={30} x2={330} y2={190} stroke={RED} strokeWidth={12} strokeLinecap="round" />
            <line x1={330} y1={30} x2={30} y2={190} stroke={RED} strokeWidth={12} strokeLinecap="round" />
          </svg>
        ) : null}
      </div>
    );
  };
  return (
    <LandStage vertical={p.vertical}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 40,
          width: 720,
          padding: '34px 40px',
          boxSizing: 'border-box',
          borderRadius: 26,
          background: alpha(C.card, 0.95),
          border: `3px solid ${alpha(C.muted, 0.35)}`,
          fontSize: 50,
          fontWeight: 600,
          color: C.text,
          opacity: s.card,
        }}
      >
        “{es ? 'Viene Ana, ' : 'Ana comes, '}
        <span style={{ color: s.or > 0.5 ? '#fbbf24' : C.text, borderBottom: `5px solid ${alpha('#fbbf24', s.or)}` }}>{es ? 'o' : 'or'}</span>
        {es ? ' no viene Bea' : " Bea doesn't"}”
      </div>
      <div style={{ position: 'absolute', left: 0, top: 285, width: 720, fontSize: 40, fontWeight: 700, color: C.muted, opacity: s.broken }}>
        {es ? 'la rompe: Ana en casa ' : 'breaks it: Ana home '}
        <span style={{ color: C.text }}>{es ? 'y' : 'and'}</span>
        {es ? ' Bea viene' : ' Bea comes'}
      </div>
      {LISTS.map((_, i) => tile(i))}
      <div style={{ position: 'absolute', left: 0, top: 360, width: 720, fontSize: 48, fontWeight: 700, color: C.text, opacity: s.equation, lineHeight: 1.3 }}>
        {es ? 'todas las listas' : 'all lists'} <span style={{ color: '#fbbf24', fontSize: 64 }}>−</span> {es ? 'las que la rompen' : 'the ones that break it'}
      </div>
      <div style={{ position: 'absolute', left: 0, top: 490, width: 720, fontSize: 150, fontWeight: 900, opacity: s.result, transform: `scale(${1.2 - 0.2 * s.result})`, transformOrigin: 'left center', ...gradientText }}>
        4 − 1 = 3
      </div>
    </LandStage>
  );
};
