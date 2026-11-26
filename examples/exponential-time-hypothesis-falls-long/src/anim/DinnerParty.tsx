import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import { SETTINGS } from '../settings.ts';
import type { AnimProps } from './types.ts';
import { CONDITIONS, FRIENDS, LIST, frameState, type DinnerPartyProps } from './DinnerParty.state.ts';
import { LandStage } from './land.tsx';
import { gradientText } from './Stage.tsx';
import { fontFamily } from '../theme.ts';

export { frameState };
export type { DinnerPartyProps };

export const GREEN = '#34d399';
export const RED = '#f87171';

/** One friend: caricature in a ring, name, yes/no chip. `trying` shows a list being tried (the chip
 *  flips to it), `lit` glows the ring while a condition naming this friend is checked, `bob` the idle sway. */
export const Friend: React.FC<{ name: string; appear: number; chip: number; fill: number; yes: boolean; t: number; i: number; es?: boolean; size?: number; trying?: { yes: boolean; flip: number }; lit?: number; bob?: number }> = ({
  name,
  appear,
  chip,
  fill,
  yes,
  t,
  i,
  es,
  size = 170,
  trying,
  lit = 0,
  bob = 0,
}) => {
  const flickYes = Math.floor(t * 3 + i) % 2 === 0;
  const shownYes = trying ? trying.yes : fill > 0.5 ? yes : flickYes;
  const chipColor = trying ? (trying.yes ? GREEN : RED) : fill > 0.5 ? (yes ? GREEN : RED) : C.muted;
  // The chip turns over on each new list: it squashes to a line and opens again (scaleY below).
  const sway = Math.sin(t * 2.2 + i * 1.3) * 7 * bob;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, opacity: appear, transform: `translateY(${(1 - appear) * 30 + sway}px)` }}>
      <div
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          background: C.card,
          border: `6px solid ${lit > 0.05 ? C.accent2 : C.accentText}`,
          boxShadow: lit > 0.05 ? `0 0 ${36 * lit}px ${alpha(C.accent2, 0.8 * lit)}` : 'none',
          transform: `scale(${1 + 0.06 * lit})`,
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
        }}
      >
        <Img src={staticFile(`friends/friend-${name.toLowerCase()}.png`)} style={{ width: '112%', height: '112%', objectFit: 'cover', objectPosition: 'center 20%' }} />
      </div>
      <div style={{ fontSize: 40, fontWeight: 700, color: C.text }}>{name}</div>
      <div
        style={{
          opacity: chip,
          minWidth: 110,
          padding: '6px 20px',
          borderRadius: 40,
          border: `4px solid ${chipColor}`,
          color: chipColor,
          fontSize: 34,
          fontWeight: 800,
          textAlign: 'center',
          transform: `scaleY(${trying ? Math.max(0.05, 1 - Math.sin(Math.PI * Math.min(1, trying.flip)) ) : 1})`,
        }}
      >
        {shownYes ? (es ? 'sí' : 'yes') : 'no'}
      </div>
    </div>
  );
};

/** The dinner-party version of 3-SAT: friends on the left, the three conditions on the right. */
export const DinnerParty: React.FC<AnimProps & DinnerPartyProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const search = s.search;
  const es = p.lang === 'es';
  const dim = 1 - 0.6 * s.end;
  const credit = typeof SETTINGS.credit === 'string' ? SETTINGS.credit : SETTINGS.credit?.en ?? '';
  return (
    <>
      <LandStage vertical={p.vertical} opacity={dim * s.enter}>
        <div style={{ position: 'absolute', left: 0, top: 10, width: 760, display: 'flex', justifyContent: 'space-between' }}>
          {FRIENDS.map((name, i) => (
            <Friend
              key={name}
              name={name}
              i={i}
              t={p.t}
              es={es}
              appear={s.friends[i]}
              chip={s.chips[i].appear}
              fill={s.chips[i].fill}
              yes={LIST[i]}
              trying={search.on > 0.5 ? { yes: search.list[i], flip: search.flip } : undefined}
              lit={search.lit[i] * search.on}
              bob={1 - s.end}
            />
          ))}
        </div>
        {/* The guest list slot: "?" while open, the 3-SAT stamp, or the banner at the close. */}
        <div style={{ position: 'absolute', left: 0, top: 380, width: 760, height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ position: 'absolute', top: 24, fontSize: 200, fontWeight: 900, color: C.accentText, opacity: s.question, transform: `scale(${(0.8 + 0.2 * s.question) * (1 + 0.05 * Math.sin(p.t * 3))}) rotate(${Math.sin(p.t * 1.7) * 4}deg)` }}>?</div>
          <div style={{ position: 'absolute', top: -34, fontSize: 34, fontWeight: 700, color: C.muted, whiteSpace: 'nowrap', opacity: Math.min(s.question, search.on, s.counter), fontVariantNumeric: 'tabular-nums' }}>
            {es ? `probando la lista ${search.id} de 16` : `trying list ${search.id} of 16`}
          </div>
          <div style={{ position: 'absolute', textAlign: 'center', opacity: s.stamp, transform: `scale(${1.3 - 0.3 * s.stamp})` }}>
            <div style={{ fontSize: 150, fontWeight: 900, letterSpacing: '0.02em', ...gradientText }}>3-SAT</div>
            <div style={{ fontSize: 40, fontWeight: 600, color: C.muted, marginTop: -6 }}>{es ? 'satisfacibilidad' : 'satisfiability'}</div>
          </div>
          <div style={{ position: 'absolute', textAlign: 'center', opacity: s.banner, transform: `translateY(${(1 - s.banner) * 20}px)` }}>
            <div style={{ fontSize: 64, fontWeight: 800, color: C.muted }}>{es ? 'deja de decidir' : 'stop deciding'}</div>
            <div style={{ fontSize: 76, fontWeight: 900, ...gradientText }}>{es ? 'empieza a contar' : 'start counting'}</div>
          </div>
        </div>
        <div style={{ position: 'absolute', left: 840, top: 20, width: 760, display: 'flex', flexDirection: 'column', gap: 40, opacity: 1 - s.end }}>
          {CONDITIONS.map((c, i) => {
            const k = s.cards[i];
            // While the search runs, each card flashes ✓ or ✗ for the list being tried.
            const chk = search.check[i] * search.on;
            const pass = search.ok[i];
            const shake = chk > 0 && !pass ? Math.sin(p.t * 60) * 6 * chk : 0;
            const border = chk > 0.05 ? (pass ? GREEN : RED) : k.tick > 0.5 ? GREEN : alpha(C.muted, 0.35);
            return (
              <div
                key={i}
                style={{
                  opacity: k.appear,
                  transform: `translateX(${(1 - k.appear) * 60 + shake}px)`,
                  boxShadow: chk > 0.05 ? `0 0 ${30 * chk}px ${alpha(pass ? GREEN : RED, 0.45 * chk)}` : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  height: 170,
                  boxSizing: 'border-box',
                  padding: '0 40px',
                  borderRadius: 26,
                  background: alpha(C.card, 0.95),
                  border: `${chk > 0.05 ? 5 : 3}px solid ${border}`,
                  fontSize: 44,
                  fontWeight: 600,
                  color: C.text,
                }}
              >
                <span>“{es ? c.es : c.en}”</span>
                {chk > 0.05 ? (
                  <span style={{ color: pass ? GREEN : RED, fontSize: 64, fontWeight: 800, opacity: chk, transform: `scale(${0.6 + 0.4 * chk})` }}>{pass ? '✓' : '✗'}</span>
                ) : (
                  <span style={{ color: GREEN, fontSize: 64, fontWeight: 800, opacity: k.tick, transform: `scale(${0.6 + 0.4 * k.tick})` }}>✓</span>
                )}
              </div>
            );
          })}
        </div>
      </LandStage>
      {s.end > 0 && !p.vertical ? (
        // YouTube end screen: the upper right (next-video box) and the circle under it stay free.
        <div style={{ position: 'absolute', inset: 0, opacity: s.end, fontFamily }}>
          <Img src={staticFile('avatar/avatar-pointing.png')} style={{ position: 'absolute', left: 820, top: 860 - 540 + 52 + (1 - s.end) * 30, width: 540, height: 540, objectFit: 'contain' }} />
          <div style={{ position: 'absolute', left: 0, top: 860, width: 1920, height: 220, background: C.bg0 }} />
          <div style={{ position: 'absolute', left: 120, top: 890, fontSize: 56, fontWeight: 800, color: C.accentText }}>javieraguilar.ai</div>
          <div style={{ position: 'absolute', left: 120, top: 970, width: 1700, fontSize: 28, fontWeight: 500, color: C.muted, lineHeight: 1.4 }}>{credit}</div>
        </div>
      ) : null}
    </>
  );
};
